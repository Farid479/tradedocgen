import React, {useEffect, useState} from 'react';
import {Menu, X} from 'lucide-react';
import {PRIMARY_NAV_LINKS} from '../data/site';
import {Link, useRouter} from '../lib/router';
import {useQuoteModal} from './QuoteModal';

export function BrandLogo({inverse = false}: {inverse?: boolean}) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        width="26"
        height="26"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="28"
          height="28"
          rx="6"
          fill={inverse ? '#10B981' : '#0F172A'}
        />
        <path
          d="M8.5 7.5H16.2L20 11.3V20.5H8.5V7.5Z"
          stroke={inverse ? '#0F172A' : '#FFFFFF'}
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path
          d="M16 7.5V11.5H20"
          stroke={inverse ? '#0F172A' : '#10B981'}
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path
          d="M11.5 14.5H17M11.5 17.5H15.2"
          stroke={inverse ? '#0F172A' : '#10B981'}
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={`font-display text-lg font-bold tracking-tight ${
          inverse ? 'text-white' : 'text-slate-900'
        }`}
      >
        TradeDocGen
      </span>
    </span>
  );
}

export function Header() {
  const {pathname} = useRouter();
  const {openQuoteModal} = useQuoteModal();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const isActive = (to: string) => {
    if (to === '/') return pathname === '/';
    return pathname === to || pathname.startsWith(`${to}/`);
  };

  return (
    <header className="print:hidden sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          aria-label="TradeDocGen home"
          className="inline-flex items-center whitespace-nowrap shrink-0 rounded-md py-1"
        >
          <BrandLogo />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {PRIMARY_NAV_LINKS.map((item) => {
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative whitespace-nowrap shrink-0 py-1 transition-colors hover:text-slate-900 ${
                  active ? 'text-slate-900 font-semibold' : 'text-slate-600'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-0.5 bg-emerald-500"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:flex items-center shrink-0">
          <button
            type="button"
            onClick={() => openQuoteModal()}
            className="inline-flex items-center justify-center rounded-md bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-600 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            Get Freight &amp; Trade Finance Quote
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 sm:px-6"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
            {PRIMARY_NAV_LINKS.map((item) => {
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-slate-100 text-slate-900 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="pt-3 mt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openQuoteModal();
                }}
                className="flex w-full items-center justify-center rounded-md bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-600 hover:text-white cursor-pointer"
              >
                Get Freight &amp; Trade Finance Quote
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
