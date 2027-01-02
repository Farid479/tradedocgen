import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {build as viteBuild} from 'vite';

const SITE_URL = (process.env.SITE_URL || 'https://tradedocgen.com').replace(/\/+$/, '');
const DIST_DIR = path.resolve(process.cwd(), 'dist');
const SSR_OUT_DIR = path.resolve(process.cwd(), '.prerender-tmp');
const ARTICLES_DIR = path.resolve(process.cwd(), 'src/content/articles');
const TEMPLATE_PATH = path.join(DIST_DIR, 'index.html');

if (!fs.existsSync(TEMPLATE_PATH)) {
  console.error('prerender: dist/index.html not found. Run vite build first.');
  process.exit(1);
}

const BASE_TEMPLATE = fs.readFileSync(TEMPLATE_PATH, 'utf8');

const CATEGORIES = [
  {
    slug: 'export',
    name: 'Export',
    description:
      'Documentation checklists, commercial invoicing, and export compliance fundamentals.',
  },
  {
    slug: 'import',
    name: 'Import',
    description:
      'Customs clearance preparation, landed cost planning, and supplier documentation checks.',
  },
  {
    slug: 'logistics-shipping',
    name: 'Logistics & Shipping',
    description:
      'CBM calculations, container load planning, air chargeable weight, and sea freight workflows.',
  },
  {
    slug: 'trade-finance',
    name: 'Trade Finance',
    description:
      'Letters of Credit, TT wire transfers, payment risk comparisons, and supply chain finance.',
  },
  {
    slug: 'customs-hs-codes',
    name: 'Customs & HS Codes',
    description:
      'Harmonized System classification basics, duty calculation bases, and valuation rules.',
  },
  {
    slug: 'incoterms',
    name: 'Incoterms',
    description:
      'Practical guides to Incoterms 2020 rules, risk transfer points, and freight responsibilities.',
  },
];

const HOME_FAQS = [
  {
    question: 'How much does TradeDocGen cost?',
    answer:
      'TradeDocGen is 100% free to use with no signup or account required. You can generate unlimited Commercial Invoices, Proforma Invoices, and Packing Lists and use our CBM and Landed Cost calculators at no cost.',
  },
  {
    question: 'What is the difference between a Commercial Invoice and a Proforma Invoice?',
    answer:
      'A Proforma Invoice is a preliminary quote or commitment issued before shipment so the buyer can arrange payment, import licenses, or a Letter of Credit. A Commercial Invoice is the final, legally binding customs and billing document issued once goods are ready to ship, used by customs authorities to assess duties and taxes.',
  },
  {
    question: 'How many digits should an HS code have on an export invoice?',
    answer:
      'The first 6 digits of a Harmonized System (HS) code are standardized internationally by the World Customs Organization. Many destination customs authorities require 8 to 10 digits for exact duty classification. Always confirm the full destination tariff code with your licensed customs broker.',
  },
  {
    question: 'Why does the named place matter for Incoterms 2020?',
    answer:
      'An Incoterms 2020 rule such as FOB, CIF, or DDP is incomplete without a specific named port or place (for example, "FOB Port of Singapore", "CIF Port of Rotterdam", or "DDP Chicago, USA"). The named place determines the exact geographic point where delivery, cost responsibility, and transport risk pass from seller to buyer.',
  },
  {
    question: 'Are my invoice details or company logo uploaded to a server?',
    answer:
      'No. TradeDocGen saves drafts exclusively in your browser localStorage and renders A4 PDF files locally on your device. Sensitive pricing, bank details, and logo files remain inside your browser session.',
  },
];

const PRICING_FAQS = [
  {
    question: 'Is TradeDocGen really 100% free ($0/month)?',
    answer:
      'Yes. TradeDocGen costs $0/month with no free trial limits, no paid tier required, and no signup or account needed. You can generate unlimited Commercial Invoices, Proforma Invoices, and Packing Lists and use both the CBM and Landed Cost calculators for free.',
  },
  {
    question: 'Are PDFs watermarked or limited per month?',
    answer:
      'No. All exported A4 PDF documents are clean, print-ready, and watermark-free with selectable text, and there is no daily or monthly cap on the number of documents or calculations you create.',
  },
  {
    question: 'Do I need to create an account or enter a credit card?',
    answer:
      'No. TradeDocGen works directly in your web browser without registration, logins, or payment details. Drafts save locally in your browser localStorage so your data stays on your device.',
  },
  {
    question: 'How does TradeDocGen stay free?',
    answer:
      'TradeDocGen (operated by TRUE ORGANIX COMPANY LIMITED) is supported by non-intrusive display advertising and optional freight or supply chain finance quote referrals. Core document and calculator tools remain free for everyone.',
  },
];

