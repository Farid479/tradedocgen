import React from 'react';
import {ArrowRight, Check} from 'lucide-react';
import {FaqAccordion} from '../components/FaqAccordion';
import {PRICING_FAQS, ROUTE_META_MAP, SITE_CONFIG} from '../data/site';
import {Link, usePageMeta} from '../lib/router';
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildWebApplicationSchema,
  StructuredData,
} from '../lib/seo';

interface FeatureRow {
  feature: string;
  included: string;
  limit: string;
  account: string;
  cost: string;
}

const FEATURE_ROWS: FeatureRow[] = [
  {
    feature: 'Commercial Invoice Generator',
    included: 'Yes',
    limit: 'Unlimited',
    account: 'Not required',
    cost: '$0',
  },
  {
    feature: 'Proforma Invoice Generator',
    included: 'Yes',
    limit: 'Unlimited',
    account: 'Not required',
    cost: '$0',
  },
  {
    feature: 'Packing List Generator',
    included: 'Yes',
    limit: 'Unlimited',
    account: 'Not required',
    cost: '$0',
  },
  {
    feature: 'Company Logo Upload (PNG / JPG)',
    included: 'Yes',
    limit: 'Unlimited',
    account: 'Not required',
    cost: '$0',
  },
  {
    feature: 'Clean A4 PDF Export (No Watermark)',
    included: 'Yes',
    limit: 'Unlimited',
    account: 'Not required',
    cost: '$0',
  },
  {
    feature: 'Local Browser Draft Auto-Save',
    included: 'Yes',
    limit: 'Browser storage',
    account: 'Not required',
    cost: '$0',
  },
  {
    feature: '195+ Countries, 40+ Currencies & Incoterms 2020',
    included: 'Yes',
    limit: 'Full access',
    account: 'Not required',
    cost: '$0',
  },
  {
    feature: 'CBM & Container Load Calculator',
    included: 'Yes',
    limit: 'Unlimited',
    account: 'Not required',
    cost: '$0',
  },
  {
    feature: 'Landed Cost Calculator (CIF & FOB)',
    included: 'Yes',
    limit: 'Unlimited',
    account: 'Not required',
    cost: '$0',
  },
  {
    feature: 'Trade Guides & Reference Library',
    included: 'Yes',
    limit: 'Full access',
    account: 'Not required',
    cost: '$0',
  },
  {
    feature: 'Freight & Trade Finance Quote Requests',
    included: 'Optional',
    limit: 'On request',
    account: 'Not required',
    cost: '$0 to request',
  },
];

export function PricingPage() {
  const meta = ROUTE_META_MAP['/pricing'];
  usePageMeta(meta.title, meta.description, meta.path);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <StructuredData
        id="webapp"
        data={buildWebApplicationSchema(
          `${SITE_CONFIG.name} – Free Trade Document Suite`,
          meta.description,
          meta.path,
        )}
      />
      <StructuredData
        id="breadcrumb"
        data={buildBreadcrumbSchema([
          {name: 'Home', path: '/'},
          {name: 'Pricing', path: '/pricing'},
        ])}
      />
      <StructuredData id="faq" data={buildFaqSchema(PRICING_FAQS)} />

      <div className="max-w-3xl">
        <p className="text-xs font-medium text-slate-500">
          <Link to="/" className="hover:text-slate-900">
            Home
          </Link>
          <span aria-hidden="true" className="mx-2">
            /
          </span>
          <span className="text-slate-900">Pricing</span>
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          Pricing: 100% Free ($0/month)
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          {SITE_CONFIG.name} is completely free to use with no subscription fees, no usage caps, no
          watermarks, and no account required. Generate unlimited Commercial Invoices, Proforma
          Invoices, and Packing Lists, and run unlimited CBM and Landed Cost calculations at $0.
        </p>
      </div>

      {/* Single Transparent Plan Card */}
      <section
        aria-label="Free Forever plan summary"
        className="mt-10 rounded-lg border border-slate-200 bg-white overflow-hidden"
      >
        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="md:col-span-5 bg-slate-900 p-8 text-white flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                Free Forever Plan
              </p>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-mono text-5xl font-bold tabular-nums tracking-tight">$0</span>
                <span className="text-sm text-slate-300">/ month</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                No credit card, no trial expiration, and no login required. All document tools and
                calculators work directly in your browser.
              </p>
            </div>
            <div className="mt-8 flex flex-col gap-2.5">
              <Link
                to="/"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-600 hover:text-white"
              >
                Open Document Generator
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <div className="flex flex-wrap gap-x-4 gap-y-2 pt-2 text-xs text-slate-300">
                <Link to="/cbm-calculator" className="hover:text-emerald-400 underline">
                  CBM Calculator
                </Link>
                <Link to="/landed-cost-calculator" className="hover:text-emerald-400 underline">
                  Landed Cost Calculator
                </Link>
              </div>
            </div>
          </div>

          <div className="md:col-span-7 p-8">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Everything included at $0/month
            </h2>
            <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 text-sm text-slate-700">
              {[
                'Unlimited Commercial Invoices',
                'Unlimited Proforma Invoices',
                'Unlimited Packing Lists',
                'Unlimited CBM calculations',
                'Unlimited Landed Cost calculations',
                'Clean A4 PDF export (no watermark)',
                '195+ countries & 40+ currencies',
                'No signup or account required',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 border-t border-slate-200 pt-4 text-xs leading-relaxed text-slate-500">
              {SITE_CONFIG.name} is operated by {SITE_CONFIG.legalName}. The platform stays free
              through non-intrusive display advertising and optional freight or trade finance quote
              requests.
            </p>
          </div>
        </div>
      </section>

      {/* Semantic Feature Breakdown Table */}
      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Feature Breakdown
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Every core export-import workflow tool is unlocked for all visitors without paywalls or
          feature tiers.
        </p>

        <div className="mt-6 overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-600">
              <tr>
                <th scope="col" className="px-4 py-3.5 sm:px-6">
                  Feature
                </th>
                <th scope="col" className="px-4 py-3.5">
                  Included
                </th>
                <th scope="col" className="px-4 py-3.5">
                  Usage Limit
                </th>
                <th scope="col" className="px-4 py-3.5">
                  Account
                </th>
                <th scope="col" className="px-4 py-3.5 text-right sm:px-6">
                  Price
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700">
              {FEATURE_ROWS.map((row) => (
                <tr key={row.feature} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3.5 font-medium text-slate-900 sm:px-6">
                    {row.feature}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
                      <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {row.included}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap text-slate-600">{row.limit}</td>
                  <td className="px-4 py-3.5 whitespace-nowrap text-slate-600">{row.account}</td>
                  <td className="px-4 py-3.5 text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap sm:px-6">
                    {row.cost}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Pricing FAQ */}
      <section className="mt-14 border-t border-slate-200 pt-10">
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Pricing Questions
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Straight answers about cost, usage limits, and how we keep {SITE_CONFIG.name} free.
        </p>
        <div className="mt-6">
          <FaqAccordion items={PRICING_FAQS} />
        </div>
      </section>
    </div>
  );
}
