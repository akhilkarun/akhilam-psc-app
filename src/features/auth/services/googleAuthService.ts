import type { GoogleSignInRequest, GoogleSignInResult } from './authTypes';

export interface GoogleAuthService {
  signInWithGoogle(request: GoogleSignInRequest): Promise<GoogleSignInResult>;
}

/**
 * Demo-only Google OAuth interface stub.
 * Enforces Terms acceptance and intentionally does NOT simulate a successful Google login.
 */
export const demoGoogleAuthService: GoogleAuthService = {
  async signInWithGoogle(request: GoogleSignInRequest): Promise<GoogleSignInResult> {
    if (!request.acceptedTerms) {
      return {
        mode: 'demo',
        authenticated: false,
        message: 'You must agree to the Terms and Conditions and Privacy Policy first.',
      };
    }

    return {
      mode: 'demo',
      authenticated: false,
      message:
        'Demo Mode: Google OAuth is not connected yet. Connect your Google OAuth provider in the API integration step.',
    };
  },
};
