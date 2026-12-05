import { getCollection, type CollectionEntry } from 'astro:content';
import type { Locale } from '../i18n';

export type CaseStudy = CollectionEntry<'caseStudies'>;

/** Route of a case study in each language: /projects/<slug>/ and /es/proyectos/<slug>/. */
export const caseStudyPath = (lang: Locale, slug: string) => (lang === 'en' ? `/projects/${slug}/` : `/es/proyectos/${slug}/`);

export async function getCaseStudies(lang: Locale): Promise<CaseStudy[]> {
  const entries = await getCollection('caseStudies', (entry) => entry.data.lang === lang);
  return entries.sort((a, b) => a.data.order - b.data.order);
}

/** Case-study link for each project card id, in one language. */
export async function caseStudyLinks(lang: Locale): Promise<Record<string, string>> {
  const entries = await getCaseStudies(lang);
  return Object.fromEntries(entries.map((entry) => [entry.data.projectId, caseStudyPath(lang, entry.data.urlSlug)]));
}
