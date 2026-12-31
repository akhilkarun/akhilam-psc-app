import AsyncStorage from '@react-native-async-storage/async-storage';

export type PdfReadingState = {
  lastPage: number;
  bookmarkedPages: number[];
  updatedAt: string;
};

const STORAGE_PREFIX = 'akhilam_pdf_state_v1_';

function storageKey(attachmentId: string): string {
  return `${STORAGE_PREFIX}${attachmentId}`;
}

export async function getPdfReadingState(attachmentId: string): Promise<PdfReadingState> {
  if (!attachmentId) {
    return { lastPage: 1, bookmarkedPages: [], updatedAt: '' };
  }
  try {
    const raw = await AsyncStorage.getItem(storageKey(attachmentId));
    if (!raw) {
      return { lastPage: 1, bookmarkedPages: [], updatedAt: '' };
    }
    const parsed = JSON.parse(raw) as Partial<PdfReadingState>;
    const lastPage =
      typeof parsed.lastPage === 'number' && Number.isFinite(parsed.lastPage) && parsed.lastPage >= 1
        ? Math.floor(parsed.lastPage)
        : 1;
    const bookmarkedPages = Array.isArray(parsed.bookmarkedPages)
      ? Array.from(
          new Set(
            parsed.bookmarkedPages.filter(
              (p): p is number => typeof p === 'number' && Number.isFinite(p) && p >= 1,
            ),
          ),
        ).sort((a, b) => a - b)
      : [];
    return {
      lastPage,
      bookmarkedPages,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
    };
  } catch (err) {
    console.warn('[PDFState] Failed to read state', {
      attachmentId,
      error: err instanceof Error ? err.message : String(err),
    });
    return { lastPage: 1, bookmarkedPages: [], updatedAt: '' };
  }
}

export async function savePdfLastPage(attachmentId: string, page: number): Promise<void> {
  if (!attachmentId || !Number.isFinite(page) || page < 1) return;
  try {
    const current = await getPdfReadingState(attachmentId);
    const next: PdfReadingState = {
      ...current,
      lastPage: Math.floor(page),
      updatedAt: new Date().toISOString(),
    };
    await AsyncStorage.setItem(storageKey(attachmentId), JSON.stringify(next));
  } catch (err) {
    console.warn('[PDFState] Failed to save last page', {
      attachmentId,
      page,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}

export async function togglePdfPageBookmark(attachmentId: string, page: number): Promise<number[]> {
  const safePage = Math.max(1, Math.floor(page));
  const current = await getPdfReadingState(attachmentId);
  const exists = current.bookmarkedPages.includes(safePage);
  const nextPages = exists
    ? current.bookmarkedPages.filter((p) => p !== safePage)
    : [...current.bookmarkedPages, safePage].sort((a, b) => a - b);

  try {
    await AsyncStorage.setItem(
      storageKey(attachmentId),
      JSON.stringify({
        ...current,
        bookmarkedPages: nextPages,
        updatedAt: new Date().toISOString(),
      }),
    );
  } catch (err) {
    console.warn('[PDFState] Failed to toggle bookmark', {
      attachmentId,
      page: safePage,
      error: err instanceof Error ? err.message : String(err),
    });
  }
  return nextPages;
}

export async function removePdfPageBookmark(attachmentId: string, page: number): Promise<number[]> {
  const safePage = Math.max(1, Math.floor(page));
  const current = await getPdfReadingState(attachmentId);
  const nextPages = current.bookmarkedPages.filter((p) => p !== safePage);
  try {
    await AsyncStorage.setItem(
      storageKey(attachmentId),
      JSON.stringify({
        ...current,
        bookmarkedPages: nextPages,
        updatedAt: new Date().toISOString(),
      }),
    );
  } catch (err) {
    console.warn('[PDFState] Failed to remove bookmark', {
      attachmentId,
      page: safePage,
      error: err instanceof Error ? err.message : String(err),
    });
  }
  return nextPages;
}
