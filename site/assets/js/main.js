/* SkyDrop · created by tyr2604 · https://github.com/tyr2604-cyber · MIT License */
/**
 * SkyDrop — entry point.
 *
 * Progressive enhancement: the page is complete without JavaScript. This module adds the
 * language switch, the film player, navigation and, when motion is allowed, smooth scrolling
 * and the scroll-driven scenes. GSAP, ScrollTrigger and Lenis are self-hosted classic scripts
 * loaded (deferred) before this module; every feature degrades gracefully without them.
 */
import { prefersReducedMotion } from './modules/dom.js';
import { createI18n } from './modules/i18n.js';
import { de, titles } from './locales/de.js';
import { createStatement } from './modules/statement.js';
import { createSmoothScroll } from './modules/smooth-scroll.js';
import { runIntro } from './modules/loader.js';
import { initNav } from './modules/nav.js';
import { initReveal } from './modules/reveal.js';
import { initScenes, initStatic } from './modules/scenes.js';
import { initHack } from './modules/hack.js';
import { initDelivery } from './modules/delivery.js';
import { initTabs } from './modules/tabs.js';
import { initGallery } from './modules/gallery.js';
import { initFilmPlayer } from './modules/film-player.js';

// Tells the CSS failsafes that the app is running (see style.css).
document.documentElement.classList.add('app-ready');

const { gsap, ScrollTrigger } = window;
const hasGsap = Boolean(gsap && ScrollTrigger);
const motion = hasGsap && !prefersReducedMotion();
if (hasGsap) gsap.registerPlugin(ScrollTrigger);

const i18n = createI18n({ dictionary: de, titles, animate: motion });
const statement = createStatement({ motion });
i18n.subscribe(() => {
  statement.split();
  if (hasGsap) window.requestAnimationFrame(() => ScrollTrigger.refresh());
});
i18n.start();

const lenis = motion ? createSmoothScroll({ gsap, ScrollTrigger }) : null;

initFilmPlayer({ lenis });
initNav();
initTabs();
initGallery({ lenis });
initDelivery();
initReveal({ motion });
initHack({ ScrollTrigger: hasGsap ? ScrollTrigger : undefined });
if (motion) initScenes({ gsap, ScrollTrigger, statement });
else initStatic();
runIntro({ gsap, motion, lenis });
