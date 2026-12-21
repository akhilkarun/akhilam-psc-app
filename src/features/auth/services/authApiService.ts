import { Platform } from 'react-native';
import { appConfig } from '../../../config/app.config';
import { apiRequest } from '../../../services/apiClient';
import { useAppStore } from '../../../store/appStore';
import { type MobileUserSummary, useAuthStore } from '../../../stores/authStore';
import type { ApiSuccessEnvelope } from '../../../types';

type AuthSessionData = {
  access_token: string;
  expires_in: number;
  refresh_token: string;
  is_new_user?: boolean;
  user: MobileUserSummary;
};

type SendOtpData = {
  otp_ref: string;
  expires_in?: number;
  resend_in?: number;
};

type VerifyOtpVerificationData = {
  verification_token: string;
  expires_in: number;
};

async function buildDevicePayload() {
  const deviceUuid = await useAuthStore.getState().ensureDeviceUuid();
  const locale = useAppStore.getState().language || 'en';
  return {
    device_uuid: deviceUuid,
    platform: Platform.OS === 'ios' ? ('ios' as const) : ('android' as const),
    app_version: appConfig.installedVersion,
    locale: locale === 'ml' ? ('ml' as const) : ('en' as const),
  };
}

function isEmailIdentifier(identifier: string): boolean {
  return identifier.includes('@');
}

