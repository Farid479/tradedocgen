import React, {useMemo, useState} from 'react';
import {ArrowRight, RotateCcw} from 'lucide-react';
import {useQuoteModal} from '../components/QuoteModal';
import {SearchableSelect} from '../components/SearchableSelect';
import {GLOBAL_CURRENCIES} from '../data/globalTrade';
import {ROUTE_META_MAP} from '../data/site';
import {Link, usePageMeta} from '../lib/router';
import {buildBreadcrumbSchema, buildWebApplicationSchema, StructuredData} from '../lib/seo';
import {formatMoney} from '../types/tradeDocument';

type DutyBasis = 'CIF' | 'FOB';
type VatBase = 'cif_plus_duty' | 'customs_value_only';

function parseNum(raw: string): number | '' {
  if (raw.trim() === '') return '';
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : '';
}

function toNum(v: number | ''): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : 0;
}

export function LandedCostCalculatorPage() {
  const meta = ROUTE_META_MAP['/landed-cost-calculator'];
  usePageMeta(meta.title, meta.description, meta.path);
  const {openQuoteModal} = useQuoteModal();

  const [currency, setCurrency] = useState('USD');
  const [dutyBasis, setDutyBasis] = useState<DutyBasis>('CIF');
  const [vatBase, setVatBase] = useState<VatBase>('cif_plus_duty');
  const [goodsValue, setGoodsValue] = useState<number | ''>(25000);
  const [freight, setFreight] = useState<number | ''>(2400);
  const [insurance, setInsurance] = useState<number | ''>(150);
  const [dutyPercent, setDutyPercent] = useState<number | ''>(5);
  const [vatPercent, setVatPercent] = useState<number | ''>(10);
  const [clearanceCharges, setClearanceCharges] = useState<number | ''>(650);
  const [quantity, setQuantity] = useState<number | ''>(1000);

  const currencyOptions = useMemo(
    () =>
      GLOBAL_CURRENCIES.map((curr) => ({
        value: curr.code,
        label: `${curr.code} – ${curr.name}`,
        meta: curr.symbol,
      })),
    [],
  );

  const handleReset = () => {
    setCurrency('USD');
    setDutyBasis('CIF');
    setVatBase('cif_plus_duty');
    setGoodsValue('');
    setFreight('');
    setInsurance('');
    setDutyPercent('');
    setVatPercent('');
    setClearanceCharges('');
    setQuantity('');
  };

  const results = useMemo(() => {
    const g = toNum(goodsValue);
    const f = toNum(freight);
    const ins = toNum(insurance);
    const dPct = toNum(dutyPercent);
    const vPct = toNum(vatPercent);
    const local = toNum(clearanceCharges);
    const qty = toNum(quantity);

    const customsValue = dutyBasis === 'CIF' ? g + f + ins : g;
    const dutyAmount = customsValue * (dPct / 100);
    const taxableVatBase = vatBase === 'cif_plus_duty' ? customsValue + dutyAmount : customsValue;
    const vatAmount = taxableVatBase * (vPct / 100);

    const totalLandedCost = g + f + ins + dutyAmount + vatAmount + local;
    const perUnitCost = qty > 0 ? totalLandedCost / qty : 0;
    const extraOverGoods = totalLandedCost - g;
    const upliftPct = g > 0 ? (extraOverGoods / g) * 100 : 0;

    return {
      goodsValue: g,
      freightAndInsurance: f + ins,
      customsValue,
      dutyAmount,
      vatAmount,
      localCharges: local,
      totalLandedCost,
      perUnitCost,
      extraOverGoods,
      upliftPct,
      qty,
    };
  }, [goodsValue, freight, insurance, dutyPercent, vatPercent, clearanceCharges, quantity, dutyBasis, vatBase]);

  const segments = [
    {label: 'Goods', value: results.goodsValue, color: 'bg-slate-900'},
    {label: 'Freight & Ins.', value: results.freightAndInsurance, color: 'bg-slate-500'},
    {label: 'Customs Duty', value: results.dutyAmount, color: 'bg-emerald-600'},
    {label: 'VAT / GST', value: results.vatAmount, color: 'bg-emerald-400'},
    {label: 'Local Charges', value: results.localCharges, color: 'bg-slate-300'},
  ];

  const inputClass =
    'w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 tabular-nums placeholder:font-sans placeholder:text-slate-400';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <StructuredData
        id="breadcrumb"
        data={buildBreadcrumbSchema([
          {name: 'Home', path: '/'},
          {name: 'Landed Cost Calculator', path: '/landed-cost-calculator'},
        ])}
      />
      <StructuredData
        id="webapp-landed"
        data={buildWebApplicationSchema(
          'TradeDocGen Landed Cost Calculator',
          meta.description,
          '/landed-cost-calculator',
        )}
      />
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-slate-500">
            Global import cost estimator · User-entered rates · Estimates only
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            Landed Cost Calculator
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Estimate total and per-unit import landed cost across goods value, freight, insurance,
            customs duty, VAT/GST, and local clearance charges in any major currency.
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-auto"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Inputs column */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6 space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200 pb-5">
              <div className="w-full sm:w-64">
                <SearchableSelect
                  label="Currency"
                  value={currency}
                  onChange={(val) => setCurrency(val || 'USD')}
                  options={currencyOptions}
                  placeholder="Select Currency"
                  searchPlaceholder="Search currency (USD, EUR, INR…)"
                />
              </div>

              <div>
                <div className="mb-1 text-xs font-medium text-slate-600">Duty Valuation Basis</div>
                <div
                  role="group"
                  aria-label="Duty valuation basis"
                  className="inline-flex rounded-md bg-slate-100 p-1"
                >
                  {(['CIF', 'FOB'] as DutyBasis[]).map((basis) => {
                    const active = dutyBasis === basis;
                    return (
                      <button
                        key={basis}
                        type="button"
                        onClick={() => setDutyBasis(basis)}
                        className={`rounded px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {basis}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-slate-600 -mt-2">
              {dutyBasis === 'CIF'
                ? 'CIF basis (used by EU, UK, India, China, UAE, Singapore, Brazil, and most countries): duty is calculated on Goods + Freight + Insurance.'
                : 'FOB basis (used by US, Canada, Australia, and select jurisdictions): duty is calculated on Goods value only.'}
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="lc-goods"
                  className="mb-1 block text-xs font-medium text-slate-600"
                >
                  Goods value ({currency})
                </label>
                <input
                  id="lc-goods"
                  type="number"
                  min="0"
                  step="any"
                  value={goodsValue}
                  onChange={(e) => setGoodsValue(parseNum(e.target.value))}
                  placeholder="0.00"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="lc-qty"
                  className="mb-1 block text-xs font-medium text-slate-600"
                >
                  Total quantity (units)
                </label>
                <input
                  id="lc-qty"
                  type="number"
                  min="0"
                  step="any"
                  value={quantity}
                  onChange={(e) => setQuantity(parseNum(e.target.value))}
                  placeholder="e.g., 1000"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="lc-freight"
                  className="mb-1 block text-xs font-medium text-slate-600"
                >
                  International freight ({currency})
                </label>
                <input
                  id="lc-freight"
                  type="number"
                  min="0"
                  step="any"
                  value={freight}
                  onChange={(e) => setFreight(parseNum(e.target.value))}
                  placeholder="0.00"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="lc-insurance"
                  className="mb-1 block text-xs font-medium text-slate-600"
                >
                  Cargo insurance ({currency})
                </label>
                <input
                  id="lc-insurance"
                  type="number"
                  min="0"
                  step="any"
                  value={insurance}
                  onChange={(e) => setInsurance(parseNum(e.target.value))}
                  placeholder="0.00"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="lc-duty"
                  className="mb-1 block text-xs font-medium text-slate-600"
                >
                  Customs duty rate (%)
                </label>
                <input
                  id="lc-duty"
                  type="number"
                  min="0"
                  step="any"
                  value={dutyPercent}
                  onChange={(e) => setDutyPercent(parseNum(e.target.value))}
                  placeholder="e.g., 5"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="lc-vat"
                  className="mb-1 block text-xs font-medium text-slate-600"
                >
                  VAT / GST rate (%)
                </label>
                <input
                  id="lc-vat"
                  type="number"
                  min="0"
                  step="any"
                  value={vatPercent}
                  onChange={(e) => setVatPercent(parseNum(e.target.value))}
                  placeholder="e.g., 10"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="lc-clearance"
                  className="mb-1 block text-xs font-medium text-slate-600"
                >
                  Clearance &amp; local charges ({currency})
                </label>
                <input
                  id="lc-clearance"
                  type="number"
                  min="0"
                  step="any"
                  value={clearanceCharges}
                  onChange={(e) => setClearanceCharges(parseNum(e.target.value))}
                  placeholder="Brokerage, port THC, trucking"
                  className={inputClass}
                />
              </div>

              <div>
                <label
                  htmlFor="lc-vat-base"
                  className="mb-1 block text-xs font-medium text-slate-600"
                >
                  VAT / GST applies to
                </label>
                <select
                  id="lc-vat-base"
                  value={vatBase}
                  onChange={(e) => setVatBase(e.target.value as VatBase)}
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                >
                  <option value="cif_plus_duty">Customs Value + Duty (most common)</option>
                  <option value="customs_value_only">Customs Value only</option>
                </select>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 px-5 py-4 text-xs leading-relaxed text-slate-600">
            <span className="font-semibold text-slate-900">Estimate disclaimer:</span> You enter
            your own duty, VAT/GST, freight, and clearance rates. Results are planning estimates
            only and do not replace official customs assessments, anti-dumping duties, or advice
            from a licensed customs broker. Explore our{' '}
            <Link
              to="/blog/category/customs-hs-codes"
              className="font-medium text-emerald-700 hover:underline"
            >
              Customs &amp; HS Codes guides
            </Link>
            .
          </div>
        </div>

        {/* Summary results rail */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-6 space-y-6">
            <div>
              <p className="text-[11px] font-semibold tracking-wide text-slate-500">
                Total Estimated Landed Cost
              </p>
              <div className="mt-2 font-mono text-3xl font-bold text-slate-900 tabular-nums">
                {formatMoney(results.totalLandedCost, currency)}
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
                <span>
                  Per unit:{' '}
                  <strong className="font-mono text-slate-900 tabular-nums">
                    {results.qty > 0 ? formatMoney(results.perUnitCost, currency) : '—'}
                  </strong>
                </span>
                {results.goodsValue > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      +{results.upliftPct.toFixed(1)}% above goods value
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Proportional Cost Bar */}
            {results.totalLandedCost > 0 && (
              <div className="space-y-2.5">
                <div className="flex h-3 w-full overflow-hidden rounded-sm bg-slate-200">
                  {segments.map((seg) => {
                    const pct = (seg.value / results.totalLandedCost) * 100;
                    if (pct <= 0) return null;
                    return (
                      <div
                        key={seg.label}
                        className={`${seg.color} h-full transition-all duration-200`}
                        style={{width: `${pct}%`}}
                        title={`${seg.label}: ${formatMoney(seg.value, currency)} (${pct.toFixed(1)}%)`}
                      />
                    );
                  })}
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-600">
                  {segments.map((seg) => {
                    if (seg.value <= 0) return null;
                    const pct = (seg.value / results.totalLandedCost) * 100;
                    return (
                      <span key={seg.label} className="inline-flex items-center gap-1.5">
                        <span
                          aria-hidden="true"
                          className={`inline-block h-2 w-2 rounded-[2px] ${seg.color}`}
                        />
                        <span>
                          {seg.label} <span className="font-mono tabular-nums">{pct.toFixed(0)}%</span>
                        </span>
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="divide-y divide-slate-200 border-t border-b border-slate-200 text-sm">
              <div className="flex items-center justify-between py-2.5">
                <span className="text-slate-600">Customs Value ({dutyBasis} basis)</span>
                <span className="font-mono font-medium text-slate-900 tabular-nums">
                  {formatMoney(results.customsValue, currency)}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-slate-600">Goods Value</span>
                <span className="font-mono text-slate-900 tabular-nums">
                  {formatMoney(results.goodsValue, currency)}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-slate-600">Freight &amp; Insurance</span>
                <span className="font-mono text-slate-900 tabular-nums">
                  {formatMoney(results.freightAndInsurance, currency)}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-slate-600">
                  Estimated Duty ({toNum(dutyPercent)}%)
                </span>
                <span className="font-mono text-slate-900 tabular-nums">
                  {formatMoney(results.dutyAmount, currency)}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-slate-600">
                  Estimated VAT / GST ({toNum(vatPercent)}%)
                </span>
                <span className="font-mono text-slate-900 tabular-nums">
                  {formatMoney(results.vatAmount, currency)}
                </span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <span className="text-slate-600">Clearance &amp; Local Charges</span>
                <span className="font-mono text-slate-900 tabular-nums">
                  {formatMoney(results.localCharges, currency)}
                </span>
              </div>
              <div className="flex items-center justify-between py-3 font-semibold text-slate-900">
                <span>Total Estimated Landed Cost</span>
                <span className="font-mono tabular-nums">
                  {formatMoney(results.totalLandedCost, currency)}
                </span>
              </div>
              <div className="flex items-center justify-between py-3 font-semibold text-slate-900">
                <span>Estimated Cost per Unit</span>
                <span className="font-mono tabular-nums">
                  {results.qty > 0 ? formatMoney(results.perUnitCost, currency) : '—'}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() =>
                  openQuoteModal({
                    currency,
                    cargo_value:
                      results.goodsValue > 0 ? results.goodsValue.toFixed(2) : undefined,
                    duty_basis: dutyBasis,
                  })
                }
                className="w-full inline-flex items-center justify-center rounded-md bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-600 hover:text-white transition-colors cursor-pointer"
              >
                Get Freight &amp; Trade Finance Quote
              </button>
              <div className="flex items-center justify-between text-xs font-semibold pt-1">
                <Link to="/cbm-calculator" className="text-slate-700 hover:text-emerald-700">
                  CBM Calculator →
                </Link>
                <Link
                  to="/"
                  className="inline-flex items-center gap-1 text-slate-700 hover:text-emerald-700"
                >
                  Document Generator
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
