import React, {createContext, useCallback, useContext, useEffect, useMemo, useRef, useState} from 'react';
import {CheckCircle2, Loader2, X} from 'lucide-react';
import {SITE_CONFIG} from '../data/site';

export type QuotePrefillParams = Record<string, string | number | undefined>;

interface QuoteModalContextValue {
  isOpen: boolean;
  openQuoteModal: (prefill?: QuotePrefillParams) => void;
  closeQuoteModal: () => void;
}

const QuoteModalContext = createContext<QuoteModalContextValue | null>(null);

export function buildTallyEmbedUrl(prefill?: QuotePrefillParams): string {
  const url = new URL(SITE_CONFIG.tallyEmbedUrl);
  if (prefill) {
    for (const [key, value] of Object.entries(prefill)) {
      if (value !== undefined && String(value).trim() !== '') {
        url.searchParams.set(key, String(value).trim());
      }
    }
  }
  return url.toString();
}

export function isTallySubmittedMessage(event: MessageEvent): boolean {
  if (event.origin !== 'https://tally.so') return false;
  if (typeof event.data === 'string') {
    return event.data.includes('Tally.FormSubmitted');
  }
  if (event.data && typeof event.data === 'object') {
    const payload = event.data as {event?: string; type?: string};
    return payload.event === 'Tally.FormSubmitted' || payload.type === 'Tally.FormSubmitted';
  }
  return false;
}

export function QuoteModalProvider({children}: {children: React.ReactNode}) {
  const [isOpen, setIsOpen] = useState(false);
  const [embedUrl, setEmbedUrl] = useState(SITE_CONFIG.tallyEmbedUrl);
  const [isLoading, setIsLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const openQuoteModal = useCallback((prefill?: QuotePrefillParams) => {
    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    setEmbedUrl(buildTallyEmbedUrl(prefill));
    setIsLoading(true);
    setSubmitted(false);
    setIsOpen(true);
  }, []);

  const closeQuoteModal = useCallback(() => {
    setIsOpen(false);
    const previous = lastFocusedRef.current;
    if (previous && typeof previous.focus === 'function') {
      window.requestAnimationFrame(() => previous.focus());
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeQuoteModal();
      }
    };

    const handleMessage = (event: MessageEvent) => {
      if (isTallySubmittedMessage(event)) {
        setSubmitted(true);
      }
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('message', handleMessage);
    window.requestAnimationFrame(() => closeButtonRef.current?.focus());

    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('message', handleMessage);
    };
  }, [isOpen, closeQuoteModal]);

  const value = useMemo<QuoteModalContextValue>(
    () => ({isOpen, openQuoteModal, closeQuoteModal}),
    [isOpen, openQuoteModal, closeQuoteModal],
  );

  return (
    <QuoteModalContext.Provider value={value}>
      {children}
      {isOpen && (
        <div
          className="print:hidden fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quote-modal-title"
        >
          {/* Backdrop */}
          <div
            onClick={closeQuoteModal}
            aria-hidden="true"
            className="fixed inset-0 bg-slate-900/65 backdrop-blur-xs transition-opacity"
          />

          {/* Modal Dialog */}
          <div className="relative z-10 flex w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl max-h-[90vh]">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6">
              <div>
                <h2
                  id="quote-modal-title"
                  className="font-display text-lg font-bold tracking-tight text-slate-900"
                >
                  Get Freight &amp; Trade Finance Quote
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Share your shipment details to request competitive freight or finance rates.
                </p>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeQuoteModal}
                aria-label="Close quote form"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {submitted ? (
              <div
                role="status"
                className="flex flex-col items-center justify-center px-6 py-16 text-center"
              >
                <CheckCircle2 className="h-10 w-10 text-emerald-600" aria-hidden="true" />
                <h3 className="mt-4 font-display text-xl font-bold text-slate-900">
                  Quote request received
                </h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
                  Thank you for submitting your shipment details. Our team will review your
                  commodity, route, and service request and follow up via the email or WhatsApp
                  contact you provided.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={closeQuoteModal}
                    className="rounded-md bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-600 hover:text-white transition-colors cursor-pointer"
                  >
                    Return to TradeDocGen
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setIsLoading(true);
                    }}
                    className="rounded-md border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    Submit another request
                  </button>
                </div>
              </div>
            ) : (
              <div className="relative flex-1 bg-white min-h-[480px] h-[70vh] max-h-[680px]">
                {isLoading && (
                  <div
                    aria-live="polite"
                    className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white text-slate-500"
                  >
                    <Loader2 className="h-5 w-5 animate-spin text-emerald-600" aria-hidden="true" />
                    <span className="text-xs font-medium">Loading quote form…</span>
                  </div>
                )}
                <iframe
                  src={embedUrl}
                  title="Freight and Trade Finance Quote Request Form"
                  onLoad={() => setIsLoading(false)}
                  className={`h-full w-full border-0 transition-opacity duration-200 ${
                    isLoading ? 'opacity-0' : 'opacity-100'
                  }`}
                  allow="clipboard-write"
                />
              </div>
            )}
          </div>
        </div>
      )}
    </QuoteModalContext.Provider>
  );
}

export function useQuoteModal(): QuoteModalContextValue {
  const ctx = useContext(QuoteModalContext);
  if (!ctx) {
    throw new Error('useQuoteModal must be used inside QuoteModalProvider');
  }
  return ctx;
}
