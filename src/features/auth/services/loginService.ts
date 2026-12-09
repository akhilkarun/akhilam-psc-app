import type { LoginRequest, LoginResult } from './authTypes';

export interface LoginService {
  login(request: LoginRequest): Promise<LoginResult>;
}

/**
 * Demo-only login service.
 * Validates input structure without creating a fake session, storing passwords,
 * or pretending authentication succeeded without a backend API.
 */
export const demoLoginService: LoginService = {
  async login(request: LoginRequest): Promise<LoginResult> {
    const trimmedIdentifier = request.identifier.trim();
    if (!trimmedIdentifier || !request.password.trim()) {
      return {
        mode: 'demo',
        authenticated: false,
        message: 'Username/email and password are required.',
        nextStep: 'none',
      };
    }

    return {
      mode: 'demo',
      authenticated: false,
      message:
        'Demo Mode: Form validation passed. Backend authentication API will be connected in the next step—no session was created.',
      nextStep: 'none',
    };
  },
};
