import Link from 'next/link';

export const metadata={title:'Staff Login | The Loving Hand of Grace',robots:{index:false,follow:false}};

export default function StaffLogin({searchParams}){
  return <main className="min-h-[75vh] bg-slate-950 px-5 py-16 text-white"><section className="mx-auto max-w-xl rounded-3xl border border-white/10 bg-white p-8 text-slate-900 shadow-2xl sm:p-10">
    <p className="text-xs font-bold uppercase tracking-[.18em] text-violet-700">Restricted staff access</p>
    <h1 className="mt-3 text-3xl font-black">Staff sign in</h1>
    <p className="mt-3 text-sm leading-6 text-slate-600">For authorised centre employees only. Sign in using the staff credentials provisioned for you by the Super Admin. Your access and landing page are determined by your verified account role. A client account cannot grant staff or administrator privileges.</p>
    {searchParams?.error&&<p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">Sign-in failed. Check your credentials or contact the Super Admin.</p>}
    <form action="/api/auth/staff-login" method="post" className="mt-6 grid gap-4">
      <label className="grid gap-2 text-sm font-semibold">Staff email<input required type="email" name="email" autoComplete="username" className="rounded-xl border border-slate-300 px-4 py-3"/></label>
      <label className="grid gap-2 text-sm font-semibold">Password<input required type="password" name="password" autoComplete="current-password" className="rounded-xl border border-slate-300 px-4 py-3"/></label>
      <button className="rounded-xl bg-violet-800 px-5 py-3 font-bold text-white hover:bg-violet-900">Sign in to staff workspace</button>
    </form>
    <div className="mt-5 rounded-xl border border-violet-100 bg-violet-50 p-4 text-sm leading-6 text-violet-900"><strong>Staff account required.</strong> Staff cannot register themselves. New staff accounts and role permissions are created by the Super Admin. If you have not received your staff credentials, contact your administrator.</div>
    <Link href="/" className="mt-6 inline-flex text-sm font-semibold text-violet-800">Return to public website →</Link>
  </section></main>;
}
