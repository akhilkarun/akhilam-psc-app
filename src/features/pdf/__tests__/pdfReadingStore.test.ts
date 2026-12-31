import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getPdfReadingState,
  removePdfPageBookmark,
  savePdfLastPage,
  togglePdfPageBookmark,
} from '../pdfReadingStore';

const mockGetItem = AsyncStorage.getItem as jest.Mock;
const mockSetItem = AsyncStorage.setItem as jest.Mock;

describe('pdfReadingStore', () => {
  beforeEach(() => {
    mockGetItem.mockResolvedValue(null);
    mockSetItem.mockResolvedValue(undefined);
  });

  it('returns default state for missing attachmentId or empty storage', async () => {
    expect(await getPdfReadingState('')).toEqual({
      lastPage: 1,
      bookmarkedPages: [],
      updatedAt: '',
    });
    expect(await getPdfReadingState('att-1')).toEqual({
      lastPage: 1,
      bookmarkedPages: [],
      updatedAt: '',
    });
  });

  it('sanitizes invalid or corrupted JSON gracefully', async () => {
    mockGetItem.mockResolvedValueOnce('{not valid json');
    expect(await getPdfReadingState('att-bad')).toEqual({
      lastPage: 1,
      bookmarkedPages: [],
      updatedAt: '',
    });

    mockGetItem.mockResolvedValueOnce(
      JSON.stringify({ lastPage: -5, bookmarkedPages: [5, 2, 2, 'bad', 0, 9] }),
    );
    const state = await getPdfReadingState('att-dirty');
    expect(state.lastPage).toBe(1);
    expect(state.bookmarkedPages).toEqual([2, 5, 9]);
  });

  it('saves floored lastPage while preserving bookmarks', async () => {
    mockGetItem.mockResolvedValueOnce(
      JSON.stringify({ lastPage: 2, bookmarkedPages: [3, 7], updatedAt: '2026-01-01' }),
    );
    await savePdfLastPage('att-1', 12.9);

    expect(mockSetItem).toHaveBeenCalledTimes(1);
    const payload = JSON.parse(mockSetItem.mock.calls[0][1] as string);
    expect(payload.lastPage).toBe(12);
    expect(payload.bookmarkedPages).toEqual([3, 7]);
    expect(typeof payload.updatedAt).toBe('string');
  });

  it('toggles page bookmarks in sorted order and removes them cleanly', async () => {
    mockGetItem.mockResolvedValueOnce(
      JSON.stringify({ lastPage: 1, bookmarkedPages: [8], updatedAt: '' }),
    );
    const added = await togglePdfPageBookmark('att-1', 3);
    expect(added).toEqual([3, 8]);

    mockGetItem.mockResolvedValueOnce(
      JSON.stringify({ lastPage: 1, bookmarkedPages: [3, 8], updatedAt: '' }),
    );
    const removed = await togglePdfPageBookmark('att-1', 3);
    expect(removed).toEqual([8]);

    mockGetItem.mockResolvedValueOnce(
      JSON.stringify({ lastPage: 1, bookmarkedPages: [1, 8, 12], updatedAt: '' }),
    );
    const afterDelete = await removePdfPageBookmark('att-1', 8);
    expect(afterDelete).toEqual([1, 12]);
  });
});
