/* SkyDrop · created by tyr2604 · https://github.com/tyr2604-cyber · MIT License */
/**
 * "Pack · Fly · Call · Release": a floating illustration follows the cursor on hover devices;
 * on touch screens the word in the middle of the viewport is highlighted instead.
 * @module delivery
 */
import { $, $$, canHover } from './dom.js';

export function initDelivery() {
  const list = $('#words');
  const art = $('#wordArt');
  const words = $$('.word');
  if (!list || !art || !words.length) return;

  if (!canHover()) {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle('on', e.isIntersecting)),
      { rootMargin: '-45% 0px -45% 0px' },
    );
    words.forEach((w) => observer.observe(w));
    return;
  }

  // Eased follow: the card glides behind the cursor instead of sticking to it.
  let x = window.innerWidth / 2;
  let y = window.innerHeight / 2;
  let tx = x;
  let ty = y;
  let frame = 0;
  const follow = () => {
    x += (tx - x) * 0.14;
    y += (ty - y) * 0.14;
    art.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    frame = window.requestAnimationFrame(follow);
  };

  for (const w of words) {
    w.addEventListener('mouseenter', () => {
      art.dataset.art = w.dataset.art;
      art.classList.add('show');
      if (!frame) follow();
    });
    w.addEventListener('mouseleave', () => art.classList.remove('show'));
  }
  list.addEventListener('mousemove', (e) => {
    tx = e.clientX + 150;
    ty = e.clientY - 40;
  });
  list.addEventListener('mouseleave', () => {
    window.cancelAnimationFrame(frame);
    frame = 0;
  });
}
