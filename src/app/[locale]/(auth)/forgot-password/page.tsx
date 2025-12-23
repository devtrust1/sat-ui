'use client';

import React, { JSX } from 'react';
import { Formik, Form } from 'formik';
import { useSignIn } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { createForgotPasswordSchema } from '@/lib/validationSchemas';
import { handleClerkErrors } from '@/lib/auth/clerkErrorMapper';
import { FormField } from '@/components/ui/form/FormField';
import { Mail } from 'lucide-react';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import Link from 'next/link';
import { useLocalizedNavigation } from '@/hooks/useLocalizedNavigation';

interface ForgotPasswordFormValues {
  emailAddress: string;
}

export default function ForgotPasswordPage(): JSX.Element {
  const { isLoaded, signIn } = useSignIn();
  const router = useRouter();
  const { getLocalizedPath } = useLocalizedNavigation();
  const t = useTranslations('auth');

  const initialValues: ForgotPasswordFormValues = {
    emailAddress: '',
  };

  const handleForgotPasswordSubmit = async (
    values: ForgotPasswordFormValues,
    { setSubmitting, setFieldError, setStatus }: any
  ) => {
    if (!isLoaded) return;

    try {
      // Clear previous errors
      setStatus(null);

      // Sanitize email
      const sanitizedEmail = values.emailAddress.trim().toLowerCase();

      // Validate email is not empty after trimming
      if (!sanitizedEmail) {
        setFieldError('emailAddress', 'Email address is required');
        setSubmitting(false);
        return;
      }

      // Send reset code email via Clerk
      await signIn!.create({
        strategy: 'reset_password_email_code',
        identifier: sanitizedEmail,
      });

      // Show success toast
      toast.success(t('toast.resetCodeSent'));

      // Redirect to reset password page with email as query param
      router.push(getLocalizedPath(`/reset-password?email=${encodeURIComponent(sanitizedEmail)}`));
    } catch (err: any) {
      console.error('Forgot password error:', err);

      // Handle "account not found" specifically for forgot password
      if (err.errors && Array.isArray(err.errors)) {
        const accountNotFoundError = err.errors.find(
          (error: any) =>
            error.code === 'form_identifier_not_found' ||
            error.message?.toLowerCase().includes("couldn't find") ||
            error.message?.toLowerCase().includes('not found')
        );

        if (accountNotFoundError) {
          setFieldError('emailAddress', 'No account found with this email address.');
          setSubmitting(false);
          return;
        }
      }

      handleClerkErrors(err, setFieldError, setStatus);
    } finally {
      setSubmitting(false);
    }
  };

  if (!isLoaded) {
    return <LoadingSpinner />;
  }

  return (
    <AuthLayout
      title={t('forgotPasswordTitle')}
      subtitle={t('forgotPasswordSubtitle')}
      icon={<Mail className="h-8 w-8 text-blue-600 dark:text-blue-400" />}
    >
      <Formik
        initialValues={initialValues}
        validationSchema={createForgotPasswordSchema(t)}
        onSubmit={handleForgotPasswordSubmit}
        validateOnChange={true}
        validateOnBlur={true}
      >
        {({ isSubmitting }) => (
          <Form className="space-y-6">
            <FormField
              name="emailAddress"
              label={t('emailLabel')}
              type="email"
              placeholder={t('emailAddressPlaceholder')}
              required
              preventLeadingSpace={true}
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

            <Button type="submit" loading={isSubmitting} className="w-full">
              {t('sendResetCodeButton')}
            </Button>
          </Form>
        )}
      </Formik>

      <div className="mt-8 space-y-2 text-center">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {t('rememberPassword')}{' '}
          <Link
            href={getLocalizedPath('/sign-in')}
            className="font-semibold text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
          >
            {t('signIn')}
          </Link>
        </p>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {t('noAccount')}{' '}
          <Link
            href={getLocalizedPath('/sign-up')}
            className="font-semibold text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
          >
            {t('signUp')}
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
