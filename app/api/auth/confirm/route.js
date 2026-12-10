import { NextResponse } from 'next/server';

/**
 * Supabase's hosted email-confirmation endpoint verifies the email token first,
 * then redirects here using the configured redirect_to URL. This callback must
 * live on the permanent site host (not a short-lived Vercel preview).
 */
export function GET(req) {
  const url = new URL(req.url);
  // Never trust or forward an arbitrary user-provided redirect destination.
  const destination = new URL('/login?email_confirmed=1', req.url);
  if (url.searchParams.has('error') || url.searchParams.has('error_description')) {
    destination.searchParams.set('confirm_error', '1');
  }
  return NextResponse.redirect(destination, 303);
}
