'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Bars3Icon, XMarkIcon, PhoneIcon } from '@heroicons/react/24/outline';

const links = [
  ['About', '/about'],
  ['Treatment', '/programs'],
  ['Recovery Journey', '/recovery-journey'],
  ['Families', '/family'],
  ['Life at Grace', '/life-at-grace'],
  ['Knowledge', '/knowledge'],
];

const accessLinks = [
  ['Client Login', '/login'],
  ['Staff Login', '/staff/login'],
];

export default function Header() {
  const [open, setOpen] = useState(false);

  function closeMenu() {
    setOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/95 shadow-[0_4px_24px_rgba(15,23,42,0.04)] backdrop-blur-xl">
      <div className="container-page flex h-[76px] items-center justify-between gap-5">
        <Link href="/" className="flex min-w-0 shrink-0 items-center gap-3" onClick={closeMenu}>
          <img
            src="/loving-hand-logo.jpeg"
            alt=""
            aria-hidden="true"
            className="h-12 w-12 shrink-0 rounded-full object-contain ring-1 ring-grace-900/10"
          />
          <span className="min-w-0">
            <span className="block truncate text-sm font-extrabold tracking-tight text-slate-950 sm:text-base">
              The Loving Hand of Grace
            </span>
            <span className="hidden text-[10px] font-semibold uppercase tracking-[.16em] text-grace-700 sm:block">
              Rehabilitation &amp; Treatment Centre
            </span>
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden min-w-0 flex-1 items-center justify-end gap-5 xl:flex 2xl:gap-7">
          <div className="flex min-w-0 items-center gap-4 2xl:gap-6">
            {links.map(([name, href]) => (
              <Link
                className="whitespace-nowrap text-[13px] font-semibold text-slate-600 transition-colors hover:text-grace-800 focus-visible:rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-grace-700"
                key={href}
                href={href}
              >
                {name}
              </Link>
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-2 border-l border-slate-200 pl-4 2xl:pl-6">
            <Link
              href="/login"
              className="whitespace-nowrap rounded-full bg-grace-800 px-4 py-2.5 text-[13px] font-bold text-white shadow-sm transition hover:bg-grace-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grace-700"
            >
              Client Login
            </Link>
            <Link
              href="/staff/login"
              className="whitespace-nowrap rounded-full border border-slate-200 px-4 py-2.5 text-[13px] font-semibold text-slate-700 transition hover:border-grace-300 hover:bg-grace-50 hover:text-grace-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grace-700"
            >
              Staff Login
            </Link>
            <Link
              href="/contact"
              className="ml-1 inline-flex whitespace-nowrap items-center rounded-full bg-amber-500 px-4 py-2.5 text-[13px] font-bold text-slate-950 shadow-sm transition hover:bg-amber-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
            >
              <PhoneIcon className="mr-2 h-4 w-4" />
              Request Help
            </Link>
          </div>
        </nav>

        <button
          aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          className="rounded-xl p-2 text-slate-700 transition hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-grace-700 xl:hidden"
          onClick={() => setOpen(!open)}
        >
          {open ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <nav id="mobile-navigation" aria-label="Mobile navigation" className="border-t border-slate-200/80 bg-white shadow-lg xl:hidden">
          <div className="container-page grid gap-1 py-4">
            <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[.18em] text-slate-400">Explore</p>
            {links.map(([name, href]) => (
              <Link
                onClick={closeMenu}
                className="rounded-xl px-3 py-3 text-sm font-semibold text-slate-700 transition hover:bg-grace-50 hover:text-grace-900"
                key={href}
                href={href}
              >
                {name}
              </Link>
            ))}
            <Link
              onClick={closeMenu}
              href="/contact"
              className="mt-2 inline-flex items-center justify-center rounded-full bg-amber-500 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-amber-400"
            >
              <PhoneIcon className="mr-2 h-4 w-4" />
              Request Help
            </Link>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-200 pt-4">
              {accessLinks.map(([name, href], index) => (
                <Link
                  onClick={closeMenu}
                  className={index === 0
                    ? 'rounded-full bg-grace-800 px-4 py-3 text-center text-sm font-bold text-white hover:bg-grace-900'
                    : 'rounded-full border border-slate-200 px-4 py-3 text-center text-sm font-semibold text-slate-700 hover:border-grace-300 hover:bg-grace-50'}
                  key={href}
                  href={href}
                >
                  {name}
                </Link>
              ))}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
