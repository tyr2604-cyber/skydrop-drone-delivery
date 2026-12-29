#!/usr/bin/env node
/* SkyDrop · created by tyr2604 · https://github.com/tyr2604-cyber · MIT License */
/**
 * Renders the link-preview cards and the app icons with headless Chromium:
 *   npm run build:social   (needs `npx playwright install chromium` once, or CHROME_PATH)
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const assets = path.join(root, 'site/assets');
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });

// 1.91:1 cards, the size every network accepts (LinkedIn, Xing, WhatsApp, Telegram, Slack, X)
const card = pathToFileURL(path.join(root, 'tools/social/card.html')).href;
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const lang of ['en', 'de']) {
  await page.goto(`${card}?lang=${lang}`, { waitUntil: 'load' });
  await page.evaluate('document.fonts.ready');
  await page.screenshot({ path: path.join(assets, `social/card-${lang}.jpg`), type: 'jpeg', quality: 88 });
}

// Icons from the one SVG: rounded for browsers, full-bleed for phones (they round it themselves)
const svg = await readFile(path.join(assets, 'favicon.svg'), 'utf8');
const square = svg.replace(/rx="16"/, 'rx="0"');
for (const [name, size, source] of [
  ['icon-32', 32, svg],
  ['apple-touch-icon', 180, square],
  ['icon-192', 192, square],
  ['icon-512', 512, square],
]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>*{margin:0}svg{display:block;width:100vw;height:100vh}</style>${source}`);
  await page.screenshot({ path: path.join(assets, `icons/${name}.png`), omitBackground: true });
}

await browser.close();
console.log('✔ social cards and icons written to site/assets/social and site/assets/icons');
