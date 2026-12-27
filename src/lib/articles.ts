import {BLOG_CATEGORIES} from '../data/site';
import {parseArticleMarkdown, type ArticleRecord} from './markdown';

const articleModules = import.meta.glob('../content/articles/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const ALL_ARTICLES: ArticleRecord[] = Object.values(articleModules)
  .map((raw) => parseArticleMarkdown(raw))
  .filter((article) => article.slug.trim().length > 0)
  .sort((a, b) => b.date.localeCompare(a.date));

export function getCategorySlugByName(categoryName: string): string {
  const match = BLOG_CATEGORIES.find(
    (cat) => cat.name.toLowerCase() === categoryName.trim().toLowerCase(),
  );
  return match ? match.slug : categoryName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

export function getPublishedArticles(): ArticleRecord[] {
  return ALL_ARTICLES.filter((article) => !article.draft);
}

export function getDraftArticlesCount(): number {
  return ALL_ARTICLES.filter((article) => article.draft).length;
}

export function getDraftArticleSummaries(): Pick<ArticleRecord, 'slug' | 'title' | 'category'>[] {
  return ALL_ARTICLES.filter((article) => article.draft).map((a) => ({
    slug: a.slug,
    title: a.title,
    category: a.category,
  }));
}

export function getArticlesByCategorySlug(categorySlug: string): ArticleRecord[] {
  return getPublishedArticles().filter(
    (article) => getCategorySlugByName(article.category) === categorySlug,
  );
}

export function getArticleBySlug(slug: string, allowDraftPreview = false): ArticleRecord | null {
  const match = ALL_ARTICLES.find((article) => article.slug === slug);
  if (!match) return null;
  if (match.draft && !allowDraftPreview) return null;
  return match;
}

export function getRelatedArticles(target: ArticleRecord, limit = 3): ArticleRecord[] {
  const published = getPublishedArticles().filter((a) => a.slug !== target.slug);
  const sameCategory = published.filter((a) => a.category === target.category);
  const others = published.filter((a) => a.category !== target.category);
  return [...sameCategory, ...others].slice(0, limit);
}

export function formatArticleDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}
