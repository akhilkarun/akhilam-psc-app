export type AuthServiceMode = 'demo' | 'api';

export type AuthNextStep =
  | 'otp'
  | 'dashboard'
  | 'email_verification'
  | 'login'
  | 'none';

export type LoginRequest = {
  identifier: string;
  password: string;
  rememberMe: boolean;
};

export type LoginResult = {
  mode: AuthServiceMode;
  authenticated: boolean;
  message: string;
  nextStep: AuthNextStep;
};

export type GoogleSignInRequest = {
  acceptedTerms: boolean;
};

export type GoogleSignInResult = {
  mode: AuthServiceMode;
  authenticated: boolean;
  message: string;
};

export type RegisterRequest = {
  fullName: string;
  districtId: string;
  qualification: string;
  dateOfBirth: string;
  gender: string;
  email: string;
  password: string;
  acceptedTerms: boolean;
};

export type RegisterResult = {
  mode: AuthServiceMode;
  accountCreated: boolean;
  requiresEmailVerification: boolean;
  nextStep: AuthNextStep;
  message: string;
  normalizedEmail: string;
};

export type ForgotPasswordRequest = {
  email: string;
};

export type ForgotPasswordResult = {
  mode: AuthServiceMode;
  emailDispatched: boolean;
  message: string;
};
