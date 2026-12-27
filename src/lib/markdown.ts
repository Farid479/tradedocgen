export interface ArticleFaq {
  question: string;
  answer: string;
}

export interface ArticleSource {
  label: string;
  url: string;
}

export interface ArticleFrontmatter {
  title: string;
  slug: string;
  description: string;
  category: string;
  tags: string[];
  author: string;
  authorBio: string;
  date: string;
  updated: string;
  image: string;
  imageAlt: string;
  draft: boolean;
  toolPath: string;
  toolLabel: string;
  toolDescription: string;
  faqs: ArticleFaq[];
  sources: ArticleSource[];
}

export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface ArticleRecord extends ArticleFrontmatter {
  body: string;
  readingTimeMinutes: number;
  headings: TocHeading[];
}

export type MarkdownBlock =
  | {type: 'heading'; level: 2 | 3 | 4; text: string; id: string}
  | {type: 'paragraph'; text: string}
  | {type: 'list'; ordered: boolean; items: string[]}
  | {type: 'table'; headers: string[]; rows: string[][]}
  | {type: 'blockquote'; text: string}
  | {type: 'hr'};

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[`*_~()[\]{}]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function unquote(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function parseInlineArray(raw: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed.startsWith('[') || !trimmed.endsWith(']')) {
    return trimmed ? trimmed.split(',').map((item) => unquote(item)).filter(Boolean) : [];
  }
  const inner = trimmed.slice(1, -1).trim();
  if (!inner) return [];
  return inner
    .split(',')
    .map((item) => unquote(item))
    .filter(Boolean);
}

export function parseFrontmatter(rawMarkdown: string): {
  data: Record<string, unknown>;
  body: string;
} {
  const normalized = rawMarkdown.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    return {data: {}, body: normalized.trim()};
  }

  const endIdx = normalized.indexOf('\n---\n', 4);
  if (endIdx === -1) {
    return {data: {}, body: normalized.trim()};
  }

  const rawHeader = normalized.slice(4, endIdx);
  const body = normalized.slice(endIdx + 5).trim();
  const data: Record<string, unknown> = {};

  const lines = rawHeader.split('\n');
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith('#')) {
      i++;
      continue;
    }

    const match = line.match(/^([A-Za-z][A-Za-z0-9_]*):\s*(.*)$/);
    if (!match) {
      i++;
      continue;
    }

    const key = match[1];
    const rest = match[2].trim();

    if (key === 'faqs' && rest === '') {
      const faqs: ArticleFaq[] = [];
      i++;
      let current: Partial<ArticleFaq> | null = null;
      while (i < lines.length && /^\s+/.test(lines[i])) {
        const sub = lines[i].trim();
        if (sub.startsWith('- question:')) {
          if (current?.question && current?.answer) {
            faqs.push({question: current.question, answer: current.answer});
          }
          current = {question: unquote(sub.slice('- question:'.length))};
        } else if (sub.startsWith('answer:') && current) {
          current.answer = unquote(sub.slice('answer:'.length));
        }
        i++;
      }
      if (current?.question && current?.answer) {
        faqs.push({question: current.question, answer: current.answer});
      }
      data[key] = faqs;
      continue;
    }

    if (key === 'sources' && rest === '') {
      const sources: ArticleSource[] = [];
      i++;
      let current: Partial<ArticleSource> | null = null;
      while (i < lines.length && /^\s+/.test(lines[i])) {
        const sub = lines[i].trim();
        if (sub.startsWith('- label:')) {
          if (current?.label && current?.url) {
            sources.push({label: current.label, url: current.url});
          }
          current = {label: unquote(sub.slice('- label:'.length))};
        } else if (sub.startsWith('url:') && current) {
          current.url = unquote(sub.slice('url:'.length));
        }
        i++;
      }
      if (current?.label && current?.url) {
        sources.push({label: current.label, url: current.url});
      }
      data[key] = sources;
      continue;
    }

    if (key === 'tags') {
      data[key] = parseInlineArray(rest);
      i++;
      continue;
    }

    if (rest === 'true') {
      data[key] = true;
    } else if (rest === 'false') {
      data[key] = false;
    } else {
      data[key] = unquote(rest);
    }

    i++;
  }

  return {data, body};
}

function splitTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

export function parseMarkdownBlocks(markdown: string): MarkdownBlock[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: MarkdownBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      blocks.push({type: 'hr'});
      i++;
      continue;
    }

    const headingMatch = trimmed.match(/^(#{2,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length as 2 | 3 | 4;
      const text = headingMatch[2].trim();
      blocks.push({type: 'heading', level, text, id: slugifyHeading(text)});
      i++;
      continue;
    }

    // GFM Table
    if (
      trimmed.includes('|') &&
      i + 1 < lines.length &&
      /^\|?[\s:-]+\|[\s|:-]+\|?$/.test(lines[i + 1].trim())
    ) {
      const headers = splitTableRow(trimmed);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes('|') && lines[i].trim() !== '') {
        rows.push(splitTableRow(lines[i]));
        i++;
      }
      blocks.push({type: 'table', headers, rows});
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      blocks.push({type: 'blockquote', text: quoteLines.join(' ')});
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ''));
        i++;
      }
      blocks.push({type: 'list', ordered: false, items});
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ''));
        i++;
      }
      blocks.push({type: 'list', ordered: true, items});
      continue;
    }

    // Paragraph (join contiguous plain lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^#{2,4}\s+/.test(lines[i].trim()) &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith('>') &&
      !/^(-{3,}|\*{3,})$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    blocks.push({type: 'paragraph', text: paraLines.join(' ')});
  }

  return blocks;
}

export function extractHeadings(blocks: MarkdownBlock[]): TocHeading[] {
  return blocks
    .filter(
      (b): b is Extract<MarkdownBlock, {type: 'heading'}> =>
        b.type === 'heading' && (b.level === 2 || b.level === 3),
    )
    .map((b) => ({id: b.id, text: b.text, level: b.level as 2 | 3}));
}

export function estimateReadingTimeMinutes(body: string): number {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 210));
}

export function parseArticleMarkdown(raw: string): ArticleRecord {
  const {data, body} = parseFrontmatter(raw);
  const blocks = parseMarkdownBlocks(body);
  const headings = extractHeadings(blocks);

  return {
    title: String(data.title ?? 'Untitled Guide'),
    slug: String(data.slug ?? ''),
    description: String(data.description ?? ''),
    category: String(data.category ?? 'Export'),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    author: String(data.author ?? 'TradeDocGen Editorial'),
    authorBio: String(
      data.authorBio ??
        'Practical international trade writers covering export paperwork, freight logistics, and trade finance.',
    ),
    date: String(data.date ?? '2026-12-01'),
    updated: String(data.updated ?? data.date ?? '2026-12-01'),
    image: String(data.image ?? ''),
    imageAlt: String(data.imageAlt ?? data.title ?? 'Trade guide illustration'),
    draft: Boolean(data.draft),
    toolPath: String(data.toolPath ?? '/'),
    toolLabel: String(data.toolLabel ?? 'Open Document Generator'),
    toolDescription: String(
      data.toolDescription ??
        'Create clean, print-ready A4 Commercial Invoices, Proforma Invoices, and Packing Lists.',
    ),
    faqs: Array.isArray(data.faqs) ? (data.faqs as ArticleFaq[]) : [],
    sources: Array.isArray(data.sources) ? (data.sources as ArticleSource[]) : [],
    body,
    readingTimeMinutes: estimateReadingTimeMinutes(body),
    headings,
  };
}
