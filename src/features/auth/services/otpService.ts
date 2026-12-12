import type { AuthNextStep, AuthServiceMode } from './authTypes';

export const DEMO_OTP_CODE = '482916';

export type OtpFlowMode = 'login' | 'register';

export type SendOtpRequest = {
  phone: string;
  mode: OtpFlowMode;
};

export type SendOtpResponse = {
  mode: AuthServiceMode;
  dispatched: boolean;
  cooldownSeconds: number;
};

export type VerifyOtpRequest = {
  phone: string;
  otp: string;
  mode: OtpFlowMode;
};

export type VerifyOtpResponse = {
  mode: AuthServiceMode;
  verified: boolean;
  nextStep: AuthNextStep | 'onboarding_main_target';
  errorCode?: 'INVALID_OTP';
};

export interface OtpService {
  /** POST /api/v1/auth/otp/send */
  sendOtp(request: SendOtpRequest): Promise<SendOtpResponse>;
  /** POST /api/v1/auth/otp/verify */
  verifyOtp(request: VerifyOtpRequest): Promise<VerifyOtpResponse>;
}

/**
 * Demo-only OTP service.
 * Validates against DEMO_OTP_CODE without creating a real session,
 * storing OTPs in AsyncStorage, or logging sensitive values.
 */
export const demoOtpService: OtpService = {
  async sendOtp(_request: SendOtpRequest): Promise<SendOtpResponse> {
    return {
      mode: 'demo',
      dispatched: false,
      cooldownSeconds: 30,
    };
  },

  async verifyOtp(request: VerifyOtpRequest): Promise<VerifyOtpResponse> {
    if (request.otp !== DEMO_OTP_CODE) {
      return {
        mode: 'demo',
        verified: false,
        nextStep: 'none',
        errorCode: 'INVALID_OTP',
      };
    }

    return {
      mode: 'demo',
      verified: true,
      nextStep: 'onboarding_main_target',
    };
  },
};
