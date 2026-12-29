/* SkyDrop · created by tyr2604 · https://github.com/tyr2604-cyber · MIT License */
/**
 * Every "Watch the film" button opens the film in a centered player (native <dialog>):
 * centered on laptops and phones, plays immediately, closes with Esc, the ✕ button or a click
 * on the backdrop, and pauses on close. Without JavaScript the links still jump to #film.
 * @module film-player
 */
import { $, $$ } from './dom.js';

/** @param {{ lenis: { stop(): void, start(): void } | null }} deps */
export function initFilmPlayer({ lenis }) {
  const dialog = /** @type {HTMLDialogElement | null} */ ($('#filmModal'));
  if (!dialog || typeof dialog.showModal !== 'function') return; // very old browsers keep the anchor link
  const video = /** @type {HTMLVideoElement} */ ($('video', dialog));
  const inline = /** @type {HTMLVideoElement | null} */ ($('#film video'));
  /** @type {HTMLElement | null} */
  let returnFocus = null;

  const open = () => {
    returnFocus = /** @type {HTMLElement} */ (document.activeElement);
    inline?.pause();
    if (inline && inline.currentTime > 0 && !inline.ended) video.currentTime = inline.currentTime;
    dialog.showModal();
    document.documentElement.classList.add('film-open');
    lenis?.stop();
    video
      .play()
      .then(() => {
        if (!dialog.open) video.pause(); // closed before playback actually started
      })
      .catch(() => {
        /* autoplay with sound can be refused; the controls are visible, one tap starts it */
      });
  };

  dialog.addEventListener('close', () => {
    video.pause();
    document.documentElement.classList.remove('film-open');
    lenis?.start();
    returnFocus?.focus();
  });
  // A click on the backdrop (outside the frame) closes the player.
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
  $('.film-close', dialog)?.addEventListener('click', () => dialog.close());

  for (const trigger of $$('[data-film-open]')) {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      open();
    });
  }
}
