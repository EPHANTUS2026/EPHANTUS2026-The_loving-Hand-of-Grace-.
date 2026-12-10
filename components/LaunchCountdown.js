'use client';

import { useEffect, useState } from 'react';

const launchAt = Date.UTC(2026, 11, 12, 15, 30, 0);

function getTimeRemaining() {
  const totalSeconds = Math.max(0, Math.floor((launchAt - Date.now()) / 1000));
  return {
    live: totalSeconds === 0,
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

const units = [
  ['days', 'Days'],
  ['hours', 'Hours'],
  ['minutes', 'Minutes'],
  ['seconds', 'Seconds'],
];

export default function LaunchCountdown() {
  const [remaining, setRemaining] = useState(null);

  useEffect(() => {
    const update = () => setRemaining(getTimeRemaining());
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="mb-8 inline-flex max-w-full flex-col gap-3 rounded-2xl border border-white/10 bg-white/[.06] px-4 py-3 shadow-lg backdrop-blur sm:flex-row sm:items-center sm:gap-5">
      <div className="shrink-0">
        <p className="text-[10px] font-bold uppercase tracking-[.18em] text-amber-300">Official website launch</p>
        <time dateTime="2026-12-12T18:30:00+03:00" className="mt-1 block text-xs font-medium text-slate-300">
          12 December 2026 · 6:30 PM EAT
        </time>
      </div>

      {remaining?.live ? (
        <p className="text-sm font-bold text-white" role="status">We’re live — welcome.</p>
      ) : (
        <div
          role="timer"
          aria-label={remaining
            ? `Time until official website launch: ${remaining.days} days, ${remaining.hours} hours, ${remaining.minutes} minutes, ${remaining.seconds} seconds`
            : 'Countdown to official website launch'}
          className="grid grid-cols-4 gap-2"
        >
          {units.map(([key, label]) => (
            <div key={key} className="min-w-[3.5rem] rounded-xl border border-white/10 bg-slate-950/40 px-2 py-1.5 text-center">
              <span className="block font-mono text-lg font-bold tabular-nums text-white">
                {remaining ? String(remaining[key]).padStart(2, '0') : '--'}
              </span>
              <span className="block text-[9px] font-semibold uppercase tracking-wide text-slate-400">{label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
