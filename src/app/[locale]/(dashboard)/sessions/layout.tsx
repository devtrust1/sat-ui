import { ReactNode } from 'react';
import '@/app/globals.css';
import { SessionProvider } from '@/context/SessionContext';

type PageProps = {
  children: ReactNode;
};

export default async function Layout({ children }: PageProps) {
  return <SessionProvider> {children}</SessionProvider>;
}
