import { DOCUMENT, Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Meta, Title } from '@angular/platform-browser';

/** Absolute origin used to build canonical / OG URLs. Update if the deploy
 * URL changes — the API surface stays the same. */
export const SITE_ORIGIN = 'https://example.com';
export const SITE_NAME = 'Youssef Mohamed Abdelazim';
export const TWITTER_HANDLE = '';

export interface SeoOptions {
  /** Browser tab + OG title. */
  title: string;
  /** ~155 chars max — search snippet + OG description. */
  description: string;
  /** Path beginning with `/` — used to build canonical + og:url. */
  path: string;
  /** Image path (relative to /) or absolute URL. 1200×630 recommended. */
  image?: string;
  /** `website` for general pages, `article` for case studies. */
  type?: 'website' | 'article';
  /** Optional structured-data block. Pre-built helpers exposed below. */
  jsonLd?: object;
}

/**
 * Single owner of all per-route meta tags. Components call `set()` on init;
 * the service updates `<title>`, OpenGraph, Twitter cards, canonical link,
 * and (optionally) injects a JSON-LD script tag.
 *
 * Why a service: keeps tag keys + naming consistent across the site, makes
 * future changes (e.g. swapping Twitter handle) a one-liner.
 */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly isBrowser: boolean;
  /** Track the last injected JSON-LD script so we can replace it cleanly. */
  private ldScriptId = 'seo-jsonld';

  constructor(
    private title: Title,
    private meta: Meta,
    @Inject(DOCUMENT) private doc: Document,
    @Inject(PLATFORM_ID) platformId: Object,
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  set(opts: SeoOptions): void {
    const absolutePath = opts.path.startsWith('/') ? opts.path : `/${opts.path}`;
    const url = `${SITE_ORIGIN}${absolutePath}`;
    const image = this.toAbsolute(opts.image ?? '/og/home.png');
    const type = opts.type ?? 'website';

    // Title + description
    this.title.setTitle(opts.title);
    this.meta.updateTag({ name: 'description', content: opts.description });

    // OpenGraph
    this.meta.updateTag({ property: 'og:title', content: opts.title });
    this.meta.updateTag({ property: 'og:description', content: opts.description });
    this.meta.updateTag({ property: 'og:type', content: type });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:image', content: image });
    this.meta.updateTag({ property: 'og:image:width', content: '1200' });
    this.meta.updateTag({ property: 'og:image:height', content: '630' });
    this.meta.updateTag({ property: 'og:site_name', content: SITE_NAME });

    // Twitter
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.meta.updateTag({ name: 'twitter:title', content: opts.title });
    this.meta.updateTag({ name: 'twitter:description', content: opts.description });
    this.meta.updateTag({ name: 'twitter:image', content: image });
    this.meta.updateTag({ name: 'twitter:creator', content: TWITTER_HANDLE });

    // Canonical link — replace existing one so we never end up with duplicates.
    this.setCanonical(url);

    // JSON-LD (optional)
    this.setJsonLd(opts.jsonLd);
  }

  /** Convenience: full Person JSON-LD for the home page. */
  buildPersonLd(): object {
    return {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: SITE_NAME,
      url: SITE_ORIGIN,
      jobTitle: 'Aspiring Data Analyst',
      image: `${SITE_ORIGIN}/og/home.png`,
      sameAs: [],
    };
  }

  /** Convenience: structured data for a case-study page. */
  buildArticleLd(opts: {
    title: string;
    description: string;
    path: string;
    image?: string;
    datePublished?: string;
  }): object {
    return {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: opts.title,
      description: opts.description,
      author: { '@type': 'Person', name: SITE_NAME, url: SITE_ORIGIN },
      publisher: {
        '@type': 'Person',
        name: SITE_NAME,
        url: SITE_ORIGIN,
      },
      url: `${SITE_ORIGIN}${opts.path}`,
      image: this.toAbsolute(opts.image ?? '/og/home.png'),
      datePublished: opts.datePublished,
      mainEntityOfPage: `${SITE_ORIGIN}${opts.path}`,
    };
  }

  private setCanonical(url: string): void {
    const head = this.doc.head;
    let link: HTMLLinkElement | null = head.querySelector(
      'link[rel="canonical"]',
    );
    if (!link) {
      link = this.doc.createElement('link');
      link.setAttribute('rel', 'canonical');
      head.appendChild(link);
    }
    link.setAttribute('href', url);
  }

  private setJsonLd(data?: object): void {
    const head = this.doc.head;
    const existing = head.querySelector(`script#${this.ldScriptId}`);
    if (existing) existing.remove();
    if (!data) return;

    const script = this.doc.createElement('script');
    script.setAttribute('type', 'application/ld+json');
    script.setAttribute('id', this.ldScriptId);
    script.text = JSON.stringify(data);
    head.appendChild(script);
  }

  private toAbsolute(pathOrUrl: string): string {
    if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
    return `${SITE_ORIGIN}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`;
  }
}
