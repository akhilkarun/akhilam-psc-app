import { normalizeEmail } from '../validation/authValidation';
import type { ForgotPasswordRequest, ForgotPasswordResult } from './authTypes';

export interface ForgotPasswordService {
  requestPasswordReset(request: ForgotPasswordRequest): Promise<ForgotPasswordResult>;
}

/**
 * Generic confirmation message to use once the real password-reset API is wired,
 * ensuring account existence is never leaked.
 */
export const GENERIC_RESET_CONFIRMATION_MESSAGE =
  'If an account is registered with that email address, password reset instructions will be sent.';

/**
 * Demo-only password reset service.
 * Does not send emails or rely on frontend-stored user data.
 */
export const demoForgotPasswordService: ForgotPasswordService = {
  async requestPasswordReset(request: ForgotPasswordRequest): Promise<ForgotPasswordResult> {
    const normalizedEmail = normalizeEmail(request.email);

    return {
      mode: 'demo',
      emailDispatched: false,
      message: `Demo Mode: Reset request validated for ${normalizedEmail}. No real email was sent because the password reset API is not connected yet.`,
    };
  },
};
