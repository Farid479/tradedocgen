export const SITE_CONFIG = {
  name: 'TradeDocGen',
  legalName: 'TRUE ORGANIX COMPANY LIMITED',
  domain: 'https://tradedocgen.com', // Replace with your production domain
  email: 'support@tradedocgen.com',
  address: {
    streetAddress: 'Room 303, 3rd Floor, No. 32 Xo Viet Nghe Tinh, Thanh My Tay Ward',
    addressLocality: 'Ho Chi Minh City',
    addressCountry: 'VN',
    countryName: 'Vietnam',
    formatted:
      'Room 303, 3rd Floor, No. 32 Xo Viet Nghe Tinh, Thanh My Tay Ward, Ho Chi Minh City, Vietnam',
  },
  tallyFormUrl: 'https://tally.so/r/LD04QJ',
  tallyEmbedUrl: 'https://tally.so/embed/LD04QJ?alignLeft=1&hideTitle=1&transparentBackground=1',
  // Replace with your exact live brand profile URLs when published
  socialProfiles: [
    {label: 'GitHub', url: 'https://github.com'},
    {label: 'LinkedIn', url: 'https://linkedin.com'},
  ],
};

export interface NavLinkItem {
  label: string;
  to: string;
}

export const PRIMARY_NAV_LINKS: NavLinkItem[] = [
  {label: 'Generator', to: '/'},
  {label: 'CBM Calculator', to: '/cbm-calculator'},
  {label: 'Landed Cost', to: '/landed-cost-calculator'},
  {label: 'Trade Guides', to: '/blog'},
  {label: 'Pricing', to: '/pricing'},
];

export interface BlogCategory {
  slug: string;
  name: string;
  description: string;
  overview: string;
  keyTopics: string[];
  recommendedTool: {label: string; to: string};
}

export const BLOG_CATEGORIES: BlogCategory[] = [
  {
    slug: 'export',
    name: 'Export',
    description: 'Documentation checklists, commercial invoicing, and export compliance fundamentals.',
    overview:
      'Export guides cover the paperwork, valuation checks, and pre-shipment workflows required to dispatch goods smoothly across borders between any countries worldwide. Learn how to keep Commercial Invoices, Proforma Invoices, and Packing Lists aligned before handing cargo to your carrier.',
    keyTopics: [
      'Commercial Invoice vs. Proforma Invoice preparation',
      'Packing List carton counts, net/gross weights, and CBM matching',
      'Exporter details, tax IDs, and named place Incoterms 2020 compliance',
      'Pre-shipment document checks to prevent customs holds',
    ],
    recommendedTool: {label: 'Open Document Generator', to: '/'},
  },
  {
    slug: 'import',
    name: 'Import',
    description: 'Customs clearance preparation, landed cost planning, and supplier documentation checks.',
    overview:
      'Import guides help buyers, sourcing teams, and importers estimate total shipment costs accurately and prepare clean clearance paperwork before cargo arrives at the destination port. Compare FOB versus CIF duty bases and review supplier documents for discrepancies early.',
    keyTopics: [
      'Calculating total and per-unit landed cost before placing orders',
      'Reviewing supplier Proforma and Commercial Invoices prior to payment',
      'Preparing Bill of Lading, Packing List, and invoice sets for customs brokers',
      'Planning for local port handling, clearance fees, and import VAT/GST',
    ],
    recommendedTool: {label: 'Open Landed Cost Calculator', to: '/landed-cost-calculator'},
  },
  {
    slug: 'logistics-shipping',
    name: 'Logistics & Shipping',
    description: 'CBM calculations, container load planning, air chargeable weight, and sea freight workflows.',
    overview:
      'Logistics and shipping guides explain how ocean and air freight volume, weight, and container utilization directly affect freight quotes. Use practical formulas to estimate CBM for LCL shipments, chargeable weight for air cargo, and approximate 20ft, 40ft, and 40HC fill rates.',
    keyTopics: [
      'Exact CBM volume formulas for metric (cm, m) and imperial (inch) cartons',
      'Air freight volumetric weight using editable divisors (default 6000)',
      'Comparing actual gross weight vs. volumetric chargeable weight',
      'Planning practical 20ft, 40ft, and 40HC container capacities',
    ],
    recommendedTool: {label: 'Open CBM Calculator', to: '/cbm-calculator'},
  },
  {
    slug: 'trade-finance',
    name: 'Trade Finance',
    description: 'Letters of Credit, TT wire transfers, payment risk comparisons, and supply chain finance.',
    overview:
      'Trade finance guides compare international B2B payment terms so exporters and importers can balance cash flow, bank fees, and counterparty risk. Understand how documentary compliance affects payouts under Letters of Credit versus Telegraphic Transfers (T/T).',
    keyTopics: [
      'Irrevocable Letter of Credit (L/C) at sight vs. T/T wire transfers',
      'Common split terms such as 30% advance / 70% against Bill of Lading',
      'Avoiding bank document discrepancies on invoices and packing lists',
      'Requesting optional supply chain finance quotes for cross-border orders',
    ],
    recommendedTool: {label: 'Get Trade Finance Quotes', to: '/get-quotes'},
  },
  {
    slug: 'customs-hs-codes',
    name: 'Customs & HS Codes',
    description: 'Harmonized System classification basics, duty calculation bases, and valuation rules.',
    overview:
      'Customs and HS code guides break down how the World Customs Organization Harmonized System classifies internationally traded products and how customs authorities assess duties and taxes. Verify 6-digit global headings alongside 8–10 digit destination tariff codes before shipping.',
    keyTopics: [
      'Structure of 6-digit WCO HS codes vs. 8–10 digit destination tariffs (HTS, TARIC)',
      'How CIF and FOB customs valuation bases affect estimated duty amounts',
      'Writing accurate, specific goods descriptions on Commercial Invoices',
      'Common classification and valuation mistakes that trigger clearance delays',
    ],
    recommendedTool: {label: 'Open Landed Cost Calculator', to: '/landed-cost-calculator'},
  },
  {
    slug: 'incoterms',
    name: 'Incoterms',
    description: 'Practical guides to Incoterms 2020 rules, risk transfer points, and freight responsibilities.',
    overview:
      'Incoterms guides explain all 11 ICC Incoterms 2020 rules in plain language so buyers and sellers clearly agree on delivery obligations, freight cost allocation, export/import clearance, and the exact named port or place where transport risk transfers.',
    keyTopics: [
      'Rules for any mode of transport (EXW, FCA, CPT, CIP, DAP, DPU, DDP)',
      'Sea and inland waterway rules (FAS, FOB, CFR, CIF)',
      'Why pairing every Incoterms 2020 rule with a specific named place matters',
      'Aligning invoice pricing, freight, and insurance with the agreed term',
    ],
    recommendedTool: {label: 'Open Document Generator', to: '/'},
  },
];

