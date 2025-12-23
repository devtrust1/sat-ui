/**
 * Clerk Error Mapper
 * Maps Clerk error codes to user-friendly messages following best practices
 */

export interface ClerkError {
  code: string;
  message: string;
  longMessage?: string;
  meta?: {
    paramName?: string;
  };
}

export interface MappedError {
  field: string | null;
  message: string;
}

/**
 * Comprehensive error message mappings for all Clerk error codes
 */
const ERROR_MESSAGES: Record<string, string> = {
  // ========== SIGN-UP ERRORS ==========
  form_identifier_exists: 'An account with this email already exists.',
  form_param_format_invalid: 'Please enter valid information.',
  form_password_pwned:
    'This password has been found in a data breach. Please choose a different password.',
  form_password_length_too_short: 'Password must be at least 8 characters.',
  form_password_not_strong_enough:
    'Password must include uppercase, lowercase, number, and special character.',
  form_password_validation_failed:
    'Password must include uppercase, lowercase, number, and special character.',
  form_password_size_in_bytes_exceeded: 'Password is too long. Please use a shorter password.',
  form_username_invalid_length: 'Username must be between 4 and 64 characters.',
  form_username_invalid_character:
    'Username contains invalid characters. Use only letters, numbers, and underscores.',
  form_email_address_invalid: 'Please enter a valid email address.',
  form_param_nil: 'This field is required.',
  form_param_missing: 'This field is required.',
  form_param_value_invalid: 'Please enter a valid value.',

  // ========== SIGN-IN ERRORS ==========
  form_identifier_not_found: 'Email or password is incorrect.',
  form_password_incorrect: 'Email or password is incorrect.',
  form_password_not_correct: 'Email or password is incorrect.',
  session_exists: 'You are already signed in.',
  user_locked: 'Your account has been locked. Please contact support.',
  user_suspended: 'Your account has been suspended. Please contact support.',

  // ========== PASSWORD RESET ERRORS ==========
  identifier_not_found: 'No account found with this email address.',
  resource_not_found: 'No account found with this email address.',

  // ========== VERIFICATION/OTP ERRORS ==========
  verification_expired: 'OTP is invalid or expired. Please request a new code.',
  verification_failed: 'Incorrect OTP. Please try again.',
  form_code_incorrect: 'Incorrect OTP. Please try again.',
  form_verification_code_incorrect: 'Incorrect OTP. Please try again.',
  verification_already_verified: 'This email has already been verified.',
  form_identifier_not_verified: 'Please verify your email address before signing in.',
  too_many_attempts: 'Too many OTP attempts. Please request a new code.',
  rate_limit_exceeded: 'Too many attempts. Please try again later.',

  // ========== AUTHORIZATION ERRORS ==========
  authorization_invalid: 'Session expired. Please sign in again.',
  client_uat_without_org_permission: 'You do not have permission to access this organization.',
  external_account_missing: 'Unable to complete registration. Please try again later.',
  external_account_email_address_verification_required:
    'Please verify your email address to continue.',
  form_conditional_param_value_disallowed: 'This action is not allowed.',

  // ========== CAPTCHA ERRORS ==========
  captcha_invalid: 'CAPTCHA verification failed. Please try again.',
  captcha_unavailable: 'CAPTCHA is currently unavailable. Please try again later.',

  // ========== NETWORK/SERVER ERRORS ==========
  network_error: 'Network error. Please check your connection and try again.',
  server_error: 'Unable to complete request. Please try again later.',
};

/**
 * Field name mappings from Clerk parameter names to form field names
 */
const FIELD_MAPPINGS: Record<string, string> = {
  email_address: 'emailAddress',
  first_name: 'firstName',
  last_name: 'lastName',
  password: 'password',
  identifier: 'emailAddress',
  code: 'verificationCode',
  verification_code: 'verificationCode',
  username: 'username',
};

/**
 * Maps a Clerk error to a user-friendly message
 */
