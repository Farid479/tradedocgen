import React from 'react';
import {Link, usePageMeta} from '../lib/router';

export function NotFoundPage() {
  usePageMeta(
    'Page Not Found – TradeDocGen',
    'The requested page could not be found on TradeDocGen.',
  );

  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6 lg:px-8">
      <p className="font-mono text-sm font-semibold text-slate-500">404</p>
      <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900">
        Page not found
      </h1>
      <p className="mt-3 text-sm sm:text-base text-slate-600">
        The page you are looking for may have moved or does not exist.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center justify-center rounded-md bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-600 hover:text-white transition-colors"
        >
          Go to Document Generator
        </Link>
        <Link
          to="/blog"
          className="inline-flex items-center justify-center rounded-md border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors"
        >
          Browse Trade Guides
        </Link>
      </div>
    </div>
  );
}
