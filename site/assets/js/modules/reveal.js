/* SkyDrop · created by tyr2604 · https://github.com/tyr2604-cyber · MIT License */
/**
 * Fade-up reveals and the animated result bars, triggered once when they enter the viewport.
 * @module reveal
 */
import { $$ } from './dom.js';

/** @param {HTMLElement} rb */
const fillBar = (rb) => {
  const fill = rb.querySelector('i');
  if (!(fill instanceof HTMLElement)) return;
  const height = `${fill.dataset.h}%`;
  fill.style.height = height;
  rb.style.setProperty('--h', height);
};

/** @param {{ motion: boolean }} opts */
export function initReveal({ motion }) {
  if (!motion) {
    $$('.rb').forEach(fillBar);
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
        $$('.rb', entry.target).forEach((rb, i) => window.setTimeout(() => fillBar(rb), 250 + i * 300));
      }
    },
    { threshold: 0.18 },
  );
  $$('.reveal').forEach((el) => observer.observe(el));
}