export const CATEGORY_SLUG_ALIASES: Record<string, string> = {
  logistics: 'logistics-shipping',
  customs: 'customs-hs-codes',
};

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const HOME_FAQS: FaqItem[] = [
  {
    id: 'tradedocgen-cost',
    question: 'How much does TradeDocGen cost?',
    answer:
      'TradeDocGen is 100% free to use with no signup or account required. You can generate unlimited Commercial Invoices, Proforma Invoices, and Packing Lists and use our CBM and Landed Cost calculators at no cost.',
  },
  {
    id: 'commercial-vs-proforma',
    question: 'What is the difference between a Commercial Invoice and a Proforma Invoice?',
    answer:
      'A Proforma Invoice is a preliminary quote or commitment issued before shipment so the buyer can arrange payment, import licenses, or a Letter of Credit. A Commercial Invoice is the final, legally binding customs and billing document issued once goods are ready to ship, used by customs authorities to assess duties and taxes.',
  },
  {
    id: 'hs-codes',
    question: 'How many digits should an HS code have on an export invoice?',
    answer:
      'The first 6 digits of a Harmonized System (HS) code are standardized internationally by the World Customs Organization. Many destination customs authorities require 8 to 10 digits (such as HTS in the US or TARIC in the EU) for exact duty classification. Always confirm the full destination tariff code with your licensed customs broker.',
  },
  {
    id: 'incoterms-2020',
    question: 'Why does the named place matter for Incoterms 2020?',
    answer:
      'An Incoterms 2020 rule such as FOB, CIF, or DDP is incomplete without a specific named port or place (for example, "FOB Port of Singapore", "CIF Port of Rotterdam", or "DDP Chicago, USA"). The named place determines the exact geographic point where delivery, cost responsibility, and transport risk pass from seller to buyer.',
  },
  {
    id: 'pdf-privacy',
    question: 'Are my invoice details or company logo uploaded to a server?',
    answer:
      'No. TradeDocGen saves drafts exclusively in your browser localStorage and renders A4 PDF files locally on your device. Sensitive pricing, bank details, and logo files remain inside your browser session.',
  },
];

