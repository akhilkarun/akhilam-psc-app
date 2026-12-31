import { apiRequest } from '../../../services/apiClient';
import { catalogApiService } from '../services/catalogApiService';

jest.mock('../../../services/apiClient', () => ({
  apiRequest: jest.fn(),
}));

const mockApiRequest = apiRequest as jest.Mock;

describe('catalogApiService.fetchTopicQuestionsPage', () => {
  it('returns items and pagination metadata across pages', async () => {
    mockApiRequest.mockResolvedValueOnce({
      success: true,
      message: 'ok',
      data: [{ uuid: 'q1', question_type: 'mcq', translations: {}, options: [] }],
      meta: { current_page: 2, last_page: 2, total: 23 },
    });

    const result = await catalogApiService.fetchTopicQuestionsPage('topic-uuid', 2, 20);
    expect(mockApiRequest).toHaveBeenCalledWith('/api/v1/topics/topic-uuid/questions', {
      query: { page: 2, per_page: 20 },
    });
    expect(result.items).toHaveLength(1);
    expect(result.meta).toEqual({ current_page: 2, last_page: 2, total: 23 });
  });

  it('falls back safely when pagination meta is missing', async () => {
    mockApiRequest.mockResolvedValueOnce({
      success: true,
      message: 'ok',
      data: [{ uuid: 'q1', question_type: 'mcq', translations: {}, options: [] }],
    });

    const result = await catalogApiService.fetchTopicQuestionsPage('topic-uuid', 1, 20);
    expect(result.meta).toEqual({ current_page: 1, last_page: 1, total: 1 });
  });

  it('propagates API failures without swallowing errors', async () => {
    mockApiRequest.mockRejectedValueOnce(new Error('Network down'));
    await expect(catalogApiService.fetchTopicQuestionsPage('topic-uuid')).rejects.toThrow(
      'Network down',
    );
  });
});
