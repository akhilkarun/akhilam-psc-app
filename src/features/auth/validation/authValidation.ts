import type { TranslationKey } from '../../../i18n';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const FULL_NAME_MIN_LENGTH = 3;
export const FULL_NAME_MAX_LENGTH = 100;
const FULL_NAME_ALLOWED_REGEX = /^[\p{L}\p{M}\u{200C}\u{200D}]+(?:[ '-][\p{L}\p{M}\u{200C}\u{200D}]+)*$/u;
const CUSTOM_QUALIFICATION_MAX_LENGTH = 80;
const PASSWORD_MIN_LENGTH = 12;

export type LoginFormValues = {
  identifier: string;
  password: string;
  rememberMe: boolean;
};

export type LoginFormErrors = Partial<Record<'identifier' | 'password' | 'googleTerms', string>>;

export type RegisterFormValues = {
  fullName: string;
  stateId: string;
  districtId: string;
  qualification: string;
  customQualification: string;
  dateOfBirth: string;
  gender: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
};

export type RegisterFormErrors = Partial<
  Record<
    | 'fullName'
    | 'stateId'
    | 'districtId'
    | 'qualification'
    | 'customQualification'
    | 'dateOfBirth'
    | 'gender'
    | 'email'
    | 'password'
    | 'confirmPassword'
    | 'acceptedTerms',
    string
  >
>;

export type ForgotPasswordFormValues = {
  email: string;
};

export type ForgotPasswordFormErrors = Partial<Record<'email', string>>;

export type PasswordRuleChecks = {
  minLength: boolean;
  uppercase: boolean;
  lowercase: boolean;
  number: boolean;
  special: boolean;
};

export type PasswordStrengthResult = {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Very Weak' | 'Weak' | 'Fair' | 'Good' | 'Strong';
  checks: PasswordRuleChecks;
};

export function isValidEmailFormat(value: string): boolean {
  return EMAIL_REGEX.test(value.trim());
}

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function validateLoginFormKeys(
  values: LoginFormValues,
): Partial<Record<'identifier' | 'password', TranslationKey>> {
  const errors: Partial<Record<'identifier' | 'password', TranslationKey>> = {};
  const identifier = values.identifier.trim();

  if (!identifier) {
    errors.identifier = 'validation.identifierRequired';
  } else if (identifier.includes('@') && !isValidEmailFormat(identifier)) {
    errors.identifier = 'validation.invalidEmail';
  }

  if (!values.password || values.password.trim().length === 0) {
    errors.password = 'validation.passwordRequired';
  }

  return errors;
}

export function validateGoogleTermsKey(acceptedTerms: boolean): TranslationKey | undefined {
  if (!acceptedTerms) {
    return 'validation.termsRequired';
  }
  return undefined;
}

export function validateLoginForm(values: LoginFormValues): LoginFormErrors {
  const errors: LoginFormErrors = {};
  const identifier = values.identifier.trim();

  if (!identifier) {
    errors.identifier = 'Username or email is required.';
  } else if (identifier.includes('@') && !isValidEmailFormat(identifier)) {
    errors.identifier = 'Enter a valid email address.';
  }

  if (!values.password || values.password.trim().length === 0) {
    errors.password = 'Password is required and cannot be only spaces.';
  }

  return errors;
}

export function validateGoogleTermsAcceptance(acceptedTerms: boolean): string | undefined {
  if (!acceptedTerms) {
    return 'Please agree to the Terms and Conditions and Privacy Policy before continuing with Google Sign-In.';
  }
  return undefined;
}

export function isValidCalendarDate(dateString: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString.trim());
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) return false;

  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

export function isFutureCalendarDate(dateString: string): boolean {
  if (!isValidCalendarDate(dateString)) return false;
  const [year, month, day] = dateString.split('-').map(Number);
  const candidate = new Date(year, month - 1, day);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return candidate.getTime() > today.getTime();
}

export function getPasswordStrength(password: string): PasswordStrengthResult {
  const checks: PasswordRuleChecks = {
    minLength: password.length >= PASSWORD_MIN_LENGTH,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9\s]/.test(password),
  };

  const passedCount = Object.values(checks).filter(Boolean).length;

  if (password.length === 0) {
    return { score: 0, label: 'Very Weak', checks };
  }
  if (passedCount <= 2) {
    return { score: 1, label: 'Weak', checks };
  }
  if (passedCount === 3) {
    return { score: 2, label: 'Fair', checks };
  }
  if (passedCount === 4) {
    return { score: 3, label: 'Good', checks };
  }
  return { score: 4, label: 'Strong', checks };
}

