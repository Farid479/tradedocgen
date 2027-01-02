export type DocTab = 'commercial-invoice' | 'proforma-invoice' | 'packing-list';

export interface PartyDetails {
  companyName: string;
  address: string;
  country: string;
  taxId: string;
  contactPerson: string;
  email: string;
}

export interface ShipmentDetails {
  docNumbers: Record<DocTab, string>;
  issueDate: string;
  currency: string;
  incoterm: string;
  namedPlace: string;
  paymentTerm: string;
  portOfLoading: string;
  portOfDischarge: string;
  originCountry: string;
  vesselOrFlight: string;
  notes: string;
}

export interface LineItem {
  id: string;
  description: string;
  hsCode: string;
  quantity: number | '';
  unit: string;
  unitPrice: number | '';
  packageCount: number | '';
  packageType: string;
  netWeightKg: number | '';
  grossWeightKg: number | '';
  cbm: number | '';
}

export interface BankDetails {
  bankName: string;
  swiftBic: string;
  accountOrIban: string;
  bankAddress: string;
}

export interface SignatureDetails {
  signatoryName: string;
  signatoryTitle: string;
  placeAndDate: string;
}

export interface TradeDocumentDraft {
  logoDataUrl: string | null;
  exporter: PartyDetails;
  importer: PartyDetails;
  shipment: ShipmentDetails;
  items: LineItem[];
  freight: number | '';
  insurance: number | '';
  bank: BankDetails;
  signature: SignatureDetails;
}

export const DRAFT_STORAGE_KEY = 'tradedocgen_draft_v1';

export const ITEM_UNITS = ['PCS', 'Cartons', 'KG', 'MT', 'Sets', 'Boxes', 'Pallets', 'Liters'];
export const PACKAGE_TYPES = ['Cartons', 'Pallets', 'Crates', 'Boxes', 'Bags', 'Drums', 'Bundles', 'Rolls'];

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `item-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function generateDocNumber(prefix: 'CI' | 'PI' | 'PL'): string {
  const year = new Date().getFullYear();
  return `${prefix}-${year}-001`;
}

export function createEmptyLineItem(customId?: string): LineItem {
  return {
    id: customId ?? generateId(),
    description: '',
    hsCode: '',
    quantity: '',
    unit: 'PCS',
    unitPrice: '',
    packageCount: '',
    packageType: 'Cartons',
    netWeightKg: '',
    grossWeightKg: '',
    cbm: '',
  };
}

export function createEmptyDraft(options?: {deterministic?: boolean}): TradeDocumentDraft {
  const deterministic = Boolean(options?.deterministic);
  return {
    logoDataUrl: null,
    exporter: {
      companyName: '',
      address: '',
      country: '',
      taxId: '',
      contactPerson: '',
      email: '',
    },
    importer: {
      companyName: '',
      address: '',
      country: '',
      taxId: '',
      contactPerson: '',
      email: '',
    },
    shipment: {
      docNumbers: {
        'commercial-invoice': generateDocNumber('CI'),
        'proforma-invoice': generateDocNumber('PI'),
        'packing-list': generateDocNumber('PL'),
      },
      issueDate: deterministic ? '' : getTodayIso(),
      currency: 'USD',
      incoterm: 'FOB',
      namedPlace: '',
      paymentTerm: '100% T/T in Advance',
      portOfLoading: '',
      portOfDischarge: '',
      originCountry: '',
      vesselOrFlight: '',
      notes: '',
    },
    items: [createEmptyLineItem(deterministic ? 'item-initial-1' : undefined)],
    freight: '',
    insurance: '',
    bank: {
      bankName: '',
      swiftBic: '',
      accountOrIban: '',
      bankAddress: '',
    },
    signature: {
      signatoryName: '',
      signatoryTitle: '',
      placeAndDate: '',
    },
  };
}

export function toNumeric(value: number | ''): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

export interface DocumentTotals {
  subtotal: number;
  freight: number;
  insurance: number;
  grandTotal: number;
  totalPackages: number;
  totalNetWeightKg: number;
  totalGrossWeightKg: number;
  totalCbm: number;
}

export function calculateDocumentTotals(draft: TradeDocumentDraft): DocumentTotals {
  const subtotal = draft.items.reduce(
    (sum, item) => sum + toNumeric(item.quantity) * toNumeric(item.unitPrice),
    0,
  );
  const freight = toNumeric(draft.freight);
  const insurance = toNumeric(draft.insurance);
  const grandTotal = subtotal + freight + insurance;

  const totalPackages = draft.items.reduce((sum, item) => sum + toNumeric(item.packageCount), 0);
  const totalNetWeightKg = draft.items.reduce((sum, item) => sum + toNumeric(item.netWeightKg), 0);
  const totalGrossWeightKg = draft.items.reduce(
    (sum, item) => sum + toNumeric(item.grossWeightKg),
    0,
  );
  const totalCbm = draft.items.reduce((sum, item) => sum + toNumeric(item.cbm), 0);

  return {
    subtotal,
    freight,
    insurance,
    grandTotal,
    totalPackages,
    totalNetWeightKg,
    totalGrossWeightKg,
    totalCbm,
  };
}

export function formatMoney(amount: number, currencyCode: string): string {
  const code = currencyCode || 'USD';
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: code,
      minimumFractionDigits: code === 'JPY' || code === 'KRW' || code === 'VND' ? 0 : 2,
      maximumFractionDigits: code === 'JPY' || code === 'KRW' || code === 'VND' ? 0 : 2,
    }).format(amount);
  } catch {
    return `${code} ${amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
}

export function formatDecimal(value: number, decimals = 2): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function getDocumentTitle(tab: DocTab): string {
  switch (tab) {
    case 'commercial-invoice':
      return 'COMMERCIAL INVOICE';
    case 'proforma-invoice':
      return 'PROFORMA INVOICE';
    case 'packing-list':
      return 'PACKING LIST';
  }
}

export function getDocumentLabel(tab: DocTab): string {
  switch (tab) {
    case 'commercial-invoice':
      return 'Commercial Invoice';
    case 'proforma-invoice':
      return 'Proforma Invoice';
    case 'packing-list':
      return 'Packing List';
  }
}
