import React, {useState} from 'react';
import {ROUTE_META_MAP, SITE_CONFIG} from '../data/site';
import {Link, usePageMeta} from '../lib/router';
import {buildBreadcrumbSchema, StructuredData} from '../lib/seo';

export function ContactPage() {
  const meta = ROUTE_META_MAP['/contact'];
  usePageMeta(meta.title, meta.description, meta.path);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('General feedback');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <StructuredData
        id="breadcrumb"
        data={buildBreadcrumbSchema([
          {name: 'Home', path: '/'},
          {name: 'Contact', path: '/contact'},
        ])}
      />
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          Contact {SITE_CONFIG.name}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          Have a suggestion for a trade document field, noticed a correction in a guide, or want
          to discuss a partnership? Reach out below.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-12 items-start">
        <div className="md:col-span-7 rounded-lg border border-slate-200 bg-white p-6">
          {submitted ? (
            <div role="status" className="space-y-3 py-4">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Message noted
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                Thank you{name ? `, ${name}` : ''}. Live email delivery is not configured in this
                preview environment yet — for urgent inquiries, please email{' '}
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="font-medium text-emerald-700 hover:underline"
                >
                  {SITE_CONFIG.email}
                </a>
                .
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setName('');
                  setEmail('');
                  setMessage('');
                }}
                className="mt-2 inline-flex items-center rounded-md border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-medium text-slate-700">
                  Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  placeholder="Your name"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-xs font-medium text-slate-700">
                  Company email *
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  placeholder="you@company.com"
                />
              </div>

              <div>
                <label htmlFor="contact-topic" className="block text-xs font-medium text-slate-700">
                  Topic
                </label>
                <select
                  id="contact-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  <option>General feedback</option>
                  <option>Template or calculator suggestion</option>
                  <option>Guide correction</option>
                  <option>Advertising or partnership</option>
                </select>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-medium text-slate-700">
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  placeholder="How can we help?"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-md bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-600 hover:text-white"
              >
                Send Message
              </button>
            </form>
          )}
        </div>

        <aside className="md:col-span-5 space-y-6">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-6">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Official Company Details
            </h2>
            <address className="mt-3 not-italic space-y-3 text-sm leading-relaxed text-slate-700">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Company Name
                </p>
                <p className="mt-0.5 font-semibold text-slate-900">
                  {SITE_CONFIG.name} (operated by {SITE_CONFIG.legalName})
                </p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Support Email
                </p>
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="mt-0.5 inline-block font-mono text-sm font-medium text-emerald-700 hover:underline"
                >
                  {SITE_CONFIG.email}
                </a>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Registered Address
                </p>
                <p className="mt-0.5 text-slate-700">{SITE_CONFIG.address.formatted}</p>
              </div>
            </address>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-6">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Looking for freight rates?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Please use our dedicated quote request page instead of the general contact form so
              your shipment details are captured accurately.
            </p>
            <Link
              to="/get-quotes"
              className="mt-3 inline-block text-sm font-semibold text-slate-900 hover:text-emerald-700"
            >
              Go to Quote Requests →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
