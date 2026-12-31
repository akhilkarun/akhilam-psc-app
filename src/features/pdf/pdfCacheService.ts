import ReactNativeBlobUtil from 'react-native-blob-util';

const DEFAULT_MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000; // 14 days

const inFlightTasks = new Map<string, { promise: Promise<string>; cancel: () => void }>();

function getCacheDir(): string {
  return `${ReactNativeBlobUtil.fs.dirs.CacheDir}/akhilam_pdfs`;
}

function safeHash(input: string): string {
  let hash = 5381;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 33) ^ input.charCodeAt(i);
  }
  return (hash >>> 0).toString(16);
}

export function cacheKeyToPath(key: string): string {
  const sanitized = key.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64);
  return `${getCacheDir()}/${sanitized || 'doc'}_${safeHash(key)}.pdf`;
}

async function ensureCacheDir(): Promise<void> {
  const cacheDir = getCacheDir();
  const exists = await ReactNativeBlobUtil.fs.exists(cacheDir);
  if (!exists) {
    await ReactNativeBlobUtil.fs.mkdir(cacheDir);
  }
}

function base64StartsWithPdfHeader(base64: string): boolean {
  // "%PDF" encodes to "JVBER" in base64
  return base64.startsWith('JVBER');
}

async function isValidCachedPdf(filePath: string): Promise<boolean> {
  try {
    const exists = await ReactNativeBlobUtil.fs.exists(filePath);
    if (!exists) return false;
    const stat = await ReactNativeBlobUtil.fs.stat(filePath);
    if (Number(stat.size) < 5) return false;
    const data = await ReactNativeBlobUtil.fs.readFile(filePath, 'base64');
    return base64StartsWithPdfHeader(data.slice(0, 12));
  } catch {
    return false;
  }
}

async function safeUnlink(filePath: string): Promise<void> {
  try {
    const exists = await ReactNativeBlobUtil.fs.exists(filePath);
    if (exists) {
      await ReactNativeBlobUtil.fs.unlink(filePath);
    }
  } catch {
    // ignore cleanup failures
  }
}

export async function getCachedPdfUri(cacheKey: string): Promise<string | null> {
  try {
    const targetPath = cacheKeyToPath(cacheKey);
    if (await isValidCachedPdf(targetPath)) {
      return `file://${targetPath}`;
    }
    return null;
  } catch {
    // Native module not linked yet (JS-only reload before native rebuild)
    return null;
  }
}

export async function deleteCachedPdf(cacheKey: string): Promise<void> {
  try {
    const targetPath = cacheKeyToPath(cacheKey);
    const tempPath = `${targetPath}.part`;
    await safeUnlink(targetPath);
    await safeUnlink(tempPath);
  } catch {
    // Native module not linked yet
  }
}

export async function clearObsoletePdfCache(maxAgeMs = DEFAULT_MAX_AGE_MS): Promise<void> {
  try {
    const cacheDir = getCacheDir();
    const exists = await ReactNativeBlobUtil.fs.exists(cacheDir);
    if (!exists) return;
    const entries = await ReactNativeBlobUtil.fs.lstat(cacheDir);
    const now = Date.now();
    await Promise.all(
      entries.map(async (entry) => {
        const modified = Number(entry.lastModified);
        if (Number.isFinite(modified) && now - modified > maxAgeMs) {
          await safeUnlink(entry.path);
        }
      }),
    );
  } catch {
    // Non-fatal background cache cleanup
  }
}

export type ResolvePdfOptions = {
  url: string;
  cacheKey: string;
  headers?: Record<string, string>;
  forceRefresh?: boolean;
  onProgress?: (ratio: number) => void;
};

export type CancellablePdfDownload = {
  promise: Promise<string>;
  cancel: () => void;
};

export function startCachedPdfDownload(options: ResolvePdfOptions): CancellablePdfDownload {
  const { url, cacheKey, headers, forceRefresh = false, onProgress } = options;

  if (url.startsWith('file://')) {
    const rawPath = url.replace(/^file:\/\//, '');
    return {
      promise: (async () => {
        const valid = await isValidCachedPdf(rawPath);
        if (!valid) {
          throw new Error('The local PDF file is missing or corrupted.');
        }
        onProgress?.(1);
        return url;
      })(),
      cancel: () => undefined,
    };
  }

  const existing = inFlightTasks.get(cacheKey);
  if (existing && !forceRefresh) {
    return existing;
  }

  let cancelled = false;
  let activeFetchTask: ReturnType<ReturnType<typeof ReactNativeBlobUtil.config>['fetch']> | null = null;
  const targetPath = cacheKeyToPath(cacheKey);
  const tempPath = `${targetPath}.part`;

  const cancel = () => {
    cancelled = true;
    try {
      activeFetchTask?.cancel();
    } catch {
      // ignore cancel errors
    }
    void safeUnlink(tempPath);
    inFlightTasks.delete(cacheKey);
  };

  const promise = (async () => {
    try {
      await ensureCacheDir();

      if (!forceRefresh && (await isValidCachedPdf(targetPath))) {
        onProgress?.(1);
        return `file://${targetPath}`;
      }

      if (forceRefresh) {
        await safeUnlink(targetPath);
      }

      await safeUnlink(tempPath);

      const task = ReactNativeBlobUtil.config({
        fileCache: true,
        path: tempPath,
        timeout: 45000,
      }).fetch('GET', url, {
        Accept: 'application/pdf',
        ...(headers ?? {}),
      });

      activeFetchTask = task;

      task.progress((received, total) => {
        if (cancelled) return;
        const recNum = Number(received);
        const totNum = Number(total);
        if (totNum > 0 && Number.isFinite(recNum)) {
          onProgress?.(Math.min(1, Math.max(0, recNum / totNum)));
        }
      });

      const res = await task;

      if (cancelled) {
        await safeUnlink(tempPath);
        throw new Error('PDF_DOWNLOAD_CANCELLED');
      }

      const status = res.info().status;
      if (status < 200 || status >= 300) {
        await safeUnlink(tempPath);
        if (status === 401 || status === 403) {
          throw new Error('PDF_LINK_EXPIRED');
        }
        if (status === 404) {
          throw new Error('The PDF file could not be found on the server.');
        }
        throw new Error(`Failed to download PDF (HTTP ${status}).`);
      }

      const valid = await isValidCachedPdf(tempPath);
      if (!valid) {
        await safeUnlink(tempPath);
        throw new Error('The downloaded file is not a valid PDF document.');
      }

      await safeUnlink(targetPath);
      await ReactNativeBlobUtil.fs.mv(tempPath, targetPath);
      void clearObsoletePdfCache();
      onProgress?.(1);
      return `file://${targetPath}`;
    } catch (err) {
      if (cancelled || (err instanceof Error && /cancel/i.test(err.message))) {
        await safeUnlink(tempPath);
        throw new Error('PDF_DOWNLOAD_CANCELLED');
      }
      console.warn('[PDFCache] Download failed', { cacheKey, error: err instanceof Error ? err.message : String(err) });
      throw err;
    } finally {
      inFlightTasks.delete(cacheKey);
    }
  })();

  const entry = { promise, cancel };
  inFlightTasks.set(cacheKey, entry);
  return entry;
}

export async function resolveCachedPdfUri(options: ResolvePdfOptions): Promise<string> {
  return startCachedPdfDownload(options).promise;
}
