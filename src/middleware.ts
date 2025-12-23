import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';

const handleI18nRouting = createMiddleware({
  locales: ['en', 'es', 'hi', 'zh'],
  defaultLocale: 'en',
  localePrefix: 'always',
});

const isPublicRoute = createRouteMatcher([
  '/(.*)/sign-in(.*)',
  '/(.*)/sign-up(.*)',
  '/(.*)/forgot-password(.*)',
  '/(.*)/reset-password(.*)',
  '/',
]);

const isAdminRoute = createRouteMatcher(['/(.*)/admin(.*)']);

const isStudentRoute = createRouteMatcher([
  '/(.*)/home(.*)',
  '/(.*)/whiteboard(.*)',
  '/(.*)/memory(.*)',
  '/(.*)/bookmarks(.*)',
  '/(.*)/progress(.*)',
  '/(.*)/sessions(.*)',
  '/(.*)/settings(.*)',
]);

const isProtectedRoute = createRouteMatcher([
  '/(.*)/home(.*)',
  '/(.*)/whiteboard(.*)',
  '/(.*)/memory(.*)',
  '/(.*)/bookmarks(.*)',
  '/(.*)/progress(.*)',
  '/(.*)/sessions(.*)',
  '/(.*)/settings(.*)',
  '/(.*)/admin(.*)',
]);

export default clerkMiddleware(async (auth, req: NextRequest) => {
  const locale = req.nextUrl.pathname.split('/')[1] || 'en';

  // Protect routes that are not public - redirect to sign-in if not authenticated
  if (isProtectedRoute(req) && !isPublicRoute(req)) {
    await auth.protect();
  }

  // Get auth info after protection check
  const { userId, sessionClaims } = await auth();

  // Role-based redirects (only after authentication)
  if (userId && sessionClaims) {
    // Get user role from public metadata
    const userRole = (sessionClaims.public_metadata as any)?.role || 'STUDENT';

    // Redirect students trying to access admin routes
    if (isAdminRoute(req) && userRole !== 'ADMIN') {
      const url = new URL(`/${locale}/home`, req.url);
      return NextResponse.redirect(url);
    }

    // Redirect admins trying to access student routes (optional - remove if admins should access both)
    if (isStudentRoute(req) && userRole === 'ADMIN') {
      const url = new URL(`/${locale}/admin`, req.url);
      return NextResponse.redirect(url);
    }

    // Redirect authenticated users from auth routes to their dashboard
    const pathname = req.nextUrl.pathname;
    const isAuthRoute =
      pathname === `/${locale}` ||
      pathname === `/${locale}/` ||
      pathname.startsWith(`/${locale}/sign-in`) ||
      pathname.startsWith(`/${locale}/sign-up`) ||
      pathname.startsWith(`/${locale}/forgot-password`) ||
      pathname.startsWith(`/${locale}/reset-password`);

    if (isAuthRoute) {
      const dashboardUrl = userRole === 'ADMIN' ? `/${locale}/admin` : `/${locale}/home`;
      const url = new URL(dashboardUrl, req.url);
      return NextResponse.redirect(url);
    }
  }

  return handleI18nRouting(req);
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};
