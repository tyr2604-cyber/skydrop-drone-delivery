/* SkyDrop v2 — interactions & scroll scenes.
 * Libraries (self-hosted): GSAP + ScrollTrigger (scroll scenes), Lenis (smooth scroll).
 * Everything degrades gracefully: without JS, or with prefers-reduced-motion,
 * all content is visible and readable with no pinning.
 */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  const motion = hasGSAP && !reduced;
  if (hasGSAP) gsap.registerPlugin(ScrollTrigger);

  /* =========================================================== i18n */
  const ATTRS = [["data-i18n", "text"], ["data-i18n-html", "html"], ["data-i18n-alt", "alt"], ["data-i18n-aria", "aria"]];
  const originals = new Map();
  ATTRS.forEach(([attr, kind]) => $$(`[${attr}]`).forEach(el => {
    const o = originals.get(el) || {};
    o[kind] = kind === "text" ? el.textContent : kind === "html" ? el.innerHTML : kind === "alt" ? el.getAttribute("alt") : el.getAttribute("aria-label");
    originals.set(el, o);
  }));
  let lang = "en";
  const apply = (l) => {
    lang = l;
    const dict = l === "de" ? window.I18N.de : null;
    ATTRS.forEach(([attr, kind]) => $$(`[${attr}]`).forEach(el => {
      const key = el.getAttribute(attr);
      const val = dict && dict[key] != null ? dict[key] : originals.get(el)[kind];
      if (kind === "text") el.textContent = val;
      else if (kind === "html") el.innerHTML = val;
      else if (kind === "alt") el.setAttribute("alt", val);
      else el.setAttribute("aria-label", val);
    }));
    document.documentElement.lang = l;
    document.title = window.I18N.meta[l].title;
    const sw = $("#lang"); sw.dataset.active = l;
    $$("button", sw).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === l)));
    splitStatement();
    if (hasGSAP) requestAnimationFrame(() => ScrollTrigger.refresh());
  };
  const setLang = (l) => {
    try { localStorage.setItem("skydrop-lang", l); } catch (e) { /* storage blocked */ }
    const url = new URL(location.href);
    if (l === "en") url.searchParams.delete("lang"); else url.searchParams.set("lang", l);
    history.replaceState(null, "", url);
    if (reduced) return apply(l);
    document.body.classList.add("switching");
    setTimeout(() => { apply(l); document.body.classList.remove("switching"); }, 170);
  };
  $$("#lang button").forEach(b => b.addEventListener("click", () => { if (b.dataset.lang !== lang) setLang(b.dataset.lang); }));

  /* statement: split into words for the scroll "light-up" effect */
  const statement = $("#statement");
  function splitStatement() {
    const txt = statement.textContent.trim();
    statement.innerHTML = txt.split(/\s+/).map(w => `<span class="w">${w.replace(/</g, "&lt;")}</span>`).join(" ");
    if (!motion) $$(".w", statement).forEach(w => w.classList.add("lit"));
    updateStatement(lastStatementProgress);
  }
  let lastStatementProgress = 0;
  function updateStatement(p) {
    lastStatementProgress = p;
    const ws = $$(".w", statement); const n = Math.round(p * ws.length);
    ws.forEach((w, i) => w.classList.toggle("lit", i < n || !motion));
  }

  // English is the default. German only when explicitly chosen (URL or an earlier click).
  let initial = "en";
  const q = new URLSearchParams(location.search).get("lang");
  if (q === "de" || q === "en") initial = q;
  else { try { if (localStorage.getItem("skydrop-lang") === "de") initial = "de"; } catch (e) { /* ignore */ } }
  if (initial !== "en") apply(initial); else splitStatement();

  /* =========================================================== smooth scroll */
  let lenis = null;
  if (motion && typeof window.Lenis !== "undefined") {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.95 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    // in-page anchors through Lenis
    $$('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
      const id = a.getAttribute("href"); if (id.length < 2) return;
      const t = document.querySelector(id); if (!t) return;
      e.preventDefault(); lenis.scrollTo(t, { offset: id === "#top" ? 0 : -70 });
    }));
  }

  /* =========================================================== loader */
  const loader = $("#loader");
  const runIntro = () => {
    if (!motion) return;
    const tl = gsap.timeline();
    tl.from(".hero-title .line > span", { yPercent: 110, duration: 1.1, ease: "expo.out", stagger: .1 })
      .from(".hero-copy .eyebrow, .hero-lead, .cta", { y: 24, opacity: 0, duration: .9, ease: "expo.out", stagger: .08 }, "-=.8")
      .from("#droneRig .rig-in", { y: 160, opacity: 0, duration: 1.6, ease: "expo.out" }, "-=1.1")
      ;
  };
  let seen = false; try { seen = sessionStorage.getItem("skydrop-intro") === "1"; } catch (e) { /* ignore */ }
  if (!loader || !motion || seen) {
    if (loader) loader.remove();
    runIntro();
  } else {
    if (lenis) lenis.stop();
    const num = $("#loaderNum"); const o = { v: 0 };
    gsap.timeline({ onComplete: () => { loader.remove(); if (lenis) lenis.start(); try { sessionStorage.setItem("skydrop-intro", "1"); } catch (e) { /* ignore */ } } })
      .to(".loader-word span", { y: 0, duration: .8, ease: "expo.out", stagger: .05 })
      .to(o, { v: 100, duration: 1.1, ease: "power2.inOut", onUpdate: () => { num.textContent = Math.round(o.v); } }, "<")
      .to(".loader-word span", { y: "-110%", duration: .6, ease: "expo.in", stagger: .03 })
      .to(loader, { yPercent: -100, duration: .9, ease: "expo.inOut" }, "-=.25")
      .add(runIntro, "-=.55");
  }

  /* =========================================================== nav + progress */
  const nav = $("#nav"), bar = $("#progress");
  let lastY = 0;
  const darkSections = $$(".dark, .ink");
  const onScroll = () => {
    const y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    const past = y > innerHeight * 0.85;
    nav.classList.toggle("solid", past);
    nav.classList.toggle("hide", past && y > lastY + 4 && !menu.classList.contains("open"));
    if (y < lastY - 4) nav.classList.remove("hide");
    lastY = y;
    let onDark = false;
    for (const s of darkSections) { const r = s.getBoundingClientRect(); if (r.top <= 40 && r.bottom > 40) { onDark = true; break; } }
    nav.classList.toggle("on-dark", onDark);
  };
  const menu = $("#menu"), menuBtn = $("#menuBtn");
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  menuBtn.addEventListener("click", () => { const o = menu.classList.toggle("open"); menuBtn.setAttribute("aria-expanded", String(o)); });
  $$("#menu a").forEach(a => a.addEventListener("click", () => { menu.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }));
  const links = new Map($$("#menu a").map(a => [a.getAttribute("href").slice(1), a]));
  const secObs = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting && links.has(e.target.id)) { links.forEach(l => l.classList.remove("active")); links.get(e.target.id).classList.add("active"); }
  }), { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach(s => secObs.observe(s));

  /* =========================================================== reveal + result bars */
  const revObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in"); revObs.unobserve(e.target);
    $$(".rb", e.target).forEach((rb, i) => setTimeout(() => {
      const h = rb.querySelector("i").dataset.h + "%"; rb.querySelector("i").style.height = h; rb.style.setProperty("--h", h);
    }, 250 + i * 300));
  }), { threshold: 0.18 });
  $$(".reveal").forEach(el => revObs.observe(el));

  /* =========================================================== scroll scenes */
  if (motion) {
    const mm = gsap.matchMedia();

    // ---- 1. HERO: drone rises, line pays out, clouds part
    mm.add("(min-width: 0px)", () => {
      const rig = $("#droneRig"), tether = $("#tether"), parcel = $("#parcel");
      const extra = () => Math.min(innerHeight * 0.17, 170);
      gsap.timeline({ defaults: { duration: 1 }, scrollTrigger: { trigger: ".hero", start: "top top", end: "+=110%", scrub: 0.8, pin: true, anticipatePin: 1 } })
        .to(".hero-copy", { y: -120, opacity: 0, ease: "none", duration: .4 }, 0)
        .to(".hero-scroll", { opacity: 0, ease: "none", duration: .2 }, 0)
        .fromTo(".hero-word", { opacity: 0, yPercent: 10, scale: .94 }, { opacity: 1, yPercent: -8, scale: 1.04, ease: "none" }, 0)
        .to(".cloud-back", { y: 80, ease: "none" }, 0)
        .to(".cloud-mid", { y: () => innerHeight * 0.06, xPercent: -3, ease: "none" }, 0)
        .to(rig, { y: () => -innerHeight * 0.42, scale: 1.05, ease: "none" }, 0)
        .to(tether, { height: () => 70 + extra(), ease: "none" }, 0)
        .to(parcel, { y: () => extra(), ease: "none" }, 0)
        .to(".cloud-front", { y: () => innerHeight * 0.14, ease: "none" }, 0);
    });

    // ---- 2. MASK WORD scales down, statement lights up word by word
    mm.add("(min-width: 0px)", () => {
      gsap.fromTo("#maskWord", { scale: 3.2 }, { scale: 1, ease: "none",
        scrollTrigger: { trigger: ".mask-wrap", start: "top top", end: "+=90%", scrub: 0.6, pin: true } });
      ScrollTrigger.create({ trigger: statement, start: "top 85%", end: "bottom 45%", scrub: true,
        onUpdate: s => updateStatement(s.progress) });
      const chev = $$(".chevrons i");
      ScrollTrigger.create({ trigger: ".chevrons", start: "top 90%", end: "top 45%", scrub: true,
        onUpdate: s => chev.forEach((c, i) => c.classList.toggle("on", s.progress > i / chev.length + .05)) });
    });

    // ---- 3. NUMBERS: pinned, four states
    mm.add("(min-width: 0px)", () => {
      const sec = $(".numbers"), slides = $$(".num-slide"), dots = $$(".num-dots i");
      let cur = -1;
      const set = (i) => {
        if (i === cur) return; cur = i;
        slides.forEach((s, k) => s.classList.toggle("is-active", k === i));
        dots.forEach((d, k) => d.classList.toggle("on", k === i));
        sec.dataset.step = i;
      };
      set(0);
      gsap.timeline({ scrollTrigger: { trigger: ".num-stage", start: "top top", end: "+=300%", scrub: 0.6, pin: true,
        onUpdate: s => set(Math.min(3, Math.floor(s.progress * 4 * 0.999))) } })
        .fromTo(".num-drone", { y: 60, scale: .9, rotate: -4 }, { y: -20, scale: 1.05, rotate: 3, ease: "none" }, 0)
        .fromTo(".num-bgword", { xPercent: -42 }, { xPercent: -58, ease: "none" }, 0);
    });

    // ---- 4. FILM frame grows into view
    mm.add("(min-width: 0px)", () => {
      gsap.fromTo("#filmFrame", { scale: .82, borderRadius: 48 }, { scale: 1, borderRadius: 30, ease: "none",
        scrollTrigger: { trigger: "#filmFrame", start: "top 95%", end: "top 25%", scrub: 0.6 } });
    });

    // ---- 5. STORY: horizontal scroll on wide screens
    mm.add("(min-width: 861px)", () => {
      const track = $("#storyTrack");
      const dist = () => Math.max(0, track.scrollWidth - innerWidth);
      gsap.to(track, { x: () => -dist(), ease: "none",
        scrollTrigger: { trigger: ".story-pin", start: "top top", end: () => "+=" + dist(), scrub: 0.7, pin: true, invalidateOnRefresh: true, anticipatePin: 1 } });
    });
    mm.add("(max-width: 860px)", () => {
      $$(".chap").forEach(c => gsap.from(c, { y: 50, opacity: 0, duration: .9, ease: "expo.out", scrollTrigger: { trigger: c, start: "top 88%" } }));
    });
  } else {
    $$(".chevrons i").forEach(c => c.classList.add("on"));
    $(".numbers").classList.add("static");
    $$(".num-slide").forEach(s => s.classList.add("is-active"));
    $$(".rb").forEach(rb => { const h = rb.querySelector("i").dataset.h + "%"; rb.querySelector("i").style.height = h; rb.style.setProperty("--h", h); });
  }

  /* =========================================================== hack steps */
  const diagram = $("#hackDiagram"), steps = $$("#hackSteps li");
  const setPart = (p) => { diagram.dataset.part = p; steps.forEach(s => s.classList.toggle("on", s.dataset.part === String(p))); };
  steps.forEach(s => s.addEventListener("click", () => setPart(s.dataset.part)));
  setPart(1);
  if (hasGSAP) {
    steps.forEach(s => ScrollTrigger.create({ trigger: s, start: "top 60%", end: "bottom 60%",
      onEnter: () => setPart(s.dataset.part), onEnterBack: () => setPart(s.dataset.part) }));
  } else { setPart(5); }

  /* =========================================================== delivery words + floating art */
  const art = $("#wordArt"); const words = $$(".word");
  let ax = innerWidth / 2, ay = innerHeight / 2, tx = ax, ty = ay, raf = 0;
  const loop = () => { ax += (tx - ax) * .14; ay += (ty - ay) * .14; art.style.left = ax + "px"; art.style.top = ay + "px"; raf = requestAnimationFrame(loop); };
  words.forEach(w => {
    w.addEventListener("mouseenter", () => { art.dataset.art = w.dataset.art; art.classList.add("show"); if (!raf) loop(); });
    w.addEventListener("mouseleave", () => { art.classList.remove("show"); });
  });
  $("#words").addEventListener("mousemove", e => { tx = e.clientX + 150; ty = e.clientY - 40; });
  $("#words").addEventListener("mouseleave", () => { cancelAnimationFrame(raf); raf = 0; });
  // touch / no hover: highlight the word in the middle of the screen
  if (!matchMedia("(hover: hover)").matches) {
    const wObs = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("on", e.isIntersecting)), { rootMargin: "-45% 0px -45% 0px" });
    words.forEach(w => wObs.observe(w));
  }

  /* =========================================================== tabs (WAI-ARIA) */
  const tabs = $$('[role="tab"]');
  const select = (tab) => tabs.forEach(t => {
    const on = t === tab; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
  });
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(t));
    t.addEventListener("keydown", e => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; select(n); n.focus(); }
    });
  });

  /* =========================================================== gallery drag */
  const rail = $("#galleryGrid");
  let down = false, sx = 0, sl = 0, moved = 0;
  rail.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") return; down = true; moved = 0; sx = e.clientX; sl = rail.scrollLeft; });
  addEventListener("pointermove", e => { if (!down) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); if (moved > 5) rail.classList.add("dragging"); rail.scrollLeft = sl - dx; });
  addEventListener("pointerup", () => { down = false; setTimeout(() => rail.classList.remove("dragging"), 0); });
  rail.addEventListener("keydown", e => { if (e.key === "ArrowRight") rail.scrollBy({ left: 400, behavior: "smooth" }); if (e.key === "ArrowLeft") rail.scrollBy({ left: -400, behavior: "smooth" }); });
  if (lenis) rail.setAttribute("data-lenis-prevent-wheel", ""); // horizontal trackpad scrolling stays native

  /* =========================================================== lightbox */
  const lb = $("#lightbox"), lbImg = $("img", lb), lbCap = $("figcaption", lb);
  const items = $$(".g-item");
  let idx = 0, lastFocus = null;
  const show = (i) => {
    idx = (i + items.length) % items.length;
    const img = $("img", items[idx]);
    lbImg.src = img.src; lbImg.alt = img.alt;
    lbCap.textContent = $(".cap > span", items[idx]).textContent + " · " + $(".cap small", items[idx]).textContent;
  };
  const open = (i) => { lastFocus = document.activeElement; show(i); lb.classList.add("open"); if (lenis) lenis.stop(); document.body.style.overflow = "hidden"; $(".lb-close", lb).focus(); };
  const close = () => { lb.classList.remove("open"); if (lenis) lenis.start(); document.body.style.overflow = ""; if (lastFocus) lastFocus.focus(); };
  items.forEach((b, i) => b.addEventListener("click", () => { if (!rail.classList.contains("dragging")) open(i); }));
  $$(".chap-photo img").forEach(img => img.addEventListener("click", () => {
    const i = items.findIndex(it => $("img", it).getAttribute("src") === img.getAttribute("src")); open(Math.max(0, i));
  }));
  $(".lb-close", lb).addEventListener("click", close);
  $(".lb-prev", lb).addEventListener("click", () => show(idx - 1));
  $(".lb-next", lb).addEventListener("click", () => show(idx + 1));
  lb.addEventListener("click", e => { if (e.target === lb) close(); });
  addEventListener("keydown", e => {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowRight") show(idx + 1);
    if (e.key === "ArrowLeft") show(idx - 1);
    if (e.key === "Tab") { e.preventDefault(); $(".lb-close", lb).focus(); }
  });

  /* fonts/images change layout → re-measure pinned scenes */
  if (hasGSAP) {
    addEventListener("load", () => ScrollTrigger.refresh());
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
})();
