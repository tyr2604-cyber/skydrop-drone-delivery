#!/usr/bin/env node
/* SkyDrop · created by tyr2604 · https://github.com/tyr2604-cyber · MIT License */
/**
 * A broken link preview or a missing credit is invisible until someone pastes the link, so CI checks both:
 *  - every shareable page has complete Open Graph data and an image that fits all networks,
 *  - the creator (package.json → author) is the same in the pages, the structured data and the license.
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { titles } from '../site/assets/js/locales/de.js';

const repo = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (/** @type {string} */ file) => readFile(path.join(repo, file), 'utf8');
const { homepage, author } = JSON.parse(await read('package.json'));

/** WhatsApp drops the large preview above roughly this size. */
const MAX_IMAGE_BYTES = 300 * 1024;
const MAX_TITLE = 60;
const MAX_DESCRIPTION = 200;

/** @type {string[]} */
const problems = [];
const expect = (/** @type {unknown} */ ok, /** @type {string} */ message) => ok || problems.push(message);

/** Pixel size from the JPEG frame header. @param {Buffer} jpg */
const jpegSize = (jpg) => {
  for (let i = 2; i < jpg.length; i += 2 + jpg.readUInt16BE(i + 2)) {
    const marker = jpg[i + 1];
    if (marker >= 0xc0 && marker <= 0xc3) return `${jpg.readUInt16BE(i + 7)}x${jpg.readUInt16BE(i + 5)}`;
  }
  return 'unknown';
};

for (const [page, lang, url] of [
  ['index.html', 'en', homepage],
  ['de/index.html', 'de', `${homepage}de/`],
]) {
  const html = await read(`site/${page}`);
  const meta = (/** @type {string} */ name) =>
    new RegExp(`<meta (?:name|property)="${name}" content="([^"]+)"`).exec(html)?.[1] ?? '';
  const title = /<title>([^<]+)<\/title>/.exec(html)?.[1] ?? '';

  expect(title === titles[lang], `${page}: <title> differs from locales/de.js`);
  for (const [name, text, max] of /** @type {const} */ ([
    ['title', title, MAX_TITLE],
    ['og:title', meta('og:title'), MAX_TITLE],
    ['description', meta('description'), MAX_DESCRIPTION],
    ['og:description', meta('og:description'), MAX_DESCRIPTION],
  ])) {
    expect(text.length > 0 && text.length <= max, `${page}: ${name} has ${text.length} characters (1–${max})`);
  }
  expect(html.includes(`<link rel="canonical" href="${url}">`), `${page}: canonical is not ${url}`);
  expect(meta('og:url') === url, `${page}: og:url is not ${url}`);
  expect(meta('author') === author.name, `${page}: meta author is not ${author.name}`);
  expect(meta('og:title').includes(author.name), `${page}: og:title does not name the creator`);
  expect(meta('twitter:card') === 'summary_large_image', `${page}: twitter:card is not summary_large_image`);
  expect(meta('og:image:alt'), `${page}: og:image:alt is missing`);

  const image = meta('og:image');
  expect(image.startsWith(homepage), `${page}: og:image must be an absolute URL on this site`);
  const jpg = await readFile(path.join(repo, 'site', image.slice(homepage.length)));
  const declared = `${meta('og:image:width')}x${meta('og:image:height')}`;
  expect(jpegSize(jpg) === declared, `${page}: og:image is ${jpegSize(jpg)}, the tags say ${declared}`);
  expect(jpg.length <= MAX_IMAGE_BYTES, `${page}: og:image is ${Math.round(jpg.length / 1024)} KB, too big`);
}

const index = await read('site/index.html');
const graph = JSON.parse(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/.exec(index)?.[1] ?? '{}')[
  '@graph'
];
const person = graph?.find((/** @type {any} */ node) => node['@type'] === 'Person');
expect(person?.name === author.name && person?.url === author.url, 'JSON-LD: Person is not the package.json author');
for (const node of graph ?? []) {
  if (node !== person) expect(node.creator?.['@id'] === person?.['@id'], `JSON-LD: ${node['@type']} has no creator`);
}
const credits = index.match(new RegExp(`<a [^>]*href="${author.url}"[^>]*rel="author[^>]*>${author.name}</a>`, 'g'));
expect(credits?.length === 2, 'index.html: the hero and the footer must both credit the creator');
expect((await read('LICENSE')).includes(author.name), 'LICENSE: copyright holder is not the creator');

if (problems.length) {
  console.error(problems.map((p) => `✖ ${p}`).join('\n'));
  process.exit(1);
}
console.log(`✔ share: previews complete in EN and DE, created by ${author.name} everywhere`);
