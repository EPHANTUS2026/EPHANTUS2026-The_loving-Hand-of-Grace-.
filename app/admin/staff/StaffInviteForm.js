'use client';
import { useState } from 'react';

const roles = ['counsellor','clinician','admissions','finance','administrator','manager'];
export default function StaffInviteForm() {
  const [form,setForm] = useState({fullName:'',email:'',role:'staff',jobTitle:'',department:''});
  const [busy,setBusy] = useState(false); const [message,setMessage] = useState('');
  async function submit(e) {
    e.preventDefault(); setBusy(true); setMessage('');
    try {
      const response = await fetch('/api/admin/staff-provision',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)});
      const result = await response.json();
      if(!response.ok) throw new Error(result.error || 'Provisioning failed.');
      setMessage(result.message || 'Invitation sent.'); setForm({fullName:'',email:'',role:'staff',jobTitle:'',department:''});
    } catch(error) { setMessage(error.message); } finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-2">
    {['fullName','email','jobTitle','department'].map(key=><label key={key} className="block text-sm font-semibold text-slate-700">{({fullName:'Full name',email:'Work email',jobTitle:'Job title',department:'Department'})[key]}<input required={key==='fullName'||key==='email'} type={key==='email'?'email':'text'} value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})} className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-3" /></label>)}
    <label className="block text-sm font-semibold text-slate-700">Staff role<select value={form.role} onChange={e=>setForm({...form,role:e.target.value})} className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-3"><option value="staff">Staff</option>{roles.map(role=><option key={role} value={role}>{role.replaceAll('_',' ')}</option>)}</select></label>
    <div className="sm:col-span-2"><button disabled={busy} className="rounded-xl bg-violet-700 px-5 py-3 font-bold text-white disabled:opacity-50">{busy?'Sending invitation…':'Create staff account & invite'}</button>{message&&<p role="status" className="mt-3 rounded-xl bg-slate-100 p-3 text-sm">{message}</p>}<p className="mt-2 text-xs text-slate-500">Creates a staff directory record and role-linked profile; Supabase emails the invitation. No password is set or exposed by this form.</p></div>
  </form>;
}
