import React from 'react';
import {ROUTE_META_MAP, SITE_CONFIG} from '../data/site';
import {usePageMeta} from '../lib/router';

export function PrivacyPolicyPage() {
  const meta = ROUTE_META_MAP['/privacy-policy'];
  usePageMeta(meta.title, meta.description, meta.path);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
        Privacy Policy
      </h1>
      <p className="mt-2 text-xs text-slate-500">Last updated: December 2026</p>

      <div className="mt-8 space-y-7 text-sm sm:text-[15px] leading-relaxed text-slate-700">
        <section>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            1. Document Drafts &amp; Browser Storage (localStorage)
          </h2>
          <p className="mt-2">
            When you use the Document Generator and choose &ldquo;Save Draft Locally,&rdquo; your
            invoice details, line items, bank information, and uploaded logo image are stored
            exclusively in your browser&apos;s local storage on your device. {SITE_CONFIG.name}{' '}
            does not transmit or store those document drafts on its servers. You can clear saved
            drafts anytime by clearing your browser site data.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            2. Cookies &amp; Analytics
          </h2>
          <p className="mt-2">
            {SITE_CONFIG.name} may use privacy-respecting analytics and standard cookies to
            understand aggregate traffic patterns, improve tool performance, and measure which
            Trade Guides are most helpful. You can disable cookies in your browser settings at any
            time.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            3. Google AdSense Advertising
          </h2>
          <p className="mt-2">
            We display non-overlapping advertising placements powered by Google AdSense to keep
            our tools free. Third-party vendors, including Google, may use cookies to serve ads
            based on prior visits to this site or other websites. You may opt out of personalized
            advertising through Google&apos;s Ad Settings or your regional cookie preferences.
          </p>
          <p className="mt-2">
            Advertising scripts do not access the content of your generated PDFs or locally saved
            document drafts.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            4. Freight &amp; Finance Quote Forms (Tally.so)
          </h2>
          <p className="mt-2">
            If you choose to submit a quote request on our quote page or below the Document
            Generator, your submission is collected through an embedded Tally.so form. Details you
            explicitly submit — such as commodity/HS code, trade route, cargo value, company email,
            WhatsApp number, and consent confirmation — are processed under Tally&apos;s privacy
            terms and used solely to respond to your inquiry or connect you with relevant freight
            or finance providers with your consent.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            5. Data Rights &amp; Contact
          </h2>
          <p className="mt-2">
            Depending on your jurisdiction, you may request access to, correction of, or deletion
            of personal contact details you have directly submitted to us. Contact{' '}
            <a
              href={`mailto:${SITE_CONFIG.email}`}
              className="font-medium text-emerald-700 hover:underline"
            >
              {SITE_CONFIG.email}
            </a>{' '}
            with any privacy-related requests.
          </p>
        </section>
      </div>
    </div>
  );
}
