import type {FaqItem} from './site';

export type ProgrammaticGuideType = 'hs-code' | 'trade-route';

export interface GuideTableSection {
  heading: string;
  headers: string[];
  rows: string[][];
}

export interface ProgrammaticGuideEntry {
  slug: string;
  type: ProgrammaticGuideType;
  published: boolean; // Keep false until populated with unique, verified, useful content
  title: string;
  metaDescription: string;
  kicker: string;
  intro: string;
  keyFacts: {label: string; value: string}[];
  sections: {heading: string; body: string}[];
  table?: GuideTableSection;
  checklist: string[];
  faqs: FaqItem[];
  recommendedTool: {
    path: string;
    label: string;
    description: string;
  };
  sources: {label: string; url: string}[];
}

/**
 * Registry for future programmatic pages (e.g., HS code guides or trade route guides).
 * Policy: only flip `published: true` once an entry has unique, verified, practical content
 * that genuinely helps exporters or importers. Empty or draft entries stay hidden.
 */
export const PROGRAMMATIC_GUIDES: ProgrammaticGuideEntry[] = [];

export function getPublishedProgrammaticGuides(): ProgrammaticGuideEntry[] {
  return PROGRAMMATIC_GUIDES.filter((entry) => entry.published);
}

export function getProgrammaticGuideBySlug(slug: string): ProgrammaticGuideEntry | null {
  return PROGRAMMATIC_GUIDES.find((entry) => entry.slug === slug && entry.published) ?? null;
}
