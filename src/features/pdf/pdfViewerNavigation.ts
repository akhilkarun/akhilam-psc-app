import type { Href } from 'expo-router';

type PdfRouterLike = {
  push: (href: Href) => void;
};

export type OpenPdfParams = {
  url: string;
  title?: string;
  noteId?: string;
  attachmentId?: string;
  fileId?: string;
  materialId?: string;
  lang?: string;
  language?: string;
  mimeType?: string;
  requiresAuth?: boolean;
};

export function isPdfAttachment(name?: string | null, mimeType?: string | null, url?: string | null): boolean {
  if (mimeType && mimeType.toLowerCase().includes('pdf')) return true;
  if (name && name.toLowerCase().endsWith('.pdf')) return true;
  if (url && /\.pdf(\?|#|$)/i.test(url)) return true;
  return false;
}

export function openPdfInApp(router: PdfRouterLike, params: OpenPdfParams): void {
  const effectiveMaterialId = params.materialId ?? params.noteId;
  const effectiveFileId = params.fileId ?? params.attachmentId;
  const effectiveLang = params.language ?? params.lang;

  router.push({
    pathname: '/pdf-viewer',
    params: {
      url: params.url,
      ...(params.title ? { title: params.title } : {}),
      ...(effectiveFileId ? { fileId: effectiveFileId, attachmentId: effectiveFileId } : {}),
      ...(effectiveMaterialId ? { materialId: effectiveMaterialId, noteId: effectiveMaterialId } : {}),
      ...(effectiveLang ? { lang: effectiveLang, language: effectiveLang } : {}),
      ...(params.mimeType ? { mimeType: params.mimeType } : {}),
      ...(params.requiresAuth ? { requiresAuth: '1' } : {}),
    },
  } as Href);
}