export function normalizeIndianMobile(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) {
    return `+91${digits}`;
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+${digits}`;
  }
  return raw.trim();
}

export function mapQualificationToApiCode(raw: string): '10th' | 'plus2' | 'degree' | 'pg' | 'other' {
  const val = raw.trim().toLowerCase();
  if (val === '10th' || val.includes('sslc') || val.includes('10th')) return '10th';
  if (val === 'plus2' || val.includes('plus two') || val.includes('higher secondary') || val.includes('12')) {
    return 'plus2';
  }
  if (val === 'degree' || val.includes('bachelor')) return 'degree';
  if (val === 'pg' || val.includes('master')) return 'pg';
  return 'other';
}

export function mapGenderToApiCode(
  raw: string,
): 'male' | 'female' | 'non_binary' | 'prefer_not_to_say' | 'other' | undefined {
  const val = raw.trim().toLowerCase();
  if (!val) return undefined;
  if (val === 'male') return 'male';
  if (val === 'female') return 'female';
  if (val === 'non_binary') return 'non_binary';
  if (val === 'prefer not to say' || val === 'prefer_not_to_say') return 'prefer_not_to_say';
  return 'other';
}

export const authApiService = {
  async loginWithPassword(params: { identifier: string; password: string }): Promise<AuthSessionData> {
    const trimmed = params.identifier.trim();
    const device = await buildDevicePayload();
    const body = isEmailIdentifier(trimmed)
      ? { provider: 'password' as const, email: trimmed.toLowerCase(), password: params.password, device }
      : { provider: 'password' as const, mobile: normalizeIndianMobile(trimmed), password: params.password, device };

    const res = await apiRequest<ApiSuccessEnvelope<AuthSessionData>>('/api/v1/auth/login', {
      method: 'POST',
      auth: false,
      body,
    });

    await useAuthStore.getState().setSession({
      accessToken: res.data.access_token,
      refreshToken: res.data.refresh_token,
      expiresInSeconds: res.data.expires_in,
      user: res.data.user,
    });

    return res.data;
  },

  async loginWithGoogle(idToken: string): Promise<AuthSessionData> {
    const device = await buildDevicePayload();
    const res = await apiRequest<ApiSuccessEnvelope<AuthSessionData>>('/api/v1/auth/google', {
      method: 'POST',
      auth: false,
      body: { id_token: idToken, device },
    });

    await useAuthStore.getState().setSession({
      accessToken: res.data.access_token,
      refreshToken: res.data.refresh_token,
      expiresInSeconds: res.data.expires_in,
      user: res.data.user,
    });

    return res.data;
  },

  async startGuestSession(): Promise<AuthSessionData> {
    const device = await buildDevicePayload();
    const res = await apiRequest<ApiSuccessEnvelope<AuthSessionData>>('/api/v1/auth/guest', {
      method: 'POST',
      auth: false,
      body: {
        device_uuid: device.device_uuid,
        platform: device.platform,
        app_version: device.app_version,
        model: 'Mobile Guest',
      },
    });

    await useAuthStore.getState().setSession({
      accessToken: res.data.access_token,
      refreshToken: res.data.refresh_token,
      expiresInSeconds: res.data.expires_in,
      user: res.data.user,
    });
    useAppStore.getState().setGuest(true);

    return res.data;
  },

  async register(params: {
    fullName: string;
    stateId?: string;
    districtId: string;
    qualification: string;
    dateOfBirth: string;
    gender: string;
    email: string;
    mobile?: string;
    password: string;
    confirmPassword: string;
    acceptedTerms: boolean;
  }): Promise<{ data: AuthSessionData; message: string }> {
    const device = await buildDevicePayload();
    const locale = useAppStore.getState().language === 'ml' ? 'ml' : 'en';
    const body: Record<string, unknown> = {
      name: params.fullName.trim(),
      ...(params.stateId ? { state_id: params.stateId } : { state_code: 'KL' }),
      ...(params.districtId ? { district_id: params.districtId } : {}),
      qualification: mapQualificationToApiCode(params.qualification),
      ...(params.dateOfBirth ? { date_of_birth: params.dateOfBirth } : {}),
      ...(mapGenderToApiCode(params.gender) ? { gender: mapGenderToApiCode(params.gender) } : {}),
      email: params.email.trim().toLowerCase(),
      ...(params.mobile?.trim() ? { mobile: normalizeIndianMobile(params.mobile) } : {}),
      password: params.password,
      password_confirmation: params.confirmPassword,
      terms_accepted: params.acceptedTerms,
      preferred_locale: locale,
      device,
    };

    const res = await apiRequest<ApiSuccessEnvelope<AuthSessionData>>('/api/v1/auth/register', {
      method: 'POST',
      auth: false,
      body,
    });

    await useAuthStore.getState().setSession({
      accessToken: res.data.access_token,
      refreshToken: res.data.refresh_token,
      expiresInSeconds: res.data.expires_in,
      user: res.data.user,
    });

    return { data: res.data, message: res.message };
  },

  async sendOtp(params: {
    mobile: string;
    purpose: 'login' | 'link_mobile' | 'reset_password';
  }): Promise<{ otpRef: string; cooldownSeconds: number }> {
    const deviceUuid = await useAuthStore.getState().ensureDeviceUuid();
    const res = await apiRequest<ApiSuccessEnvelope<SendOtpData>>('/api/v1/auth/otp/send', {
      method: 'POST',
      auth: params.purpose === 'link_mobile',
      body: {
        mobile: normalizeIndianMobile(params.mobile),
        purpose: params.purpose,
        device_uuid: deviceUuid,
      },
    });

    return {
      otpRef: res.data.otp_ref,
      cooldownSeconds: res.data.resend_in ?? 30,
    };
  },

  async verifyOtp(params: {
    otpRef: string;
    otp: string;
    purpose: 'login' | 'link_mobile' | 'reset_password';
  }): Promise<{ mode: 'session'; data: AuthSessionData } | { mode: 'verification_token'; data: VerifyOtpVerificationData }> {
    const device = await buildDevicePayload();
    const res = await apiRequest<ApiSuccessEnvelope<AuthSessionData | VerifyOtpVerificationData>>(
      '/api/v1/auth/otp/verify',
      {
        method: 'POST',
        auth: params.purpose === 'link_mobile',
        body: {
          otp_ref: params.otpRef,
          otp: params.otp,
          purpose: params.purpose,
          ...(params.purpose === 'login' ? { device } : {}),
        },
      },
    );

    if ('access_token' in res.data) {
      await useAuthStore.getState().setSession({
        accessToken: res.data.access_token,
        refreshToken: res.data.refresh_token,
        expiresInSeconds: res.data.expires_in,
        user: res.data.user,
      });
      return { mode: 'session', data: res.data };
    }

    return { mode: 'verification_token', data: res.data };
  },

  async forgotPassword(email: string): Promise<string> {
    const res = await apiRequest<ApiSuccessEnvelope<null>>('/api/v1/auth/forgot-password', {
      method: 'POST',
      auth: false,
      body: { email: email.trim().toLowerCase() },
    });
    return res.message;
  },

  async resetPassword(params: {
    email: string;
    token: string;
    password: string;
    password_confirmation: string;
  }): Promise<string> {
    const res = await apiRequest<ApiSuccessEnvelope<null>>('/api/v1/auth/password/reset', {
      method: 'POST',
      auth: false,
      body: {
        email: params.email.trim().toLowerCase(),
        token: params.token.trim(),
        password: params.password,
        password_confirmation: params.password_confirmation,
      },
    });
    return res.message;
  },

  async logout(scope: 'current' | 'all' = 'current'): Promise<void> {
    try {
      await apiRequest<ApiSuccessEnvelope<null>>('/api/v1/auth/logout', {
        method: 'POST',
        body: { scope },
      });
    } finally {
      await useAuthStore.getState().clearSession();
      useAppStore.getState().setGuest(false);
    }
  },
};
