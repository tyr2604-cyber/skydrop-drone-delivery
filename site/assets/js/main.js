/* SkyDrop site: language switch, nav, reveal animations, tabs, charts, lightbox. No dependencies. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- i18n ---------------- */
  const ATTRS = [["data-i18n", "text"], ["data-i18n-html", "html"], ["data-i18n-alt", "alt"], ["data-i18n-aria", "aria"]];
  const originals = new Map(); // element -> {kind: value}
  const capture = () => {
    ATTRS.forEach(([attr, kind]) => $$(`[${attr}]`).forEach(el => {
      const o = originals.get(el) || {};
      if (!(kind in o)) o[kind] = kind === "text" ? el.textContent : kind === "html" ? el.innerHTML
        : kind === "alt" ? el.getAttribute("alt") : el.getAttribute("aria-label");
      originals.set(el, o);
    }));
  };
  const apply = (lang) => {
    const dict = lang === "de" ? window.I18N.de : null;
    ATTRS.forEach(([attr, kind]) => $$(`[${attr}]`).forEach(el => {
      const key = el.getAttribute(attr);
      const val = dict && dict[key] != null ? dict[key] : originals.get(el)[kind];
      if (kind === "text") el.textContent = val;
      else if (kind === "html") el.innerHTML = val;
      else if (kind === "alt") el.setAttribute("alt", val);
      else el.setAttribute("aria-label", val);
    }));
    document.documentElement.lang = lang;
    document.title = window.I18N.meta[lang].title;
    const sw = $("#lang"); sw.dataset.active = lang;
    $$("button", sw).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  };
  const setLang = (lang, animate) => {
    try { localStorage.setItem("skydrop-lang", lang); } catch (e) { /* storage unavailable */ }
    const url = new URL(location.href);
    if (lang === "en") url.searchParams.delete("lang"); else url.searchParams.set("lang", lang);
    history.replaceState(null, "", url);
    if (!animate || reduced) return apply(lang);
    document.body.classList.add("switching");
    setTimeout(() => { apply(lang); document.body.classList.remove("switching"); }, 160);
  };
  capture();
  $$("main, header, footer, .lightbox").forEach(el => el.classList.add("lang-fade"));
  $$("#lang button").forEach(b => b.addEventListener("click", () => setLang(b.dataset.lang, true)));
  // English is always the default. German only if explicitly chosen (URL or a previous click).
  let initial = "en";
  const q = new URLSearchParams(location.search).get("lang");
  if (q === "de" || q === "en") initial = q;
  else { try { if (localStorage.getItem("skydrop-lang") === "de") initial = "de"; } catch (e) { /* ignore */ } }
  if (initial !== "en") apply(initial);

  /* ---------------- nav, progress, back-to-top ---------------- */
  const nav = $("#nav"), bar = $("#progress"), top = $("#toTop");
  const onScroll = () => {
    const h = document.documentElement;
    const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
    bar.style.width = (p * 100).toFixed(2) + "%";
    nav.classList.toggle("scrolled", h.scrollTop > 10);
    top.classList.toggle("show", h.scrollTop > 900);
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  top.addEventListener("click", () => scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }));

  const menu = $("#menu"), menuBtn = $("#menuBtn");
  menuBtn.addEventListener("click", () => {
    const open = menu.classList.toggle("open"); menuBtn.setAttribute("aria-expanded", String(open));
  });
  $$("#menu a").forEach(a => a.addEventListener("click", () => { menu.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }));

  // active section highlight
  const links = new Map($$("#menu a").map(a => [a.getAttribute("href").slice(1), a]));
  const secObs = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting && links.has(e.target.id)) {
      links.forEach(l => l.classList.remove("active")); links.get(e.target.id).classList.add("active");
    }
  }), { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach(s => secObs.observe(s));

  /* ---------------- reveal + counters + bars ---------------- */
  const countUp = (el) => {
    const target = parseFloat(el.dataset.count), suf = el.dataset.suffix || "";
    if (reduced) return;
    const t0 = performance.now(), dur = 1400;
    const fmt = v => (document.documentElement.lang === "de" ? v.toFixed(1).replace(".", ",") : v.toFixed(1)) + suf;
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(1 + (target - 1) * e);
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const revObs = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target; el.classList.add("in"); revObs.unobserve(el);
    $$("[data-count]", el).forEach(countUp);
    $$("[data-bars] .fill", el).forEach((f, i) => setTimeout(() => { f.style.height = f.dataset.h + "%"; }, 200 + i * 250));
  }), { threshold: 0.15 });
  $$(".reveal").forEach(el => revObs.observe(el));
  if (reduced) $$("[data-bars] .fill").forEach(f => f.style.height = f.dataset.h + "%");

  /* ---------------- tabs (WAI-ARIA pattern) ---------------- */
  const tabs = $$('[role="tab"]');
  const select = (tab) => {
    tabs.forEach(t => {
      const on = t === tab; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1;
      const p = document.getElementById(t.getAttribute("aria-controls")); p.hidden = !on; if (on) p.classList.add("in");
    });
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(t));
    t.addEventListener("keydown", e => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; select(n); n.focus(); }
    });
  });

  /* ---------------- lightbox ---------------- */
  const lb = $("#lightbox"), lbImg = $("img", lb), lbCap = $("figcaption", lb);
  const items = $$("#galleryGrid button");
  let idx = 0, lastFocus = null;
  const show = (i) => {
    idx = (i + items.length) % items.length;
    const img = $("img", items[idx]);
    lbImg.src = img.src; lbImg.alt = img.alt;
    lbCap.textContent = $(".cap > span", items[idx]).textContent + " · " + $(".cap small", items[idx]).textContent;
  };
  const open = (i) => { lastFocus = document.activeElement; show(i); lb.classList.add("open"); document.body.style.overflow = "hidden"; $(".lb-close", lb).focus(); };
  const close = () => { lb.classList.remove("open"); document.body.style.overflow = ""; lastFocus && lastFocus.focus(); };
  items.forEach((b, i) => b.addEventListener("click", () => open(i)));
  $$("img[data-lb]").forEach(img => img.addEventListener("click", () => open(+img.dataset.lb)));
  $(".lb-close", lb).addEventListener("click", close);
  $(".lb-prev", lb).addEventListener("click", () => show(idx - 1));
  $(".lb-next", lb).addEventListener("click", () => show(idx + 1));
  lb.addEventListener("click", e => { if (e.target === lb) close(); });
  addEventListener("keydown", e => {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowRight") show(idx + 1);
    if (e.key === "ArrowLeft") show(idx - 1);
  });
})();
