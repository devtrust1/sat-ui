'use client';

import React, { JSX, useEffect, useState } from 'react';
import { Formik, Form } from 'formik';
import { useSignIn } from '@clerk/nextjs';
import { useRouter, useSearchParams } from 'next/navigation';
import { createResetPasswordSchema } from '@/lib/validationSchemas';
import { handleClerkErrors, validateOTPCode } from '@/lib/auth/clerkErrorMapper';
import { FormField } from '@/components/ui/form/FormField';
import { KeyRound, AlertCircle } from 'lucide-react';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import Link from 'next/link';
import { useLocalizedNavigation } from '@/hooks/useLocalizedNavigation';

interface ResetPasswordFormValues {
  code: string;
  password: string;
  confirmPassword: string;
}

export default function ResetPasswordPage(): JSX.Element {
  const { isLoaded, signIn, setActive } = useSignIn();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { getLocalizedPath } = useLocalizedNavigation();
  const t = useTranslations('auth');
  const [email, setEmail] = useState('');
  const [attemptCount, setAttemptCount] = useState(0);

  useEffect(() => {
    // Get email from URL params
    const emailParam = searchParams?.get('email');
    if (!emailParam) {
      // Redirect to forgot password if no email
      router.push(getLocalizedPath('/forgot-password'));
      return;
    }
    setEmail(emailParam);
  }, [searchParams, router, getLocalizedPath]);

  const initialValues: ResetPasswordFormValues = {
    code: '',
    password: '',
    confirmPassword: '',
  };

  const handleResetPasswordSubmit = async (
    values: ResetPasswordFormValues,
    { setSubmitting, setFieldError, setStatus }: any
  ) => {
    if (!isLoaded || !email) return;

    try {
      // Clear previous errors
      setStatus(null);

      // Sanitize inputs
      const sanitizedCode = values.code.trim();
      const sanitizedPassword = values.password.trim();

      // Validate OTP format
      const otpValidation = validateOTPCode(sanitizedCode);
      if (!otpValidation.isValid) {
        setFieldError('code', otpValidation.error);
        setSubmitting(false);
        return;
      }

      // Check attempt limit
      if (attemptCount >= 5) {
        toast.error(t('toast.tooManyAttempts'));
        setStatus({
          type: 'error',
          message: t('toast.tooManyAttempts'),
        });
        setSubmitting(false);
        return;
      }

      // Validate password is not empty
      if (!sanitizedPassword) {
        setFieldError('password', 'Password is required');
        setSubmitting(false);
        return;
      }

      const result = await signIn!.attemptFirstFactor({
        strategy: 'reset_password_email_code',
        code: sanitizedCode,
        password: sanitizedPassword,
      });

      if (result.status === 'complete') {
        await setActive({ session: result.createdSessionId });
        toast.success(t('toast.passwordResetSuccess'));
        router.push(getLocalizedPath('/home'));
      } else {
        setAttemptCount((prev) => prev + 1);
        toast.error(t('toast.passwordResetError'));
        setStatus({
          type: 'error',
          message: t('toast.passwordResetError'),
        });
      }
    } catch (err: any) {
      console.error('Reset password error:', err);
      setAttemptCount((prev) => prev + 1);

      // Handle OTP-specific errors
      if (err.errors && Array.isArray(err.errors)) {
        const otpError = err.errors.find(
          (error: any) =>
            error.code === 'form_code_incorrect' ||
            error.code === 'form_verification_code_incorrect' ||
            error.code === 'verification_failed' ||
            error.message?.toLowerCase().includes('incorrect')
        );

        if (otpError) {
          setFieldError('code', 'Incorrect OTP. Please try again.');
          setSubmitting(false);
          return;
        }
      }

      // Handle other errors
      handleClerkErrors(err, setFieldError, setStatus);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isLoaded || !email) {
    return <LoadingSpinner />;
  }

  return (
    <AuthLayout
      title={t('resetPasswordTitle')}
      subtitle={t('resetPasswordSubtitle', { email })}
      icon={<KeyRound className="h-8 w-8 text-blue-600 dark:text-blue-400" />}
    >
      <Formik
        initialValues={initialValues}
        validationSchema={createResetPasswordSchema(t)}
        onSubmit={handleResetPasswordSubmit}
        validateOnChange={true}
        validateOnBlur={true}
      >
        {({ isSubmitting }) => (
          <Form className="space-y-6">
            <div>
              <FormField
                name="code"
                label={t('verificationCodeLabel')}
                type="text"
                inputMode="numeric"
                placeholder={t('codePlaceholder')}
                required
                maxLength={6}
                preventLeadingSpace={true}
              />
              {/* Attempt Counter */}
              {attemptCount > 0 && attemptCount < 5 && (
                <div className="mt-2 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                  <AlertCircle className="h-3 w-3" />
                  {5 - attemptCount === 1
                    ? t('attemptsRemaining', { count: 5 - attemptCount })
                    : t('attemptsRemainingPlural', { count: 5 - attemptCount })}
                </div>
              )}
            </div>

            <FormField
              name="password"
              label={t('newPasswordLabel')}
              showPasswordToggle
              placeholder={t('newPasswordPlaceholder')}
              required
            />

            <FormField
              name="confirmPassword"
              label={t('confirmPasswordLabel')}
              showPasswordToggle
              placeholder={t('confirmPasswordPlaceholder')}
              required
            />

            {/* {status && (
              <div
                className={clsx(
                  'rounded-xl p-4 text-sm',
                  status.type === 'error'
                    ? 'border border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-900/50 dark:text-red-300'
                    : 'border border-green-200 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-900/50 dark:text-green-300'
                )}
              >
                {status.message}
              </div>
            )} */}

            <Button
              type="submit"
              loading={isSubmitting}
              disabled={isSubmitting || attemptCount >= 5}
              className="w-full"
            >
              {t('resetPasswordButton')}
            </Button>
          </Form>
        )}
      </Formik>

      <div className="mt-6 text-center">
        <Link
          href={getLocalizedPath('/forgot-password')}
          className="text-sm font-medium text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
        >
          {t('backToForgotPassword')}
        </Link>
      </div>
    </AuthLayout>
  );
}
