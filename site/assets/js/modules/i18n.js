/* SkyDrop · created by tyr2604 · https://github.com/tyr2604-cyber · MIT License */
/**
 * Two-language switch (EN default, DE optional).
 *
 * English is authored in the HTML. On start-up the English originals are captured from the
 * DOM once, so switching back never needs a second dictionary and both languages always share
 * one structure. Supported attributes:
 *  - `data-i18n`       → textContent
 *  - `data-i18n-html`  → innerHTML (trusted, first-party strings only)
 *  - `data-i18n-alt`   → alt
 *  - `data-i18n-aria`  → aria-label
 * @module i18n
 */
import { $, $$, storage } from './dom.js';

const BINDINGS = /** @type {const} */ ([
  ['data-i18n', 'text'],
  ['data-i18n-html', 'html'],
  ['data-i18n-alt', 'alt'],
  ['data-i18n-aria', 'aria'],
]);

const STORAGE_KEY = 'skydrop-lang';
const SUPPORTED = ['en', 'de'];

/** @param {Element} el @param {string} kind */
const read = (el, kind) =>
  kind === 'text'
    ? el.textContent
    : kind === 'html'
      ? el.innerHTML
      : kind === 'alt'
        ? el.getAttribute('alt')
        : el.getAttribute('aria-label');

/** @param {Element} el @param {string} kind @param {string} value */
const write = (el, kind, value) => {
  if (kind === 'text') el.textContent = value;
  else if (kind === 'html') el.innerHTML = value;
  else if (kind === 'alt') el.setAttribute('alt', value);
  else el.setAttribute('aria-label', value);
};

/**
 * @param {object} options
 * @param {Record<string, string>} options.dictionary German strings keyed like the HTML.
 * @param {Record<string, string>} options.titles Document title per language.
 * @param {boolean} [options.animate] Cross-fade the page while swapping texts.
 */
export function createI18n({ dictionary, titles, animate = true }) {
  /** @type {Map<Element, Record<string, string | null>>} */
  const originals = new Map();
  for (const [attr, kind] of BINDINGS) {
    for (const el of $$(`[${attr}]`)) {
      originals.set(el, { ...originals.get(el), [kind]: read(el, kind) });
    }
  }

  /** @type {Set<(lang: string) => void>} */
  const listeners = new Set();
  const switcher = $('#lang');
  let current = 'en';

  /** @param {string} lang */
  const apply = (lang) => {
    current = lang;
    const dict = lang === 'de' ? dictionary : null;
    for (const [attr, kind] of BINDINGS) {
      for (const el of $$(`[${attr}]`)) {
        const key = /** @type {string} */ (el.getAttribute(attr));
        write(el, kind, dict?.[key] ?? /** @type {string} */ (originals.get(el)?.[kind]));
      }
    }
    document.documentElement.lang = lang;
    document.title = titles[lang];
    if (switcher) {
      switcher.dataset.active = lang;
      for (const b of $$('button', switcher)) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
    }
    listeners.forEach((fn) => fn(lang));
  };

  /** @param {string} lang */
  const set = (lang) => {
    if (!SUPPORTED.includes(lang) || lang === current) return;
    storage.set(localStorage, STORAGE_KEY, lang);
    const url = new URL(window.location.href);
    if (lang === 'en') url.searchParams.delete('lang');
    else url.searchParams.set('lang', lang);
    window.history.replaceState(null, '', url);
    if (!animate) return apply(lang);
    document.body.classList.add('switching');
    window.setTimeout(() => {
      apply(lang);
      document.body.classList.remove('switching');
    }, 170);
  };

  // English is the default; German only when explicitly chosen (URL or an earlier click).
  const fromUrl = new URLSearchParams(window.location.search).get('lang');
  const initial = SUPPORTED.includes(fromUrl ?? '')
    ? fromUrl
    : storage.get(localStorage, STORAGE_KEY) === 'de'
      ? 'de'
      : 'en';

  switcher?.addEventListener('click', (e) => {
    const btn = /** @type {HTMLElement} */ (e.target).closest('button[data-lang]');
    if (btn) set(/** @type {string} */ (btn.getAttribute('data-lang')));
  });

  return {
    /** Current language code. */
    get lang() {
      return current;
    },
    set,
    /** Run `fn` now and after every language change. @param {(lang: string) => void} fn */
    subscribe(fn) {
      listeners.add(fn);
      fn(current);
      return () => listeners.delete(fn);
    },
    /** Apply the initial language (call once every module has subscribed). */
    start() {
      if (initial !== 'en') apply(/** @type {string} */ (initial));
    },
  };
}
