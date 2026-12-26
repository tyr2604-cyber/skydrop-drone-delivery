#!/usr/bin/env node
/**
 * Verifies every local asset referenced by the page (src, href, srcset, poster, CSS url(),
 * JS module imports) exists, and every in-page #anchor points at a real id.
 */
import { readFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'site');
const html = await readFile(path.join(root, 'index.html'), 'utf8');
const exists = (p) =>
  access(p).then(
    () => true,
    () => false,
  );
const isLocal = (u) => u && !/^(https?:|mailto:|data:|#)/.test(u);

const refs = new Set();
for (const [, u] of html.matchAll(/(?:src|href|poster)="([^"]+)"/g)) if (isLocal(u)) refs.add(u);
for (const [, set] of html.matchAll(/(?:srcset|imagesrcset)="([^"]+)"/g)) {
  for (const part of set.split(',')) refs.add(part.trim().split(/\s+/)[0]);
}
const files = [...refs].map((u) => path.join(root, u.split(/[?#]/)[0]));

const css = await readFile(path.join(root, 'assets/css/style.css'), 'utf8');
for (const [, u] of css.matchAll(/url\("?([^")]+)"?\)/g)) if (isLocal(u)) files.push(path.join(root, 'assets/css', u));

// ES module graph
const queue = [path.join(root, 'assets/js/main.js')];
const seen = new Set();
while (queue.length) {
  const file = queue.pop();
  if (seen.has(file)) continue;
  seen.add(file);
  files.push(file);
  if (!(await exists(file))) continue;
  const src = await readFile(file, 'utf8');
  for (const [, spec] of src.matchAll(/from\s+'(\.[^']+)'/g)) queue.push(path.join(path.dirname(file), spec));
}

const missing = [];
for (const f of files) if (!(await exists(f))) missing.push(path.relative(root, f));

const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
const badAnchors = [...new Set([...html.matchAll(/href=\\?"#([^"\\]+)\\?"/g)].map((m) => m[1]))].filter(
  (a) => !ids.has(a),
);

if (missing.length || badAnchors.length) {
  if (missing.length) console.error(`✖ Missing files: ${missing.join(', ')}`);
  if (badAnchors.length) console.error(`✖ Broken anchors: #${badAnchors.join(', #')}`);
  process.exit(1);
}
console.log(`✔ links: ${files.length} files and ${ids.size} ids checked, ${seen.size} JS modules resolved`);
