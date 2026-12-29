/* SkyDrop · created by tyr2604 · https://github.com/tyr2604-cyber · MIT License */
/**
 * Accessible tabs (WAI-ARIA Authoring Practices: automatic activation, arrow/Home/End keys).
 * @module tabs
 */
import { $$ } from './dom.js';

export function initTabs() {
  const tabs = $$('[role="tab"]');
  /** @param {HTMLElement} tab */
  const select = (tab) => {
    for (const t of tabs) {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls') ?? '');
      if (panel) panel.hidden = !on;
    }
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      const last = tabs.length - 1;
      const next = { ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, Home: 0, End: last }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      select(tabs[next]);
      tabs[next].focus();
    });
  });
}
