import React from 'react';
import {BLOG_CATEGORIES, SITE_CONFIG} from '../data/site';
import {Link} from '../lib/router';
import {BrandLogo} from './Header';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="print:hidden bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <Link to="/" aria-label="TradeDocGen home" className="inline-flex">
              <BrandLogo inverse />
            </Link>
            <p className="mt-4 text-sm leading-6 text-slate-400 max-w-xs">
              Free B2B document generators, shipment calculators, and practical guides built for
              international exporters, importers, and freight teams.
            </p>
            <address className="mt-4 not-italic space-y-1.5 text-xs leading-5 text-slate-300 max-w-xs">
              <p className="font-semibold text-white">
                {SITE_CONFIG.name} (operated by {SITE_CONFIG.legalName})
              </p>
              <p>
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="text-emerald-400 hover:underline"
                >
                  {SITE_CONFIG.email}
                </a>
              </p>
              <p className="text-slate-400">{SITE_CONFIG.address.formatted}</p>
            </address>
            <ul
              aria-label="Official brand profiles"
              className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium"
            >
              {SITE_CONFIG.socialProfiles.map((profile) => (
                <li key={profile.url}>
                  <a
                    href={profile.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-300 underline decoration-slate-600 underline-offset-4 transition-colors hover:text-emerald-400 hover:decoration-emerald-400"
                  >
                    {profile.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-display text-sm font-semibold text-white">Tools</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/" className="text-slate-300 hover:text-emerald-400 transition-colors">
                  Document Generator
                </Link>
              </li>
              <li>
                <Link
                  to="/cbm-calculator"
                  className="text-slate-300 hover:text-emerald-400 transition-colors"
                >
                  CBM Calculator
                </Link>
              </li>
              <li>
                <Link
                  to="/landed-cost-calculator"
                  className="text-slate-300 hover:text-emerald-400 transition-colors"
                >
                  Landed Cost Calculator
                </Link>
              </li>
              <li>
                <Link
                  to="/pricing"
                  className="text-slate-300 hover:text-emerald-400 transition-colors"
                >
                  Pricing (100% Free)
                </Link>
              </li>
              <li>
                <Link
                  to="/get-quotes"
                  className="text-slate-300 hover:text-emerald-400 transition-colors"
                >
                  Get Freight &amp; Finance Quotes
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-sm font-semibold text-white">Trade Guides</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/blog" className="text-slate-300 hover:text-emerald-400 transition-colors">
                  All Guides
                </Link>
              </li>
              {BLOG_CATEGORIES.map((category) => (
                <li key={category.slug}>
                  <Link
                    to={`/blog/category/${category.slug}`}
                    className="text-slate-300 hover:text-emerald-400 transition-colors"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-display text-sm font-semibold text-white">Company &amp; Legal</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/about" className="text-slate-300 hover:text-emerald-400 transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="text-slate-300 hover:text-emerald-400 transition-colors"
                >
                  Contact
                </Link>
              </li>
              <li>
                <Link
                  to="/privacy-policy"
                  className="text-slate-300 hover:text-emerald-400 transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-slate-300 hover:text-emerald-400 transition-colors">
                  Terms
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-slate-800 pt-8 space-y-4">
          <p className="text-xs leading-5 text-slate-400 max-w-4xl">
            <span className="font-semibold text-slate-200">Disclaimer:</span> {SITE_CONFIG.name}{' '}
            tools, calculators, templates, and Trade Guides provide general informational content
            only and do not constitute legal, customs, tax, or financial advice. Users are
            responsible for verifying HS codes, duty rates, Incoterms obligations, and document
            compliance with a licensed customs broker, freight forwarder, or qualified advisor.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-slate-400">
            <p>
              © {year} {SITE_CONFIG.name} · Operated by {SITE_CONFIG.legalName}. All rights reserved.
            </p>
            <p>Browser-local document drafts · No account required</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
