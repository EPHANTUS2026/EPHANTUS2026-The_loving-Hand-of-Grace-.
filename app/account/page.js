import Link from 'next/link';
import { requireSession } from '@/lib/auth';

export const metadata = {
  title: 'Your Account | The Loving Hand of Grace',
  robots: { index: false, follow: false },
};

export default async function AccountHome() {
  const session = await requireSession(['member']);
  const name = session.profile?.full_name?.split(' ')?.[0] || 'there';
  return (
    <main className="min-h-[70vh] bg-slate-50 px-5 py-16">
      <section className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
        <p className="text-xs font-bold uppercase tracking-[.18em] text-violet-700">Your account · Private</p>
        <h1 className="mt-4 text-3xl font-black text-slate-950">Welcome, {name}</h1>
        <p className="mt-4 max-w-2xl leading-7 text-slate-600">
          Your email-verified account is active. This account is not yet connected to a care record.
          No clinical notes, treatment plans, appointments or confidential recovery records are available here.
        </p>
        <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-900">
          If you are receiving care from The Loving Hand of Grace and need access to your client portal,
          contact the centre to verify your identity and link your account to the correct client record.
          Account registration alone does not enrol you in treatment or grant clinical access.
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/contact" className="rounded-xl bg-violet-700 px-5 py-3 font-bold text-white hover:bg-violet-800">Contact the centre</Link>
          <Link href="/" className="rounded-xl border border-slate-300 px-5 py-3 font-bold text-slate-700 hover:bg-slate-50">Explore the website</Link>
        </div>
      </section>
    </main>
  );
}
