'use client';

import React, { JSX, useEffect } from 'react';
import { Formik, Form } from 'formik';
import { useSignUp } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import { createSignUpSchema } from '@/lib/validationSchemas';
import { handleClerkErrors } from '@/lib/auth/clerkErrorMapper';
import { FormField } from '@/components/ui/form/FormField';
import { UserPlus } from 'lucide-react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import Link from 'next/link';
import { useLocalizedNavigation } from '@/hooks/useLocalizedNavigation';

interface SignUpFormValues {
  firstName: string;
  lastName: string;
  emailAddress: string;
  password: string;
}

export default function CustomSignUpPage(): JSX.Element {
  const { isLoaded, signUp } = useSignUp();
  const router = useRouter();
  const { getLocalizedPath } = useLocalizedNavigation();
  const t = useTranslations('auth');

  const initialValues: SignUpFormValues = {
    firstName: '',
    lastName: '',
    emailAddress: '',
    password: '',
  };

  // Add CAPTCHA div to DOM
  useEffect(() => {
    // Ensure CAPTCHA element exists
    if (!document.getElementById('clerk-captcha')) {
      const captchaDiv = document.createElement('div');
      captchaDiv.id = 'clerk-captcha';
      captchaDiv.setAttribute('data-cl-theme', 'auto');
      captchaDiv.setAttribute('data-cl-size', 'normal');
      captchaDiv.setAttribute('data-cl-language', 'auto');
      document.body.appendChild(captchaDiv);
    }

    // Cleanup
    return () => {
      const captchaDiv = document.getElementById('clerk-captcha');
      if (captchaDiv && captchaDiv.parentNode === document.body) {
        document.body.removeChild(captchaDiv);
      }
    };
  }, []);

  const handleSubmit = async (
    values: SignUpFormValues,
    { setSubmitting, setFieldError, setStatus }: any
  ) => {
    if (!isLoaded) return;

    try {
      // Clear previous errors
      setStatus(null);

      // Sanitize and validate inputs
      const sanitizedFirstName = values.firstName.replace(/[^a-zA-ZÀ-ÿ\s\-']/g, '').trim();
      const sanitizedLastName = values.lastName.replace(/[^a-zA-ZÀ-ÿ\s\-']/g, '').trim();
      const sanitizedEmail = values.emailAddress.trim().toLowerCase();
      const sanitizedPassword = values.password.trim();

      // Validate after sanitization
      if (!sanitizedFirstName) {
        setFieldError('firstName', 'First name is required');
        setSubmitting(false);
        return;
      }

      if (!sanitizedLastName) {
        setFieldError('lastName', 'Last name is required');
        setSubmitting(false);
        return;
      }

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

      await signUp.create({
        firstName: sanitizedFirstName,
        lastName: sanitizedLastName,
        emailAddress: sanitizedEmail,
        password: sanitizedPassword,
      });

      await signUp.prepareEmailAddressVerification({
        strategy: 'email_code',
      });

      // Store email in session storage for verify page
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('pendingVerificationEmail', sanitizedEmail);
      }

      // Show success toast
      toast.success(t('toast.signUpSuccess'));

      // Redirect to verify email page
      router.push(getLocalizedPath(`/verify-email?email=${encodeURIComponent(sanitizedEmail)}`));
    } catch (err: any) {
      console.error('Sign up error:', err);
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
      title={t('createAccountTitle')}
      subtitle={t('createAccountSubtitle')}
      icon={<UserPlus className="h-8 w-8 text-blue-600 dark:text-blue-400" />}
    >
      <Formik
        initialValues={initialValues}
        validationSchema={createSignUpSchema(t)}
        onSubmit={handleSubmit}
        validateOnChange={true}
        validateOnBlur={true}
      >
        {({ isSubmitting }) => (
          <Form className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <FormField
                name="firstName"
                label={t('firstNameLabel')}
                placeholder={t('firstNamePlaceholder')}
                required
                maxLength={50}
                preventLeadingSpace={true}
              />

              <FormField
                name="lastName"
                label={t('lastNameLabel')}
                placeholder={t('lastNamePlaceholder')}
                required
                maxLength={50}
                preventLeadingSpace={true}
              />
            </div>

            <FormField
              name="emailAddress"
              label={t('emailLabel')}
              type="email"
              placeholder={t('emailSignUpPlaceholder')}
              required
              maxLength={100}
              preventLeadingSpace={true}
            />

            <FormField
              name="password"
              label={t('passwordLabel')}
              showPasswordToggle
              placeholder={t('passwordCreatePlaceholder')}
              required
            ></FormField>

            {/* CAPTCHA will be rendered here by Clerk when needed */}
            <div id="clerk-captcha" className="flex justify-center"></div>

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
              {t('createAccountButton')}
            </Button>
          </Form>
        )}
      </Formik>

      <div className="mt-8 text-center">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {t('hasAccount')}{' '}
          <Link
            href={getLocalizedPath('/sign-in')}
            className="font-semibold text-blue-600 transition-colors hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
          >
            {t('signIn')}
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
