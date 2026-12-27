import React from 'react';
import {ROUTE_META_MAP, SITE_CONFIG} from '../data/site';
import {usePageMeta} from '../lib/router';

export function TermsPage() {
  const meta = ROUTE_META_MAP['/terms'];
  usePageMeta(meta.title, meta.description, meta.path);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
        Terms of Service
      </h1>
      <p className="mt-2 text-xs text-slate-500">Last updated: December 2026</p>

      <div className="mt-8 space-y-7 text-sm sm:text-[15px] leading-relaxed text-slate-700">
        <section>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            1. Informational Purpose Only (No Legal, Customs, or Financial Advice)
          </h2>
          <p className="mt-2">
            All document generators, calculators, templates, and Trade Guides provided on{' '}
            {SITE_CONFIG.name} are offered for general informational purposes only. They do not
            constitute legal, customs, tax, regulatory, or financial advice.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            2. User Verification Responsibility
          </h2>
          <p className="mt-2">
            You are solely responsible for verifying the accuracy and completeness of every
            document generated on {SITE_CONFIG.name}, including HS tariff classifications, duty
            and VAT/GST rates, country-of-origin declarations, Incoterms 2020 named places, bank
            details, and payment terms. Confirm critical shipments with a licensed customs broker,
            freight forwarder, or qualified trade advisor.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            3. Calculator Estimates
          </h2>
          <p className="mt-2">
            CBM container fill percentages, air volumetric/chargeable weights, and landed cost
            breakdowns are estimates based on user-entered inputs and standard industry
            approximations. Actual carrier billing, stowage capacity, customs valuation, and
            destination charges may differ.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            4. Acceptable Use &amp; Availability
          </h2>
          <p className="mt-2">
            You may use {SITE_CONFIG.name} free of charge for lawful commercial and personal trade
            documentation. We provide the service &ldquo;as is&rdquo; without warranties of any
            kind and may update, modify, or discontinue features without prior notice.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            5. Limitation of Liability
          </h2>
          <p className="mt-2">
            To the fullest extent permitted by law, {SITE_CONFIG.name} and its contributors shall
            not be liable for any customs delays, fines, demurrage, freight billing differences,
            financial losses, or indirect damages arising from reliance on tools, templates,
            calculations, or guides on this site.
          </p>
        </section>
      </div>
    </div>
  );
}
