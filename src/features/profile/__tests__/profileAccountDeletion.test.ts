import { apiRequest } from '../../../services/apiClient';
import { profileApiService } from '../services/profileApiService';

jest.mock('../../../services/apiClient', () => ({
  apiRequest: jest.fn(),
}));

const mockedApiRequest = apiRequest as jest.MockedFunction<typeof apiRequest>;

describe('profileApiService.requestAccountDeletion', () => {
  beforeEach(() => {
    mockedApiRequest.mockResolvedValue({
      success: true,
      message: 'Account scheduled for deletion',
      data: { delete_after: '2027-02-01T00:00:00+05:30' },
    } as never);
  });

  it('sends reason and password re-authentication matching Laravel contract', async () => {
    const message = await profileApiService.requestAccountDeletion({
      reason: 'No longer preparing for exams',
      password: 'SecretPassword123!',
    });

    expect(message).toBe('Account scheduled for deletion');
    expect(mockedApiRequest).toHaveBeenCalledWith(
      '/api/v1/user/account-deletion',
      expect.objectContaining({
        method: 'POST',
        idempotencyKey: expect.any(String),
        body: {
          reason: 'No longer preparing for exams',
          password: 'SecretPassword123!',
        },
      }),
    );
  });

  it('supports OTP re-authentication payload', async () => {
    await profileApiService.requestAccountDeletion({
      reason: 'Privacy request',
      otp_ref: 'ref-abc',
      otp: '123456',
    });

    expect(mockedApiRequest).toHaveBeenCalledWith(
      '/api/v1/user/account-deletion',
      expect.objectContaining({
        method: 'POST',
        body: {
          reason: 'Privacy request',
          otp_ref: 'ref-abc',
          otp: '123456',
        },
      }),
    );
  });
});
