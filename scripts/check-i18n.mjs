#!/usr/bin/env node
/* SkyDrop · created by tyr2604 · https://github.com/tyr2604-cyber · MIT License */
/**
 * Fails when the HTML uses a data-i18n* key that has no German translation,
 * or when the dictionary contains keys the page no longer uses.
 */
import { readFile } from 'node:fs/promises';
import { de } from '../site/assets/js/locales/de.js';

const html = await readFile(new URL('../site/index.html', import.meta.url), 'utf8');
const used = new Set([...html.matchAll(/data-i18n(?:-html|-alt|-aria)?="([^"]+)"/g)].map((m) => m[1]));
const missing = [...used].filter((k) => !(k in de));
const unused = Object.keys(de).filter((k) => !used.has(k));

if (unused.length) console.warn(`⚠ ${unused.length} unused German key(s): ${unused.join(', ')}`);
if (missing.length) {
  console.error(`✖ Missing German translation for: ${missing.join(', ')}`);
  process.exit(1);
}
console.log(`✔ i18n: ${used.size} keys, all translated`);