export const PRICING_FAQS: FaqItem[] = [
  {
    id: 'pricing-free',
    question: 'Is TradeDocGen really 100% free ($0/month)?',
    answer:
      'Yes. TradeDocGen costs $0/month with no free trial limits, no paid tier required, and no signup or account needed. You can generate unlimited Commercial Invoices, Proforma Invoices, and Packing Lists and use both the CBM and Landed Cost calculators for free.',
  },
  {
    id: 'pricing-watermarks',
    question: 'Are PDFs watermarked or limited per month?',
    answer:
      'No. All exported A4 PDF documents are clean, print-ready, and watermark-free with selectable text, and there is no daily or monthly cap on the number of documents or calculations you create.',
  },
  {
    id: 'pricing-account',
    question: 'Do I need to create an account or enter a credit card?',
    answer:
      'No. TradeDocGen works directly in your web browser without registration, logins, or payment details. Drafts save locally in your browser localStorage so your data stays on your device.',
  },
  {
    id: 'pricing-how-free',
    question: 'How does TradeDocGen stay free?',
    answer:
      'TradeDocGen (operated by TRUE ORGANIX COMPANY LIMITED) is supported by non-intrusive display advertising and optional freight or supply chain finance quote referrals. Core document and calculator tools remain free for everyone.',
  },
];

export interface RouteMeta {
  path: string;
  title: string;
  description: string;
}

export const ROUTE_META_MAP: Record<string, RouteMeta> = {
  '/': {
    path: '/',
    title: 'TradeDocGen – Global Trade Document Generator & Free Export-Import Tools',
    description:
      'Generate Commercial Invoices, Proforma Invoices, and Packing Lists for export-import trade between any countries worldwide. Supports global currencies, Incoterms 2020, and international HS codes.',
  },
  '/cbm-calculator': {
    path: '/cbm-calculator',
    title: 'Global CBM & Container Load Calculator – TradeDocGen',
    description:
      'Calculate shipment CBM, air volumetric and chargeable weight, and estimated 20ft, 40ft, and 40HC container fill for international trade routes worldwide.',
  },
  '/landed-cost-calculator': {
    path: '/landed-cost-calculator',
    title: 'International Landed Cost Calculator (CIF & FOB) – TradeDocGen',
    description:
      'Estimate total and per-unit import landed cost across any trade corridor including freight, insurance, customs duty, VAT/GST, and local clearance charges.',
  },
  '/pricing': {
    path: '/pricing',
    title: 'Pricing: 100% Free ($0/month) – TradeDocGen',
    description:
      'TradeDocGen is 100% free ($0/month) with no account required for unlimited Commercial Invoices, Proforma Invoices, Packing Lists, CBM calculations, and Landed Cost calculations.',
  },
  '/blog': {
    path: '/blog',
    title: 'Trade Guides – Export, Import, Logistics & Incoterms | TradeDocGen',
    description:
      'Practical B2B guides on export documentation, CBM calculations, Incoterms 2020, HS codes, customs clearance, and international trade finance.',
  },
  '/get-quotes': {
    path: '/get-quotes',
    title: 'Get Freight & Supply Chain Finance Quotes – TradeDocGen',
    description:
      'Request competitive sea freight, air freight, customs clearance, or trade finance quotes tailored to your export or import shipment.',
  },
  '/about': {
    path: '/about',
    title: 'About TradeDocGen – Practical Tools for Global Trade Teams',
    description:
      'Learn why TradeDocGen builds free, browser-based trade document generators, freight calculators, and plain-language export-import guides.',
  },
  '/contact': {
    path: '/contact',
    title: 'Contact TradeDocGen',
    description:
      'Reach the TradeDocGen team for feedback, documentation suggestions, content corrections, or partnership inquiries.',
  },
  '/privacy-policy': {
    path: '/privacy-policy',
    title: 'Privacy Policy – TradeDocGen',
    description:
      'Read how TradeDocGen handles browser localStorage drafts, cookies, Google AdSense advertising, Tally.so inquiry forms, and analytics.',
  },
  '/terms': {
    path: '/terms',
    title: 'Terms of Service – TradeDocGen',
    description:
      'Terms of use and informational disclaimer for TradeDocGen document templates, calculators, and trade guides.',
  },
};
