#!/usr/bin/env node
/* SkyDrop · created by tyr2604 · https://github.com/tyr2604-cyber · MIT License */
/**
 * Verifies that every local asset referenced by the pages (src, href, srcset, poster, manifest icons, CSS url(),
 * JS module imports) exists, that absolute links to our own site resolve to a file in this repository,
 * and that every in-page #anchor points at a real id.
 */
import { readFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const root = path.join(repo, 'site');
const pages = ['index.html', 'de/index.html', '404.html'];
const { homepage } = JSON.parse(await readFile(path.join(repo, 'package.json'), 'utf8'));

const exists = (p) =>
  access(p).then(
    () => true,
    () => false,
  );
const isLocal = (u) => u && !/^(https?:|mailto:|data:|#)/.test(u);
const withoutQuery = (u) => u.split(/[?#]/)[0];

/** @type {Set<string>} */
const files = new Set();
const badAnchors = [];
let idCount = 0;

for (const page of pages) {
  const html = await readFile(path.join(root, page), 'utf8');
  const dir = path.dirname(path.join(root, page));
  for (const [, u] of html.matchAll(/(?:src|href|poster)="([^"]+)"/g)) {
    if (isLocal(u)) files.add(path.join(dir, withoutQuery(u)));
  }
  for (const [, set] of html.matchAll(/(?:srcset|imagesrcset)="([^"]+)"/g)) {
    for (const part of set.split(',')) files.add(path.join(dir, part.trim().split(/\s+/)[0]));
  }
  // canonical, Open Graph and JSON-LD use absolute URLs: they must exist here too
  for (const [u] of html.matchAll(/https:\/\/[^"\s<]+/g)) {
    if (u.startsWith(homepage)) files.add(path.join(root, withoutQuery(u.slice(homepage.length))));
  }
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  idCount += ids.size;
  for (const [, a] of html.matchAll(/href=\\?"#([^"\\]+)\\?"/g)) if (!ids.has(a)) badAnchors.push(`${page}#${a}`);
}

const manifest = JSON.parse(await readFile(path.join(root, 'site.webmanifest'), 'utf8'));
for (const icon of manifest.icons) files.add(path.join(root, icon.src));

const css = await readFile(path.join(root, 'assets/css/style.css'), 'utf8');
for (const [, u] of css.matchAll(/url\("?([^")]+)"?\)/g)) if (isLocal(u)) files.add(path.join(root, 'assets/css', u));

// ES module graph
const queue = [path.join(root, 'assets/js/main.js')];
const modules = new Set();
while (queue.length) {
  const file = /** @type {string} */ (queue.pop());
  if (modules.has(file)) continue;
  modules.add(file);
  files.add(file);
  if (!(await exists(file))) continue;
  const src = await readFile(file, 'utf8');
  for (const [, spec] of src.matchAll(/from\s+'(\.[^']+)'/g)) queue.push(path.join(path.dirname(file), spec));
}

const missing = [];
for (const f of files) if (!(await exists(f))) missing.push(path.relative(root, f));

if (missing.length) console.error(`✖ Missing files: ${missing.join(', ')}`);
if (badAnchors.length) console.error(`✖ Broken anchors: ${[...new Set(badAnchors)].join(', ')}`);
if (missing.length || badAnchors.length) process.exit(1);
console.log(
  `✔ links: ${pages.length} pages, ${files.size} files and ${idCount} ids checked, ${modules.size} JS modules resolved`,
);
