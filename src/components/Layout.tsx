import React from 'react';
import {buildOrganizationSchema, StructuredData} from '../lib/seo';
import {Footer} from './Footer';
import {Header} from './Header';
import {QuoteModalProvider} from './QuoteModal';

export function Layout({children}: {children: React.ReactNode}) {
  return (
    <QuoteModalProvider>
      <StructuredData id="organization" data={buildOrganizationSchema()} />
      <div className="min-h-screen flex flex-col bg-white text-slate-900">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
    </QuoteModalProvider>
  );
}
