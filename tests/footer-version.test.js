import assert from 'node:assert/strict';
import test from 'node:test';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_VERSION } from '../src/data/siteVersion.js';
import { formatNewsDate } from '../src/utils/news.js';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
assert.ok(existsSync(dist), 'Build the site before running the footer version test.');

const updated = { en: 'Last updated', fr: 'Dernière mise à jour le', de: 'Zuletzt aktualisiert am' };

test('every built page ends with the site version and the date of the last update', (t) => {
  if (!SITE_VERSION?.number) {
    t.skip('This copy of the repository has no complete git history to count.');
    return;
  }
  assert.match(SITE_VERSION.number, /^\d+\.\d+$/);
  for (const [lang, label] of Object.entries(updated)) {
    const line = `Version ${SITE_VERSION.number} · ${label} ${formatNewsDate(SITE_VERSION.date, lang)}`;
    const pages = readdirSync(join(dist, lang), { recursive: true }).filter((path) => path.endsWith('.html'));
    assert.ok(pages.length > 0, `${lang}: no built pages`);
    for (const page of pages) {
      const html = readFileSync(join(dist, lang, page), 'utf8');
      const footer = html.match(/<footer\b[\s\S]*<\/footer>/)?.[0] ?? '';
      const text = footer.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');
      assert.ok(text.includes(line), `${lang}/${page}: footer does not say "${line}"`);
      assert.ok(footer.includes(`<time datetime="${SITE_VERSION.date}"`), `${lang}/${page}: date is not machine-readable`);
    }
  }
});
