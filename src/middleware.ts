import { NextRequest, NextResponse } from 'next/server';
import { LOCALE_COOKIE_NAME } from './i18n/config';

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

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

  return NextResponse.next();
}

export const config = {
  matcher: ['/en', '/en/:path*', '/gu', '/gu/:path*'],
};
