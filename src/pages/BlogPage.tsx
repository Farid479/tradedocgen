import React, {useEffect, useMemo, useState} from 'react';
import {ArrowRight, Search} from 'lucide-react';
import {ArticleImage} from '../components/ArticleImage';
import {BLOG_CATEGORIES, ROUTE_META_MAP} from '../data/site';
import {
  formatArticleDate,
  getArticlesByCategorySlug,
  getCategorySlugByName,
  getPublishedArticles,
} from '../lib/articles';
import {Link, usePageMeta} from '../lib/router';
import {buildBreadcrumbSchema, StructuredData} from '../lib/seo';

const ARTICLES_PER_PAGE = 6;

export function BlogPage({categorySlug}: {categorySlug?: string}) {
  const activeCategory = categorySlug
    ? BLOG_CATEGORIES.find((cat) => cat.slug === categorySlug)
    : undefined;

  const baseMeta = ROUTE_META_MAP['/blog'];
  const pageTitle = activeCategory
    ? `${activeCategory.name} Guides – TradeDocGen`
    : baseMeta.title;
  const pageDescription = activeCategory ? activeCategory.description : baseMeta.description;
  const canonicalPath = activeCategory ? `/blog/category/${activeCategory.slug}` : '/blog';

  usePageMeta(pageTitle, pageDescription, canonicalPath);

  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [categorySlug, query]);

  const sourceArticles = useMemo(
    () =>
      activeCategory
        ? getArticlesByCategorySlug(activeCategory.slug)
        : getPublishedArticles(),
    [activeCategory],
  );

  const filteredArticles = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return sourceArticles;
    return sourceArticles.filter(
      (article) =>
        article.title.toLowerCase().includes(trimmed) ||
        article.description.toLowerCase().includes(trimmed) ||
        article.category.toLowerCase().includes(trimmed) ||
        article.tags.some((tag) => tag.toLowerCase().includes(trimmed)),
    );
  }, [sourceArticles, query]);

  const showFeatured = !activeCategory && !query.trim() && page === 1 && filteredArticles.length > 0;
  const featuredArticle = showFeatured ? filteredArticles[0] : null;
  const listArticles = showFeatured ? filteredArticles.slice(1) : filteredArticles;

  const totalPages = Math.max(1, Math.ceil(listArticles.length / ARTICLES_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paginatedArticles = listArticles.slice(
    (safePage - 1) * ARTICLES_PER_PAGE,
    safePage * ARTICLES_PER_PAGE,
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <StructuredData
        id="breadcrumb"
        data={buildBreadcrumbSchema(
          activeCategory
            ? [
                {name: 'Home', path: '/'},
                {name: 'Trade Guides', path: '/blog'},
                {name: activeCategory.name, path: `/blog/category/${activeCategory.slug}`},
              ]
            : [
                {name: 'Home', path: '/'},
                {name: 'Trade Guides', path: '/blog'},
              ],
        )}
      />
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-slate-500">
            <Link to="/" className="hover:text-slate-900">
              Home
            </Link>
            <span aria-hidden="true" className="mx-2">
              /
            </span>
            {activeCategory ? (
              <>
                <Link to="/blog" className="hover:text-slate-900">
                  Trade Guides
                </Link>
                <span aria-hidden="true" className="mx-2">
                  /
                </span>
                <span className="text-slate-900">{activeCategory.name}</span>
              </>
            ) : (
              <span className="text-slate-900">Trade Guides</span>
            )}
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            {activeCategory ? activeCategory.name : 'Trade Guides'}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            {activeCategory
              ? activeCategory.description
              : 'Practical reference guides for international exporters, importers, freight coordinators, and trade finance teams worldwide.'}
          </p>
        </div>

        <div className="relative w-full lg:w-80">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search guides…"
            aria-label="Search Trade Guides"
            className="w-full rounded-md border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* Category Filter Navigation */}
      <nav
        aria-label="Guide categories"
        className="mt-8 flex flex-wrap gap-1 border-b border-slate-200 pb-4"
      >
        <Link
          to="/blog"
          className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
            !activeCategory
              ? 'bg-slate-900 text-white'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          All Categories
        </Link>
        {BLOG_CATEGORIES.map((category) => {
          const isCurrent = category.slug === activeCategory?.slug;
          return (
            <Link
              key={category.slug}
              to={`/blog/category/${category.slug}`}
              className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                isCurrent
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {category.name}
            </Link>
          );
        })}
      </nav>

      {/* Descriptive Category Overview (always present in static HTML for readers & crawlers) */}
      {activeCategory && (
        <section
          aria-label={`About ${activeCategory.name} trade guides`}
          className="mt-8 rounded-lg border border-slate-200 bg-slate-50 p-6 sm:p-7"
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
            <div className="lg:col-span-7">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Overview: {activeCategory.name}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                {activeCategory.overview}
              </p>
              <Link
                to={activeCategory.recommendedTool.to}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:underline"
              >
                {activeCategory.recommendedTool.label}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="lg:col-span-5">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Key Trade Topics Covered
              </h3>
              <ul className="mt-2.5 space-y-1.5 text-sm text-slate-700 list-disc pl-5">
                {activeCategory.keyTopics.map((topic) => (
                  <li key={topic}>{topic}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* Featured Article */}
      {featuredArticle && (
        <article className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch rounded-lg border border-slate-200 bg-white overflow-hidden">
          <Link to={`/blog/${featuredArticle.slug}`} className="lg:col-span-6 overflow-hidden">
            <ArticleImage
              src={featuredArticle.image}
              alt={featuredArticle.imageAlt}
              title={featuredArticle.title}
              eager
              className="aspect-[4/3] w-full lg:h-full"
            />
          </Link>
          <div className="lg:col-span-6 flex flex-col justify-center p-6 sm:p-8 lg:p-10">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500">
              <Link
                to={`/blog/category/${getCategorySlugByName(featuredArticle.category)}`}
                className="text-emerald-700 hover:underline"
              >
                {featuredArticle.category}
              </Link>
              <span aria-hidden="true">·</span>
              <span>{formatArticleDate(featuredArticle.date)}</span>
              <span aria-hidden="true">·</span>
              <span>{featuredArticle.readingTimeMinutes} min read</span>
            </div>
            <h2 className="mt-3 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              <Link
                to={`/blog/${featuredArticle.slug}`}
                className="hover:text-emerald-700 transition-colors"
              >
                {featuredArticle.title}
              </Link>
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-600">
              {featuredArticle.description}
            </p>
            <div className="mt-6">
              <Link
                to={`/blog/${featuredArticle.slug}`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-emerald-700 transition-colors"
              >
                Read guide
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </article>
      )}

      {/* Article Cards Grid */}
      {paginatedArticles.length > 0 && (
        <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {paginatedArticles.map((article) => (
            <article
              key={article.slug}
              className="group flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white transition-colors hover:border-slate-400"
            >
              <Link to={`/blog/${article.slug}`} className="overflow-hidden border-b border-slate-200">
                <ArticleImage
                  src={article.image}
                  alt={article.imageAlt}
                  title={article.title}
                  className="aspect-[4/3] w-full transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </Link>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                  <Link
                    to={`/blog/category/${getCategorySlugByName(article.category)}`}
                    className="font-medium text-emerald-700 hover:underline"
                  >
                    {article.category}
                  </Link>
                  <span aria-hidden="true">·</span>
                  <span>{formatArticleDate(article.date)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{article.readingTimeMinutes} min read</span>
                </div>
                <h2 className="mt-2.5 font-display text-lg font-semibold leading-snug text-slate-900">
                  <Link
                    to={`/blog/${article.slug}`}
                    className="hover:text-emerald-700 transition-colors"
                  >
                    {article.title}
                  </Link>
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 line-clamp-3">
                  {article.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="mt-12 flex items-center justify-center gap-2 border-t border-slate-200 pt-8"
        >
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            Previous
          </button>
          <span className="px-3 font-mono text-xs text-slate-600 tabular-nums">
            Page {safePage} of {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            Next
          </button>
        </nav>
      )}

      {/* Search Empty State */}
      {filteredArticles.length === 0 && query.trim() && (
        <div className="mt-10 rounded-lg border border-slate-200 bg-slate-50 p-8 sm:p-10">
          <div className="max-w-2xl space-y-3">
            <h2 className="font-display text-xl font-semibold text-slate-900">
              No published guides match your search
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Try clearing your search filter or exploring another trade category below.
            </p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="inline-flex items-center rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer"
            >
              Clear search
            </button>
          </div>
        </div>
      )}

      {/* Published Guides Fallback Grid for Categories Without Direct Articles Yet */}
      {filteredArticles.length === 0 && !query.trim() && getPublishedArticles().length > 0 && (
        <section
          aria-label={activeCategory ? `${activeCategory.name} and related trade guides` : 'Published trade guides'}
          className="mt-10"
        >
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              {activeCategory
                ? `Published Trade Guides Related to ${activeCategory.name}`
                : 'Latest Published Trade Guides'}
            </h2>
            <Link to="/blog" className="text-sm font-medium text-emerald-700 hover:underline">
              View all guides →
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {getPublishedArticles().map((article) => (
              <article
                key={article.slug}
                className="group flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white transition-colors hover:border-slate-400"
              >
                <Link
                  to={`/blog/${article.slug}`}
                  className="overflow-hidden border-b border-slate-200"
                >
                  <ArticleImage
                    src={article.image}
                    alt={article.imageAlt}
                    title={article.title}
                    className="aspect-[4/3] w-full transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </Link>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                    <Link
                      to={`/blog/category/${getCategorySlugByName(article.category)}`}
                      className="font-medium text-emerald-700 hover:underline"
                    >
                      {article.category}
                    </Link>
                    <span aria-hidden="true">·</span>
                    <span>{formatArticleDate(article.date)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.readingTimeMinutes} min read</span>
                  </div>
                  <h3 className="mt-2.5 font-display text-lg font-semibold leading-snug text-slate-900">
                    <Link
                      to={`/blog/${article.slug}`}
                      className="hover:text-emerald-700 transition-colors"
                    >
                      {article.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 line-clamp-3">
                    {article.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Category Directory */}
      <section className="mt-14 border-t border-slate-200 pt-10">
        <h2 className="font-display text-lg font-semibold text-slate-900">
          Browse by Category
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {BLOG_CATEGORIES.map((category) => (
            <Link
              key={category.slug}
              to={`/blog/category/${category.slug}`}
              className="group rounded-lg border border-slate-200 bg-white p-5 transition-colors hover:border-slate-400"
            >
              <h3 className="font-display text-base font-semibold text-slate-900 group-hover:text-emerald-700">
                {category.name}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {category.description}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
