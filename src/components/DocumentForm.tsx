import React, {useMemo, useRef, useState} from 'react';
import {ChevronDown, Plus, Trash2, Upload, X} from 'lucide-react';
import {
  GLOBAL_COUNTRIES,
  GLOBAL_CURRENCIES,
  INCOTERMS_2020,
  PAYMENT_TERMS,
} from '../data/globalTrade';
import {
  calculateDocumentTotals,
  createEmptyLineItem,
  formatDecimal,
  formatMoney,
  ITEM_UNITS,
  PACKAGE_TYPES,
  toNumeric,
  type DocTab,
  type LineItem,
  type PartyDetails,
  type TradeDocumentDraft,
} from '../types/tradeDocument';
import {SearchableSelect} from './SearchableSelect';

interface DocumentFormProps {
  tab: DocTab;
  draft: TradeDocumentDraft;
  onChange: (updater: (prev: TradeDocumentDraft) => TradeDocumentDraft) => void;
}

const inputBaseClass =
  'w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 transition-colors hover:border-slate-400';
const labelBaseClass = 'mb-1 block text-xs font-medium text-slate-600';

function parseOptionalNumber(raw: string): number | '' {
  if (raw.trim() === '') return '';
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : '';
}

export function DocumentForm({tab, draft, onChange}: DocumentFormProps) {
  const [bankOpen, setBankOpen] = useState(false);
  const [logoError, setLogoError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isPackingList = tab === 'packing-list';
  const currency = draft.shipment.currency || 'USD';
  const totals = useMemo(() => calculateDocumentTotals(draft), [draft]);

  const countryOptions = useMemo(
    () =>
      GLOBAL_COUNTRIES.map((country) => ({
        value: country.name,
        label: country.name,
        meta: country.code,
      })),
    [],
  );

  const currencyOptions = useMemo(
    () =>
      GLOBAL_CURRENCIES.map((curr) => ({
        value: curr.code,
        label: `${curr.code} – ${curr.name}`,
        meta: curr.symbol,
      })),
    [],
  );

  const updateParty = (partyKey: 'exporter' | 'importer', field: keyof PartyDetails, val: string) => {
    onChange((prev) => {
      const next: TradeDocumentDraft = {
        ...prev,
        [partyKey]: {
          ...prev[partyKey],
          [field]: val,
        },
      };
      if (partyKey === 'exporter' && field === 'country' && !prev.shipment.originCountry) {
        next.shipment = {
          ...prev.shipment,
          originCountry: val,
        };
      }
      return next;
    });
  };

  const updateShipment = <K extends keyof TradeDocumentDraft['shipment']>(
    field: K,
    val: TradeDocumentDraft['shipment'][K],
  ) => {
    onChange((prev) => ({
      ...prev,
      shipment: {
        ...prev.shipment,
        [field]: val,
      },
    }));
  };

  const updateDocNumber = (val: string) => {
    onChange((prev) => ({
      ...prev,
      shipment: {
        ...prev.shipment,
        docNumbers: {
          ...prev.shipment.docNumbers,
          [tab]: val,
        },
      },
    }));
  };

  const updateItem = <K extends keyof LineItem>(itemId: string, field: K, val: LineItem[K]) => {
    onChange((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === itemId ? {...item, [field]: val} : item)),
    }));
  };

  const handleAddItem = () => {
    onChange((prev) => ({
      ...prev,
      items: [...prev.items, createEmptyLineItem()],
    }));
  };

  const handleDeleteItem = (itemId: string) => {
    onChange((prev) => {
      if (prev.items.length <= 1) {
        return {...prev, items: [createEmptyLineItem()]};
      }
      return {...prev, items: prev.items.filter((item) => item.id !== itemId)};
    });
  };

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!['image/png', 'image/jpeg', 'image/jpg'].includes(file.type)) {
      setLogoError('Please upload a PNG or JPG image.');
      event.target.value = '';
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setLogoError('Logo image must be under 2 MB.');
      event.target.value = '';
      return;
    }

    setLogoError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : null;
      onChange((prev) => ({...prev, logoDataUrl: result}));
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Company Logo Upload */}
      <div className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4 min-w-0">
            {draft.logoDataUrl ? (
              <img
                src={draft.logoDataUrl}
                alt="Uploaded company logo"
                className="h-12 w-16 rounded border border-slate-200 bg-slate-50 object-contain p-1 shrink-0"
              />
            ) : null}
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">Company Logo</h2>
              <p className="mt-1 text-xs text-slate-500">
                PNG or JPG (max 2 MB), displayed top-left on your document and saved locally in
                your browser.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg"
              onChange={handleLogoUpload}
              className="hidden"
              aria-label="Upload company logo"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              {draft.logoDataUrl ? 'Replace Logo' : 'Upload Logo'}
            </button>
            {draft.logoDataUrl && (
              <button
                type="button"
                onClick={() => onChange((prev) => ({...prev, logoDataUrl: null}))}
                aria-label="Remove logo"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
        {logoError && (
          <p role="alert" className="mt-3 text-xs font-medium text-red-700">
            {logoError}
          </p>
        )}
      </div>

      {/* Exporter & Importer Blocks */}
      <div className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="font-display text-base font-semibold text-slate-900">
          Exporter &amp; Importer Details
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Shared automatically across Commercial Invoice, Proforma Invoice, and Packing List.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {/* Exporter */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-slate-800 border-b border-slate-200 pb-1.5">
              Exporter (Seller)
            </h3>
            <div>
              <label htmlFor="exp-company" className={labelBaseClass}>
                Company name
              </label>
              <input
                id="exp-company"
                type="text"
                value={draft.exporter.companyName}
                onChange={(e) => updateParty('exporter', 'companyName', e.target.value)}
                placeholder="e.g., Horizon Exports Ltd."
                className={inputBaseClass}
              />
            </div>
            <div>
              <label htmlFor="exp-address" className={labelBaseClass}>
                Street address &amp; city
              </label>
              <textarea
                id="exp-address"
                rows={2}
                value={draft.exporter.address}
                onChange={(e) => updateParty('exporter', 'address', e.target.value)}
                placeholder="Street, industrial park, city, postal code"
                className={inputBaseClass}
              />
            </div>
            <SearchableSelect
              label="Country of Origin / Exporter Country"
              value={draft.exporter.country}
              onChange={(val) => updateParty('exporter', 'country', val)}
              options={countryOptions}
              placeholder="Select Origin Country"
              searchPlaceholder="Search country or ISO code…"
            />
            <div>
              <label htmlFor="exp-tax" className={labelBaseClass}>
                Tax ID / EORI / IEC / EIN / VAT
              </label>
              <input
                id="exp-tax"
                type="text"
                value={draft.exporter.taxId}
                onChange={(e) => updateParty('exporter', 'taxId', e.target.value)}
                placeholder="Tax registration or exporter code"
                className={inputBaseClass}
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="exp-contact" className={labelBaseClass}>
                  Contact person
                </label>
                <input
                  id="exp-contact"
                  type="text"
                  value={draft.exporter.contactPerson}
                  onChange={(e) => updateParty('exporter', 'contactPerson', e.target.value)}
                  placeholder="Full name"
                  className={inputBaseClass}
                />
              </div>
              <div>
                <label htmlFor="exp-email" className={labelBaseClass}>
                  Email
                </label>
                <input
                  id="exp-email"
                  type="email"
                  value={draft.exporter.email}
                  onChange={(e) => updateParty('exporter', 'email', e.target.value)}
                  placeholder="exports@company.com"
                  className={inputBaseClass}
                />
              </div>
            </div>
          </div>

          {/* Importer */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-slate-800 border-b border-slate-200 pb-1.5">
              Importer (Consignee)
            </h3>
            <div>
              <label htmlFor="imp-company" className={labelBaseClass}>
                Company name
              </label>
              <input
                id="imp-company"
                type="text"
                value={draft.importer.companyName}
                onChange={(e) => updateParty('importer', 'companyName', e.target.value)}
                placeholder="e.g., Meridian Imports GmbH"
                className={inputBaseClass}
              />
            </div>
            <div>
              <label htmlFor="imp-address" className={labelBaseClass}>
                Street address &amp; city
              </label>
              <textarea
                id="imp-address"
                rows={2}
                value={draft.importer.address}
                onChange={(e) => updateParty('importer', 'address', e.target.value)}
                placeholder="Street, suite, city, postal code"
                className={inputBaseClass}
              />
            </div>
            <SearchableSelect
              label="Destination / Importer Country"
              value={draft.importer.country}
              onChange={(val) => updateParty('importer', 'country', val)}
              options={countryOptions}
              placeholder="Select Destination Country"
              searchPlaceholder="Search country or ISO code…"
            />
            <div>
              <label htmlFor="imp-tax" className={labelBaseClass}>
                Tax ID / EORI / VAT / RFC / CNPJ
              </label>
              <input
                id="imp-tax"
                type="text"
                value={draft.importer.taxId}
                onChange={(e) => updateParty('importer', 'taxId', e.target.value)}
                placeholder="Importer tax or customs ID"
                className={inputBaseClass}
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="imp-contact" className={labelBaseClass}>
                  Contact person
                </label>
                <input
                  id="imp-contact"
                  type="text"
                  value={draft.importer.contactPerson}
                  onChange={(e) => updateParty('importer', 'contactPerson', e.target.value)}
                  placeholder="Full name"
                  className={inputBaseClass}
                />
              </div>
              <div>
                <label htmlFor="imp-email" className={labelBaseClass}>
                  Email
                </label>
                <input
                  id="imp-email"
                  type="email"
                  value={draft.importer.email}
                  onChange={(e) => updateParty('importer', 'email', e.target.value)}
                  placeholder="imports@company.com"
                  className={inputBaseClass}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Shipment Details */}
      <div className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="font-display text-base font-semibold text-slate-900">
          Shipment &amp; Terms
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="doc-number-input" className={labelBaseClass}>
              Document number
            </label>
            <input
              id="doc-number-input"
              type="text"
              value={draft.shipment.docNumbers[tab]}
              onChange={(e) => updateDocNumber(e.target.value)}
              className={`${inputBaseClass} font-mono`}
            />
          </div>

          <div>
            <label htmlFor="issue-date-input" className={labelBaseClass}>
              Issue date
            </label>
            <input
              id="issue-date-input"
              type="date"
              value={draft.shipment.issueDate}
              onChange={(e) => updateShipment('issueDate', e.target.value)}
              className={inputBaseClass}
            />
          </div>

          <SearchableSelect
            label="Currency"
            value={currency}
            onChange={(val) => updateShipment('currency', val || 'USD')}
            options={currencyOptions}
            placeholder="Select Currency"
            searchPlaceholder="Search currency (USD, EUR, INR…)"
          />

          <div>
            <label htmlFor="incoterms-select" className={labelBaseClass}>
              Incoterms 2020
            </label>
            <select
              id="incoterms-select"
              value={draft.shipment.incoterm}
              onChange={(e) => updateShipment('incoterm', e.target.value)}
              className={inputBaseClass}
            >
              {INCOTERMS_2020.map((term) => (
                <option key={term.code} value={term.code}>
                  {term.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="named-place-input" className={labelBaseClass}>
              Named Place / Port
            </label>
            <input
              id="named-place-input"
              type="text"
              value={draft.shipment.namedPlace}
              onChange={(e) => updateShipment('namedPlace', e.target.value)}
              placeholder="e.g., Rotterdam, Jebel Ali, Singapore, Shanghai"
              className={inputBaseClass}
            />
          </div>

          <div>
            <label htmlFor="payment-terms-select" className={labelBaseClass}>
              Payment Terms
            </label>
            <select
              id="payment-terms-select"
              value={draft.shipment.paymentTerm}
              onChange={(e) => updateShipment('paymentTerm', e.target.value)}
              className={inputBaseClass}
            >
              {PAYMENT_TERMS.map((term) => (
                <option key={term} value={term}>
                  {term}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="port-loading-input" className={labelBaseClass}>
              Port of Loading (Origin Port / Airport)
            </label>
            <input
              id="port-loading-input"
              type="text"
              value={draft.shipment.portOfLoading}
              onChange={(e) => updateShipment('portOfLoading', e.target.value)}
              placeholder="e.g., Shanghai, Nhava Sheva, Hamburg, Santos"
              className={inputBaseClass}
            />
          </div>

          <div>
            <label htmlFor="port-discharge-input" className={labelBaseClass}>
              Port of Discharge (Destination Port / Airport)
            </label>
            <input
              id="port-discharge-input"
              type="text"
              value={draft.shipment.portOfDischarge}
              onChange={(e) => updateShipment('portOfDischarge', e.target.value)}
              placeholder="e.g., Los Angeles, Rotterdam, Jebel Ali, Felixstowe"
              className={inputBaseClass}
            />
          </div>

          <SearchableSelect
            label="Country of Origin of Goods"
            value={draft.shipment.originCountry}
            onChange={(val) => updateShipment('originCountry', val)}
            options={countryOptions}
            placeholder="Select Origin Country"
            searchPlaceholder="Search country or ISO code…"
          />

          <div>
            <label htmlFor="vessel-input" className={labelBaseClass}>
              Vessel / Flight Number
            </label>
            <input
              id="vessel-input"
              type="text"
              value={draft.shipment.vesselOrFlight}
              onChange={(e) => updateShipment('vesselOrFlight', e.target.value)}
              placeholder="e.g., MSC Aurora / EK 9821"
              className={inputBaseClass}
            />
          </div>
        </div>
      </div>

      {/* Dynamic Line Items */}
      <div className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              {isPackingList ? 'Packing List Items' : 'Line Items'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {isPackingList
                ? 'Package counts, net/gross weights (KG), and CBM volumes sync directly to the Packing List.'
                : 'Add items with HS codes, quantities, pricing, and weights. Weights carry over to Packing List.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddItem}
            className="inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add Row
          </button>
        </div>

        <div className="mt-5 divide-y divide-slate-200 border-t border-b border-slate-200">
          {draft.items.map((item, idx) => {
            const lineTotal = toNumeric(item.quantity) * toNumeric(item.unitPrice);
            return (
              <div key={item.id} className="py-5 space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <div className="text-xs font-semibold text-slate-700">
                    Item {idx + 1}
                    {!isPackingList && (item.quantity !== '' || item.unitPrice !== '') && (
                      <span className="ml-2 font-mono font-medium text-slate-500 tabular-nums">
                        · Line total: {formatMoney(lineTotal, currency)}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteItem(item.id)}
                    aria-label={`Remove item ${idx + 1}`}
                    className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-slate-500 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {draft.items.length > 1 ? 'Delete' : 'Clear'}
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                  <div className="sm:col-span-8">
                    <label htmlFor={`desc-${item.id}`} className={labelBaseClass}>
                      Description of goods
                    </label>
                    <input
                      id={`desc-${item.id}`}
                      type="text"
                      value={item.description}
                      onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                      placeholder="Product name, specification, grade, model"
                      className={inputBaseClass}
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label htmlFor={`hs-${item.id}`} className={labelBaseClass}>
                      HS / HTS / TARIC Code
                    </label>
                    <input
                      id={`hs-${item.id}`}
                      type="text"
                      value={item.hsCode}
                      onChange={(e) => updateItem(item.id, 'hsCode', e.target.value)}
                      placeholder="e.g., 8471.30.00"
                      className={`${inputBaseClass} font-mono`}
                    />
                  </div>
                </div>

                {isPackingList ? (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                    <div>
                      <label htmlFor={`pkg-count-${item.id}`} className={labelBaseClass}>
                        Package qty
                      </label>
                      <input
                        id={`pkg-count-${item.id}`}
                        type="number"
                        min="0"
                        step="1"
                        value={item.packageCount}
                        onChange={(e) =>
                          updateItem(item.id, 'packageCount', parseOptionalNumber(e.target.value))
                        }
                        placeholder="0"
                        className={`${inputBaseClass} font-mono tabular-nums`}
                      />
                    </div>
                    <div>
                      <label htmlFor={`pkg-type-${item.id}`} className={labelBaseClass}>
                        Package type
                      </label>
                      <select
                        id={`pkg-type-${item.id}`}
                        value={item.packageType}
                        onChange={(e) => updateItem(item.id, 'packageType', e.target.value)}
                        className={inputBaseClass}
                      >
                        {PACKAGE_TYPES.map((pkg) => (
                          <option key={pkg} value={pkg}>
                            {pkg}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor={`nw-${item.id}`} className={labelBaseClass}>
                        Net wt (KG)
                      </label>
                      <input
                        id={`nw-${item.id}`}
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.netWeightKg}
                        onChange={(e) =>
                          updateItem(item.id, 'netWeightKg', parseOptionalNumber(e.target.value))
                        }
                        placeholder="0.00"
                        className={`${inputBaseClass} font-mono tabular-nums`}
                      />
                    </div>
                    <div>
                      <label htmlFor={`gw-${item.id}`} className={labelBaseClass}>
                        Gross wt (KG)
                      </label>
                      <input
                        id={`gw-${item.id}`}
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.grossWeightKg}
                        onChange={(e) =>
                          updateItem(item.id, 'grossWeightKg', parseOptionalNumber(e.target.value))
                        }
                        placeholder="0.00"
                        className={`${inputBaseClass} font-mono tabular-nums`}
                      />
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <label htmlFor={`cbm-${item.id}`} className={labelBaseClass}>
                        Volume (CBM)
                      </label>
                      <input
                        id={`cbm-${item.id}`}
                        type="number"
                        min="0"
                        step="0.001"
                        value={item.cbm}
                        onChange={(e) =>
                          updateItem(item.id, 'cbm', parseOptionalNumber(e.target.value))
                        }
                        placeholder="0.000"
                        className={`${inputBaseClass} font-mono tabular-nums`}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                    <div>
                      <label htmlFor={`qty-${item.id}`} className={labelBaseClass}>
                        Quantity
                      </label>
                      <input
                        id={`qty-${item.id}`}
                        type="number"
                        min="0"
                        step="any"
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(item.id, 'quantity', parseOptionalNumber(e.target.value))
                        }
                        placeholder="0"
                        className={`${inputBaseClass} font-mono tabular-nums`}
                      />
                    </div>
                    <div>
                      <label htmlFor={`unit-${item.id}`} className={labelBaseClass}>
                        Unit
                      </label>
                      <select
                        id={`unit-${item.id}`}
                        value={item.unit}
                        onChange={(e) => updateItem(item.id, 'unit', e.target.value)}
                        className={inputBaseClass}
                      >
                        {ITEM_UNITS.map((unit) => (
                          <option key={unit} value={unit}>
                            {unit}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor={`price-${item.id}`} className={labelBaseClass}>
                        Unit price ({currency})
                      </label>
                      <input
                        id={`price-${item.id}`}
                        type="number"
                        min="0"
                        step="any"
                        value={item.unitPrice}
                        onChange={(e) =>
                          updateItem(item.id, 'unitPrice', parseOptionalNumber(e.target.value))
                        }
                        placeholder="0.00"
                        className={`${inputBaseClass} font-mono tabular-nums`}
                      />
                    </div>
                    <div>
                      <label htmlFor={`nw-inv-${item.id}`} className={labelBaseClass}>
                        Net wt (KG)
                      </label>
                      <input
                        id={`nw-inv-${item.id}`}
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.netWeightKg}
                        onChange={(e) =>
                          updateItem(item.id, 'netWeightKg', parseOptionalNumber(e.target.value))
                        }
                        placeholder="Optional"
                        className={`${inputBaseClass} font-mono tabular-nums`}
                      />
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <label htmlFor={`gw-inv-${item.id}`} className={labelBaseClass}>
                        Gross wt (KG)
                      </label>
                      <input
                        id={`gw-inv-${item.id}`}
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.grossWeightKg}
                        onChange={(e) =>
                          updateItem(item.id, 'grossWeightKg', parseOptionalNumber(e.target.value))
                        }
                        placeholder="Optional"
                        className={`${inputBaseClass} font-mono tabular-nums`}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Totals / Optional Charges */}
        {isPackingList ? (
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="text-slate-500">Total Packages</span>
              <div className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {totals.totalPackages}
              </div>
            </div>
            <div>
              <span className="text-slate-500">Total Net Weight</span>
              <div className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {formatDecimal(totals.totalNetWeightKg, 2)} KG
              </div>
            </div>
            <div>
              <span className="text-slate-500">Total Gross Weight</span>
              <div className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {formatDecimal(totals.totalGrossWeightKg, 2)} KG
              </div>
            </div>
            <div>
              <span className="text-slate-500">Total Volume</span>
              <div className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {formatDecimal(totals.totalCbm, 3)} CBM
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-12 items-end">
            <div className="sm:col-span-3">
              <label htmlFor="freight-input" className={labelBaseClass}>
                Freight ({currency}, optional)
              </label>
              <input
                id="freight-input"
                type="number"
                min="0"
                step="any"
                value={draft.freight}
                onChange={(e) =>
                  onChange((prev) => ({...prev, freight: parseOptionalNumber(e.target.value)}))
                }
                placeholder="0.00"
                className={`${inputBaseClass} font-mono tabular-nums`}
              />
            </div>
            <div className="sm:col-span-3">
              <label htmlFor="insurance-input" className={labelBaseClass}>
                Insurance ({currency}, optional)
              </label>
              <input
                id="insurance-input"
                type="number"
                min="0"
                step="any"
                value={draft.insurance}
                onChange={(e) =>
                  onChange((prev) => ({...prev, insurance: parseOptionalNumber(e.target.value)}))
                }
                placeholder="0.00"
                className={`${inputBaseClass} font-mono tabular-nums`}
              />
            </div>
            <div className="sm:col-span-6 flex items-baseline justify-between sm:justify-end gap-6 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-200">
              <div className="text-right">
                <div className="text-[11px] text-slate-500">Subtotal</div>
                <div className="font-mono text-xs font-medium text-slate-700 tabular-nums">
                  {formatMoney(totals.subtotal, currency)}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] font-medium text-slate-600">Grand Total</div>
                <div className="font-mono text-base font-bold text-slate-900 tabular-nums">
                  {formatMoney(totals.grandTotal, currency)}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Collapsible Bank Details, Notes & Signature Block */}
      <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
        <button
          type="button"
          onClick={() => setBankOpen((prev) => !prev)}
          aria-expanded={bankOpen}
          className="flex w-full items-center justify-between px-5 py-4 text-left hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Bank Details, Remarks &amp; Signature Block
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Optional beneficiary bank, SWIFT/BIC, IBAN/account, remarks, and authorized signatory.
            </p>
          </div>
          <ChevronDown
            aria-hidden="true"
            className={`h-5 w-5 text-slate-500 transition-transform duration-200 ${
              bankOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {bankOpen && (
          <div className="border-t border-slate-200 px-5 py-5 space-y-5">
            {!isPackingList && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="bank-name" className={labelBaseClass}>
                    Beneficiary bank name
                  </label>
                  <input
                    id="bank-name"
                    type="text"
                    value={draft.bank.bankName}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        bank: {...prev.bank, bankName: e.target.value},
                      }))
                    }
                    placeholder="Bank name"
                    className={inputBaseClass}
                  />
                </div>
                <div>
                  <label htmlFor="bank-swift" className={labelBaseClass}>
                    SWIFT / BIC code
                  </label>
                  <input
                    id="bank-swift"
                    type="text"
                    value={draft.bank.swiftBic}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        bank: {...prev.bank, swiftBic: e.target.value},
                      }))
                    }
                    placeholder="e.g., CHASUS33 / DEUTDEFF"
                    className={`${inputBaseClass} font-mono`}
                  />
                </div>
                <div>
                  <label htmlFor="bank-account" className={labelBaseClass}>
                    Account number / IBAN
                  </label>
                  <input
                    id="bank-account"
                    type="text"
                    value={draft.bank.accountOrIban}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        bank: {...prev.bank, accountOrIban: e.target.value},
                      }))
                    }
                    placeholder="Account number or IBAN"
                    className={`${inputBaseClass} font-mono`}
                  />
                </div>
                <div>
                  <label htmlFor="bank-address" className={labelBaseClass}>
                    Bank branch / routing notes
                  </label>
                  <input
                    id="bank-address"
                    type="text"
                    value={draft.bank.bankAddress}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        bank: {...prev.bank, bankAddress: e.target.value},
                      }))
                    }
                    placeholder="Optional branch address or routing code"
                    className={inputBaseClass}
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="shipment-notes" className={labelBaseClass}>
                Remarks / Customs declarations
              </label>
              <textarea
                id="shipment-notes"
                rows={2}
                value={draft.shipment.notes}
                onChange={(e) => updateShipment('notes', e.target.value)}
                placeholder="e.g., Origin declaration, L/C reference, shipping marks, or special instructions"
                className={inputBaseClass}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 pt-2 border-t border-slate-200">
              <div>
                <label htmlFor="sig-name" className={labelBaseClass}>
                  Signatory name
                </label>
                <input
                  id="sig-name"
                  type="text"
                  value={draft.signature.signatoryName}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      signature: {...prev.signature, signatoryName: e.target.value},
                    }))
                  }
                  placeholder="Full name"
                  className={inputBaseClass}
                />
              </div>
              <div>
                <label htmlFor="sig-title" className={labelBaseClass}>
                  Title / role
                </label>
                <input
                  id="sig-title"
                  type="text"
                  value={draft.signature.signatoryTitle}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      signature: {...prev.signature, signatoryTitle: e.target.value},
                    }))
                  }
                  placeholder="e.g., Export Manager"
                  className={inputBaseClass}
                />
              </div>
              <div>
                <label htmlFor="sig-place" className={labelBaseClass}>
                  Place &amp; date
                </label>
                <input
                  id="sig-place"
                  type="text"
                  value={draft.signature.placeAndDate}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      signature: {...prev.signature, placeAndDate: e.target.value},
                    }))
                  }
                  placeholder="e.g., Rotterdam, 2026-12-26"
                  className={inputBaseClass}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
