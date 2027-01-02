import React, {useMemo, useState} from 'react';
import {ArrowRight, Plus, RotateCcw, Trash2} from 'lucide-react';
import {useQuoteModal} from '../components/QuoteModal';
import {ROUTE_META_MAP} from '../data/site';
import {Link, usePageMeta} from '../lib/router';
import {buildBreadcrumbSchema, buildWebApplicationSchema, StructuredData} from '../lib/seo';

type DimensionUnit = 'cm' | 'm' | 'in';

interface CartonRow {
  id: string;
  label: string;
  length: number | '';
  width: number | '';
  height: number | '';
  count: number | '';
  weightKg: number | '';
}

interface ContainerSpec {
  id: string;
  name: string;
  capacityCbm: number;
  maxPayloadKg: number;
}

const CONTAINERS: ContainerSpec[] = [
  {id: '20ft', name: '20ft Standard', capacityCbm: 33, maxPayloadKg: 28000},
  {id: '40ft', name: '40ft Standard', capacityCbm: 67, maxPayloadKg: 26500},
  {id: '40hc', name: '40ft High Cube (40HC)', capacityCbm: 76, maxPayloadKg: 26200},
];

const UNIT_TO_CM: Record<DimensionUnit, number> = {
  cm: 1,
  m: 100,
  in: 2.54,
};