const CATEGORY_ALIASES = [
  {aliasSlug: 'logistics', targetSlug: 'logistics-shipping'},
  {aliasSlug: 'customs', targetSlug: 'customs-hs-codes'},
];

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function unquote(value) {
  const t = value.trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    return t.slice(1, -1);
  }
  return t;
}

function parseArticleFile(raw) {
  const normalized = raw.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) return null;
  const endIdx = normalized.indexOf('\n---\n', 4);
  if (endIdx === -1) return null;

  const header = normalized.slice(4, endIdx);
  const body = normalized.slice(endIdx + 5).trim();
  const data = {};
  const lines = header.split('\n');
  let i = 0;

  while (i < lines.length) {
    const m = lines[i].match(/^([A-Za-z][A-Za-z0-9_]*):\s*(.*)$/);
    if (!m) {
      i++;
      continue;
    }
    const key = m[1];
    const rest = m[2].trim();

    if (key === 'faqs' && rest === '') {
      const faqs = [];
      i++;
      let current = null;
      while (i < lines.length && /^\s+/.test(lines[i])) {
        const sub = lines[i].trim();
        if (sub.startsWith('- question:')) {
          if (current?.question && current?.answer) faqs.push(current);
          current = {question: unquote(sub.slice('- question:'.length))};
        } else if (sub.startsWith('answer:') && current) {
          current.answer = unquote(sub.slice('answer:'.length));
        }
        i++;
      }
      if (current?.question && current?.answer) faqs.push(current);
      data.faqs = faqs;
      continue;
    }

    if (key === 'sources' && rest === '') {
      i++;
      while (i < lines.length && /^\s+/.test(lines[i])) {
        i++;
      }
      data.sources = [];
      continue;
    }

    if (rest === 'true') data[key] = true;
    else if (rest === 'false') data[key] = false;
    else data[key] = unquote(rest);
    i++;
  }

  return {
    title: String(data.title || 'Trade Guide'),
    slug: String(data.slug || ''),
    description: String(data.description || ''),
    category: String(data.category || 'Export'),
    author: String(data.author || 'TradeDocGen Editorial'),
    date: String(data.date || '2026-12-01'),
    updated: String(data.updated || data.date || '2026-12-01'),
    image: String(data.image || ''),
    draft: Boolean(data.draft),
    faqs: Array.isArray(data.faqs) ? data.faqs : [],
    body,
  };
}

function getPublishedArticles() {
  if (!fs.existsSync(ARTICLES_DIR)) return [];
  return fs
    .readdirSync(ARTICLES_DIR)
    .filter((file) => file.endsWith('.md'))
    .map((file) => parseArticleFile(fs.readFileSync(path.join(ARTICLES_DIR, file), 'utf8')))
    .filter((article) => article && article.slug && !article.draft)
    .sort((a, b) => b.date.localeCompare(a.date));
}

function orgSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'TradeDocGen',
    legalName: 'TRUE ORGANIX COMPANY LIMITED',
    alternateName: 'TradeDocGen (operated by TRUE ORGANIX COMPANY LIMITED)',
    url: SITE_URL,
    email: 'support@tradedocgen.com',
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: 'support@tradedocgen.com',
      availableLanguage: 'English',
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Room 303, 3rd Floor, No. 32 Xo Viet Nghe Tinh, Thanh My Tay Ward',
      addressLocality: 'Ho Chi Minh City',
      addressCountry: 'VN',
    },
    sameAs: ['https://github.com', 'https://linkedin.com'],
    description:
      'Free global B2B trade document generator, CBM and landed cost calculators, and practical export-import guides.',
  };
}

function breadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

