import { NextResponse } from 'next/server';
import { signIn, dbSelect } from '@/lib/supabase-rest';
import { isSameOriginRequest } from '@/lib/request-security';

const STAFF_ROLES = new Set([
  'counsellor','clinician','clinical_director','doctor','nurse','psychologist',
  'social_worker','case_manager','aftercare_coordinator','family_liaison','staff',
  'director','admissions','finance','administrator','manager','super_admin','hr',
  'procurement','inventory','project_manager','helpdesk','marketing','accountant',
  'field_service'
]);

function setSessionCookies(response, data) {
  const secure = process.env.NODE_ENV === 'production';
  response.cookies.set('lhg_access', data.access_token, {
    httpOnly: true, secure, sameSite: 'lax', path: '/', maxAge: data.expires_in || 3600
  });
  if (data.refresh_token) response.cookies.set('lhg_refresh', data.refresh_token, {
    httpOnly: true, secure, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 30
  });
  return response;
}

export async function POST(req) {
  if (!isSameOriginRequest(req)) return NextResponse.json({error:'Invalid request origin.'},{status:403});
  let form;
  try { form = await req.formData(); } catch {
    return NextResponse.redirect(new URL('/staff/login?error=1', req.url), 303);
  }
  const email = String(form.get('email') || '').trim().toLowerCase();
  const password = String(form.get('password') || '');
  try {
    const data = await signIn(email, password);
    if (!data?.user?.id || !data.access_token) throw new Error('Invalid authentication response');

    // Read the authenticated user's existing profile only. Staff login never provisions or changes roles.
    const profiles = await dbSelect(
      'profiles',
      `auth_user_id=eq.${encodeURIComponent(data.user.id)}&select=role,is_active`,
      data.access_token
    );
    const profile = profiles?.[0];
    if (!profile?.is_active || !STAFF_ROLES.has(profile.role)) {
      return NextResponse.redirect(new URL('/staff/login?error=1', req.url), 303);
    }

    const destination = profile.role === 'director' || ['administrator','manager','super_admin'].includes(profile.role)
      ? '/admin'
      : '/staff';
    const response = NextResponse.redirect(new URL(destination, req.url), 303);
    return setSessionCookies(response, data);
  } catch {
    return NextResponse.redirect(new URL('/staff/login?error=1', req.url), 303);
  }
}