export function mapClerkError(error: ClerkError): string {
  // 1. Check for exact code match
  if (error.code && ERROR_MESSAGES[error.code]) {
    return ERROR_MESSAGES[error.code];
  }

  // 2. Pattern matching on error messages (case-insensitive)
  const msg = (error.message || '').toLowerCase();
  const longMsg = (error.longMessage || '').toLowerCase();
  const combined = `${msg} ${longMsg}`;

  // Password patterns
  if (combined.includes('password')) {
    if (combined.includes('weak') || combined.includes('strong')) {
      return 'Password must include uppercase, lowercase, number, and special character.';
    }
    if (combined.includes('short') || combined.includes('8 characters')) {
      return 'Password must be at least 8 characters.';
    }
    if (combined.includes('pwned') || combined.includes('breach')) {
      return 'This password has been found in a data breach. Please choose a different password.';
    }
  }

  // Account not found patterns (for forgot password)
  if (
    combined.includes("couldn't find") ||
    combined.includes('could not find') ||
    (combined.includes('not found') && combined.includes('account'))
  ) {
    return 'No account found with this email address.';
  }

  // Email patterns
  if (combined.includes('email')) {
    if (combined.includes('invalid') || combined.includes('format')) {
      return 'Please enter a valid email address.';
    }
    if (combined.includes('exists') || combined.includes('taken')) {
      return 'An account with this email already exists.';
    }
    if (combined.includes('verify') || combined.includes('verification')) {
      return 'Please verify your email address before signing in.';
    }
  }

  // Verification/OTP patterns
  if (combined.includes('verification') || combined.includes('code') || combined.includes('otp')) {
    if (combined.includes('expired')) {
      return 'OTP is invalid or expired. Please request a new code.';
    }
    if (
      combined.includes('incorrect') ||
      combined.includes('invalid') ||
      combined.includes('wrong')
    ) {
      return 'Incorrect OTP. Please try again.';
    }
  }

  // Account status patterns
  if (
    combined.includes('locked') ||
    combined.includes('suspended') ||
    combined.includes('banned')
  ) {
    return 'Your account has been locked. Please contact support.';
  }

  // Rate limiting patterns
  if (
    combined.includes('too many') ||
    combined.includes('rate limit') ||
    combined.includes('attempts')
  ) {
    return 'Too many attempts. Please try again later.';
  }

  // 3. Fallback to long message or original message
  return error.longMessage || error.message || 'An error occurred. Please try again.';
}

/**
 * Extracts field name and message from Clerk error
 */
export function getFieldError(error: ClerkError): MappedError {
  const message = mapClerkError(error);
  const paramName = error.meta?.paramName;
  const field = paramName ? FIELD_MAPPINGS[paramName] || paramName : null;

  return { field, message };
}

/**
 * Handles Clerk errors and sets appropriate field/form errors
 * Following best practices for error handling
 */
export function handleClerkErrors(
  err: any,
  setFieldError: (field: string, message: string) => void,
  setStatus: (status: { type: 'error' | 'success'; message: string }) => void
): void {
  // Handle non-Clerk errors
  if (!err.errors || !Array.isArray(err.errors)) {
    console.error('Auth error:', err);
    setStatus({
      type: 'error',
      message: 'An error occurred. Please try again later.',
    });
    return;
  }

  // Handle Clerk errors array
  const errors = err.errors as ClerkError[];
  let generalErrorSet = false;

  errors.forEach((error) => {
    const { field, message } = getFieldError(error);

    if (field) {
      // Field-specific error
      setFieldError(field, message);
    } else {
      // General form error
      setStatus({ type: 'error', message });
      generalErrorSet = true;
    }
  });

  // If no general error was set, use the first error
  if (!generalErrorSet && errors.length > 0) {
    const firstError = errors[0];
    setStatus({ type: 'error', message: mapClerkError(firstError) });
  }
}

/**
 * Validates OTP code format
 */
export function validateOTPCode(code: string): { isValid: boolean; error?: string } {
  const trimmed = code.trim();

  if (!trimmed) {
    return { isValid: false, error: 'OTP is required.' };
  }

  if (trimmed.length !== 6) {
    return { isValid: false, error: 'OTP must be 6 digits.' };
  }

  if (!/^\d{6}$/.test(trimmed)) {
    return { isValid: false, error: 'OTP must contain only numbers.' };
  }

  return { isValid: true };
}
