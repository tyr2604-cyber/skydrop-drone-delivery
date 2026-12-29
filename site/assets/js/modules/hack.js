/* SkyDrop · created by tyr2604 · https://github.com/tyr2604-cyber · MIT License */
/**
 * The phone-call schematic: steps on the left light up their part of the diagram.
 * Driven by scroll (when ScrollTrigger is present) and by click/keyboard on every step.
 * @module hack
 */
import { $, $$ } from './dom.js';

/** @param {{ ScrollTrigger?: any }} deps */
export function initHack({ ScrollTrigger }) {
  const diagram = $('#hackDiagram');
  const steps = $$('#hackSteps li');
  if (!diagram || !steps.length) return;

  /** @param {string} part */
  const show = (part) => {
    diagram.dataset.part = part;
    for (const s of steps) {
      const on = s.dataset.part === part;
      s.classList.toggle('on', on);
      s.setAttribute('aria-current', on ? 'step' : 'false');
    }
  };

  for (const s of steps) {
    s.tabIndex = 0;
    s.addEventListener('click', () => show(s.dataset.part ?? '1'));
    s.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        show(s.dataset.part ?? '1');
      }
    });
    ScrollTrigger?.create({
      trigger: s,
      start: 'top 60%',
      end: 'bottom 60%',
      onEnter: () => show(s.dataset.part ?? '1'),
      onEnterBack: () => show(s.dataset.part ?? '1'),
    });
  }
  show(ScrollTrigger ? '1' : '5');
}
