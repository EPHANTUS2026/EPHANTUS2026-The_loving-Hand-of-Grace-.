import { NextResponse } from 'next/server';

export function middleware(req) {
  const pathname = req.nextUrl.pathname;

  // Login is intentionally public so provisioned staff can reach the sign-in form.
  // Only authenticated sessions may enter the protected staff workspace.
  if (pathname === '/staff/login' || pathname.startsWith('/staff/login/')) {
    return NextResponse.next();
  }

  const protectedPrefixes = ['/portal', '/family', '/staff', '/admin', '/graceflow'];
  if (
    protectedPrefixes.some((prefix) => pathname.startsWith(prefix)) &&
    !req.cookies.get('lhg_access')?.value
  ) {
    const destination = pathname.startsWith('/staff')
      ? '/staff/login'
      : '/login';
    return NextResponse.redirect(new URL(destination, req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/portal/:path*', '/family/:path*', '/staff/:path*', '/admin/:path*', '/graceflow/:path*'],
};
