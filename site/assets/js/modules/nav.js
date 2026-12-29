/* SkyDrop · created by tyr2604 · https://github.com/tyr2604-cyber · MIT License */
/**
 * Sticky navigation: solid after the hero, adapts to light/dark sections, hides on scroll down,
 * mobile menu, active-section highlight and the reading-progress bar.
 * @module nav
 */
import { $, $$ } from './dom.js';

export function initNav() {
  const nav = $('#nav');
  const bar = $('#progress');
  const menu = $('#menu');
  const menuBtn = $('#menuBtn');
  if (!nav || !menu || !menuBtn) return;

  const darkSections = $$('.dark, .ink');
  let lastY = 0;
  let ticking = false;

  const update = () => {
    ticking = false;
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

    const pastHero = y > window.innerHeight * 0.85;
    nav.classList.toggle('solid', pastHero);
    if (y > lastY + 4 && pastHero && !menu.classList.contains('open')) nav.classList.add('hide');
    else if (y < lastY - 4) nav.classList.remove('hide');
    lastY = y;

    nav.classList.toggle(
      'on-dark',
      darkSections.some((s) => {
        const r = s.getBoundingClientRect();
        return r.top <= 40 && r.bottom > 40;
      }),
    );
  };
  // rAF-throttled: at most one layout read per frame.
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    },
    { passive: true },
  );
  update();

  const setMenu = (open) => {
    menu.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  };
  menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', (e) => {
    if (/** @type {Element} */ (e.target).closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setMenu(false);
  });

  const links = new Map($$('#menu a').map((a) => [a.getAttribute('href')?.slice(1), a]));
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting || !links.has(entry.target.id)) continue;
        links.forEach((l) => l.classList.remove('active'));
        links.get(entry.target.id)?.classList.add('active');
      }
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  $$('main section[id]').forEach((s) => observer.observe(s));
}
