import React, {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react';
import {CATEGORY_SLUG_ALIASES, SITE_CONFIG} from '../data/site';

export type RouteMatch =
  | {name: 'home'}
  | {name: 'cbm'}
  | {name: 'landed-cost'}
  | {name: 'pricing'}
  | {name: 'blog'}
  | {name: 'blog-category'; categorySlug: string}
  | {name: 'blog-article'; slug: string}
  | {name: 'programmatic-guide'; slug: string}
  | {name: 'get-quotes'}
  | {name: 'about'}
  | {name: 'contact'}
  | {name: 'privacy'}
  | {name: 'terms'}
  | {name: 'not-found'};

export function normalizePath(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  const cleaned = pathname.replace(/\/+$/, '');
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}

export function matchRoute(pathname: string): RouteMatch {
  const path = normalizePath(pathname);

  switch (path) {
    case '/':
      return {name: 'home'};
    case '/cbm-calculator':
      return {name: 'cbm'};
    case '/landed-cost-calculator':
      return {name: 'landed-cost'};
    case '/pricing':
      return {name: 'pricing'};
    case '/blog':
      return {name: 'blog'};
    case '/get-quotes':
    case '/quotes':
      return {name: 'get-quotes'};
    case '/about':
      return {name: 'about'};
    case '/contact':
      return {name: 'contact'};
    case '/privacy-policy':
      return {name: 'privacy'};
    case '/terms':
      return {name: 'terms'};
    default:
      break;
  }

  const categoryMatch = path.match(/^\/blog\/category\/([^/]+)$/);
  if (categoryMatch) {
    const rawSlug = decodeURIComponent(categoryMatch[1]);
    return {name: 'blog-category', categorySlug: CATEGORY_SLUG_ALIASES[rawSlug] || rawSlug};
  }

  const articleMatch = path.match(/^\/blog\/([^/]+)$/);
  if (articleMatch) {
    return {name: 'blog-article', slug: decodeURIComponent(articleMatch[1])};
  }

  const guideMatch = path.match(/^\/guides\/([^/]+)$/);
  if (guideMatch) {
    return {name: 'programmatic-guide', slug: decodeURIComponent(guideMatch[1])};
  }

  return {name: 'not-found'};
}

interface RouterContextValue {
  pathname: string;
  search: string;
  route: RouteMatch;
  navigate: (to: string, options?: {replace?: boolean}) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

export function RouterProvider({
  children,
  initialPath,
  initialSearch = '',
}: {
  children: React.ReactNode;
  initialPath?: string;
  initialSearch?: string;
}) {
  const [locationState, setLocationState] = useState<{pathname: string; search: string}>(() => {
    if (initialPath !== undefined) {
      return {pathname: normalizePath(initialPath), search: initialSearch};
    }
    if (typeof window !== 'undefined') {
      return {
        pathname: normalizePath(window.location.pathname),
        search: window.location.search,
      };
    }
    return {pathname: '/', search: ''};
  });

  useEffect(() => {
    const handlePopState = () => {
      setLocationState({
        pathname: normalizePath(window.location.pathname),
        search: window.location.search,
      });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((to: string, options?: {replace?: boolean}) => {
    const url = new URL(to, window.location.origin);
    const nextPath = normalizePath(url.pathname);
    const nextSearch = url.search;
    const target = `${nextPath}${nextSearch}${url.hash}`;

    if (options?.replace) {
      window.history.replaceState({}, '', target);
    } else if (nextPath !== normalizePath(window.location.pathname) || nextSearch !== window.location.search) {
      window.history.pushState({}, '', target);
    }

    setLocationState({pathname: nextPath, search: nextSearch});

    if (url.hash) {
      const id = url.hash.slice(1);
      window.requestAnimationFrame(() => {
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({behavior: 'smooth'});
        }
      });
    } else {
      window.scrollTo({top: 0, behavior: 'auto'});
    }
  }, []);

  const value = useMemo<RouterContextValue>(
    () => ({
      pathname: locationState.pathname,
      search: locationState.search,
      route: matchRoute(locationState.pathname),
      navigate,
    }),
    [locationState.pathname, locationState.search, navigate],
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useRouter must be used inside RouterProvider');
  }
  return ctx;
}

interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
  replace?: boolean;
}

export function Link({to, replace, onClick, children, ...rest}: LinkProps) {
  const {navigate} = useRouter();

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) onClick(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.altKey ||
      event.ctrlKey ||
      event.shiftKey ||
      rest.target === '_blank'
    ) {
      return;
    }
    if (/^(https?:|mailto:|tel:)/.test(to)) {
      return;
    }
    event.preventDefault();
    navigate(to, {replace});
  };

  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}

export function usePageMeta(title: string, description: string, canonicalPath?: string) {
  useEffect(() => {
    document.title = title;

    const setMeta = (selector: string, attribute: string, value: string) => {
      let tag = document.head.querySelector(selector);
      if (!tag) {
        tag = document.createElement('meta');
        if (selector.includes('property=')) {
          tag.setAttribute('property', selector.match(/property="([^"]+)"/)?.[1] || '');
        } else {
          tag.setAttribute('name', selector.match(/name="([^"]+)"/)?.[1] || '');
        }
        document.head.appendChild(tag);
      }
      tag.setAttribute(attribute, value);
    };

    setMeta('meta[name="description"]', 'content', description);
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[name="twitter:title"]', 'content', title);
    setMeta('meta[name="twitter:description"]', 'content', description);

    if (canonicalPath) {
      const origin = typeof window !== 'undefined' ? window.location.origin : SITE_CONFIG.domain;
      const canonicalUrl = `${origin}${normalizePath(canonicalPath)}`;
      let canonicalLink = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
      if (!canonicalLink) {
        canonicalLink = document.createElement('link');
        canonicalLink.rel = 'canonical';
        document.head.appendChild(canonicalLink);
      }
      canonicalLink.href = canonicalUrl;
      setMeta('meta[property="og:url"]', 'content', canonicalUrl);
    }
  }, [title, description, canonicalPath]);
}
