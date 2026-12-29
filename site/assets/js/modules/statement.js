/* SkyDrop · created by tyr2604 · https://github.com/tyr2604-cyber · MIT License */
/**
 * The intro statement lights up word by word as it scrolls through the viewport.
 * Re-split after every language change.
 * @module statement
 */
import { $ } from './dom.js';

/** @param {string} s */
const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** @param {{ motion: boolean }} opts */
export function createStatement({ motion }) {
  const el = $('#statement');
  let progress = 0;
  /** @type {HTMLElement[]} */
  let words = [];

  const paint = () => {
    const lit = motion ? Math.round(progress * words.length) : words.length;
    words.forEach((w, i) => w.classList.toggle('lit', i < lit));
  };

  return {
    /** Split the current text into word spans. */
    split() {
      if (!el) return;
      el.innerHTML = (el.textContent ?? '')
        .trim()
        .split(/\s+/)
        .map((w) => `<span class="w">${escapeHtml(w)}</span>`)
        .join(' ');
      words = /** @type {HTMLElement[]} */ ([...el.querySelectorAll('.w')]);
      paint();
    },
    /** @param {number} p scroll progress 0…1 */
    setProgress(p) {
      progress = p;
      paint();
    },
  };
}
