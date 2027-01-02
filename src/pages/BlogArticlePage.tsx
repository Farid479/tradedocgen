import React, {useEffect, useState} from 'react';
import {ArrowRight, ExternalLink, Share2} from 'lucide-react';
import {SITE_CONFIG} from '../data/site';
import {AdSlot} from '../components/AdSlot';
import {ArticleImage} from '../components/ArticleImage';
import {FaqAccordion} from '../components/FaqAccordion';
import {MarkdownRenderer} from '../components/MarkdownRenderer';
import {useQuoteModal} from '../components/QuoteModal';
import {
  formatArticleDate,
  getArticleBySlug,
  getCategorySlugByName,
  getRelatedArticles,
} from '../lib/articles';
import {Link, usePageMeta, useRouter} from '../lib/router';
import {
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildFaqSchema,
  StructuredData,
} from '../lib/seo';

export function BlogArticlePage({slug}: {slug: string}) {
  const {search} = useRouter();
  const {openQuoteModal} = useQuoteModal();

  const searchParams = new URLSearchParams(search);
  const allowDraftPreview = searchParams.get('preview') === 'draft';
  const article = getArticleBySlug(slug, allowDraftPreview);

  usePageMeta(
    article
      ? `${article.title} – TradeDocGen`
      : 'Guide Not Found – TradeDocGen',
    article
      ? article.description
      : 'The requested Trade Guide is unavailable or still in draft.',
    `/blog/${slug}`,
  );

  if (!article) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
          Guide not published
        </h1>
        <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600">
          This article could not be found or is currently saved as a draft. Draft articles stay
          hidden from public listings until marked <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">draft: false</code>.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/blog"
            className="inline-flex items-center justify-center rounded-md bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-600 hover:text-white transition-colors"
          >
            Back to Trade Guides
          </Link>
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors"
          >
            Document Generator
          </Link>
        </div>
      </div>
    );
  }

  const categorySlug = getCategorySlugByName(article.category);
  const related = getRelatedArticles(article, 3);
  const [origin, setOrigin] = useState(SITE_CONFIG.domain);
  useEffect(() => {
    if (window.location?.origin) {
      setOrigin(window.location.origin);
    }
  }, []);
  const shareUrl = `${origin}/blog/${article.slug}`;
  const linkedInShare = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    shareUrl,
  )}`;
  const whatsAppShare = `https://wa.me/?text=${encodeURIComponent(
    `${article.title} — ${shareUrl}`,
  )}`;

  const faqItems = article.faqs.map((faq, i) => ({
    id: `article-faq-${i}`,
    question: faq.question,
    answer: faq.answer,
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <StructuredData id="article" data={buildArticleSchema(article)} />
      <StructuredData
        id="breadcrumb"
        data={buildBreadcrumbSchema([
          {name: 'Home', path: '/'},
          {name: 'Trade Guides', path: '/blog'},
          {name: article.category, path: `/blog/category/${categorySlug}`},
          {name: article.title, path: `/blog/${article.slug}`},
        ])}
      />
      {article.faqs.length > 0 && (
        <StructuredData id="faq-article" data={buildFaqSchema(article.faqs)} />
      )}
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="text-xs text-slate-500 flex flex-wrap items-center gap-y-1">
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
        <Link to={`/blog/category/${categorySlug}`} className="hover:text-slate-900">
          {article.category}
        </Link>
        <span aria-hidden="true" className="mx-2">
          /
        </span>
        <span className="text-slate-900 truncate max-w-[260px] sm:max-w-md">{article.title}</span>
      </nav>

      {article.draft && (
        <div
          role="status"
          className="mt-5 rounded-md border border-slate-300 bg-slate-50 px-4 py-3 text-xs text-slate-700"
        >
          <span className="font-semibold text-slate-900">Draft preview.</span> This article has{' '}
          <code className="font-mono bg-white px-1 py-0.5 rounded border border-slate-200">
            draft: true
          </code>{' '}
          and stays hidden from public listings, search, and category archives.
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 items-start">
        <article className="lg:col-span-8 space-y-8">
          {/* Header */}
          <header className="space-y-4 border-b border-slate-200 pb-6">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500">
              <Link
                to={`/blog/category/${categorySlug}`}
                className="text-emerald-700 hover:underline"
              >
                {article.category}
              </Link>
              <span aria-hidden="true">·</span>
              <span>Published {formatArticleDate(article.date)}</span>
              {article.updated !== article.date && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Updated {formatArticleDate(article.updated)}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{article.readingTimeMinutes} min read</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              {article.title}
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-slate-600">
              {article.description}
            </p>

            {/* Author & Share Row */}
            <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-xs text-slate-600">
                <div className="font-semibold text-slate-900">{article.author}</div>
                <div className="mt-0.5 text-slate-500 max-w-md">{article.authorBio}</div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Share2 className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                <a
                  href={linkedInShare}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                >
                  Share on LinkedIn
                </a>
                <a
                  href={whatsAppShare}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                >
                  WhatsApp
                </a>
              </div>
            </div>
          </header>

          {/* Hero Image */}
          <div className="overflow-hidden rounded-lg border border-slate-200">
            <ArticleImage
              src={article.image}
              alt={article.imageAlt}
              title={article.title}
              eager
              className="aspect-[16/10] w-full"
            />
          </div>

          {/* Mobile TOC */}
          {article.headings.length > 0 && (
            <nav
              aria-label="Table of contents"
              className="lg:hidden rounded-lg border border-slate-200 bg-slate-50 p-5"
            >
              <h2 className="font-display text-sm font-semibold text-slate-900">
                On this page
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                {article.headings.map((h) => (
                  <li key={h.id} className={h.level === 3 ? 'pl-4' : ''}>
                    <a href={`#${h.id}`} className="hover:text-emerald-700 hover:underline">
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          {/* Markdown Body with After-Intro and Mid-Article Ad Slots */}
          <MarkdownRenderer
            markdown={article.body}
            afterIntroSlot={
              <div className="py-2">
                <AdSlot format="horizontal-in-article" label="Advertisement" />
              </div>
            }
            midArticleSlot={
              <div className="py-2">
                <AdSlot format="horizontal-in-article" label="Advertisement" />
              </div>
            }
          />

          {/* Relevant Tool CTA */}
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                {article.toolLabel}
              </h2>
              <p className="mt-1 text-sm text-slate-600 max-w-xl">
                {article.toolDescription}
              </p>
            </div>
            <Link
              to={article.toolPath}
              className="inline-flex items-center justify-center gap-1.5 rounded-md bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              {article.toolLabel}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Quote Request CTA */}
          <div className="rounded-lg border border-slate-200 bg-slate-900 p-6 text-white">
            <h2 className="font-display text-lg font-semibold">
              Need Competitive Freight Rates or Supply Chain Finance for This Shipment?
            </h2>
            <p className="mt-2 text-sm text-slate-300 max-w-xl">
              Compare international sea or air freight, customs clearance, and trade finance
              options for your upcoming shipment.
            </p>
            <button
              type="button"
              onClick={() => openQuoteModal()}
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-400 hover:text-emerald-300 cursor-pointer"
            >
              Get Freight &amp; Trade Finance Quote
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* FAQ Block */}
          {faqItems.length > 0 && (
            <div className="pt-4">
              <FaqAccordion heading="Frequently Asked Questions" items={faqItems} />
            </div>
          )}

          {/* Sources List */}
          {article.sources.length > 0 && (
            <section className="border-t border-slate-200 pt-6">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Sources &amp; Further Reading
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-slate-700">
                {article.sources.map((source) => (
                  <li key={source.url}>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-emerald-700 hover:underline"
                    >
                      <span>{source.label}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Related Articles */}
          {related.length > 0 && (
            <section className="border-t border-slate-200 pt-8">
              <h2 className="font-display text-xl font-semibold text-slate-900">
                Related Trade Guides
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
                {related.map((rel) => (
                  <Link
                    key={rel.slug}
                    to={`/blog/${rel.slug}`}
                    className="group rounded-lg border border-slate-200 bg-white p-4 transition-colors hover:border-slate-400"
                  >
                    <div className="text-xs font-medium text-emerald-700">{rel.category}</div>
                    <div className="mt-1.5 font-display text-sm font-semibold text-slate-900 group-hover:text-emerald-700 line-clamp-2">
                      {rel.title}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </article>

        {/* Desktop Sidebar */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
          {article.headings.length > 0 && (
            <nav
              aria-label="Table of contents"
              className="hidden lg:block rounded-lg border border-slate-200 bg-white p-5"
            >
              <h2 className="font-display text-sm font-semibold text-slate-900">
                Table of Contents
              </h2>
              <ul className="mt-3 space-y-2 text-xs text-slate-600">
                {article.headings.map((h) => (
                  <li key={h.id} className={h.level === 3 ? 'pl-3' : ''}>
                    <a
                      href={`#${h.id}`}
                      className="leading-snug hover:text-emerald-700 hover:underline"
                    >
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-5">
            <h2 className="font-display text-sm font-semibold text-slate-900">
              {article.toolLabel}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              {article.toolDescription}
            </p>
            <Link
              to={article.toolPath}
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-slate-900 hover:text-emerald-700"
            >
              Open tool
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="flex justify-center lg:justify-start">
            <AdSlot format="sidebar-300x250" label="Advertisement" />
          </div>
        </aside>
      </div>
    </div>
  );
}
