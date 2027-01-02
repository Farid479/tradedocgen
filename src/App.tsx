/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {Layout} from './components/Layout';
import {RouterProvider, useRouter} from './lib/router';
import {AboutPage} from './pages/AboutPage';
import {BlogArticlePage} from './pages/BlogArticlePage';
import {BlogPage} from './pages/BlogPage';
import {CbmCalculatorPage} from './pages/CbmCalculatorPage';
import {ContactPage} from './pages/ContactPage';
import {GetQuotesPage} from './pages/GetQuotesPage';
import {HomePage} from './pages/HomePage';
import {LandedCostCalculatorPage} from './pages/LandedCostCalculatorPage';
import {NotFoundPage} from './pages/NotFoundPage';
import {PricingPage} from './pages/PricingPage';
import {PrivacyPolicyPage} from './pages/PrivacyPolicyPage';
import {ProgrammaticGuidePage} from './pages/ProgrammaticGuidePage';
import {TermsPage} from './pages/TermsPage';

function RouteView() {
  const {route} = useRouter();

  switch (route.name) {
    case 'home':
      return <HomePage />;
    case 'cbm':
      return <CbmCalculatorPage />;
    case 'landed-cost':
      return <LandedCostCalculatorPage />;
    case 'pricing':
      return <PricingPage />;
    case 'blog':
      return <BlogPage />;
    case 'blog-category':
      return <BlogPage categorySlug={route.categorySlug} />;
    case 'blog-article':
      return <BlogArticlePage slug={route.slug} />;
    case 'programmatic-guide':
      return <ProgrammaticGuidePage slug={route.slug} />;
    case 'get-quotes':
      return <GetQuotesPage />;
    case 'about':
      return <AboutPage />;
    case 'contact':
      return <ContactPage />;
    case 'privacy':
      return <PrivacyPolicyPage />;
    case 'terms':
      return <TermsPage />;
    default:
      return <NotFoundPage />;
  }
}

export default function App({
  initialPath,
  initialSearch,
}: {
  initialPath?: string;
  initialSearch?: string;
} = {}) {
  return (
    <RouterProvider initialPath={initialPath} initialSearch={initialSearch}>
      <Layout>
        <RouteView />
      </Layout>
    </RouterProvider>
  );
}
