'use client';

import React, { JSX, useState, useEffect } from 'react';
import { useSignUp } from '@clerk/nextjs';
import { useRouter, useSearchParams } from 'next/navigation';
import { validateOTPCode, mapClerkError } from '@/lib/auth/clerkErrorMapper';
import { Mail, CheckCircle, AlertCircle } from 'lucide-react';
import { clsx } from 'clsx';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { useLocalizedNavigation } from '@/hooks/useLocalizedNavigation';
import { userApi } from '@/features/user/api/userApi';

export default function VerifyEmailPage(): JSX.Element {
  const { isLoaded, signUp, setActive } = useSignUp();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { getLocalizedPath } = useLocalizedNavigation();
  const t = useTranslations('auth');

  const [verificationCode, setVerificationCode] = useState('');
  const [verificationError, setVerificationError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [attemptCount, setAttemptCount] = useState(0);
  const [email, setEmail] = useState('');

  useEffect(() => {
    // Get email from URL or session storage
    const emailFromUrl = searchParams?.get('email');
    const emailFromStorage =
      typeof window !== 'undefined' ? sessionStorage.getItem('pendingVerificationEmail') : null;

    const userEmail = emailFromUrl || emailFromStorage || '';
    setEmail(userEmail);

    // If no email and no pending verification, redirect to sign-up
    if (!userEmail && isLoaded && (!signUp || signUp.status !== 'missing_requirements')) {
      router.push(getLocalizedPath('/sign-up'));
    }
  }, [searchParams, isLoaded, signUp, router, getLocalizedPath]);

  const handleVerificationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isLoaded || !signUp) return;

    // Validate OTP format
    const validation = validateOTPCode(verificationCode);
    if (!validation.isValid) {
      setVerificationError(validation.error || 'Invalid OTP');
      return;
    }

    // Check if too many attempts
    if (attemptCount >= 5) {
      const errorMsg = t('toast.tooManyAttempts');
      setVerificationError(errorMsg);
      toast.error(errorMsg);
      return;
    }

    setIsVerifying(true);
    setVerificationError('');

    try {
      const completeSignUp = await signUp.attemptEmailAddressVerification({
        code: verificationCode.trim(),
      });

      if (completeSignUp.status === 'complete') {
        // Clear session storage
        if (typeof window !== 'undefined') {
          sessionStorage.removeItem('pendingVerificationEmail');
        }

        toast.success(t('toast.verifyEmailSuccess'));
        await setActive({ session: completeSignUp.createdSessionId });

        // Fetch user data to get preferred language before redirecting
        try {
          const userData = await userApi.getCurrentUser();
          const preferredLang = userData?.preferredLang || 'en';
          router.push(`/${preferredLang}/home`);
        } catch {
          // Fallback to English if user data fetch fails
          router.push('/en/home');
        }
      } else {
        setAttemptCount((prev) => prev + 1);
        const errorMsg = t('toast.verifyEmailError');
        setVerificationError(errorMsg);
      }
    } catch (err: any) {
      console.error('Verification error:', err);
      setAttemptCount((prev) => prev + 1);

      if (err.errors && Array.isArray(err.errors)) {
        const error = err.errors[0];
        const errorMsg = mapClerkError(error);
        setVerificationError(errorMsg);
      } else {
        const errorMsg = t('toast.verifyEmailError');
        setVerificationError(errorMsg);
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResendCode = async () => {
    if (!isLoaded || !signUp) return;

    try {
      setVerificationError('');
      setAttemptCount(0); // Reset attempt count on resend

      await signUp.prepareEmailAddressVerification({
        strategy: 'email_code',
      });

      setVerificationError('');
      // Show success message
      const successMsg = t('newCodeSent');
      toast.success(successMsg);
      setVerificationError(successMsg);
      setTimeout(() => {
        if (verificationError === successMsg) {
          setVerificationError('');
        }
      }, 3000);
    } catch (err: any) {
      console.error('Resend error:', err);
      if (err.errors && Array.isArray(err.errors)) {
        const errorMsg = mapClerkError(err.errors[0]);
        setVerificationError(errorMsg);
        toast.error(errorMsg);
      } else {
        const errorMsg = t('toast.resetCodeError');
        setVerificationError(errorMsg);
        toast.error(errorMsg);
      }
    }
  };

  if (!isLoaded) {
    return <LoadingSpinner />;
  }

  const isSuccess = verificationError === t('newCodeSent');
  const maskedEmail = email
    ? email.replace(/(.{2})(.*)(@.*)/, (_, p1, p2, p3) => p1 + '*'.repeat(p2.length) + p3)
    : '';

  return (
    <AuthLayout
      title={t('checkEmailTitle')}
      subtitle={t('checkEmailSubtitle', { email: maskedEmail || email })}
      icon={<Mail className="h-8 w-8 text-blue-600" />}
    >
      <form onSubmit={handleVerificationSubmit} className="space-y-6">
        <div>
          <label
            htmlFor="verificationCode"
            className="mb-2 block text-sm font-semibold text-gray-700"
          >
            {t('verificationCodeLabel')} <span className="text-red-500">*</span>
          </label>
          <input
            id="verificationCode"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={verificationCode}
            onChange={(e) => {
              const value = e.target.value.replace(/\D/g, '');
              setVerificationCode(value);
              setVerificationError('');
            }}
            className={clsx(
              'w-full rounded-xl border px-4 py-3 transition-all duration-200',
              'focus:border-transparent focus:ring-2 focus:ring-blue-500/20 focus:outline-none',
              'text-center font-mono text-lg tracking-wider',
              verificationError && !isSuccess
                ? 'border-red-500 bg-red-50 text-red-900 dark:bg-red-900/20 dark:text-red-100'
                : 'border-gray-200 text-gray-900 dark:text-gray-100'
            )}
            placeholder={t('codePlaceholder')}
            maxLength={6}
            required
            autoComplete="one-time-code"
            autoFocus
          />

          {/* Error or Success Message */}
          {verificationError && (
            <div
              className={clsx(
                'mt-2 flex items-center gap-2 text-sm',
                isSuccess ? 'text-green-600' : 'text-red-600'
              )}
            >
              {isSuccess ? (
                <CheckCircle className="h-4 w-4" />
              ) : (
                <AlertCircle className="h-4 w-4" />
              )}
              {verificationError}
            </div>
          )}

          {/* Attempt Counter */}
          {attemptCount > 0 && attemptCount < 5 && (
            <div className="mt-2 text-xs text-gray-500">
              {5 - attemptCount === 1
                ? t('attemptsRemaining', { count: 5 - attemptCount })
                : t('attemptsRemainingPlural', { count: 5 - attemptCount })}
            </div>
          )}
        </div>

        <Button
          type="submit"
          disabled={isVerifying || verificationCode.length !== 6 || attemptCount >= 5}
          loading={isVerifying}
          className="w-full text-white"
        >
          {!isVerifying && <CheckCircle className="h-5 w-5" />}
          {t('verifyAccountButton')}
        </Button>

        {/* Resend Code Button */}
        <div className="text-center">
          <button
            type="button"
            onClick={handleResendCode}
            className="text-sm font-medium text-blue-600 transition-colors hover:text-blue-700 disabled:text-gray-400"
            disabled={isVerifying}
          >
            {t('resendCode')}
          </button>
        </div>

        {/* Back to Sign Up */}
        <div className="text-center">
          <button
            type="button"
            onClick={() => {
              if (typeof window !== 'undefined') {
                sessionStorage.removeItem('pendingVerificationEmail');
              }
              router.push(getLocalizedPath('/sign-up'));
            }}
            className="text-sm text-gray-600 transition-colors hover:text-gray-900"
          >
            {t('backToSignUp')}
          </button>
        </div>
      </form>
    </AuthLayout>
  );
}
