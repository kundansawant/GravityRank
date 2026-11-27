import { useEffect } from 'react';

const BASE_URL = 'https://gravityrank.pages.dev';

/**
 * Sets per-route document title, meta description, and canonical link tag
 * so SPA routes present unique, keyword-targeted metadata to Googlebot and AI crawlers.
 */
export function usePageMeta(title: string, description: string, path: string = '/') {
  useEffect(() => {
    document.title = title;

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', description);
    }

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) {
      ogTitle.setAttribute('content', title);
    }

    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) {
      ogDesc.setAttribute('content', description);
    }

    const canonicalUrl = `${BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute('href', canonicalUrl);
    }
  }, [title, description, path]);
}
