import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Case studies: one Markdown file per language in src/content/case-studies/<lang>/.
// A new case study needs only those two files; routes, sitemap and project-card links follow.
const caseStudies = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/case-studies' }),
  schema: z.object({
    lang: z.enum(['en', 'es']),
    /** URL segment, shared by both languages so they pair up. (Not `slug`: the glob loader would use it as the entry id and the two languages would collide.) */
    urlSlug: z.string(),
    /** id of the matching card in src/content/<lang>.json › projects.items. */
    projectId: z.string(),
    title: z.string(),
    /** Meta description, 150 to 160 characters. */
    description: z.string(),
    org: z.string(),
    period: z.string(),
    role: z.string(),
    /** Shown under the title, e.g. internal work with no public link. */
    note: z.string().optional(),
    /** Name of an inline diagram in src/components/diagrams/. */
    diagram: z.string().optional(),
    order: z.number(),
  }),
});

export const collections = { caseStudies };
