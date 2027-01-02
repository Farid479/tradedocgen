import React, {useEffect, useMemo, useState} from 'react';
import {CheckCircle2, Loader2} from 'lucide-react';
import {buildTallyEmbedUrl, isTallySubmittedMessage} from '../components/QuoteModal';
import {ROUTE_META_MAP} from '../data/site';
import {Link, usePageMeta} from '../lib/router';
import {buildBreadcrumbSchema, StructuredData} from '../lib/seo';
import {
  calculateDocumentTotals,
  DRAFT_STORAGE_KEY,
  type TradeDocumentDraft,
} from '../types/tradeDocument';

function readDraftPrefill(): Record<string, string | undefined> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return {};
    const draft = JSON.parse(raw) as Partial<TradeDocumentDraft>;
    if (!draft || typeof draft !== 'object') return {};

    const primaryItem = Array.isArray(draft.items)
      ? draft.items.find((item) => item?.description?.trim() || item?.hsCode?.trim())
      : undefined;
    const origin =
      draft.shipment?.portOfLoading ||
      draft.exporter?.country ||
      draft.shipment?.originCountry ||
      '';
    const destination = draft.shipment?.portOfDischarge || draft.importer?.country || '';
    const route =
      origin || destination ? `${origin || 'Origin'} → ${destination || 'Destination'}` : '';

    let cargoValue = '';
    if (Array.isArray(draft.items)) {
      const totals = calculateDocumentTotals({
        logoDataUrl: null,
        exporter: {companyName: '', address: '', country: '', taxId: '', contactPerson: '', email: ''},
        importer: {companyName: '', address: '', country: '', taxId: '', contactPerson: '', email: ''},
        shipment: {
          docNumbers: {'commercial-invoice': '', 'proforma-invoice': '', 'packing-list': ''},
          issueDate: '',
          currency: draft.shipment?.currency || 'USD',
          incoterm: '',
          namedPlace: '',
          paymentTerm: '',
          portOfLoading: '',
          portOfDischarge: '',
          originCountry: '',
          vesselOrFlight: '',
          notes: '',
        },
        items: draft.items,
        freight: typeof draft.freight === 'number' ? draft.freight : '',
        insurance: typeof draft.insurance === 'number' ? draft.insurance : '',
        bank: {bankName: '', swiftBic: '', accountOrIban: '', bankAddress: ''},
        signature: {signatoryName: '', signatoryTitle: '', placeAndDate: ''},
      });
      if (totals.grandTotal > 0) cargoValue = totals.grandTotal.toFixed(2);
    }

    return {
      commodity: primaryItem?.description?.trim() || undefined,
      hs_code: primaryItem?.hsCode?.trim() || undefined,
      origin: origin || undefined,
      destination: destination || undefined,
      route: route || undefined,
      currency: draft.shipment?.currency || undefined,
      cargo_value: cargoValue || undefined,
    };
  } catch {
    return {};
  }
}

export function GetQuotesPage() {
  const meta = ROUTE_META_MAP['/get-quotes'];
  usePageMeta(meta.title, meta.description, meta.path);

  const [isLoading, setIsLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [prefill, setPrefill] = useState<Record<string, string | undefined>>({});

  useEffect(() => {
    setPrefill(readDraftPrefill());
  }, []);

  const embedUrl = useMemo(() => buildTallyEmbedUrl(prefill), [prefill]);
  const hasPrefill = Boolean(prefill.commodity || prefill.route || prefill.cargo_value);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (isTallySubmittedMessage(event)) {
        setSubmitted(true);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <StructuredData
        id="breadcrumb"
        data={buildBreadcrumbSchema([
          {name: 'Home', path: '/'},
          {name: 'Get Quotes', path: '/get-quotes'},
        ])}
      />

      <div className="max-w-3xl">
        <p className="text-xs font-medium text-slate-500">
          Freight forwarding · Customs clearance · Trade finance
        </p>
        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          Need Competitive Freight Rates or Supply Chain Finance for This Shipment?
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          Share your commodity, route, and approximate cargo value to request quotes for sea
          freight, air freight, customs clearance, or supply chain finance.
        </p>
      </div>

      {hasPrefill && !submitted && (
        <div className="mt-6 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700">
          <span className="font-semibold text-slate-900">Pre-filled from your latest draft:</span>{' '}
          {[
            prefill.commodity ? `Commodity: ${prefill.commodity}` : '',
            prefill.route ? `Route: ${prefill.route}` : '',
            prefill.cargo_value ? `Value: ${prefill.currency || 'USD'} ${prefill.cargo_value}` : '',
          ]
            .filter(Boolean)
            .join(' · ')}
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        <div className="lg:col-span-8 rounded-lg border border-slate-200 bg-white overflow-hidden">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Shipment Quote Request Form
            </h2>
          </div>

          {submitted ? (
            <div role="status" className="px-6 py-16 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" aria-hidden="true" />
              <h3 className="mt-4 font-display text-xl font-bold text-slate-900">
                Quote request received
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
                Thank you for submitting your shipment details. Our team will follow up via the
                company email or WhatsApp number you provided.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setIsLoading(true);
                }}
                className="mt-6 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Submit another request
              </button>
            </div>
          ) : (
            <div className="relative min-h-[560px] h-[680px] bg-white">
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

        <aside className="lg:col-span-4 space-y-6">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-6">
            <h2 className="font-display text-base font-semibold text-slate-900">
              How quotes work
            </h2>
            <ol className="mt-3 space-y-3 text-sm text-slate-600 list-decimal pl-5">
              <li>Draft your Commercial or Proforma Invoice in the generator.</li>
              <li>Your commodity, route, and cargo value carry over automatically.</li>
              <li>Select the freight, clearance, or trade finance services you need.</li>
              <li>Submit with consent to receive direct responses.</li>
            </ol>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Prepare your shipment first
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Estimate cargo volume or duty exposure before requesting rates.
            </p>
            <div className="mt-4 flex flex-col gap-2 text-sm font-semibold">
              <Link to="/" className="text-slate-900 hover:text-emerald-700">
                Open Document Generator →
              </Link>
              <Link to="/cbm-calculator" className="text-slate-900 hover:text-emerald-700">
                Open CBM Calculator →
              </Link>
              <Link to="/landed-cost-calculator" className="text-slate-900 hover:text-emerald-700">
                Open Landed Cost Calculator →
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
