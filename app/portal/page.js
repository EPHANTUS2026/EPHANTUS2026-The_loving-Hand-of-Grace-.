import Link from 'next/link';
import {requireSession} from '@/lib/auth';

export const metadata = {
  title: 'Client Portal | The Loving Hand of Grace',
  robots: { index: false, follow: false },
};

export default async function Portal(){
  const session=await requireSession(['client']);
  const name=session?.profile?.full_name?.split(' ')?.[0]||'there';
  return (
    <main className="min-h-[70vh] bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-5xl">
        <header className="rounded-3xl bg-gradient-to-br from-violet-800 to-violet-950 p-8 text-white shadow-sm sm:p-10">
          <p className="text-xs font-bold uppercase tracking-[.18em] text-violet-200">Client portal · Private</p>
          <h1 className="mt-3 text-3xl font-black sm:text-4xl">Welcome, {name}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-violet-100">Use this space to request an appointment and access information published and verified by The Loving Hand of Grace. This portal is not a clinical-record system.</p>
        </header>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <article className="rounded-3xl border border-violet-100 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-black text-slate-950">Appointments</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Request an appointment or ask the centre team about available times. The team will confirm your booking directly.</p>
            <Link href="/contact" className="mt-5 inline-flex rounded-xl bg-violet-700 px-5 py-3 text-sm font-bold text-white hover:bg-violet-800">Request an appointment</Link>
          </article>
          <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-black text-slate-950">Verified information</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Read public information and approved resources already published on the website.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/knowledge" className="rounded-xl border border-violet-200 px-4 py-3 text-sm font-bold text-violet-800 hover:bg-violet-50">Knowledge & resources</Link>
              <Link href="/services" className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50">Our services</Link>
            </div>
          </article>
          <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-black text-slate-950">Contact the centre</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Ask a question or request a team member to contact you. Please do not submit sensitive medical details through a general enquiry form.</p>
            <Link href="/contact" className="mt-5 inline-flex rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50">Contact us</Link>
          </article>
          <article className="rounded-3xl border border-amber-200 bg-amber-50 p-6">
            <h2 className="text-xl font-black text-amber-950">Privacy & access</h2>
            <p className="mt-2 text-sm leading-6 text-amber-900">This portal does not display clinical notes, treatment plans, recovery check-ins, private client documents or staff/admin tools. Appointment requests are enquiries until the centre confirms them.</p>
          </article>
        </div>
      </section>
    </main>
  );
}
