import { normalizeEmail } from '../validation/authValidation';
import type { RegisterRequest, RegisterResult } from './authTypes';

export interface RegisterService {
  register(request: RegisterRequest): Promise<RegisterResult>;
}

/**
 * Demo-only registration service.
 * Normalizes email to lowercase and verifies readiness for the future backend API
 * without creating a real account or fake authentication token.
 */
export const demoRegisterService: RegisterService = {
  async register(request: RegisterRequest): Promise<RegisterResult> {
    const normalizedEmail = normalizeEmail(request.email);

    return {
      mode: 'demo',
      accountCreated: false,
      requiresEmailVerification: true,
      nextStep: 'email_verification',
      normalizedEmail,
      message: `Demo Mode: Registration payload validated for ${normalizedEmail}. No real account was created because the backend API is not connected yet.`,
    };
  },
};
