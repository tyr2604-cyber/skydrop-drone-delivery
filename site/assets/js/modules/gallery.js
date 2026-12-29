/* SkyDrop · created by tyr2604 · https://github.com/tyr2604-cyber · MIT License */
/**
 * Photo rail (drag to scroll with a mouse, native swipe on touch) and a focus-trapped lightbox.
 * @module gallery
 */
import { $, $$ } from './dom.js';

/** @param {{ lenis: { stop(): void, start(): void } | null }} deps */
export function initGallery({ lenis }) {
  const rail = $('#galleryGrid');
  const box = $('#lightbox');
  if (!rail || !box) return;

  // --- drag to scroll (mouse only; touch keeps native momentum scrolling)
  let dragging = false;
  let startX = 0;
  let startLeft = 0;
  let moved = 0;
  rail.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    dragging = true;
    moved = 0;
    startX = e.clientX;
    startLeft = rail.scrollLeft;
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    moved = Math.max(moved, Math.abs(dx));
    if (moved > 5) rail.classList.add('dragging');
    rail.scrollLeft = startLeft - dx;
  });
  window.addEventListener('pointerup', () => {
    dragging = false;
    window.setTimeout(() => rail.classList.remove('dragging'), 0);
  });
  rail.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      rail.scrollBy({ left: e.key === 'ArrowRight' ? 400 : -400, behavior: 'smooth' });
    }
  });
  if (lenis) rail.setAttribute('data-lenis-prevent-wheel', ''); // horizontal trackpad scroll stays native

  // --- lightbox
  const items = $$('.g-item');
  const img = /** @type {HTMLImageElement} */ ($('img', box));
  const caption = $('figcaption', box);
  const closeBtn = /** @type {HTMLButtonElement} */ ($('.lb-close', box));
  let index = 0;
  /** @type {HTMLElement | null} */
  let returnFocus = null;

  /** @param {number} i */
  const show = (i) => {
    index = (i + items.length) % items.length;
    const source = /** @type {HTMLImageElement} */ ($('img', items[index]));
    img.src = source.currentSrc || source.src;
    img.alt = source.alt;
    if (caption)
      caption.textContent = `${$('.cap > span', items[index])?.textContent} · ${$('.cap small', items[index])?.textContent}`;
  };
  /** @param {number} i */
  const open = (i) => {
    returnFocus = /** @type {HTMLElement} */ (document.activeElement);
    show(i);
    box.classList.add('open');
    lenis?.stop();
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  };
  const close = () => {
    box.classList.remove('open');
    lenis?.start();
    document.body.style.overflow = '';
    returnFocus?.focus();
  };

  items.forEach((item, i) =>
    item.addEventListener('click', () => {
      if (!rail.classList.contains('dragging')) open(i);
    }),
  );
  for (const photo of $$('.chap-photo img')) {
    photo.addEventListener('click', () => {
      const i = items.findIndex((it) => $('img', it)?.getAttribute('src') === photo.getAttribute('src'));
      open(Math.max(0, i));
    });
  }
  closeBtn.addEventListener('click', close);
  $('.lb-prev', box)?.addEventListener('click', () => show(index - 1));
  $('.lb-next', box)?.addEventListener('click', () => show(index + 1));
  box.addEventListener('click', (e) => {
    if (e.target === box) close();
  });
  document.addEventListener('keydown', (e) => {
    if (!box.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') show(index + 1);
    else if (e.key === 'ArrowLeft') show(index - 1);
    else if (e.key === 'Tab') {
      // keep focus inside the dialog
      const focusables = $$('button', box);
      const at = focusables.indexOf(/** @type {HTMLElement} */ (document.activeElement));
      e.preventDefault();
      focusables[(at + (e.shiftKey ? -1 : 1) + focusables.length) % focusables.length].focus();
    }
  });
}
