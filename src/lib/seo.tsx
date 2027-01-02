import {useEffect} from 'react';
import {SITE_CONFIG} from '../data/site';
import type {ArticleRecord} from './markdown';

export function getSiteOrigin(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return SITE_CONFIG.domain;
}

export function buildOrganizationSchema() {
  const origin = getSiteOrigin();
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_CONFIG.name,
    legalName: SITE_CONFIG.legalName,
    alternateName: `${SITE_CONFIG.name} (operated by ${SITE_CONFIG.legalName})`,
    url: origin,
    email: SITE_CONFIG.email,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: SITE_CONFIG.email,
      availableLanguage: 'English',
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: SITE_CONFIG.address.streetAddress,
      addressLocality: SITE_CONFIG.address.addressLocality,
      addressCountry: SITE_CONFIG.address.addressCountry,
    },
    sameAs: SITE_CONFIG.socialProfiles.map((profile) => profile.url),
    description:
      'Free global B2B trade document generator, CBM and landed cost calculators, and practical export-import guides.',
  };
}

export function buildWebApplicationSchema(name: string, description: string, path: string) {
  const origin = getSiteOrigin();
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name,
    url: `${origin}${path}`,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'All',
    description,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };
}

export function buildBreadcrumbSchema(items: {name: string; path: string}[]) {
  const origin = getSiteOrigin();
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${origin}${item.path}`,
    })),
  };
}

export function buildFaqSchema(faqs: {question: string; answer: string}[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildArticleSchema(article: ArticleRecord) {
  const origin = getSiteOrigin();
  const articleUrl = `${origin}/blog/${article.slug}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.description,
    image: article.image ? [`${origin}${article.image}`] : undefined,
    datePublished: article.date,
    dateModified: article.updated || article.date,
    author: {
      '@type': 'Organization',
      name: article.author,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_CONFIG.name,
      url: origin,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleUrl,
    },
  };
}

export function StructuredData({id, data}: {id: string; data: Record<string, unknown> | null}) {
  const serialized = data ? JSON.stringify(data).replace(/</g, '\\u003c') : '';

  useEffect(() => {
    const selector = `script[type="application/ld+json"][data-schema-id="${id}"]`;
    const existing = document.head.querySelector(selector);

    if (!data || !serialized) {
      if (existing) existing.remove();
      return;
    }

    let script = existing as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-schema-id', id);
      document.head.appendChild(script);
    }
    script.textContent = serialized;

    return () => {
      script?.remove();
    };
  }, [id, data, serialized]);

  return null;
}