export function validatePasswordComplexity(password: string): string | undefined {
  if (!password || password.trim().length === 0) {
    return 'Password is required and cannot be only spaces.';
  }

  const { checks } = getPasswordStrength(password);
  if (!checks.minLength) {
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters long.`;
  }
  if (!checks.uppercase) {
    return 'Password must include at least one uppercase letter.';
  }
  if (!checks.lowercase) {
    return 'Password must include at least one lowercase letter.';
  }
  if (!checks.number) {
    return 'Password must include at least one number.';
  }
  if (!checks.special) {
    return 'Password must include at least one special character.';
  }

  return undefined;
}

export type RegisterErrorKeys = Partial<Record<keyof RegisterFormErrors, TranslationKey>>;

export function validatePasswordComplexityKey(password: string): TranslationKey | undefined {
  if (!password || password.trim().length === 0) {
    return 'validation.passwordRequired';
  }

  const { checks } = getPasswordStrength(password);
  if (!checks.minLength) return 'validation.passwordMinLength';
  if (!checks.uppercase) return 'validation.passwordUppercase';
  if (!checks.lowercase) return 'validation.passwordLowercase';
  if (!checks.number) return 'validation.passwordNumber';
  if (!checks.special) return 'validation.passwordSpecial';

  return undefined;
}

export function validateFullNameKey(rawName: string): TranslationKey | undefined {
  const trimmed = rawName.trim();
  if (!trimmed) {
    return 'validation.fullNameRequired';
  }
  if (trimmed.length < FULL_NAME_MIN_LENGTH) {
    return 'validation.fullNameMinLength';
  }
  if (trimmed.length > FULL_NAME_MAX_LENGTH) {
    return 'validation.fullNameMaxLength';
  }
  if (/\s{2,}/u.test(trimmed)) {
    return 'validation.fullNameConsecutiveSpaces';
  }
  if (/\p{N}/u.test(trimmed)) {
    return 'validation.fullNameNoNumbers';
  }
  if (!FULL_NAME_ALLOWED_REGEX.test(trimmed)) {
    return 'validation.fullNameInvalidChars';
  }
  return undefined;
}

export function validateFullName(rawName: string): string | undefined {
  const trimmed = rawName.trim();
  if (!trimmed) {
    return 'Full name is required.';
  }
  if (trimmed.length < FULL_NAME_MIN_LENGTH) {
    return `Full name must be at least ${FULL_NAME_MIN_LENGTH} characters.`;
  }
  if (trimmed.length > FULL_NAME_MAX_LENGTH) {
    return `Full name must be ${FULL_NAME_MAX_LENGTH} characters or fewer.`;
  }
  if (/\s{2,}/u.test(trimmed)) {
    return 'Full name cannot contain multiple consecutive spaces.';
  }
  if (/\p{N}/u.test(trimmed)) {
    return 'Full name must not contain numbers.';
  }
  if (!FULL_NAME_ALLOWED_REGEX.test(trimmed)) {
    return 'Full name may only contain letters, single spaces, hyphens, or apostrophes.';
  }
  return undefined;
}

export function validateRegisterFormKeys(values: RegisterFormValues): RegisterErrorKeys {
  const errors: RegisterErrorKeys = {};
  const fullNameKey = validateFullNameKey(values.fullName);

  if (fullNameKey) {
    errors.fullName = fullNameKey;
  }

  if (!values.stateId.trim()) {
    errors.stateId = 'validation.stateRequired';
  }

  if (!values.districtId.trim()) {
    errors.districtId = 'validation.districtRequired';
  }

  if (!values.qualification.trim()) {
    errors.qualification = 'validation.qualificationRequired';
  } else if (values.qualification === 'Other') {
    const custom = values.customQualification.trim();
    if (!custom) {
      errors.customQualification = 'validation.customQualificationRequired';
    } else if (custom.length > CUSTOM_QUALIFICATION_MAX_LENGTH) {
      errors.customQualification = 'validation.customQualificationMaxLength';
    }
  }

  if (!values.dateOfBirth.trim()) {
    errors.dateOfBirth = 'validation.dobRequired';
  } else if (!isValidCalendarDate(values.dateOfBirth)) {
    errors.dateOfBirth = 'validation.dobInvalid';
  } else if (isFutureCalendarDate(values.dateOfBirth)) {
    errors.dateOfBirth = 'validation.dobFuture';
  }

  if (!values.gender.trim()) {
    errors.gender = 'validation.genderRequired';
  }

  const normalizedEmail = normalizeEmail(values.email);
  if (!normalizedEmail) {
    errors.email = 'validation.emailRequired';
  } else if (!isValidEmailFormat(normalizedEmail)) {
    errors.email = 'validation.invalidEmail';
  }

  const passwordKey = validatePasswordComplexityKey(values.password);
  if (passwordKey) {
    errors.password = passwordKey;
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'validation.confirmPasswordRequired';
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'validation.passwordMismatch';
  }

  if (!values.acceptedTerms) {
    errors.acceptedTerms = 'validation.termsRequired';
  }

  return errors;
}

export function validateRegisterForm(values: RegisterFormValues): RegisterFormErrors {
  const errors: RegisterFormErrors = {};
  const fullNameError = validateFullName(values.fullName);

  if (fullNameError) {
    errors.fullName = fullNameError;
  }

  if (!values.stateId.trim()) {
    errors.stateId = 'Please select your state.';
  }

  if (!values.districtId.trim()) {
    errors.districtId = 'Please select your home district.';
  }

  if (!values.qualification.trim()) {
    errors.qualification = 'Please select your highest qualification.';
  } else if (values.qualification === 'Other') {
    const custom = values.customQualification.trim();
    if (!custom) {
      errors.customQualification = 'Please specify your qualification.';
    } else if (custom.length > CUSTOM_QUALIFICATION_MAX_LENGTH) {
      errors.customQualification = `Qualification must be ${CUSTOM_QUALIFICATION_MAX_LENGTH} characters or fewer.`;
    }
  }

  if (!values.dateOfBirth.trim()) {
    errors.dateOfBirth = 'Date of birth is required.';
  } else if (!isValidCalendarDate(values.dateOfBirth)) {
    errors.dateOfBirth = 'Please select a valid calendar date.';
  } else if (isFutureCalendarDate(values.dateOfBirth)) {
    errors.dateOfBirth = 'Date of birth cannot be in the future.';
  }

  if (!values.gender.trim()) {
    errors.gender = 'Please select a gender option.';
  }

  const normalizedEmail = normalizeEmail(values.email);
  if (!normalizedEmail) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmailFormat(normalizedEmail)) {
    errors.email = 'Enter a valid email address.';
  }

  const passwordError = validatePasswordComplexity(values.password);
  if (passwordError) {
    errors.password = passwordError;
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  if (!values.acceptedTerms) {
    errors.acceptedTerms = 'You must agree to the Terms and Conditions and Privacy Policy.';
  }

  return errors;
}

export function validateOtpDigitsKey(digits: readonly string[]): TranslationKey | undefined {
  if (digits.length !== 6 || digits.some((d) => !/^\d$/.test(d))) {
    return 'validation.otpIncomplete';
  }
  return undefined;
}

export function validateForgotPasswordFormKey(
  values: ForgotPasswordFormValues,
): TranslationKey | undefined {
  const normalizedEmail = normalizeEmail(values.email);

  if (!normalizedEmail) {
    return 'validation.registeredEmailRequired';
  }
  if (!isValidEmailFormat(normalizedEmail)) {
    return 'validation.invalidEmail';
  }

  return undefined;
}

export function validateForgotPasswordForm(values: ForgotPasswordFormValues): ForgotPasswordFormErrors {
  const errors: ForgotPasswordFormErrors = {};
  const normalizedEmail = normalizeEmail(values.email);

  if (!normalizedEmail) {
    errors.email = 'Registered email address is required.';
  } else if (!isValidEmailFormat(normalizedEmail)) {
    errors.email = 'Enter a valid email address.';
  }

  return errors;
}