function makeRow(initial?: Partial<CartonRow>): CartonRow {
  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `row-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return {
    id,
    label: '',
    length: '',
    width: '',
    height: '',
    count: 1,
    weightKg: '',
    ...initial,
  };
}

function parseNum(raw: string): number | '' {
  if (raw.trim() === '') return '';
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : '';
}

function toNum(v: number | ''): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : 0;
}

function fmt(v: number, decimals = 2): string {
  return v.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function CbmCalculatorPage() {
  const meta = ROUTE_META_MAP['/cbm-calculator'];
  usePageMeta(meta.title, meta.description, meta.path);
  const {openQuoteModal} = useQuoteModal();

  const [dimUnit, setDimUnit] = useState<DimensionUnit>('cm');
  const [airDivisor, setAirDivisor] = useState<number | ''>(6000);
  const [rows, setRows] = useState<CartonRow[]>([
    makeRow({
      id: 'cbm-row-initial',
      label: 'Standard Carton',
      length: 60,
      width: 40,
      height: 40,
      count: 20,
      weightKg: 18,
    }),
  ]);

  const updateRow = <K extends keyof CartonRow>(id: string, field: K, value: CartonRow[K]) => {
    setRows((prev) => prev.map((row) => (row.id === id ? {...row, [field]: value} : row)));
  };

  const addRow = () => setRows((prev) => [...prev, makeRow({count: 1})]);

  const removeRow = (id: string) => {
    setRows((prev) => (prev.length <= 1 ? [makeRow({count: 1})] : prev.filter((r) => r.id !== id)));
  };

  const handleReset = () => {
    setDimUnit('cm');
    setAirDivisor(6000);
    setRows([makeRow({count: 1})]);
  };

  const results = useMemo(() => {
    const factor = UNIT_TO_CM[dimUnit];
    const effectiveDivisor = toNum(airDivisor) > 0 ? toNum(airDivisor) : 6000;

    let totalCartons = 0;
    let totalCbm = 0;
    let actualWeightKg = 0;
    let volumetricWeightKg = 0;

    for (const row of rows) {
      const lCm = toNum(row.length) * factor;
      const wCm = toNum(row.width) * factor;
      const hCm = toNum(row.height) * factor;
      const qty = toNum(row.count);
      const wt = toNum(row.weightKg);

      const volumeCm3 = lCm * wCm * hCm;
      totalCartons += qty;
      totalCbm += (volumeCm3 / 1_000_000) * qty;
      actualWeightKg += wt * qty;
      volumetricWeightKg += (volumeCm3 / effectiveDivisor) * qty;
    }

    const totalCft = totalCbm * 35.3147;
    const chargeableWeightKg = Math.max(actualWeightKg, volumetricWeightKg);
    const lclRevenueTons = Math.max(totalCbm, actualWeightKg / 1000);
    const weightDriver =
      chargeableWeightKg === 0
        ? 'none'
        : volumetricWeightKg > actualWeightKg
          ? 'volumetric'
          : 'actual';

    return {
      totalCartons,
      totalCbm,
      totalCft,
      actualWeightKg,
      volumetricWeightKg,
      chargeableWeightKg,
      lclRevenueTons,
      weightDriver,
      effectiveDivisor,
    };
  }, [rows, dimUnit, airDivisor]);

  const unitLabel = dimUnit === 'in' ? 'inch' : dimUnit;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <StructuredData
        id="breadcrumb"
        data={buildBreadcrumbSchema([
          {name: 'Home', path: '/'},
          {name: 'CBM Calculator', path: '/cbm-calculator'},
        ])}
      />
      <StructuredData
        id="webapp-cbm"
        data={buildWebApplicationSchema('TradeDocGen CBM Calculator', meta.description, '/cbm-calculator')}
      />
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-slate-500">
            Global freight planning tool · All figures are estimates
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
            CBM &amp; Container Load Calculator
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Calculate total shipment volume in cubic meters (CBM), air freight volumetric and
            chargeable weight, and estimated 20ft, 40ft, and 40HC container fill.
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
        {/* Input panel */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Dimensions &amp; Air Divisor
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Choose one dimension unit for all rows. Weights are entered in kilograms (KG).
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <div
                  role="group"
                  aria-label="Dimension unit"
                  className="inline-flex rounded-md bg-slate-100 p-1"
                >
                  {(['cm', 'm', 'in'] as DimensionUnit[]).map((u) => {
                    const active = dimUnit === u;
                    return (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setDimUnit(u)}
                        className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {u === 'in' ? 'inch' : u}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="w-full sm:w-64">
                <label
                  htmlFor="air-divisor-input"
                  className="mb-1 block text-xs font-medium text-slate-600"
                >
                  Air Volumetric Divisor (cm³/kg)
                </label>
                <input
                  id="air-divisor-input"
                  type="number"
                  min="1"
                  step="100"
                  value={airDivisor}
                  onChange={(e) => setAirDivisor(parseNum(e.target.value))}
                  placeholder="6000"
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 tabular-nums"
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Standard IATA air freight: 6000 · Express couriers often use 5000.
                </p>
              </div>
              <button
                type="button"
                onClick={addRow}
                className="inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add Carton Size
              </button>
            </div>

            <div className="mt-5 divide-y divide-slate-200 border-t border-b border-slate-200">
              {rows.map((row, idx) => {
                const factor = UNIT_TO_CM[dimUnit];
                const rowCbm =
                  ((toNum(row.length) * factor * toNum(row.width) * factor * toNum(row.height) * factor) /
                    1_000_000) *
                  toNum(row.count);

                return (
                  <div key={row.id} className="py-5 space-y-3">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-xs font-semibold text-slate-800">
                          Line {idx + 1}
                        </span>
                        <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                          · {fmt(rowCbm, 3)} CBM
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeRow(row.id)}
                        aria-label={`Remove line ${idx + 1}`}
                        className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-slate-500 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        {rows.length > 1 ? 'Delete' : 'Clear'}
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
                      <div className="col-span-2 sm:col-span-6">
                        <label
                          htmlFor={`cbm-label-${row.id}`}
                          className="mb-1 block text-xs font-medium text-slate-600"
                        >
                          Package description (optional)
                        </label>
                        <input
                          id={`cbm-label-${row.id}`}
                          type="text"
                          value={row.label}
                          onChange={(e) => updateRow(row.id, 'label', e.target.value)}
                          placeholder="e.g., Export Carton, Euro Pallet, Wooden Crate"
                          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`cbm-l-${row.id}`}
                          className="mb-1 block text-xs font-medium text-slate-600"
                        >
                          Length ({unitLabel})
                        </label>
                        <input
                          id={`cbm-l-${row.id}`}
                          type="number"
                          min="0"
                          step="any"
                          value={row.length}
                          onChange={(e) => updateRow(row.id, 'length', parseNum(e.target.value))}
                          placeholder="0"
                          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 tabular-nums"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`cbm-w-${row.id}`}
                          className="mb-1 block text-xs font-medium text-slate-600"
                        >
                          Width ({unitLabel})
                        </label>
                        <input
                          id={`cbm-w-${row.id}`}
                          type="number"
                          min="0"
                          step="any"
                          value={row.width}
                          onChange={(e) => updateRow(row.id, 'width', parseNum(e.target.value))}
                          placeholder="0"
                          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 tabular-nums"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`cbm-h-${row.id}`}
                          className="mb-1 block text-xs font-medium text-slate-600"
                        >
                          Height ({unitLabel})
                        </label>
                        <input
                          id={`cbm-h-${row.id}`}
                          type="number"
                          min="0"
                          step="any"
                          value={row.height}
                          onChange={(e) => updateRow(row.id, 'height', parseNum(e.target.value))}
                          placeholder="0"
                          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 tabular-nums"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`cbm-cnt-${row.id}`}
                          className="mb-1 block text-xs font-medium text-slate-600"
                        >
                          Cartons
                        </label>
                        <input
                          id={`cbm-cnt-${row.id}`}
                          type="number"
                          min="0"
                          step="1"
                          value={row.count}
                          onChange={(e) => updateRow(row.id, 'count', parseNum(e.target.value))}
                          placeholder="1"
                          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 tabular-nums"
                        />
                      </div>
                      <div className="col-span-2 sm:col-span-2">
                        <label
                          htmlFor={`cbm-wt-${row.id}`}
                          className="mb-1 block text-xs font-medium text-slate-600"
                        >
                          Weight / carton (KG)
                        </label>
                        <input
                          id={`cbm-wt-${row.id}`}
                          type="number"
                          min="0"
                          step="any"
                          value={row.weightKg}
                          onChange={(e) => updateRow(row.id, 'weightKg', parseNum(e.target.value))}
                          placeholder="0.00"
                          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 tabular-nums"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 px-5 py-4 text-xs leading-relaxed text-slate-600">
            <span className="font-semibold text-slate-900">Estimate notice:</span> Container
            volumes (20ft ≈ 33 CBM, 40ft ≈ 67 CBM, 40HC ≈ 76 CBM) and chargeable weights are
            planning estimates only. Actual usable space depends on pallet dimensions, carton
            stackability, weight limits, and carrier stowage rules. Read more in our{' '}
            <Link
              to="/blog/category/logistics-shipping"
              className="font-medium text-emerald-700 hover:underline"
            >
              Logistics &amp; Shipping guides
            </Link>
            .
          </div>
        </div>

        {/* Results summary rail */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-6 space-y-6">
            <div>
              <p className="text-[11px] font-semibold tracking-wide text-slate-500">
                Estimated Shipment Results
              </p>
              <div className="mt-2 flex items-baseline justify-between gap-4">
                <div className="font-mono text-3xl font-bold text-slate-900 tabular-nums">
                  {fmt(results.totalCbm, 3)} <span className="text-lg font-medium text-slate-500">CBM</span>
                </div>
                <div className="text-right font-mono text-xs text-slate-500 tabular-nums">
                  {fmt(results.totalCft, 1)} CFT · {results.totalCartons} pkgs
                </div>
              </div>
            </div>

            <div className="divide-y divide-slate-200 border-t border-b border-slate-200 text-sm">
              <div className="flex items-center justify-between py-3">
                <span className="text-slate-600">Actual Gross Weight</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {fmt(results.actualWeightKg, 2)} KG
                </span>
              </div>
              <div className="flex items-center justify-between py-3">
                <span className="text-slate-600">
                  Air Volumetric Weight (÷ {results.effectiveDivisor})
                </span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {fmt(results.volumetricWeightKg, 2)} KG
                </span>
              </div>
              <div className="flex items-center justify-between py-3">
                <div>
                  <span className="font-semibold text-slate-900">Air Chargeable Weight</span>
                  {results.weightDriver !== 'none' && (
                    <div className="text-[11px] text-slate-500">
                      {results.weightDriver === 'volumetric'
                        ? 'Volumetric weight applies (higher)'
                        : 'Actual gross weight applies (higher)'}
                    </div>
                  )}
                </div>
                <span className="font-mono text-base font-bold text-slate-900 tabular-nums">
                  {fmt(results.chargeableWeightKg, 2)} KG
                </span>
              </div>
              <div className="flex items-center justify-between py-3">
                <div>
                  <span className="text-slate-600">LCL Sea Freight (W/M Est.)</span>
                  <div className="text-[11px] text-slate-500">Higher of CBM or metric tons</div>
                </div>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {fmt(results.lclRevenueTons, 3)} RT
                </span>
              </div>
            </div>

            {/* Estimated Container Fill */}
            <div className="space-y-4">
              <div className="flex items-baseline justify-between">
                <h2 className="font-display text-sm font-semibold text-slate-900">
                  Estimated Container Fill
                </h2>
                <span className="text-[11px] text-slate-500">Approximate</span>
              </div>

              {CONTAINERS.map((container) => {
                const rawPct =
                  results.totalCbm > 0 ? (results.totalCbm / container.capacityCbm) * 100 : 0;
                const barWidth = Math.min(rawPct, 100);
                const containersNeeded =
                  results.totalCbm > container.capacityCbm
                    ? Math.ceil(results.totalCbm / container.capacityCbm)
                    : 1;
                const weightWarning = results.actualWeightKg > container.maxPayloadKg;

                return (
                  <div key={container.id} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="font-medium text-slate-800">
                        {container.name}{' '}
                        <span className="text-slate-500 font-normal">
                          (~{container.capacityCbm} CBM)
                        </span>
                      </span>
                      <span className="font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        {fmt(rawPct, 1)}%
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-sm bg-slate-200">
                      <div
                        className={`h-full transition-all duration-200 ${
                          rawPct > 100 ? 'bg-slate-900' : 'bg-emerald-500'
                        }`}
                        style={{width: `${barWidth}%`}}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-500">
                      <span>
                        {rawPct > 100
                          ? `Exceeds 1 container (est. ${containersNeeded} × ${container.name})`
                          : results.totalCbm > 0
                            ? `Est. ${fmt(container.capacityCbm - results.totalCbm, 2)} CBM remaining`
                            : `Max approx. ${(container.maxPayloadKg / 1000).toFixed(1)} MT payload`}
                      </span>
                      {weightWarning && (
                        <span className="font-medium text-amber-700">Over payload limit</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 space-y-2.5">
              <button
                type="button"
                onClick={() =>
                  openQuoteModal({
                    total_cbm: results.totalCbm > 0 ? results.totalCbm.toFixed(3) : undefined,
                    gross_weight_kg:
                      results.actualWeightKg > 0 ? results.actualWeightKg.toFixed(2) : undefined,
                    chargeable_weight_kg:
                      results.chargeableWeightKg > 0
                        ? results.chargeableWeightKg.toFixed(2)
                        : undefined,
                  })
                }
                className="w-full inline-flex items-center justify-center rounded-md bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-600 hover:text-white transition-colors cursor-pointer"
              >
                Get Freight &amp; Trade Finance Quote
              </button>
              <div className="flex items-center justify-between text-xs font-semibold pt-1">
                <Link to="/landed-cost-calculator" className="text-slate-700 hover:text-emerald-700">
                  Landed Cost Calculator →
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
