import React from 'react';
import {
  calculateDocumentTotals,
  formatDecimal,
  formatMoney,
  getDocumentTitle,
  toNumeric,
  type DocTab,
  type TradeDocumentDraft,
} from '../types/tradeDocument';

interface DocumentPreviewProps {
  tab: DocTab;
  draft: TradeDocumentDraft;
  mode?: 'preview' | 'print';
}

export function DocumentPreview({tab, draft, mode = 'preview'}: DocumentPreviewProps) {
  const isPrint = mode === 'print';
  const isPackingList = tab === 'packing-list';
  const docTitle = getDocumentTitle(tab);
  const docNumber = draft.shipment.docNumbers[tab] || '—';
  const currency = draft.shipment.currency || 'USD';
  const totals = calculateDocumentTotals(draft);

  const hasBankDetails =
    draft.bank.bankName.trim() ||
    draft.bank.swiftBic.trim() ||
    draft.bank.accountOrIban.trim() ||
    draft.bank.bankAddress.trim();

  const hasSignatureDetails =
    draft.signature.signatoryName.trim() ||
    draft.signature.signatoryTitle.trim() ||
    draft.signature.placeAndDate.trim();

  const hasNotes = draft.shipment.notes.trim().length > 0;

  return (
    <div
      className={
        isPrint
          ? 'print-document-sheet text-slate-900 bg-white font-sans'
          : 'rounded-lg border border-slate-200 bg-white p-5 shadow-xs text-slate-900 font-sans'
      }
    >
      {/* Header: Logo + Exporter + Document Title */}
      <div
        className={`flex items-start justify-between gap-4 border-b-2 border-slate-900 ${
          isPrint ? 'pb-5' : 'pb-4'
        }`}
      >
        <div className="flex items-start gap-3 min-w-0">
          {draft.logoDataUrl ? (
            <img
              src={draft.logoDataUrl}
              alt="Company logo"
              className={`${
                isPrint ? 'h-14 max-w-[140px]' : 'h-10 max-w-[96px]'
              } w-auto object-contain shrink-0`}
            />
          ) : !isPrint ? (
            <div className="h-10 w-10 rounded border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center text-[10px] font-medium text-slate-400 shrink-0">
              Logo
            </div>
          ) : null}

          <div className="min-w-0">
            <div
              className={`font-display font-bold text-slate-900 leading-tight ${
                isPrint ? 'text-base' : 'text-xs'
              }`}
            >
              {draft.exporter.companyName || (isPrint ? '' : 'Exporter Company Name')}
            </div>
            {(draft.exporter.address || !isPrint) && (
              <div
                className={`mt-0.5 text-slate-600 whitespace-pre-line ${
                  isPrint ? 'text-[11px] leading-snug' : 'text-[10px] leading-snug'
                }`}
              >
                {draft.exporter.address || 'Street Address, City'}
              </div>
            )}
            <div
              className={`text-slate-600 ${isPrint ? 'text-[11px]' : 'text-[10px]'}`}
            >
              {[
                draft.exporter.country || (isPrint ? '' : 'Origin Country'),
                draft.exporter.taxId ? `Tax ID: ${draft.exporter.taxId}` : '',
              ]
                .filter(Boolean)
                .join(' · ')}
            </div>
            {(draft.exporter.contactPerson || draft.exporter.email) && (
              <div
                className={`text-slate-500 ${isPrint ? 'text-[10px]' : 'text-[10px]'}`}
              >
                {[draft.exporter.contactPerson, draft.exporter.email].filter(Boolean).join(' · ')}
              </div>
            )}
          </div>
        </div>

        <div className="text-right shrink-0">
          <h2
            className={`font-display font-bold tracking-tight text-slate-900 ${
              isPrint ? 'text-xl' : 'text-sm'
            }`}
          >
            {docTitle}
          </h2>
          <div
            className={`mt-1 font-mono tabular-nums text-slate-600 ${
              isPrint ? 'text-xs' : 'text-[11px]'
            }`}
          >
            <div>No: {docNumber}</div>
            {draft.shipment.issueDate && <div>Date: {draft.shipment.issueDate}</div>}
          </div>
        </div>
      </div>

      {/* Importer + Shipment Metadata */}
      <div
        className={`grid grid-cols-2 gap-4 border-b border-slate-200 ${
          isPrint ? 'py-4 text-[11px] gap-8' : 'py-3.5 text-[10px]'
        }`}
      >
        <div className="space-y-0.5 min-w-0">
          <div className="font-semibold text-slate-900 mb-1">
            {isPackingList ? 'Ship To / Consignee' : 'Bill To / Importer (Consignee)'}
          </div>
          <div className="font-medium text-slate-900">
            {draft.importer.companyName || (isPrint ? '—' : 'Importer Company Name')}
          </div>
          {(draft.importer.address || !isPrint) && (
            <div className="text-slate-600 whitespace-pre-line leading-snug">
              {draft.importer.address || 'Street Address, City'}
            </div>
          )}
          <div className="text-slate-600">
            {draft.importer.country || (isPrint ? '' : 'Destination Country')}
          </div>
          {draft.importer.taxId && (
            <div className="text-slate-600">Tax ID: {draft.importer.taxId}</div>
          )}
          {(draft.importer.contactPerson || draft.importer.email) && (
            <div className="text-slate-500">
              {[draft.importer.contactPerson, draft.importer.email].filter(Boolean).join(' · ')}
            </div>
          )}
        </div>

        <div className="space-y-1 min-w-0">
          <div className="font-semibold text-slate-900 mb-1">Shipment Details</div>
          <div className="grid grid-cols-[auto_1fr] gap-x-2.5 gap-y-0.5 text-slate-600">
            <span className="text-slate-500">Incoterms:</span>
            <span className="font-medium text-slate-900 break-words">
              {draft.shipment.incoterm}
              {draft.shipment.namedPlace ? ` ${draft.shipment.namedPlace}` : ''}
            </span>

            {!isPackingList && (
              <>
                <span className="text-slate-500">Currency:</span>
                <span className="font-mono font-medium text-slate-900">{currency}</span>
                <span className="text-slate-500">Payment:</span>
                <span className="text-slate-900 break-words">{draft.shipment.paymentTerm || '—'}</span>
              </>
            )}

            <span className="text-slate-500">Origin:</span>
            <span className="text-slate-900 break-words">
              {draft.shipment.originCountry || draft.exporter.country || '—'}
            </span>

            <span className="text-slate-500">POL:</span>
            <span className="text-slate-900 break-words">
              {draft.shipment.portOfLoading || '—'}
            </span>

            <span className="text-slate-500">POD:</span>
            <span className="text-slate-900 break-words">
              {draft.shipment.portOfDischarge || '—'}
            </span>

            {draft.shipment.vesselOrFlight && (
              <>
                <span className="text-slate-500">Vessel/Flight:</span>
                <span className="text-slate-900 break-words">{draft.shipment.vesselOrFlight}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Line Items Table */}
      <div className={`${isPrint ? 'mt-5' : 'mt-4'} overflow-x-auto`}>
        {isPackingList ? (
          <table className={`w-full border-collapse ${isPrint ? 'text-[11px]' : 'text-[10px]'}`}>
            <thead>
              <tr className="bg-slate-900 text-white">
                <th className={`text-left font-semibold ${isPrint ? 'px-2.5 py-2' : 'px-2 py-1.5'}`}>
                  Description
                </th>
                <th className={`text-left font-semibold ${isPrint ? 'px-2 py-2' : 'px-1.5 py-1.5'}`}>
                  HS Code
                </th>
                <th className={`text-right font-semibold ${isPrint ? 'px-2 py-2' : 'px-1.5 py-1.5'}`}>
                  Packages
                </th>
                <th className={`text-right font-semibold ${isPrint ? 'px-2 py-2' : 'px-1.5 py-1.5'}`}>
                  Net (KG)
                </th>
                <th className={`text-right font-semibold ${isPrint ? 'px-2 py-2' : 'px-1.5 py-1.5'}`}>
                  Gross (KG)
                </th>
                <th className={`text-right font-semibold ${isPrint ? 'px-2.5 py-2' : 'px-2 py-1.5'}`}>
                  CBM
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 border-b border-slate-300">
              {draft.items.map((item, idx) => (
                <tr key={item.id} className="align-top">
                  <td className={`${isPrint ? 'px-2.5 py-2' : 'px-2 py-2'} text-slate-900`}>
                    {item.description || (
                      <span className="text-slate-400">Item {idx + 1} description</span>
                    )}
                  </td>
                  <td
                    className={`${
                      isPrint ? 'px-2 py-2' : 'px-1.5 py-2'
                    } font-mono text-slate-600 tabular-nums whitespace-nowrap`}
                  >
                    {item.hsCode || '—'}
                  </td>
                  <td
                    className={`${
                      isPrint ? 'px-2 py-2' : 'px-1.5 py-2'
                    } text-right font-mono text-slate-900 tabular-nums whitespace-nowrap`}
                  >
                    {item.packageCount !== ''
                      ? `${item.packageCount} ${item.packageType}`
                      : item.quantity !== ''
                        ? `${item.quantity} ${item.unit}`
                        : '—'}
                  </td>
                  <td
                    className={`${
                      isPrint ? 'px-2 py-2' : 'px-1.5 py-2'
                    } text-right font-mono text-slate-900 tabular-nums whitespace-nowrap`}
                  >
                    {item.netWeightKg !== '' ? formatDecimal(toNumeric(item.netWeightKg), 2) : '—'}
                  </td>
                  <td
                    className={`${
                      isPrint ? 'px-2 py-2' : 'px-1.5 py-2'
                    } text-right font-mono text-slate-900 tabular-nums whitespace-nowrap`}
                  >
                    {item.grossWeightKg !== ''
                      ? formatDecimal(toNumeric(item.grossWeightKg), 2)
                      : '—'}
                  </td>
                  <td
                    className={`${
                      isPrint ? 'px-2.5 py-2' : 'px-2 py-2'
                    } text-right font-mono text-slate-900 tabular-nums whitespace-nowrap`}
                  >
                    {item.cbm !== '' ? formatDecimal(toNumeric(item.cbm), 3) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className={`w-full border-collapse ${isPrint ? 'text-[11px]' : 'text-[10px]'}`}>
            <thead>
              <tr className="bg-slate-900 text-white">
                <th className={`text-left font-semibold ${isPrint ? 'px-2.5 py-2' : 'px-2 py-1.5'}`}>
                  Description
                </th>
                <th className={`text-left font-semibold ${isPrint ? 'px-2 py-2' : 'px-1.5 py-1.5'}`}>
                  HS Code
                </th>
                <th className={`text-right font-semibold ${isPrint ? 'px-2 py-2' : 'px-1.5 py-1.5'}`}>
                  Qty
                </th>
                <th className={`text-right font-semibold ${isPrint ? 'px-2 py-2' : 'px-1.5 py-1.5'}`}>
                  Unit Price
                </th>
                <th className={`text-right font-semibold ${isPrint ? 'px-2.5 py-2' : 'px-2 py-1.5'}`}>
                  Amount
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 border-b border-slate-300">
              {draft.items.map((item, idx) => {
                const qty = toNumeric(item.quantity);
                const price = toNumeric(item.unitPrice);
                const lineTotal = qty * price;
                const hasValues = item.quantity !== '' || item.unitPrice !== '';
                return (
                  <tr key={item.id} className="align-top">
                    <td className={`${isPrint ? 'px-2.5 py-2' : 'px-2 py-2'} text-slate-900`}>
                      <div>
                        {item.description || (
                          <span className="text-slate-400">Item {idx + 1} description</span>
                        )}
                      </div>
                      {(item.netWeightKg !== '' || item.grossWeightKg !== '') && (
                        <div className="mt-0.5 text-[9px] text-slate-500 font-mono tabular-nums">
                          {item.netWeightKg !== '' ? `NW: ${item.netWeightKg} kg` : ''}
                          {item.netWeightKg !== '' && item.grossWeightKg !== '' ? ' · ' : ''}
                          {item.grossWeightKg !== '' ? `GW: ${item.grossWeightKg} kg` : ''}
                        </div>
                      )}
                    </td>
                    <td
                      className={`${
                        isPrint ? 'px-2 py-2' : 'px-1.5 py-2'
                      } font-mono text-slate-600 tabular-nums whitespace-nowrap`}
                    >
                      {item.hsCode || '—'}
                    </td>
                    <td
                      className={`${
                        isPrint ? 'px-2 py-2' : 'px-1.5 py-2'
                      } text-right font-mono text-slate-900 tabular-nums whitespace-nowrap`}
                    >
                      {item.quantity !== '' ? `${item.quantity} ${item.unit}` : '—'}
                    </td>
                    <td
                      className={`${
                        isPrint ? 'px-2 py-2' : 'px-1.5 py-2'
                      } text-right font-mono text-slate-900 tabular-nums whitespace-nowrap`}
                    >
                      {item.unitPrice !== '' ? formatMoney(price, currency) : '—'}
                    </td>
                    <td
                      className={`${
                        isPrint ? 'px-2.5 py-2' : 'px-2 py-2'
                      } text-right font-mono font-medium text-slate-900 tabular-nums whitespace-nowrap`}
                    >
                      {hasValues ? formatMoney(lineTotal, currency) : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Totals Block */}
      <div className={`print-avoid-break flex justify-end ${isPrint ? 'mt-5' : 'mt-4'}`}>
        {isPackingList ? (
          <div className={`space-y-1.5 ${isPrint ? 'w-72 text-xs' : 'w-56 text-[10px]'}`}>
            <div className="flex justify-between gap-4 text-slate-600">
              <span>Total Packages</span>
              <span className="font-mono font-medium text-slate-900 tabular-nums">
                {totals.totalPackages}
              </span>
            </div>
            <div className="flex justify-between gap-4 text-slate-600">
              <span>Total Net Weight</span>
              <span className="font-mono font-medium text-slate-900 tabular-nums">
                {formatDecimal(totals.totalNetWeightKg, 2)} KG
              </span>
            </div>
            <div className="flex justify-between gap-4 border-t border-slate-300 pt-1.5 font-semibold text-slate-900">
              <span>Total Gross Weight</span>
              <span className="font-mono tabular-nums">
                {formatDecimal(totals.totalGrossWeightKg, 2)} KG
              </span>
            </div>
            <div className="flex justify-between gap-4 font-semibold text-slate-900">
              <span>Total Volume</span>
              <span className="font-mono tabular-nums">{formatDecimal(totals.totalCbm, 3)} CBM</span>
            </div>
          </div>
        ) : (
          <div className={`space-y-1.5 ${isPrint ? 'w-72 text-xs' : 'w-56 text-[10px]'}`}>
            <div className="flex justify-between gap-4 text-slate-600">
              <span>Subtotal ({currency})</span>
              <span className="font-mono font-medium text-slate-900 tabular-nums">
                {formatMoney(totals.subtotal, currency)}
              </span>
            </div>
            {totals.freight > 0 && (
              <div className="flex justify-between gap-4 text-slate-600">
                <span>Freight</span>
                <span className="font-mono text-slate-900 tabular-nums">
                  {formatMoney(totals.freight, currency)}
                </span>
              </div>
            )}
            {totals.insurance > 0 && (
              <div className="flex justify-between gap-4 text-slate-600">
                <span>Insurance</span>
                <span className="font-mono text-slate-900 tabular-nums">
                  {formatMoney(totals.insurance, currency)}
                </span>
              </div>
            )}
            <div className="flex justify-between gap-4 border-t-2 border-slate-900 pt-2 font-bold text-slate-900">
              <span>Grand Total ({currency})</span>
              <span className="font-mono tabular-nums">
                {formatMoney(totals.grandTotal, currency)}
              </span>
            </div>
            {(totals.totalNetWeightKg > 0 || totals.totalGrossWeightKg > 0) && (
              <div className="pt-1 text-[9px] text-slate-500 flex justify-between font-mono tabular-nums">
                <span>NW: {formatDecimal(totals.totalNetWeightKg, 2)} kg</span>
                <span>GW: {formatDecimal(totals.totalGrossWeightKg, 2)} kg</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bank Details & Notes */}
      {(hasBankDetails || hasNotes) && (
        <div
          className={`print-avoid-break border-t border-slate-200 grid grid-cols-1 gap-4 ${
            isPrint ? 'mt-6 pt-4 text-[11px] sm:grid-cols-2' : 'mt-4 pt-3 text-[10px]'
          }`}
        >
          {hasBankDetails && !isPackingList && (
            <div className="space-y-0.5">
              <div className="font-semibold text-slate-900">Beneficiary Bank Details</div>
              {draft.bank.bankName && <div className="text-slate-700">{draft.bank.bankName}</div>}
              {draft.bank.accountOrIban && (
                <div className="font-mono text-slate-700 break-all">
                  Acct / IBAN: {draft.bank.accountOrIban}
                </div>
              )}
              {draft.bank.swiftBic && (
                <div className="font-mono text-slate-700">SWIFT / BIC: {draft.bank.swiftBic}</div>
              )}
              {draft.bank.bankAddress && (
                <div className="text-slate-500 whitespace-pre-line">{draft.bank.bankAddress}</div>
              )}
            </div>
          )}

          {hasNotes && (
            <div className="space-y-0.5">
              <div className="font-semibold text-slate-900">Remarks / Declarations</div>
              <div className="text-slate-600 whitespace-pre-line leading-snug">
                {draft.shipment.notes}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Signature Block */}
      <div
        className={`print-avoid-break border-t border-slate-200 flex items-end justify-between gap-4 ${
          isPrint ? 'mt-10 pt-5 text-[11px]' : 'mt-6 pt-3 text-[10px]'
        }`}
      >
        <div className="text-slate-500">
          {draft.signature.placeAndDate ? (
            <div>{draft.signature.placeAndDate}</div>
          ) : (
            !isPrint && <span>Clean A4 PDF · No Watermark</span>
          )}
        </div>
        <div className={`text-right ${isPrint ? 'w-60' : 'w-44'}`}>
          <div className={`${isPrint ? 'h-12' : 'h-7'} border-b border-slate-400`} />
          <div className="mt-1.5 font-semibold text-slate-900">
            {hasSignatureDetails && draft.signature.signatoryName
              ? draft.signature.signatoryName
              : 'Authorized Signatory'}
          </div>
          {draft.signature.signatoryTitle && (
            <div className="text-slate-500">{draft.signature.signatoryTitle}</div>
          )}
          {!isPrint && !hasSignatureDetails && (
            <div className="text-slate-400">Signature &amp; Company Stamp</div>
          )}
        </div>
      </div>
    </div>
  );
}
