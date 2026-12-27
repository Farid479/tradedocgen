import React from 'react';
import {ArrowRight, ExternalLink} from 'lucide-react';
import {FaqAccordion} from '../components/FaqAccordion';
import {useQuoteModal} from '../components/QuoteModal';
import {getProgrammaticGuideBySlug} from '../data/programmaticGuides';
import {Link, usePageMeta} from '../lib/router';
import {buildBreadcrumbSchema, buildFaqSchema, StructuredData} from '../lib/seo';

export function ProgrammaticGuidePage({slug}: {slug: string}) {
  const guide = getProgrammaticGuideBySlug(slug);
  const {openQuoteModal} = useQuoteModal();

  usePageMeta(
    guide ? `${guide.title} – TradeDocGen` : 'Guide Not Found – TradeDocGen',
    guide
      ? guide.metaDescription
      : 'This trade reference page is unavailable or not yet published.',
    `/guides/${slug}`,
  );

  if (!guide) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
          Guide not available
        </h1>
        <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600">
          Only reference pages with unique, verified trade guidance are published on TradeDocGen.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-600 hover:text-white transition-colors"
          >
            Document Generator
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

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <StructuredData
        id="breadcrumb"
        data={buildBreadcrumbSchema([
          {name: 'Home', path: '/'},
          {name: 'Trade Guides', path: '/blog'},
          {name: guide.title, path: `/guides/${guide.slug}`},
        ])}
      />
      {guide.faqs.length > 0 && (
        <StructuredData id="faq" data={buildFaqSchema(guide.faqs)} />
      )}

      <nav aria-label="Breadcrumb" className="text-xs text-slate-500">
        <Link to="/" className="hover:text-slate-900">
          Home
        </Link>
        <span aria-hidden="true" className="mx-2">
          /
        </span>
        <Link to="/blog" className="hover:text-slate-900">
          Trade Guides
        </Link>
        <span aria-hidden="true" className="mx-2">
          /
        </span>
        <span className="text-slate-900">{guide.title}</span>
      </nav>

      <header className="mt-6 border-b border-slate-200 pb-6">
        <p className="text-xs font-medium text-emerald-700">{guide.kicker}</p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          {guide.title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600 max-w-3xl">{guide.intro}</p>
      </header>

      {guide.keyFacts.length > 0 && (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4 border-b border-slate-200 pb-8">
          {guide.keyFacts.map((fact) => (
            <div key={fact.label}>
              <div className="text-xs text-slate-500">{fact.label}</div>
              <div className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {fact.value}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 space-y-8">
        {guide.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              {section.heading}
            </h2>
            <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-slate-700 max-w-3xl">
              {section.body}
            </p>
          </section>
        ))}

        {guide.table && (
          <section>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              {guide.table.heading}
            </h2>
            <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full min-w-[480px] border-collapse text-left text-sm">
                <thead className="bg-slate-900 text-white">
                  <tr>
                    {guide.table.headers.map((header) => (
                      <th key={header} className="px-4 py-3 font-semibold">
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {guide.table.rows.map((row, rIdx) => (
                    <tr key={rIdx}>
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="px-4 py-3 text-slate-700">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {guide.checklist.length > 0 && (
          <section className="rounded-lg border border-slate-200 bg-slate-50 p-6">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Verification Checklist
            </h2>
            <ul className="mt-3 space-y-2 list-disc pl-5 text-sm text-slate-700">
              {guide.checklist.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        )}

        <div className="rounded-lg border border-slate-200 bg-slate-900 p-6 text-white flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold">{guide.recommendedTool.label}</h2>
            <p className="mt-1 text-sm text-slate-300">{guide.recommendedTool.description}</p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to={guide.recommendedTool.path}
              className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-600 hover:text-white"
            >
              Open tool
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => openQuoteModal()}
              className="inline-flex items-center rounded-md border border-slate-600 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
            >
              Get Quote
            </button>
          </div>
        </div>

        {guide.faqs.length > 0 && (
          <FaqAccordion heading="Frequently Asked Questions" items={guide.faqs} />
        )}

        {guide.sources.length > 0 && (
          <section className="border-t border-slate-200 pt-6">
            <h2 className="font-display text-lg font-semibold text-slate-900">Sources</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {guide.sources.map((src) => (
                <li key={src.url}>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-emerald-700 hover:underline"
                  >
                    {src.label}
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
