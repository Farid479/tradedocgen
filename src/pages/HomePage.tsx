import React, {useEffect, useMemo, useRef, useState} from 'react';
import {ArrowRight, FileDown, RotateCcw, Save} from 'lucide-react';
import {AdSlot} from '../components/AdSlot';
import {DocumentForm} from '../components/DocumentForm';
import {DocumentPreview} from '../components/DocumentPreview';
import {FaqAccordion} from '../components/FaqAccordion';
import {useQuoteModal} from '../components/QuoteModal';
import {HOME_FAQS, ROUTE_META_MAP} from '../data/site';
import {Link, usePageMeta} from '../lib/router';
import {buildFaqSchema, buildWebApplicationSchema, StructuredData} from '../lib/seo';
import {
  calculateDocumentTotals,
  createEmptyDraft,
  DRAFT_STORAGE_KEY,
  getDocumentLabel,
  getTodayIso,
  type DocTab,
  type TradeDocumentDraft,
} from '../types/tradeDocument';

const TAB_OPTIONS: {id: DocTab; label: string}[] = [
  {id: 'commercial-invoice', label: 'Commercial Invoice'},
  {id: 'proforma-invoice', label: 'Proforma Invoice'},
  {id: 'packing-list', label: 'Packing List'},
];

function loadInitialDraft(): TradeDocumentDraft {
  const fallback = createEmptyDraft();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<TradeDocumentDraft>;
    if (!parsed || typeof parsed !== 'object') return fallback;

    return {
      logoDataUrl: typeof parsed.logoDataUrl === 'string' ? parsed.logoDataUrl : null,
      exporter: {...fallback.exporter, ...(parsed.exporter ?? {})},
      importer: {...fallback.importer, ...(parsed.importer ?? {})},
      shipment: {
        ...fallback.shipment,
        ...(parsed.shipment ?? {}),
        docNumbers: {
          ...fallback.shipment.docNumbers,
          ...(parsed.shipment?.docNumbers ?? {}),
        },
      },
      items:
        Array.isArray(parsed.items) && parsed.items.length > 0
          ? parsed.items
          : fallback.items,
      freight: typeof parsed.freight === 'number' ? parsed.freight : '',
      insurance: typeof parsed.insurance === 'number' ? parsed.insurance : '',
      bank: {...fallback.bank, ...(parsed.bank ?? {})},
      signature: {...fallback.signature, ...(parsed.signature ?? {})},
    };
  } catch {
    return fallback;
  }
}

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
}

function saveDraftToStorage(draft: TradeDocumentDraft): {ok: boolean; error?: string} {
  try {
    window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
    return {ok: true};
  } catch {
    return {
      ok: false,
      error: 'Could not save draft locally (browser storage quota exceeded). Try a smaller logo image.',
    };
  }
}

