import React from 'react';
import {ROUTE_META_MAP, SITE_CONFIG} from '../data/site';
import {Link, usePageMeta} from '../lib/router';

export function AboutPage() {
  const meta = ROUTE_META_MAP['/about'];
  usePageMeta(meta.title, meta.description, meta.path);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
        About {SITE_CONFIG.name}
      </h1>
      <p className="mt-4 text-base sm:text-lg leading-relaxed text-slate-600">
        {SITE_CONFIG.name} provides free, straightforward document templates, freight estimators,
        and practical reference guides for small and mid-sized exporters, importers, and sourcing
        teams.
      </p>

      <div className="mt-10 space-y-8 text-sm sm:text-[15px] leading-relaxed text-slate-700">
        <section>
          <h2 className="font-display text-xl font-semibold text-slate-900">
            Why we built these tools
          </h2>
          <p className="mt-2.5">
            Preparing clean export paperwork should not require expensive enterprise software or
            fragile spreadsheet templates. Every cross-border shipment depends on accurate
            Commercial Invoices, Proforma Invoices, Packing Lists, realistic volume calculations,
            and clear landed cost budgets.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-slate-900">
            Privacy-first, browser-local workflow
          </h2>
          <p className="mt-2.5">
            Trade pricing, supplier addresses, bank SWIFT details, and company logos are sensitive
            business data. Drafts in {SITE_CONFIG.name} are saved locally in your browser&apos;s
            storage rather than uploaded to a user account database, and PDF files are rendered
            cleanly with no watermark.
          </p>
        </section>

        <section>
          <h2 className="font-display text-xl font-semibold text-slate-900">
            Editorial standards &amp; limitations
          </h2>
          <p className="mt-2.5">
            Our Trade Guides are written to clarify core export-import mechanics such as
            Incoterms 2020, HS code structure, CBM calculations, and trade payment instruments.
            Because customs rules and tariff rates vary by country and commodity, all tools and
            articles are general information only — always verify final filing requirements with a
            licensed customs broker or trade advisor.
          </p>
        </section>

        <section className="pt-4 border-t border-slate-200 flex flex-wrap gap-6 text-sm font-semibold">
          <Link to="/" className="text-slate-900 hover:text-emerald-700">
            Document Generator →
          </Link>
          <Link to="/blog" className="text-slate-900 hover:text-emerald-700">
            Trade Guides →
          </Link>
          <Link to="/contact" className="text-slate-900 hover:text-emerald-700">
            Contact Us →
          </Link>
        </section>
      </div>
    </div>
  );
}
