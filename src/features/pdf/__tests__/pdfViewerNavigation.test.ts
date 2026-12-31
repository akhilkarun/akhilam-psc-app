import { isPdfAttachment, openPdfInApp } from '../pdfViewerNavigation';

describe('pdfViewerNavigation', () => {
  describe('isPdfAttachment', () => {
    it('detects PDFs by mime type, filename extension, or URL', () => {
      expect(isPdfAttachment('notes.doc', 'application/pdf', 'https://cdn.example.com/1')).toBe(true);
      expect(isPdfAttachment('Monthly CA Book.PDF', null, null)).toBe(true);
      expect(isPdfAttachment(null, null, 'https://example.com/file.pdf?token=abc')).toBe(true);
      expect(isPdfAttachment('image.png', 'image/png', 'https://example.com/image.png')).toBe(false);
    });
  });

  describe('openPdfInApp', () => {
    it('navigates to /pdf-viewer with unified params', () => {
      const push = jest.fn();
      openPdfInApp(
        { push },
        {
          url: 'https://api.example.com/serve/123',
          title: 'Monthly CA Book (English)',
          noteId: 'note-uuid',
          attachmentId: 'file-uuid',
          language: 'en',
          mimeType: 'application/pdf',
          requiresAuth: true,
        },
      );

      expect(push).toHaveBeenCalledWith({
        pathname: '/pdf-viewer',
        params: {
          url: 'https://api.example.com/serve/123',
          title: 'Monthly CA Book (English)',
          fileId: 'file-uuid',
          attachmentId: 'file-uuid',
          materialId: 'note-uuid',
          noteId: 'note-uuid',
          lang: 'en',
          language: 'en',
          mimeType: 'application/pdf',
          requiresAuth: '1',
        },
      });
    });
  });
});
