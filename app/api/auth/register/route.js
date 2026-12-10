import { NextResponse } from 'next/server';
import { signUp } from '@/lib/supabase-rest';
import { isSameOriginRequest } from '@/lib/request-security';

const emailPattern=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export async function POST(req){
  if (!isSameOriginRequest(req)) return NextResponse.json({error:'Invalid request origin.'},{status:403});
  let form;
  try { form=await req.formData(); } catch { return NextResponse.json({error:'Invalid registration request.'},{status:400}); }
  const fullName=String(form.get('full_name')||'').trim();
  const email=String(form.get('email')||'').trim().toLowerCase();
  const password=String(form.get('password')||'');
  if(fullName.length<2||fullName.length>120||!emailPattern.test(email)||email.length>254||password.length<10||password.length>128){
    return NextResponse.redirect(new URL('/login?register_error=invalid',req.url),303);
  }
  try {
    const result=await signUp(email,password,fullName);
    const response=NextResponse.redirect(new URL(result?.session?'/login?registered=1':'/login?confirm_email=1',req.url),303);
    response.headers.set('Cache-Control','no-store');
    return response;
  } catch {
    return NextResponse.redirect(new URL('/login?register_error=failed',req.url),303);
  }
}
