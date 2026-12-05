// Writes the Content-Security-Policy into dist/_headers after `astro build`.
// Scripts: only this origin plus the SHA-256 of each inline script the build emits (the head
// script with define:vars and Astro's small inlined modules). JSON-LD blocks are data, not
// executed, so they need no hash.
// Styles: 'unsafe-inline', because the build inlines its CSS (inlineStylesheets: 'always') and
// components set CSS custom properties in style attributes, which hashes cannot cover.
import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const DIST = 'dist';

async function htmlFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) return htmlFiles(full);
      return entry.name.endsWith('.html') ? [full] : [];
    }),
  );
  return files.flat();
}

const hashes = new Set();
for (const file of await htmlFiles(DIST)) {
  const html = await readFile(file, 'utf8');
  for (const [, attrs, body] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\bsrc=/.test(attrs) || /application\/ld\+json/.test(attrs) || body.length === 0) continue;
    hashes.add(`'sha256-${createHash('sha256').update(body).digest('base64')}'`);
  }
}

// Cloudflare Web Analytics: Cloudflare injects its beacon into every page at the edge.
// It is cookieless and collects no personal data; it loads from static.cloudflareinsights.com
// and reports to cloudflareinsights.com.
const ANALYTICS_SCRIPT = 'https://static.cloudflareinsights.com';
const ANALYTICS_REPORT = 'https://cloudflareinsights.com';

const policy = [
  "default-src 'self'",
  `script-src 'self' ${ANALYTICS_SCRIPT} ${[...hashes].sort().join(' ')}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  `connect-src 'self' ${ANALYTICS_REPORT}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ');

const headersFile = path.join(DIST, '_headers');
const headers = await readFile(headersFile, 'utf8');
if (!headers.includes('__CSP__')) throw new Error('No __CSP__ placeholder in dist/_headers');
await writeFile(headersFile, headers.replace('__CSP__', policy));
console.log(`CSP written to ${headersFile} with ${hashes.size} script hashes`);
