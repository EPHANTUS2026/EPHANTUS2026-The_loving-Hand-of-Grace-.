'use client';

import {useEffect,useState} from 'react';

const moods=[{value:1,label:'Very difficult'},{value:2,label:'Difficult'},{value:3,label:'Okay'},{value:4,label:'Good'},{value:5,label:'Very good'}];

export default function DailyCheckIn(){
  const [mood,setMood]=useState('3');
  const [craving,setCraving]=useState('0');
  const [coping,setCoping]=useState('');
  const [note,setNote]=useState('');
  const [entries,setEntries]=useState([]);
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [message,setMessage]=useState('');
  const [error,setError]=useState('');

  async function loadEntries(){
    setLoading(true);
    try{const response=await fetch('/api/grace/check-in',{cache:'no-store'});const data=await response.json();if(!response.ok)throw new Error(data.error||'Could not load your check-ins.');setEntries(data.entries||[]);}
    catch(e){setError(e.message||'Could not load your check-ins.');}
    finally{setLoading(false);}
  }
  useEffect(()=>{loadEntries();},[]);

  async function submit(e){
    e.preventDefault();setSaving(true);setMessage('');setError('');
    try{
      const response=await fetch('/api/grace/check-in',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mood:Number(mood),craving:Number(craving),coping,note})});
      const data=await response.json();if(!response.ok)throw new Error(data.error||'Your check-in could not be saved. Please try again.');
      setMessage('Your daily check-in has been saved privately.');setNote('');setCoping('');await loadEntries();
    }catch(e){setError(e.message||'Your check-in could not be saved. Please try again.');}
    finally{setSaving(false);}
  }

  return <section className="mt-6 rounded-3xl border border-violet-100 bg-white p-6 shadow-sm sm:p-8">
    <div><p className="text-xs font-bold uppercase tracking-[.16em] text-violet-700">Your private wellbeing check-in</p><h2 className="mt-2 text-2xl font-black text-slate-950">Daily Check-In</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">Take a moment to reflect on how you are feeling today. Your entry is linked to your client account and is not displayed publicly.</p></div>
    <form onSubmit={submit} className="mt-6 grid gap-5 md:grid-cols-2">
      <label className="block text-sm font-bold text-slate-800">How are you feeling today?
        <select value={mood} onChange={e=>setMood(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-3 font-normal" required>{moods.map(x=><option key={x.value} value={x.value}>{x.label}</option>)}</select>
      </label>
      <label className="block text-sm font-bold text-slate-800">How strong are your cravings today? <span className="font-normal text-slate-500">({craving}/10)</span>
        <input type="range" min="0" max="10" step="1" value={craving} onChange={e=>setCraving(e.target.value)} className="mt-4 w-full accent-violet-700"/><span className="flex justify-between text-xs font-normal text-slate-500"><span>None</span><span>Very strong</span></span>
      </label>
      <label className="block text-sm font-bold text-slate-800 md:col-span-2">What helped you cope today? <span className="font-normal text-slate-500">(Optional)</span>
        <input value={coping} onChange={e=>setCoping(e.target.value)} maxLength={160} className="mt-2 w-full rounded-xl border border-slate-300 p-3 font-normal" placeholder="For example: speaking to someone, prayer, a walk…"/>
      </label>
      <label className="block text-sm font-bold text-slate-800 md:col-span-2">Anything you would like to reflect on? <span className="font-normal text-slate-500">(Optional)</span>
        <textarea value={note} onChange={e=>setNote(e.target.value)} maxLength={2000} rows={4} className="mt-2 w-full rounded-xl border border-slate-300 p-3 font-normal" placeholder="Write only what you feel comfortable sharing with your authorised care team."/>
      </label>
      {error&&<p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800 md:col-span-2">{error}</p>}
      {message&&<p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800 md:col-span-2">{message}</p>}
      <div className="md:col-span-2"><button disabled={saving} className="rounded-xl bg-violet-700 px-6 py-3 text-sm font-bold text-white hover:bg-violet-800 disabled:opacity-60">{saving?'Saving…':'Save today’s check-in'}</button></div>
    </form>
    <div className="mt-8 border-t border-slate-100 pt-6"><h3 className="text-lg font-black text-slate-900">Your recent check-ins</h3>
      {loading?<p className="mt-3 text-sm text-slate-500">Loading your entries…</p>:entries.length===0?<p className="mt-3 text-sm text-slate-500">No check-ins saved yet. Your completed entries will appear here.</p>:<ul className="mt-3 divide-y divide-slate-100">{entries.map(entry=><li key={entry.id} className="py-3"><div className="flex flex-wrap justify-between gap-2"><span className="text-sm font-bold text-slate-800">{moods.find(x=>x.value===entry.mood_score)?.label||'Check-in'} · Cravings {entry.craving_level}/10</span><time className="text-xs text-slate-500">{new Date(entry.created_at).toLocaleString('en-KE')}</time></div>{entry.coping_tool&&<p className="mt-1 text-sm text-slate-600">Coping: {entry.coping_tool}</p>}{entry.note&&<p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{entry.note}</p>}</li>)}</ul>}
    </div>
    <p className="mt-5 text-xs leading-5 text-slate-500">This check-in is not an emergency service or a substitute for professional care. If you are in immediate danger or need urgent help, contact the centre or local emergency services.</p>
  </section>;
}
