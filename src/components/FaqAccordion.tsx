import React, {useState} from 'react';
import {ChevronDown} from 'lucide-react';
import type {FaqItem} from '../data/site';

export function FaqAccordion({items, heading}: {items: FaqItem[]; heading?: string}) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <section aria-labelledby="faq-heading" className="w-full">
      {heading && (
        <h2
          id="faq-heading"
          className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
        >
          {heading}
        </h2>
      )}
      <div className="mt-6 divide-y divide-slate-200 border-t border-b border-slate-200">
        {items.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div key={item.id}>
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : item.id)}
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${item.id}`}
                className="flex w-full items-center justify-between gap-6 py-5 text-left transition-colors hover:text-slate-900"
              >
                <span className="font-display text-base font-semibold text-slate-900">
                  {item.question}
                </span>
                <ChevronDown
                  aria-hidden="true"
                  className={`h-5 w-5 shrink-0 text-slate-500 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-emerald-600' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div
                  id={`faq-panel-${item.id}`}
                  className="pb-5 pr-8 text-sm sm:text-[15px] leading-relaxed text-slate-600 max-w-3xl"
                >
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
