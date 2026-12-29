/* SkyDrop · created by tyr2604 · https://github.com/tyr2604-cyber · MIT License */
/**
 * Scroll-driven scenes (GSAP ScrollTrigger). Only loaded when motion is allowed.
 *  1. Hero: the drone rises out of the clouds and pays out the parcel on its line.
 *  2. Image-filled wordmark scales down; statement and chevrons light up.
 *  3. Key figures: pinned, four states.
 *  4. Film frame grows into view.
 *  5. Build log scrolls horizontally on wide screens.
 * @module scenes
 */
import { $, $$ } from './dom.js';

/**
 * @param {object} deps
 * @param {any} deps.gsap
 * @param {any} deps.ScrollTrigger
 * @param {{ setProgress(p: number): void }} deps.statement
 */
export function initScenes({ gsap, ScrollTrigger, statement }) {
  const mm = gsap.matchMedia();
  const vh = () => window.innerHeight;

  // 1 — hero
  mm.add('(min-width: 0px)', () => {
    const payout = () => Math.min(vh() * 0.17, 170);
    const copyTop = () => $('.hero-copy')?.offsetTop ?? 120;
    gsap
      .timeline({
        defaults: { duration: 1, ease: 'none' },
        scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=110%', scrub: 0.8, pin: true, anticipatePin: 1 },
      })
      // leaves upwards, but never slides under the navigation while it is still visible
      .to('.hero-copy', { y: () => -Math.min(120, copyTop() - 50), opacity: 0, duration: 0.4 }, 0)
      .to('.hero-scroll', { opacity: 0, duration: 0.2 }, 0)
      .fromTo('.hero-word', { opacity: 0, yPercent: 10, scale: 0.94 }, { opacity: 1, yPercent: -8, scale: 1.04 }, 0)
      .to('.cloud-back', { y: 80 }, 0)
      .to('.cloud-mid', { y: () => vh() * 0.06, xPercent: -3 }, 0)
      .to('#droneRig', { y: () => -vh() * 0.42, scale: 1.05 }, 0)
      .to('#tether', { height: () => 70 + payout() }, 0)
      .to('#parcel', { y: payout }, 0)
      .to('.cloud-front', { y: () => vh() * 0.14 }, 0);
  });

  // 2 — wordmark + statement + chevrons
  mm.add('(min-width: 0px)', () => {
    gsap.fromTo(
      '#maskWord',
      { scale: 3.2 },
      {
        scale: 1,
        ease: 'none',
        scrollTrigger: { trigger: '.mask-wrap', start: 'top top', end: '+=90%', scrub: 0.6, pin: true },
      },
    );
    ScrollTrigger.create({
      trigger: '#statement',
      start: 'top 85%',
      end: 'bottom 45%',
      scrub: true,
      onUpdate: (/** @type {{ progress: number }} */ s) => statement.setProgress(s.progress),
    });
    const chevrons = $$('.chevrons i');
    ScrollTrigger.create({
      trigger: '.chevrons',
      start: 'top 90%',
      end: 'top 45%',
      scrub: true,
      onUpdate: (/** @type {{ progress: number }} */ s) =>
        chevrons.forEach((c, i) => c.classList.toggle('on', s.progress > i / chevrons.length + 0.05)),
    });
  });

  // 3 — key figures
  mm.add('(min-width: 0px)', () => {
    const section = $('.numbers');
    const slides = $$('.num-slide');
    const dots = $$('.num-dots i');
    let current = -1;
    /** @param {number} i */
    const show = (i) => {
      if (i === current || !section) return;
      current = i;
      slides.forEach((s, k) => s.classList.toggle('is-active', k === i));
      dots.forEach((d, k) => d.classList.toggle('on', k === i));
      section.dataset.step = String(i);
    };
    show(0);
    gsap
      .timeline({
        scrollTrigger: {
          trigger: '.num-stage',
          start: 'top top',
          end: '+=300%',
          scrub: 0.6,
          pin: true,
          onUpdate: (/** @type {{ progress: number }} */ s) =>
            show(Math.min(slides.length - 1, Math.floor(s.progress * slides.length * 0.999))),
        },
      })
      .fromTo('.num-drone', { y: 60, scale: 0.9, rotate: -4 }, { y: -20, scale: 1.05, rotate: 3, ease: 'none' }, 0)
      .fromTo('.num-bgword', { xPercent: -42 }, { xPercent: -58, ease: 'none' }, 0);
  });

  // 4 — film frame
  mm.add('(min-width: 0px)', () => {
    gsap.fromTo(
      '#filmFrame',
      { scale: 0.82, borderRadius: 48 },
      {
        scale: 1,
        borderRadius: 30,
        ease: 'none',
        scrollTrigger: { trigger: '#filmFrame', start: 'top 95%', end: 'top 25%', scrub: 0.6 },
      },
    );
  });

  // 5 — build log
  mm.add('(min-width: 861px)', () => {
    const track = $('#storyTrack');
    if (!track) return;
    const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
    // Cards slide in sideways, so start loading their photos one screen before the section arrives.
    ScrollTrigger.create({
      trigger: '.story',
      start: 'top bottom+=100%',
      once: true,
      onEnter: () => $$('img', track).forEach((img) => (img.loading = 'eager')),
    });
    gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: '.story-pin',
        start: 'top top',
        end: () => `+=${distance()}`,
        scrub: 0.7,
        pin: true,
        invalidateOnRefresh: true,
        anticipatePin: 1,
      },
    });
  });
  mm.add('(max-width: 860px)', () => {
    $$('.chap').forEach((card) =>
      gsap.from(card, {
        y: 50,
        opacity: 0,
        duration: 0.9,
        ease: 'expo.out',
        scrollTrigger: { trigger: card, start: 'top 88%' },
      }),
    );
  });

  // Fonts and late images change layout: re-measure pins once they settle.
  window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

/** Static fallbacks for reduced motion or when GSAP is unavailable. */
export function initStatic() {
  $$('.chevrons i').forEach((c) => c.classList.add('on'));
  $('.numbers')?.classList.add('static');
  $$('.num-slide').forEach((s) => s.classList.add('is-active'));
}
