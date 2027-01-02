import { apiRequest } from '../../../services/apiClient';
import { dailyQuizApiService } from '../services/dailyQuizApiService';
import { mockExamApiService } from '../services/mockExamApiService';
import { topicQuizApiService } from '../services/topicQuizApiService';

jest.mock('../../../services/apiClient', () => ({
  apiRequest: jest.fn(),
}));

const mockedApiRequest = apiRequest as jest.MockedFunction<typeof apiRequest>;

describe('assessment submit idempotency', () => {
  beforeEach(() => {
    mockedApiRequest.mockResolvedValue({ success: true, message: 'OK', data: {} } as never);
  });

  it('sends a stable idempotencyKey for duplicate mock exam submit retries', async () => {
    const payload = {
      time_taken_ms: 12000,
      hmac_signature: 'sig-123',
      answers: [{ question_id: 1, selected_key: 'A', time_spent_ms: 0, marked_for_review: false }],
    };

    await mockExamApiService.submitAttempt('attempt-uuid-1', payload);
    await mockExamApiService.submitAttempt('attempt-uuid-1', payload);

    expect(mockedApiRequest).toHaveBeenNthCalledWith(
      1,
      '/api/v1/mock-exam-attempts/attempt-uuid-1/submit',
      expect.objectContaining({ method: 'POST', idempotencyKey: 'mock-submit-attempt-uuid-1' }),
    );
    expect(mockedApiRequest).toHaveBeenNthCalledWith(
      2,
      '/api/v1/mock-exam-attempts/attempt-uuid-1/submit',
      expect.objectContaining({ method: 'POST', idempotencyKey: 'mock-submit-attempt-uuid-1' }),
    );
  });

  it('sends a stable idempotencyKey for topic quiz submit', async () => {
    await topicQuizApiService.submit('topic-uuid-9', {
      time_taken_ms: 5000,
      answers: [{ question_id: 10, selected_key: 'B' }],
    });

    expect(mockedApiRequest).toHaveBeenCalledWith(
      '/api/v1/topic-quizzes/topic-uuid-9/submit',
      expect.objectContaining({ method: 'POST', idempotencyKey: 'topic-submit-topic-uuid-9' }),
    );
  });

  it('sends a stable idempotencyKey for daily quiz submit', async () => {
    await dailyQuizApiService.submit('daily-uuid-4', {
      time_taken_ms: 9000,
      answers: [{ question_id: 5, selected_key: 'C', time_spent_ms: 2000 }],
    });

    expect(mockedApiRequest).toHaveBeenCalledWith(
      '/api/v1/daily-quiz/daily-uuid-4/submit',
      expect.objectContaining({ method: 'POST', idempotencyKey: 'daily-submit-daily-uuid-4' }),
    );
  });
});