function faqSchema(faqs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {'@type': 'Answer', text: faq.answer},
    })),
  };
}

function normalizeRoutePath(routePath) {
  if (!routePath || routePath === '/') return '/';
  const cleaned = routePath.replace(/\/+$/, '');
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}

function writeRenderedPage({
  routePath,
  canonicalPath,
  title,
  description,
  schemas = [],
  ogType = 'website',
  appHtml,
}) {
  const normalizedRoutePath = normalizeRoutePath(routePath);
  const normalizedCanonicalPath = normalizeRoutePath(canonicalPath || normalizedRoutePath);
  const canonicalUrl = `${SITE_URL}${normalizedCanonicalPath === '/' ? '/' : normalizedCanonicalPath}`;
  let html = BASE_TEMPLATE;

  html = html.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
    () => `<meta name="description" content="${escapeHtml(description)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
    () => `<meta property="og:title" content="${escapeHtml(title)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
    () => `<meta property="og:description" content="${escapeHtml(description)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/>/,
    () => `<meta property="og:type" content="${escapeHtml(ogType)}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
    () => `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
    () => `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
  );

  // Strip static Organization JSON-LD from base index.html so each pre-rendered page has one canonical copy
  html = html.replace(
    /\s*<script\s+type="application\/ld\+json"\s+data-schema-id="organization">[\s\S]*?<\/script>/i,
    '',
  );

  const schemaScripts = schemas
    .map((schema) => {
      const idAttr =
        schema && schema['@type'] === 'Organization' ? ' data-schema-id="organization"' : '';
      return `    <script type="application/ld+json"${idAttr}>${JSON.stringify(schema).replace(
        /</g,
        '\\u003c',
      )}</script>`;
    })
    .join('\n');

  const headInject = [
    `    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`,
    `    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`,
    schemaScripts,
  ]
    .filter(Boolean)
    .join('\n');

  html = html.replace('</head>', () => `${headInject}\n  </head>`);
  // Use a replacer function so currency '$' signs inside rendered HTML are never treated as regex tokens
  html = html.replace('<div id="root"></div>', () => `<div id="root">${appHtml}</div>`);

  const targetFile =
    normalizedRoutePath === '/'
      ? TEMPLATE_PATH
      : path.join(DIST_DIR, normalizedRoutePath.replace(/^\//, ''), 'index.html');

  fs.mkdirSync(path.dirname(targetFile), {recursive: true});
  fs.writeFileSync(targetFile, html, 'utf8');
}

async function run() {
  const publishedArticles = getPublishedArticles();

  const routes = [
    {
      routePath: '/',
      title: 'TradeDocGen – Global Trade Document Generator & Free Export-Import Tools',
      description:
        'Generate Commercial Invoices, Proforma Invoices, and Packing Lists for export-import trade between any countries worldwide. Supports global currencies, Incoterms 2020, and international HS codes.',
      schemas: [orgSchema(), faqSchema(HOME_FAQS)],
      priority: '1.0',
    },
    {
      routePath: '/cbm-calculator',
      title: 'Global CBM & Container Load Calculator – TradeDocGen',
      description:
        'Calculate shipment CBM, air volumetric and chargeable weight, and estimated 20ft, 40ft, and 40HC container fill for international trade routes worldwide.',
      schemas: [
        orgSchema(),
        breadcrumbSchema([
          {name: 'Home', path: '/'},
          {name: 'CBM Calculator', path: '/cbm-calculator'},
        ]),
      ],
      priority: '0.9',
    },
    {
      routePath: '/landed-cost-calculator',
      title: 'International Landed Cost Calculator (CIF & FOB) – TradeDocGen',
      description:
        'Estimate total and per-unit import landed cost across any trade corridor including freight, insurance, customs duty, VAT/GST, and local clearance charges.',
      schemas: [
        orgSchema(),
        breadcrumbSchema([
          {name: 'Home', path: '/'},
          {name: 'Landed Cost Calculator', path: '/landed-cost-calculator'},
        ]),
      ],
      priority: '0.9',
    },
    {
      routePath: '/pricing',
      title: 'Pricing: 100% Free ($0/month) – TradeDocGen',
      description:
        'TradeDocGen is 100% free ($0/month) with no account required for unlimited Commercial Invoices, Proforma Invoices, Packing Lists, CBM calculations, and Landed Cost calculations.',
      schemas: [
        orgSchema(),
        {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'TradeDocGen – Free Trade Document Suite',
          url: `${SITE_URL}/pricing`,
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'All',
          description:
            '100% free ($0/month) global trade document generator and CBM/Landed Cost calculator suite with no account required.',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
        },
        breadcrumbSchema([
          {name: 'Home', path: '/'},
          {name: 'Pricing', path: '/pricing'},
        ]),
        faqSchema(PRICING_FAQS),
      ],
      priority: '0.9',
    },
    {
      routePath: '/blog',
      title: 'Trade Guides – Export, Import, Logistics & Incoterms | TradeDocGen',
      description:
        'Practical B2B guides on export documentation, CBM calculations, Incoterms 2020, HS codes, customs clearance, and international trade finance.',
      schemas: [
        orgSchema(),
        breadcrumbSchema([
          {name: 'Home', path: '/'},
          {name: 'Trade Guides', path: '/blog'},
        ]),
      ],
      priority: '0.8',
    },
    ...CATEGORIES.map((cat) => ({
      routePath: `/blog/category/${cat.slug}`,
      title: `${cat.name} Guides – TradeDocGen`,
      description: cat.description,
      schemas: [
        orgSchema(),
        breadcrumbSchema([
          {name: 'Home', path: '/'},
          {name: 'Trade Guides', path: '/blog'},
          {name: cat.name, path: `/blog/category/${cat.slug}`},
        ]),
      ],
      priority: '0.6',
    })),
    ...CATEGORY_ALIASES.map(({aliasSlug, targetSlug}) => {
      const cat = CATEGORIES.find((c) => c.slug === targetSlug);
      return {
        routePath: `/blog/category/${aliasSlug}`,
        canonicalPath: `/blog/category/${targetSlug}`,
        includeInSitemap: false,
        title: `${cat.name} Guides – TradeDocGen`,
        description: cat.description,
        schemas: [
          orgSchema(),
          breadcrumbSchema([
            {name: 'Home', path: '/'},
            {name: 'Trade Guides', path: '/blog'},
            {name: cat.name, path: `/blog/category/${targetSlug}`},
          ]),
        ],
      };
    }),
    {
      routePath: '/get-quotes',
      title: 'Get Freight & Supply Chain Finance Quotes – TradeDocGen',
      description:
        'Request competitive sea freight, air freight, customs clearance, or trade finance quotes tailored to your export or import shipment.',
      schemas: [
        orgSchema(),
        breadcrumbSchema([
          {name: 'Home', path: '/'},
          {name: 'Get Quotes', path: '/get-quotes'},
        ]),
      ],
      priority: '0.8',
    },
    {
      routePath: '/about',
      title: 'About TradeDocGen – Practical Tools for Global Trade Teams',
      description:
        'Learn why TradeDocGen builds free, browser-based trade document generators, freight calculators, and plain-language export-import guides.',
      schemas: [
        orgSchema(),
        breadcrumbSchema([
          {name: 'Home', path: '/'},
          {name: 'About', path: '/about'},
        ]),
      ],
      priority: '0.5',
    },
    {
      routePath: '/contact',
      title: 'Contact TradeDocGen',
      description:
        'Reach the TradeDocGen team for feedback, documentation suggestions, content corrections, or partnership inquiries.',
      schemas: [
        orgSchema(),
        breadcrumbSchema([
          {name: 'Home', path: '/'},
          {name: 'Contact', path: '/contact'},
        ]),
      ],
      priority: '0.5',
    },
    {
      routePath: '/privacy-policy',
      title: 'Privacy Policy – TradeDocGen',
      description:
        'Read how TradeDocGen handles browser localStorage drafts, cookies, Google AdSense advertising, Tally.so inquiry forms, and analytics.',
      schemas: [
        orgSchema(),
        breadcrumbSchema([
          {name: 'Home', path: '/'},
          {name: 'Privacy Policy', path: '/privacy-policy'},
        ]),
      ],
      priority: '0.4',
    },
    {
      routePath: '/terms',
      title: 'Terms of Service – TradeDocGen',
      description:
        'Terms of use and informational disclaimer for TradeDocGen document templates, calculators, and trade guides.',
      schemas: [
        orgSchema(),
        breadcrumbSchema([
          {name: 'Home', path: '/'},
          {name: 'Terms', path: '/terms'},
        ]),
      ],
      priority: '0.4',
    },
  ];

  for (const article of publishedArticles) {
    const catSlug =
      CATEGORIES.find((c) => c.name.toLowerCase() === article.category.toLowerCase())?.slug ||
      'export';
    const articleSchemas = [
      orgSchema(),
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: article.title,
        description: article.description,
        image: article.image ? [`${SITE_URL}${article.image}`] : undefined,
        datePublished: article.date,
        dateModified: article.updated,
        author: {'@type': 'Organization', name: article.author},
        publisher: {'@type': 'Organization', name: 'TradeDocGen', url: SITE_URL},
        mainEntityOfPage: {'@type': 'WebPage', '@id': `${SITE_URL}/blog/${article.slug}`},
      },
      breadcrumbSchema([
        {name: 'Home', path: '/'},
        {name: 'Trade Guides', path: '/blog'},
        {name: article.category, path: `/blog/category/${catSlug}`},
        {name: article.title, path: `/blog/${article.slug}`},
      ]),
    ];
    if (article.faqs.length > 0) {
      articleSchemas.push(faqSchema(article.faqs));
    }

    routes.push({
      routePath: `/blog/${article.slug}`,
      title: `${article.title} – TradeDocGen`,
      description: article.description,
      ogType: 'article',
      schemas: articleSchemas,
      priority: '0.7',
      lastmod: article.updated,
    });
  }

  // Compile SSR bundle with Vite and render every route with React renderToString
  try {
    await viteBuild({
      logLevel: 'silent',
      build: {
        ssr: 'src/entry-server.tsx',
        outDir: SSR_OUT_DIR,
        emptyOutDir: true,
        copyPublicDir: false,
      },
    });

    const serverEntryPath = path.join(SSR_OUT_DIR, 'entry-server.js');
    const {renderRoute} = await import(pathToFileURL(serverEntryPath).href);

    for (const route of routes) {
      const appHtml = renderRoute(route.routePath);
      writeRenderedPage({...route, appHtml});
    }
  } finally {
    fs.rmSync(SSR_OUT_DIR, {recursive: true, force: true});
  }

  const today = new Date().toISOString().slice(0, 10);

  // sitemap.xml
  const sitemapRoutes = routes.filter((route) => route.includeInSitemap !== false);
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapRoutes
  .map(
    (route) => `  <url>
    <loc>${escapeXml(`${SITE_URL}${route.routePath === '/' ? '/' : route.routePath}`)}</loc>
    <lastmod>${escapeXml(route.lastmod || today)}</lastmod>
    <priority>${escapeXml(route.priority || '0.5')}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

  // robots.txt
  const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;
  fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), robotsTxt, 'utf8');

  // rss.xml
  const rssItems = publishedArticles
    .map(
      (article) => `    <item>
      <title>${escapeXml(article.title)}</title>
      <link>${escapeXml(`${SITE_URL}/blog/${article.slug}`)}</link>
      <guid>${escapeXml(`${SITE_URL}/blog/${article.slug}`)}</guid>
      <description>${escapeXml(article.description)}</description>
      <pubDate>${new Date(`${article.date}T00:00:00Z`).toUTCString()}</pubDate>
    </item>`,
    )
    .join('\n');

  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>TradeDocGen Trade Guides</title>
    <link>${escapeXml(`${SITE_URL}/blog`)}</link>
    <description>Practical B2B guides on export documentation, CBM calculations, Incoterms 2020, HS codes, customs clearance, and international trade finance.</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${rssItems}
  </channel>
</rss>
`;
  fs.writeFileSync(path.join(DIST_DIR, 'rss.xml'), rssXml, 'utf8');

  console.log(
    `prerender: SSR-rendered ${routes.length} static HTML pages, sitemap.xml, robots.txt, and rss.xml (${publishedArticles.length} published article(s)).`,
  );
}

run().catch((err) => {
  console.error('prerender failed:', err);
  process.exit(1);
});
