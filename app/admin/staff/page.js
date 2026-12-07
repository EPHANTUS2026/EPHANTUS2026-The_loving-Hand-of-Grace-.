import Link from 'next/link';\nimport StaffInviteForm from './StaffInviteForm';
import { requireSession } from '@/lib/auth';
import AppShell from '@/components/app/AppShell';
import { adminNav } from '@/lib/nav';
import { dbAdminSelect } from '@/lib/supabase-rest';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Staff Account Governance | The Loving Hand of Grace', robots: { index: false, follow: false } };

export default async function StaffAccountGovernance() {
  await requireSession(['super_admin']);
  const [staff, profiles] = await Promise.all([
    dbAdminSelect('staff', 'select=id,staff_code,full_name,job_title,department,active,created_at&order=created_at.desc'),
    dbAdminSelect('profiles', 'select=id,auth_user_id,full_name,role,is_active,staff_id,created_at&order=created_at.desc')
  ]);
  const linked = new Set(profiles.filter(p => p.staff_id).map(p => p.staff_id));
  const activeStaff = staff.filter(s => s.active).length;
  const unlinked = staff.filter(s => !linked.has(s.id));
  const staffProfiles = profiles.filter(p => p.staff_id || !['client','family'].includes(p.role));
  return <AppShell title="Staff account governance" subtitle="Super Admin only · staff identity and profile linkage review" role="Super Admin" nav={adminNav}>
    <section className="rounded-3xl border border-violet-200 bg-violet-50 p-5">\n      <h2 className="text-lg font-black text-slate-950">Create staff account</h2><p className="mt-1 text-sm text-slate-600">Invite staff securely by email; Super Admin assigns their role before first sign-in.</p><StaffInviteForm/>\n    </section>\n    <section className="rounded-3xl border border-violet-200 bg-violet-50 p-5">
      <p className="text-xs font-black uppercase tracking-[.16em] text-violet-800">Governance / identity provisioning</p>
      <h2 className="mt-2 text-xl font-black text-slate-950">Staff provisioning controls</h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-700">This page is protected for Super Admin only. Invitations and profile linkage are handled server-side; staff cannot self-register or assign themselves roles. Review provisioning outcomes and reconcile partial failures before retrying.</p>
    </section>
    <div className="mt-6 grid gap-4 sm:grid-cols-3">
      <article className="rounded-2xl border bg-white p-5"><p className="text-sm text-slate-500">Staff records</p><p className="mt-2 text-3xl font-black">{staff.length}</p></article>
      <article className="rounded-2xl border bg-white p-5"><p className="text-sm text-slate-500">Active staff records</p><p className="mt-2 text-3xl font-black">{activeStaff}</p></article>
      <article className="rounded-2xl border bg-white p-5"><p className="text-sm text-slate-500">Staff records without linked profile</p><p className="mt-2 text-3xl font-black">{unlinked.length}</p></article>
    </div>
    <section className="mt-6 rounded-3xl border bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-black">Staff directory</h2><p className="mt-1 text-sm text-slate-500">Restricted operational view; no client or clinical records included.</p></div><Link href="/admin" className="rounded-xl border px-4 py-2 text-sm font-bold">Back to command centre</Link></div>
      <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><thead><tr className="border-b text-slate-500"><th className="py-3 pr-4">Staff code</th><th className="py-3 pr-4">Name</th><th className="py-3 pr-4">Title / department</th><th className="py-3 pr-4">Record</th><th className="py-3 pr-4">Profile link</th></tr></thead><tbody>{staff.map(s=><tr key={s.id} className="border-b last:border-0"><td className="py-3 pr-4 font-mono">{s.staff_code}</td><td className="py-3 pr-4 font-semibold">{s.full_name}</td><td className="py-3 pr-4">{[s.job_title,s.department].filter(Boolean).join(' · ')||'—'}</td><td className="py-3 pr-4">{s.active?'Active':'Inactive'}</td><td className="py-3 pr-4">{linked.has(s.id)?'Linked':'Not linked'}</td></tr>)}{staff.length===0&&<tr><td colSpan="5" className="py-8 text-center text-slate-500">No staff directory records found.</td></tr>}</tbody></table></div>
    </section>
    <section className="mt-6 rounded-3xl border bg-white p-6"><h2 className="text-lg font-black">Role/profile audit snapshot</h2><p className="mt-1 text-sm text-slate-500">Counts and role labels only; user IDs and sensitive details are intentionally not displayed.</p><div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{staffProfiles.map(p=><div key={p.id} className="rounded-xl bg-slate-50 p-4"><p className="font-bold">{p.full_name}</p><p className="mt-1 text-xs uppercase tracking-wide text-slate-500">{p.role.replaceAll('_',' ')}</p><p className="mt-2 text-sm">{p.is_active?'Active profile':'Inactive profile'} · {p.staff_id?'Linked staff record':'No staff ID link'}</p></div>)}</div></section>
  </AppShell>;
}
