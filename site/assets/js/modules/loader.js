/* SkyDrop · created by tyr2604 · https://github.com/tyr2604-cyber · MIT License */
/**
 * First-visit intro: a short letter reveal and counter, then the hero animates in.
 * Shown once per browser session and skipped entirely with reduced motion.
 * @module loader
 */
import { $, storage } from './dom.js';

const SEEN_KEY = 'skydrop-intro';

/**
 * @param {object} deps
 * @param {any} deps.gsap
 * @param {boolean} deps.motion
 * @param {{ stop(): void, start(): void } | null} deps.lenis
 */
export function runIntro({ gsap, motion, lenis }) {
  const loader = $('#loader');
  const heroIn = () => {
    if (!motion) return;
    gsap
      .timeline()
      .from('.hero-title .line > span', { yPercent: 130, duration: 1, ease: 'expo.out', stagger: 0.08 })
      .from(
        '.hero-copy .eyebrow, .hero-lead, .cta',
        { y: 24, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.06 },
        '-=.75',
      )
      .from('#droneRig .rig-in', { y: 160, opacity: 0, duration: 1.4, ease: 'expo.out' }, '-=1');
  };

  if (!loader || !motion || storage.get(sessionStorage, SEEN_KEY) === '1') {
    loader?.remove();
    heroIn();
    return;
  }

  lenis?.stop();
  const counter = $('#loaderNum');
  const progress = { value: 0 };
  gsap
    .timeline({
      onComplete: () => {
        loader.remove();
        lenis?.start();
        storage.set(sessionStorage, SEEN_KEY, '1');
      },
    })
    .to('.loader-word span', { y: 0, duration: 0.55, ease: 'expo.out', stagger: 0.035 })
    .to(
      progress,
      {
        value: 100,
        duration: 0.6,
        ease: 'power2.inOut',
        onUpdate: () => {
          if (counter) counter.textContent = String(Math.round(progress.value));
        },
      },
      '<',
    )
    .to('.loader-word span', { y: '-110%', duration: 0.4, ease: 'expo.in', stagger: 0.02 })
    .to(loader, { yPercent: -100, duration: 0.65, ease: 'expo.inOut' }, '-=.2')
    .add(heroIn, '-=.45');
}
