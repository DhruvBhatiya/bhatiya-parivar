import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { LOCALE_COOKIE_NAME } from './i18n/config';

const AUTH_PAGES = [
  '/admin/login',
  '/family/login',
  '/family/register',
  '/yuva-committee/login',
  '/yuva-committee/register',
  '/login',
  '/signup',
];

const PROTECTED_ADMIN_PREFIX = '/admin';
const PROTECTED_FAMILY_PREFIX = '/family/dashboard';
const PROTECTED_YUVA_PREFIX = '/yuva-committee/dashboard';
const PROTECTED_MEMBER_PREFIX = '/member';

function hasValidAdminCookieStructure(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 2 || !parts[0] || !parts[1]) return false;
  try {
    const base64 = parts[0].replace(/-/g, '+').replace(/_/g, '/');
    const json = JSON.parse(atob(base64)) as { role?: string; exp?: number };
    return json.role === 'admin' && typeof json.exp === 'number' && Date.now() < json.exp;
  } catch {
    return false;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // 1. Locale prefix rewrite (/en/* and /gu/*)
  if (pathname === '/en' || pathname.startsWith('/en/') || pathname === '/gu' || pathname.startsWith('/gu/')) {
    const locale = pathname.startsWith('/gu') ? 'gu' : 'en';
    const stripped = pathname.replace(/^\/(en|gu)/, '') || '/';
    const url = req.nextUrl.clone();
    url.pathname = stripped;

    const res = NextResponse.rewrite(url);
    res.cookies.set(LOCALE_COOKIE_NAME, locale, {
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
      sameSite: 'lax',
    });
    return res;
  }

  let response = NextResponse.next({
    request: { headers: req.headers },
  });

  // 2. Refresh Supabase SSR session if configured
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  let verifiedUser: { id: string; email_confirmed_at?: string | null; user_metadata?: Record<string, unknown> } | null = null;

  if (
    supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('your-project.supabase.co') &&
    !supabaseAnonKey.includes('your-anon-key')
  ) {
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return req.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => req.cookies.set(name, value));
          response = NextResponse.next({
            request: { headers: req.headers },
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    });

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user && user.email_confirmed_at) {
      verifiedUser = user;
    }
  }

  const hasAdminCookie = hasValidAdminCookieStructure(req.cookies.get('creator_admin_session')?.value);
  const hasMemberCookie = Boolean(req.cookies.get('yuva_member_session')?.value);

  const isAuthPage = AUTH_PAGES.some((p) => pathname === p);
  const isAdminLogin = pathname === '/admin/login';
  const isProtectedAdmin = pathname === PROTECTED_ADMIN_PREFIX || (pathname.startsWith(`${PROTECTED_ADMIN_PREFIX}/`) && !isAdminLogin);
  const isProtectedFamily = pathname.startsWith(PROTECTED_FAMILY_PREFIX);
  const isProtectedYuva = pathname.startsWith(PROTECTED_YUVA_PREFIX);
  const isProtectedMember = pathname.startsWith(PROTECTED_MEMBER_PREFIX);

  // 3. Prevent authenticated users from opening login/registration screens
  if (isAuthPage) {
    if (hasAdminCookie) {
      return NextResponse.redirect(new URL('/admin/dashboard', req.url));
    }
    if (verifiedUser) {
      const portalHint = verifiedUser.user_metadata?.portal_role as string | undefined;
      if (portalHint === 'YUVA_COMMITTEE_MEMBER') {
        return NextResponse.redirect(new URL('/yuva-committee/dashboard', req.url));
      }
      if (portalHint === 'FAMILY_MEMBER') {
        return NextResponse.redirect(new URL('/family/dashboard', req.url));
      }
    }
    if (hasMemberCookie && (pathname === '/login' || pathname === '/signup')) {
      return NextResponse.redirect(new URL('/member/dashboard', req.url));
    }
    return response;
  }

  // 4. Protect private routes from unauthenticated visitors
  if (isProtectedAdmin) {
    if (!hasAdminCookie && !verifiedUser) {
      const loginUrl = new URL('/admin/login', req.url);
      loginUrl.searchParams.set('reason', 'auth_required');
      return NextResponse.redirect(loginUrl);
    }
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  }

  if (isProtectedFamily) {
    if (!verifiedUser) {
      const loginUrl = new URL('/family/login', req.url);
      loginUrl.searchParams.set('reason', 'auth_required');
      return NextResponse.redirect(loginUrl);
    }
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  }

  if (isProtectedYuva) {
    if (!verifiedUser) {
      const loginUrl = new URL('/yuva-committee/login', req.url);
      loginUrl.searchParams.set('reason', 'auth_required');
      return NextResponse.redirect(loginUrl);
    }
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  }

  if (isProtectedMember) {
    if (!verifiedUser && !hasMemberCookie) {
      const loginUrl = new URL('/login', req.url);
      loginUrl.searchParams.set('reason', 'auth_required');
      return NextResponse.redirect(loginUrl);
    }
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  }

  return response;
}

export const config = {
  matcher: [
    '/en',
    '/en/:path*',
    '/gu',
    '/gu/:path*',
    '/admin',
    '/admin/:path*',
    '/family/:path*',
    '/yuva-committee/:path*',
    '/member/:path*',
    '/login',
    '/signup',
  ],
};
