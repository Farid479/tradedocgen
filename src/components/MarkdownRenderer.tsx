import React from 'react';
import {Link} from '../lib/router';
import {parseMarkdownBlocks, type MarkdownBlock} from '../lib/markdown';

function sanitizeUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function renderInline(text: string): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      tokens.push(
        <strong key={keyIdx++} className="font-semibold text-slate-900">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      tokens.push(
        <em key={keyIdx++} className="italic">
          {token.slice(1, -1)}
        </em>,
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      tokens.push(
        <code
          key={keyIdx++}
          className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[13px] text-slate-800"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        const label = linkMatch[1];
        const safeUrl = sanitizeUrl(linkMatch[2]);
        if (safeUrl) {
          if (safeUrl.startsWith('/')) {
            tokens.push(
              <Link
                key={keyIdx++}
                to={safeUrl}
                className="font-medium text-emerald-700 underline underline-offset-2 hover:text-emerald-800"
              >
                {label}
              </Link>,
            );
          } else {
            tokens.push(
              <a
                key={keyIdx++}
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-emerald-700 underline underline-offset-2 hover:text-emerald-800"
              >
                {label}
              </a>,
            );
          }
        } else {
          tokens.push(label);
        }
      } else {
        tokens.push(token);
      }
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }

  return tokens;
}

function renderBlock(block: MarkdownBlock, idx: number): React.ReactNode {
  switch (block.type) {
    case 'heading':
      if (block.level === 2) {
        return (
          <h2
            key={idx}
            id={block.id}
            className="scroll-mt-24 pt-6 font-display text-2xl font-bold tracking-tight text-slate-900"
          >
            {block.text}
          </h2>
        );
      }
      if (block.level === 3) {
        return (
          <h3
            key={idx}
            id={block.id}
            className="scroll-mt-24 pt-4 font-display text-lg font-semibold text-slate-900"
          >
            {block.text}
          </h3>
        );
      }
      return (
        <h4 key={idx} className="pt-3 font-display text-base font-semibold text-slate-900">
          {block.text}
        </h4>
      );

    case 'paragraph':
      return (
        <p key={idx} className="text-[15px] sm:text-base leading-7 text-slate-700">
          {renderInline(block.text)}
        </p>
      );

    case 'list': {
      const ListTag = block.ordered ? 'ol' : 'ul';
      return (
        <ListTag
          key={idx}
          className={`space-y-2 pl-5 text-[15px] sm:text-base leading-7 text-slate-700 ${
            block.ordered ? 'list-decimal' : 'list-disc'
          }`}
        >
          {block.items.map((item, itemIdx) => (
            <li key={itemIdx}>{renderInline(item)}</li>
          ))}
        </ListTag>
      );
    }

    case 'table':
      return (
        <div key={idx} className="overflow-x-auto rounded-lg border border-slate-200 my-2">
          <table className="w-full min-w-[480px] border-collapse text-left text-sm">
            <thead className="bg-slate-900 text-white">
              <tr>
                {block.headers.map((header, hIdx) => (
                  <th key={hIdx} className="px-4 py-3 font-semibold whitespace-nowrap">
                    {renderInline(header)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {block.rows.map((row, rIdx) => (
                <tr key={rIdx} className="align-top">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-4 py-3 text-slate-700 leading-relaxed">
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case 'blockquote':
      return (
        <blockquote
          key={idx}
          className="rounded-lg border border-slate-200 bg-slate-50 px-5 py-4 text-sm sm:text-[15px] leading-relaxed text-slate-700"
        >
          {renderInline(block.text)}
        </blockquote>
      );

    case 'hr':
      return <hr key={idx} className="border-slate-200 my-4" />;
  }
}

interface MarkdownRendererProps {
  markdown: string;
  afterIntroSlot?: React.ReactNode;
  midArticleSlot?: React.ReactNode;
}

export function MarkdownRenderer({
  markdown,
  afterIntroSlot,
  midArticleSlot,
}: MarkdownRendererProps) {
  const blocks = parseMarkdownBlocks(markdown);

  // Place after-intro slot after the first paragraph (or index 0)
  const firstParaIdx = blocks.findIndex((b) => b.type === 'paragraph');
  const introInsertIdx = firstParaIdx >= 0 ? firstParaIdx : 0;

  // Place mid-article slot roughly halfway through remaining blocks
  const midInsertIdx =
    blocks.length >= 5 ? Math.max(introInsertIdx + 2, Math.floor(blocks.length / 2)) : -1;

  return (
    <div className="space-y-5">
      {blocks.map((block, idx) => (
        <React.Fragment key={idx}>
          {renderBlock(block, idx)}
          {idx === introInsertIdx && afterIntroSlot}
          {idx === midInsertIdx && midArticleSlot}
        </React.Fragment>
      ))}
    </div>
  );
}