export function HomePage() {
  const meta = ROUTE_META_MAP['/'];
  usePageMeta(meta.title, meta.description, meta.path);

  const [activeTab, setActiveTab] = useState<DocTab>('commercial-invoice');
  const [draft, setDraft] = useState<TradeDocumentDraft>(() =>
    createEmptyDraft({deterministic: true}),
  );
  const [hydrated, setHydrated] = useState(false);
  const [lastSavedLabel, setLastSavedLabel] = useState<string | null>(null);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const skipNextAutoSaveRef = useRef(true);
  const {openQuoteModal} = useQuoteModal();

  const totals = useMemo(() => calculateDocumentTotals(draft), [draft]);

  // Restore saved localStorage draft and set local issue date after hydration
  useEffect(() => {
    const saved = loadInitialDraft();
    const hasLocalDraft = (() => {
      try {
        return Boolean(window.localStorage.getItem(DRAFT_STORAGE_KEY));
      } catch {
        return false;
      }
    })();
    if (hasLocalDraft) {
      setDraft(saved);
    } else {
      setDraft((prev) => ({
        ...prev,
        shipment: {
          ...prev.shipment,
          issueDate: prev.shipment.issueDate || getTodayIso(),
        },
      }));
    }
    skipNextAutoSaveRef.current = true;
    setHydrated(true);
  }, []);

  // Auto-save draft to localStorage (debounced)
  useEffect(() => {
    if (!hydrated) return;
    if (skipNextAutoSaveRef.current) {
      skipNextAutoSaveRef.current = false;
      return;
    }
    const timer = window.setTimeout(() => {
      const result = saveDraftToStorage(draft);
      if (result.ok) {
        setStorageError(null);
        setLastSavedLabel(`Auto-saved ${formatTime(new Date())}`);
      } else {
        setStorageError(result.error ?? 'Failed to auto-save draft.');
      }
    }, 400);
    return () => window.clearTimeout(timer);
  }, [draft, hydrated]);

  const handleManualSave = () => {
    const result = saveDraftToStorage(draft);
    if (result.ok) {
      setStorageError(null);
      setLastSavedLabel(`Saved locally at ${formatTime(new Date())}`);
    } else {
      setStorageError(result.error ?? 'Failed to save draft.');
    }
  };

  const handleConfirmReset = () => {
    const fresh = createEmptyDraft();
    setDraft(fresh);
    setConfirmReset(false);
    setStorageError(null);
    setLastSavedLabel('New blank document');
    try {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Ignore storage errors on clear
    }
  };

  const handlePrintPdf = () => {
    const previousTitle = document.title;
    const safeLabel = getDocumentLabel(activeTab).replace(/\s+/g, '_');
    const safeNumber = (draft.shipment.docNumbers[activeTab] || 'document')
      .trim()
      .replace(/[^a-zA-Z0-9_-]+/g, '_');
    document.title = `${safeLabel}_${safeNumber}`;

    const restoreTitle = () => {
      document.title = previousTitle;
      window.removeEventListener('afterprint', restoreTitle);
    };
    window.addEventListener('afterprint', restoreTitle);
    window.print();
    // Fallback restore in case afterprint doesn't fire in some browsers
    window.setTimeout(restoreTitle, 1500);
  };

  const handleOpenQuote = () => {
    const primaryItem = draft.items.find((item) => item.description.trim() || item.hsCode.trim());
    const originLabel = draft.shipment.portOfLoading || draft.exporter.country || draft.shipment.originCountry;
    const destLabel = draft.shipment.portOfDischarge || draft.importer.country;
    const route =
      originLabel || destLabel ? `${originLabel || 'Origin'} → ${destLabel || 'Destination'}` : undefined;

    openQuoteModal({
      commodity: primaryItem?.description.trim() || undefined,
      hs_code: primaryItem?.hsCode.trim() || undefined,
      origin: draft.exporter.country || draft.shipment.originCountry || undefined,
      destination: draft.importer.country || undefined,
      route,
      currency: draft.shipment.currency,
      cargo_value: totals.grandTotal > 0 ? totals.grandTotal.toFixed(2) : undefined,
    });
  };

  return (
    <div>
      <StructuredData
        id="webapp-home"
        data={buildWebApplicationSchema(
          'TradeDocGen Document Generator',
          meta.description,
          '/',
        )}
      />
      <StructuredData id="faq-home" data={buildFaqSchema(HOME_FAQS)} />
      {/* Dedicated print-only full-page A4 output */}
      <div className="hidden print:block">
        <DocumentPreview tab={activeTab} draft={draft} mode="print" />
      </div>

      {/* Screen Workspace (completely hidden during PDF print) */}
      <div className="print:hidden">
        {/* Compact Workspace Header */}
        <section className="border-b border-slate-200 bg-slate-50/70">
          <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8 lg:py-9">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900">
                  Global Trade Document Generator
                </h1>
                <p className="mt-2 text-sm sm:text-base leading-relaxed text-slate-600">
                  Create clean, print-ready A4 Commercial Invoices, Proforma Invoices, and Packing
                  Lists for export-import trade between any countries worldwide.
                </p>
              </div>
              <div className="flex flex-col items-start md:items-end gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset / New Document
                </button>
                {lastSavedLabel && (
                  <p className="text-[11px] font-medium text-slate-500">{lastSavedLabel}</p>
                )}
              </div>
            </div>

            {confirmReset && (
              <div
                role="alertdialog"
                aria-label="Confirm document reset"
                className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-md border border-slate-300 bg-white px-4 py-3 text-xs text-slate-700"
              >
                <span>
                  Clear all entered exporter, importer, shipment, and line-item details and start a
                  new blank document?
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmReset}
                    className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                  >
                    Confirm Reset
                  </button>
                </div>
              </div>
            )}

            {storageError && (
              <p
                role="alert"
                className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-800"
              >
                {storageError}
              </p>
            )}

            {/* Document Type Tabs */}
            <div
              role="tablist"
              aria-label="Document type"
              className="mt-6 inline-flex flex-wrap gap-1 rounded-lg bg-slate-200/70 p-1"
            >
              {TAB_OPTIONS.map((tab) => {
                const selected = tab.id === activeTab;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveTab(tab.id)}
                    className={`rounded-md px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selected
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Main 60/40 Generator Workspace */}
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            {/* Left Form Column (60% -> 7/12) */}
            <div className="lg:col-span-7">
              <DocumentForm tab={activeTab} draft={draft} onChange={setDraft} />
            </div>

            {/* Right Sticky Preview Column (40% -> 5/12) */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
              <DocumentPreview tab={activeTab} draft={draft} mode="preview" />

              {/* Primary Document Actions */}
              <div className="space-y-2">
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={handlePrintPdf}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-md bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-600 hover:text-white whitespace-nowrap cursor-pointer"
                  >
                    <FileDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Download Clean PDF
                  </button>
                  <button
                    type="button"
                    onClick={handleManualSave}
                    className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap cursor-pointer"
                  >
                    <Save className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Save Draft Locally
                  </button>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-500">
                  Tip: Choose &ldquo;Save as PDF&rdquo; in your print dialog and turn off browser
                  headers &amp; footers for a crisp, watermark-free A4 PDF with selectable text.
                </p>
              </div>

              {/* Lead Capture Card below PDF Button */}
              <div className="rounded-lg border border-slate-200 bg-slate-900 p-5 text-white">
                <h2 className="font-display text-base font-semibold leading-snug">
                  Need Competitive Freight Rates or Supply Chain Finance for This Shipment?
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  Request quotes for international sea or air freight, customs clearance, or working
                  capital finance for any global trade lane.
                </p>
                <button
                  type="button"
                  onClick={handleOpenQuote}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
                >
                  Get Freight &amp; Trade Finance Quote
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Single 300x250 AdSense slot below preview */}
              <div className="pt-2 flex justify-center">
                <AdSlot format="rectangle-300x250" />
              </div>
            </div>
          </div>
        </section>

        {/* Related Tools Strip */}
        <section className="border-t border-slate-200 bg-slate-50/70">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              <div className="border-t-2 border-slate-900 pt-4">
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  CBM &amp; Container Calculator
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Estimate total cubic meters, air chargeable weight, and approximate 20ft, 40ft,
                  and 40HC container utilization for global routes.
                </p>
                <Link
                  to="/cbm-calculator"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-emerald-700"
                >
                  Open calculator
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="border-t-2 border-slate-900 pt-4">
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Landed Cost Calculator
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Combine goods value, freight, insurance, customs duty, VAT/GST, and local charges
                  on a CIF or FOB basis in any currency.
                </p>
                <Link
                  to="/landed-cost-calculator"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-emerald-700"
                >
                  Estimate landed cost
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="border-t-2 border-slate-900 pt-4">
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Trade Guides
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Plain-language guides covering export documents, Incoterms 2020, HS codes, customs
                  clearance, and trade finance worldwide.
                </p>
                <Link
                  to="/blog"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 hover:text-emerald-700"
                >
                  Browse guides
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Accordions */}
        <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
          <FaqAccordion heading="Frequently Asked Questions" items={HOME_FAQS} />
        </section>
      </div>
    </div>
  );
}
