import { ClerkProvider } from '@clerk/nextjs';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { ReactNode } from 'react';
import { QueryProvider } from '@/providers/query-provider';
import { ThemeProvider } from '@/providers/theme-provider';
import { UserThemeProvider } from '@/providers/user-theme-provider';
import '@/app/globals.css';
import { Toaster } from 'sonner';
import NextTopLoader from 'nextjs-toploader';

type PageProps = {
  children: ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function Layout({ children, params }: PageProps) {
  const { locale } = await params;
  const messages = await getMessages({ locale });

  return (
    <ClerkProvider>
      <NextTopLoader
        color="#00b8b8"
        initialPosition={0.08}
        crawlSpeed={200}
        height={3}
        crawl={true}
        showSpinner={false}
        easing="ease"
        speed={200}
        shadow="0 0 10px #00b8b8,0 0 5px #00b8b8"
      />
      <ThemeProvider
        attribute="class"
        defaultTheme="light"
        enableSystem
        storageKey="sat-theme"
        enableColorScheme
      >
        <QueryProvider>
          <UserThemeProvider>
            <Toaster richColors position="top-right" />
            <NextIntlClientProvider locale={locale} messages={messages}>
              {children}
            </NextIntlClientProvider>
          </UserThemeProvider>
        </QueryProvider>
      </ThemeProvider>
    </ClerkProvider>
  );
}
