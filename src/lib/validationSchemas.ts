import * as Yup from 'yup';

/**
 * Validates that a string contains only alphabetic characters
 * Allows: letters, spaces, hyphens, apostrophes, and international characters
 */
const alphabeticOnly = (value: string | undefined): boolean => {
  if (!value) return true;
  return /^[a-zA-ZÀ-ÿ\s\-']+$/.test(value);
};

/**
 * Validates that a string is not just whitespace
 */
const notOnlyWhitespace = (value: string | undefined): boolean => {
  if (!value) return true;
  return value.trim().length > 0;
};

/**
 * Type for the translation function
 */
type TranslateFn = (key: string) => string;

/**
 * Sign-Up Schema with comprehensive validation
 * Prevents whitespace-only entries and validates all fields
 */
export const createSignUpSchema = (t: TranslateFn) =>
  Yup.object().shape({
    firstName: Yup.string()
      .transform((value) => value?.trim()) // Auto-trim
      .test('not-whitespace', t('validation.firstNameWhitespace'), notOnlyWhitespace)
      .min(2, t('validation.firstNameMin'))
      .max(50, t('validation.firstNameMax'))
      .test('alphabetic', t('validation.firstNameAlphabetic'), alphabeticOnly)
      .required(t('validation.firstNameRequired')),

    lastName: Yup.string()
      .transform((value) => value?.trim()) // Auto-trim
      .test('not-whitespace', t('validation.lastNameWhitespace'), notOnlyWhitespace)
      .min(2, t('validation.lastNameMin'))
      .max(50, t('validation.lastNameMax'))
      .test('alphabetic', t('validation.lastNameAlphabetic'), alphabeticOnly)
      .required(t('validation.lastNameRequired')),

    emailAddress: Yup.string()
      .transform((value) => value?.trim().toLowerCase()) // Auto-trim and lowercase
      .test('not-whitespace', t('validation.emailWhitespace'), notOnlyWhitespace)
      .max(100, t('validation.emailMax'))
      .email(t('validation.emailInvalid'))
      .test('valid-domain', t('validation.emailInvalid'), (value) => {
        if (!value) return false;

        // Strict email validation regex
        const emailRegex =
          /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
        if (!emailRegex.test(value)) return false;

        // Validate domain structure
        const parts = value.split('@');
        if (parts.length !== 2) return false;

        const domain = parts[1];
        const domainParts = domain.split('.');

        // Domain must have at least one dot and TLD must be at least 2 chars
        if (domainParts.length < 2 || domainParts[domainParts.length - 1].length < 2) {
          return false;
        }

        return true;
      })
      .required(t('validation.emailRequired')),

    password: Yup.string()
      .test('no-leading-trailing-space', t('validation.passwordNoSpaces'), (value) => {
        if (!value) return true;
        return value === value.trim();
      })
      .min(8, t('validation.passwordMin'))
      .max(128, t('validation.passwordMax'))
      .matches(/[A-Z]/, t('validation.passwordUppercase'))
      .matches(/[a-z]/, t('validation.passwordLowercase'))
      .matches(/\d/, t('validation.passwordNumber'))
      .matches(/[!@#$%^&*(),.?":{}|<>]/, t('validation.passwordSpecial'))
      .required(t('validation.passwordRequired')),
  });

/**
 * Sign-In Schema with validation
 */
export const createSignInSchema = (t: TranslateFn) =>
  Yup.object().shape({
    emailAddress: Yup.string()
      .transform((value) => value?.trim().toLowerCase()) // Auto-trim and lowercase
      .test('not-whitespace', t('validation.emailWhitespace'), notOnlyWhitespace)
      .email(t('validation.emailInvalid'))
      .required(t('validation.emailRequired')),

    password: Yup.string()
      .test('not-whitespace', t('validation.passwordWhitespace'), notOnlyWhitespace)
      .required(t('validation.passwordRequired')),
  });

/**
 * OTP Verification Schema
 */
export const createOtpSchema = (t: TranslateFn) =>
  Yup.object().shape({
    code: Yup.string()
      .transform((value) => value?.trim()) // Auto-trim
      .matches(/^\d{6}$/, t('validation.codeInvalid'))
      .required(t('validation.codeRequired')),
  });

/**
 * Reset Password Schema
 */
export const createResetPasswordSchema = (t: TranslateFn) =>
  Yup.object().shape({
    code: Yup.string()
      .transform((value) => value?.trim())
      .test('not-whitespace', t('validation.codeWhitespace'), (value) => {
        if (!value) return true;
        return value.trim().length > 0;
      })
      .matches(/^\d{6}$/, t('validation.codeInvalid'))
      .required(t('validation.codeRequired')),
    password: Yup.string()
      .test('no-leading-trailing-space', t('validation.passwordNoSpaces'), (value) => {
        if (!value) return true;
        return value === value.trim();
      })
      .min(8, t('validation.passwordMin'))
      .max(128, t('validation.passwordMax'))
      .matches(/[A-Z]/, t('validation.passwordUppercase'))
      .matches(/[a-z]/, t('validation.passwordLowercase'))
      .matches(/\d/, t('validation.passwordNumber'))
      .matches(/[!@#$%^&*(),.?":{}|<>]/, t('validation.passwordSpecial'))
      .required(t('validation.passwordRequired')),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref('password')], t('validation.passwordsMatch'))
      .required(t('validation.confirmPasswordRequired')),
  });

/**
 * Forgot Password Schema
 */
export const createForgotPasswordSchema = (t: TranslateFn) =>
  Yup.object().shape({
    emailAddress: Yup.string()
      .transform((value) => value?.trim().toLowerCase())
      .test('not-whitespace', t('validation.emailWhitespace'), (value) => {
        if (!value) return true;
        return value.trim().length > 0;
      })
      .email(t('validation.emailInvalid'))
      .required(t('validation.emailRequired')),
  });

// Password requirements for UI display
export const passwordRequirements = [
  {
    id: 'minLength',
    label: 'Minimum 8 characters',
    test: (password: string) => password.length >= 8,
  },
  {
    id: 'uppercase',
    label: 'At least one uppercase letter',
    test: (password: string) => /[A-Z]/.test(password),
  },
  {
    id: 'lowercase',
    label: 'At least one lowercase letter',
    test: (password: string) => /[a-z]/.test(password),
  },
  {
    id: 'number',
    label: 'At least one number',
    test: (password: string) => /\d/.test(password),
  },
  {
    id: 'symbol',
    label: 'At least one symbol',
    test: (password: string) => /[!@#$%^&*(),.?":{}|<>]/.test(password),
  },
] as const;
