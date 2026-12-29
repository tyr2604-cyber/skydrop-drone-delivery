/* SkyDrop · created by tyr2604 · https://github.com/tyr2604-cyber · MIT License */
/**
 * Tiny DOM helpers shared by every module.
 * @module dom
 */

/**
 * @template {Element} T
 * @param {string} selector
 * @param {ParentNode} [root=document]
 * @returns {T | null}
 */
export const $ = (selector, root = document) => root.querySelector(selector);

/**
 * @template {Element} T
 * @param {string} selector
 * @param {ParentNode} [root=document]
 * @returns {T[]}
 */
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

/** True when the visitor asked the OS for less motion. */
export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** True on devices with a precise pointer that can hover (mouse, trackpad). */
export const canHover = () => window.matchMedia('(hover: hover)').matches;

/**
 * Safe wrappers around Web Storage: private modes and strict privacy settings throw on access.
 */
export const storage = {
  /** @param {Storage} area @param {string} key */
  get(area, key) {
    try {
      return area.getItem(key);
    } catch {
      return null;
    }
  },
  /** @param {Storage} area @param {string} key @param {string} value */
  set(area, key, value) {
    try {
      area.setItem(key, value);
    } catch {
      /* storage unavailable: the feature simply isn't remembered */
    }
  },
};
