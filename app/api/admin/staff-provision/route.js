import { NextResponse } from 'next/server';
import { getSession } from '@/lib/supabase-rest';

const ALLOWED = new Set(['counsellor','clinician','admissions','finance','administrator','manager']);
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

async function adminRequest(path, method, body) {
  if (!SUPABASE_URL || !SERVICE_KEY) throw new Error('Server-side Supabase admin configuration is missing.');
  const response = await fetch(`${SUPABASE_URL}${path}`, {
    method, cache: 'no-store',
    headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=representation' },
    body: body ? JSON.stringify(body) : undefined
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) throw new Error(payload?.msg || payload?.message || payload?.error_description || 'Supabase admin request failed.');
  return payload;
}

export async function POST(request) {
  const session = await getSession();
  if (!session?.profile?.is_active || session.profile.role !== 'super_admin') {
    return NextResponse.json({ error: 'Super Admin access required.' }, { status: 403 });
  }
  let input;
  try { input = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 }); }
  const fullName = String(input.fullName || '').trim();
  const email = String(input.email || '').trim().toLowerCase();
  const role = String(input.role || '').trim();
  const jobTitle = String(input.jobTitle || '').trim();
  const department = String(input.department || '').trim();
  if (fullName.length < 2 || fullName.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 || !ALLOWED.has(role)) {
    return NextResponse.json({ error: 'Enter a valid name, email, and permitted staff role.' }, { status: 400 });
  }
  try {
    const invited = await adminRequest('/auth/v1/invite', 'POST', { email, data: { full_name: fullName } });
    const authId = invited?.id || invited?.user?.id;
    if (!authId) throw new Error('Invitation did not return a user ID; no profile was created.');
    const staff = await adminRequest('/rest/v1/staff', 'POST', {
      staff_code: `LHG-${Date.now().toString(36).toUpperCase()}`, full_name: fullName,
      job_title: jobTitle || null, department: department || null, active: true
    });
    const staffId = staff?.[0]?.id;
    if (!staffId) throw new Error('Staff record creation returned no ID. Contact the system administrator for reconciliation.');
    await adminRequest('/rest/v1/profiles', 'POST', {
      auth_user_id: authId, full_name: fullName, role, is_active: true, staff_id: staffId
    });
    return NextResponse.json({ ok: true, message: 'Staff invitation sent. The person must complete email-based account setup before signing in.' }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message || 'Staff provisioning failed. Check Supabase logs and reconcile any partial records before retrying.' }, { status: 500 });
  }
}
