/* SkyDrop · created by tyr2604 · https://github.com/tyr2604-cyber · MIT License */
/**
 * Lenis smooth scrolling, driven by the GSAP ticker so ScrollTrigger stays in perfect sync.
 * @module smooth-scroll
 */
import { $$ } from './dom.js';

/**
 * @param {{ gsap: any, ScrollTrigger: any }} libs
 * @returns {import('lenis').default | null}
 */
export function createSmoothScroll({ gsap, ScrollTrigger }) {
  if (typeof window.Lenis === 'undefined') return null;
  const lenis = new window.Lenis({ duration: 1.1, smoothWheel: true, wheelMultiplier: 0.95 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // In-page anchors go through Lenis so they glide instead of jumping.
  for (const a of $$('a[href^="#"]')) {
    a.addEventListener('click', (e) => {
      if (a.hasAttribute('data-film-open')) return; // handled by the film player
      const id = a.getAttribute('href') ?? '';
      const target = id.length > 1 ? document.querySelector(id) : null;
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: id === '#top' ? 0 : -70 });
    });
  }
  return lenis;
}
