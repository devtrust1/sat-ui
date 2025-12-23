'use client';

import React, { JSX } from 'react';
import { Formik, Form } from 'formik';
import { useSignIn } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { createSignInSchema } from '@/lib/validationSchemas';
import { handleClerkErrors } from '@/lib/auth/clerkErrorMapper';
import { FormField } from '@/components/ui/form/FormField';
import { LogIn } from 'lucide-react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useLocalizedNavigation } from '@/hooks/useLocalizedNavigation';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import Link from 'next/link';
import { userApi } from '@/features/user/api/userApi';

interface SignInFormValues {
  emailAddress: string;
  password: string;
}

export default function CustomSignInPage(): JSX.Element {
  const { isLoaded, signIn, setActive } = useSignIn();
  const router = useRouter();
  const { getLocalizedPath } = useLocalizedNavigation();
  const t = useTranslations('auth');

  const initialValues: SignInFormValues = {
    emailAddress: '',
    password: '',
  };

  const handleSubmit = async (
    values: SignInFormValues,
    { setSubmitting, setFieldError, setStatus }: any
  ) => {
    if (!isLoaded) return;

    try {
      // Clear previous errors
      setStatus(null);

      // Trim and sanitize input
      const sanitizedEmail = values.emailAddress.trim().toLowerCase();
      const sanitizedPassword = values.password.trim();

      // Validate inputs are not empty after trimming
      if (!sanitizedEmail) {
        setFieldError('emailAddress', 'Email address is required');
        setSubmitting(false);
        return;
      }

      if (!sanitizedPassword) {
        setFieldError('password', 'Password is required');
        setSubmitting(false);
        return;
      }

      const result = await signIn.create({
        identifier: sanitizedEmail,
        password: sanitizedPassword,
      });

      if (result.status === 'complete') {
        await setActive({ session: result.createdSessionId });
        toast.success(t('toast.signInSuccess'));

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
        setStatus({
          type: 'error',
          message: t('toast.signInError'),
        });
      }
    } catch (err: any) {
      console.error('Sign in error:', err);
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
      title={t('signInTitle')}
      subtitle={t('signInSubtitle')}
      icon={<LogIn className="h-8 w-8 text-blue-600 dark:text-blue-400" />}
    >
      <Formik
        initialValues={initialValues}
        validationSchema={createSignInSchema(t)}
        onSubmit={handleSubmit}
        validateOnChange={true}
        validateOnBlur={true}
      >
        {({ isSubmitting }) => (
          <Form className="space-y-6">
            <FormField
              name="emailAddress"
              label={t('emailLabel')}
              type="email"
              placeholder={t('emailPlaceholder')}
              required
              preventLeadingSpace={true}
            />

            <div className="space-y-2">
              <FormField
                name="password"
                label={t('passwordLabel')}
                showPasswordToggle
                placeholder={t('passwordPlaceholder')}
                required
              />

              <div className="text-right">
                <Link
                  href={getLocalizedPath('/forgot-password')}
                  className="text-sm font-medium text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                >
                  {t('forgotPassword')}
                </Link>
              </div>
            </div>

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
              {t('signIn')}
            </Button>
          </Form>
        )}
      </Formik>

      <div className="mt-8 text-center">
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
