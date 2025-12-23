import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/lib/i18n.ts');

/** @type {import('next').NextConfig} */
const nextConfig: NextConfig = {
  reactStrictMode: process.env.NODE_ENV === 'development',
  async redirects() {
    return [
      {
        source: '/',
        destination: '/en/sign-in',
        permanent: false,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/:locale/images/:path*',
        destination: '/images/:path*',
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: '**',
      },
    ],
  },
};

export default withNextIntl(nextConfig);
