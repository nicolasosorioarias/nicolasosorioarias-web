import type { APIRoute } from 'astro';
import { getCaseStudies, caseStudyPath } from '../lib/case-studies';

// Every page in both languages, each listing its pair and x-default (English) as alternates.
export const GET: APIRoute = async ({ site }) => {
  const origin = site ?? new URL('https://nicolasosorioarias.com');
  const abs = (path: string) => new URL(path, origin).href;
  const pairs: { en: string; es: string }[] = [{ en: '/', es: '/es/' }];
  for (const entry of await getCaseStudies('en')) {
    pairs.push({ en: caseStudyPath('en', entry.data.urlSlug), es: caseStudyPath('es', entry.data.urlSlug) });
  }
  const urls = pairs.flatMap((pair) => {
    const alternates = [
      `<xhtml:link rel="alternate" hreflang="en" href="${abs(pair.en)}"/>`,
      `<xhtml:link rel="alternate" hreflang="es" href="${abs(pair.es)}"/>`,
      `<xhtml:link rel="alternate" hreflang="x-default" href="${abs(pair.en)}"/>`,
    ].join('');
    return [pair.en, pair.es].map((path) => `<url><loc>${abs(path)}</loc>${alternates}</url>`);
  });
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls.join('')}</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
