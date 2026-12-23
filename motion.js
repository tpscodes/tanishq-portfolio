{
  const P = window.PROJECTS;
  const S = window.SITE || {};
  const $ = (s) => document.querySelector(s);
  const home = $("#home"), cas = $("#case"), aboutv = $("#aboutv"), stage = $("#stage"), veil = $("#veil");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Project colours are off unless SITE.projectColors is true (plain look for now)
  const tint = (p) => S.projectColors ? `--c-bg:${esc(p.color)};--c-ink:${esc(p.ink)}` : "";

  /* ---------- 1. Render the four cards from data ---------- */
  $("#cards").innerHTML = P.map((p, i) => `
    <li style="--i:${i}">
      <a class="card" href="#${esc(p.id)}" style="${tint(p)}">
        <span class="top">
          <span class="mark" aria-hidden="true"></span>
          <span class="bento" aria-hidden="true">${(p.article ? (p.facts || []).slice(0, 4) : p.facts || []).map((f, j) => `
            <span class="tile" style="--j:${j}"><b>${esc(f.big)}</b><small>${esc(f.small)}</small></span>`).join("")}${p.article ? `
            <span class="tile pub" style="--j:4"><small>Published in ${esc(p.article.pub)}</small><b>${esc(p.article.title)}</b></span>` : ""}
          </span>
          <p class="desc">${esc(p.line)}</p>
          <h3>${esc(p.title)}</h3>
        </span>
        <span class="pic">${p.image ? `<img src="${esc(p.image)}" alt="" loading="lazy" style="object-position:${esc(p.imagePos||"50% 50%")}">` : `<span class="ph">Project image</span>`}</span>
      </a>
    </li>`).join("");

  /* Each cover's own shape (width / height), so the case hero frame shows the whole image */
  const COVER_AR = {};
  P.forEach((p) => { if (!p.image) return; const im = new Image();
    im.onload = () => { COVER_AR[p.image] = `${im.naturalWidth} / ${im.naturalHeight}`;
      document.querySelectorAll("#case .c-cover").forEach((el) => { if (el.querySelector("img")?.getAttribute("src") === p.image) el.style.setProperty("--ar", COVER_AR[p.image]); }); };
    im.src = p.image; });

  /* ---------- 1a. Writing (home) and photography (About) from data ---------- */
  const W = S.writing || {}, PH = S.photography || {};
  $("#writingAll").href = W.all || "#";
  $("#posts").innerHTML = (W.posts || []).map((x) => `
    <li><a class="post" href="${esc(x.url || W.all || "#")}" target="_blank" rel="noopener">
      <h3>${esc(x.title)}</h3><p>${esc(x.line || "")}</p><small>${esc(x.pub ? x.pub + " · " : "")}${esc(x.read || "")} ↗</small>
    </a></li>`).join("");
  $("#photosAll").href = PH.all || "#";
  $("#photosLine").textContent = PH.line || "";
  // Scattered gallery (Exoape-style). Items fill a repeating pattern of rows;
  // each row has cells at set columns and heights, and a cell can stack two items.
  const shotHTML = (x, i) => x.note
    ? `<div class="shot note" data-speed="-0.05"><p>${esc(x.note)}</p></div>`
    : `<div class="shot" data-speed="${[0.12, -0.06, 0.18, -0.1, 0.08, 0.16, -0.08, 0.1][i % 8]}">
      <figure><span class="shot-f">${x.src ? `<img src="${esc(x.src)}" alt="${esc(x.alt || "")}" loading="lazy">` : `<span class="ph">${esc(x.kind || "Photo")}</span>`}</span>
      <figcaption><b>${esc(x.kind || "")}</b>${x.cap ? ` · ${esc(x.cap)}` : ""}</figcaption></figure></div>`;
  const ROWS = [
    [{ c: "1 / span 5", n: 1 }, { c: "8 / span 4", n: 2, t: "6vh" }],
    [{ c: "4 / span 6", n: 1 }],
    [{ c: "1 / span 3", n: 1, t: "16vh" }, { c: "5 / span 3", n: 1, t: "34vh" }, { c: "9 / span 4", n: 1 }],
  ];
  (() => {
    const list = PH.photos || []; let k = 0, r = 0, out = "";
    while (k < list.length) {
      const row = ROWS[r++ % ROWS.length];
      out += `<li class="srow">${row.map((cell) => {
        const part = list.slice(k, k + cell.n).map((x, j) => shotHTML(x, k + j)).join(""); k += cell.n;
        return part ? `<div class="scell" style="grid-column:${cell.c};margin-top:${cell.t || 0}">${part}</div>` : "";
      }).join("")}</li>`;
    }
    $("#shots").innerHTML = out;
  })();
  (() => {
    const items = [...document.querySelectorAll("#shots .shot")];
    if (!items.length) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
    items.forEach((el) => io.observe(el));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const drift = () => { raf = 0; const vh = innerHeight;
      items.forEach((el) => { const r = el.getBoundingClientRect(); if (r.bottom < -200 || r.top > vh + 200) return;
        const d = (r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.speed) * (innerWidth < 720 ? 0.4 : 1);
        el.style.setProperty("--drift", d.toFixed(1) + "px"); }); };
    addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(drift); }, { passive: true });
    addEventListener("resize", drift); drift();
  })();

  /* ---------- 1a2. About: bio and label/list rows ---------- */
  const AB = S.about || {};
  $("#aBio").innerHTML = (AB.bio || []).map((t, i) => `<p class="${i ? "" : "lead"}">${esc(t)}</p>`).join("");
  // "2025-03" to "2026-05" -> "1 yr 3 mos" (months counted inclusively, like LinkedIn)
  const span = (from, to) => {
    if (!from) return "";
    const [y1, m1] = from.split("-").map(Number), now = new Date();
    const [y2, m2] = to ? to.split("-").map(Number) : [now.getFullYear(), now.getMonth() + 1];
    const n = (y2 - y1) * 12 + (m2 - m1) + 1, y = Math.floor(n / 12), m = n % 12;
    return [y ? `${y} yr${y > 1 ? "s" : ""}` : "", m ? `${m} mo${m > 1 ? "s" : ""}` : ""].filter(Boolean).join(" ") + (to ? "" : " · now");
  };
  const row = (label, body, cls = "") => `<div class="a-row ${cls}"><h2>${label}</h2><ul>${body}</ul></div>`;
  $("#aRows").innerHTML =
    (AB.services?.length ? row("Services", AB.services.map((x) => `<li>${esc(x)}</li>`).join(""), "two") : "") +
    (AB.experience?.length ? row("Experience", AB.experience.map((x) => `<li class="xp"><b>${esc(x.org)}</b><span>${esc(x.role)}</span></li>`).join("")) : "") +
    (AB.certificates?.length ? row("Certificates", AB.certificates.map((x) => `<li><b>${esc(x)}</b></li>`).join("")) : "");

  /* ---------- 1b. Marquee text and portrait ---------- */
  // Two identical halves so sliding by -50% loops seamlessly
  $(".track").textContent = (S.marquee || "").repeat(4).repeat(2);
  document.querySelectorAll(".portrait").forEach((el) => {
    const src = el.classList.contains("big") ? S.portrait : S.portraitSquare || S.portrait;
    if (src) el.innerHTML = `<img src="${esc(src)}" alt="">`;
  });

  /* ---------- 2. Home has two states: "hero" and "cards" ---------- */
  const root = document.documentElement;
  let homeState = "hero";
  const setHome = (state) => {
    homeState = state;
    stage.classList.toggle("is-hero", state === "hero");
    stage.classList.toggle("is-cards", state === "cards");
    syncChrome();
  };
  // Lock page scroll while the hero is up; light nav over the dark hero
  const syncChrome = () => {
    const heroUp = !home.hidden && homeState === "hero";
    root.classList.toggle("locked", heroUp);
    document.body.classList.toggle("over-hero", heroUp);
    // Cards view: no nav while the cards are on screen; it slides back once you scroll past them
    const cardsUp = !home.hidden && homeState === "cards" && $("#cards").getBoundingClientRect().bottom > innerHeight * 0.4;
    document.body.classList.toggle("on-cards", cardsUp);
    document.body.classList.toggle("about-top", !aboutv.hidden && scrollY < innerHeight - 80);
  };
  addEventListener("scroll", () => syncChrome(), { passive: true });

  /* ---------- 3. Case study template ---------- */
  // Case-study blocks, in a fixed order: bento summary, How might we,
  // AI-led process, decisions, outcome + CTA. Each block shows only if it has content.
  const wwh = (x, extra = "") => `<dl class="wwh">
      ${x.what && extra !== "noWhat" ? `<div><dt>What</dt><dd>${esc(x.what)}</dd></div>` : ""}
      ${x.why ? `<div><dt>Why</dt><dd>${esc(x.why)}</dd></div>` : ""}
      ${x.how ? `<div><dt>How</dt><dd>${esc(x.how)}</dd></div>` : ""}
      ${x.cost ? `<div class="cost"><dt>What it cost</dt><dd>${esc(x.cost)}</dd></div>` : ""}
    </dl>`;
  const artCard = (a) => `<a class="article" href="${esc(a.url)}" target="_blank" rel="noopener"><small>Read the full story · ${esc(a.pub)}</small><span>${esc(a.title)} ↗</span></a>`;
  const endCta = (a, live) => `<div class="cs-end">${a ? artCard(a) : ""}<div class="cta-row">${live ? `<a class="cta cta-live" href="${esc(live)}" target="_blank" rel="noopener">Try it live ↗</a>` : ""}<a class="cta" href="mailto:tanishqpsardar@gmail.com">Have questions? Let's talk →</a></div></div>`;
  const renderStudy = (s, a) => `
    ${s.bento?.length ? `<section class="cs cs-bento">${s.bento.map((t) => `
      <div class="bt ${t.size ? "bt-" + esc(t.size) : ""}">
        ${t.big ? `<b>${esc(t.big)}</b>` : ""}${t.label ? `<small class="lbl">${esc(t.label)}</small>` : ""}
        ${t.small ? `<small>${esc(t.small)}</small>` : ""}${t.text ? `<p>${esc(t.text)}</p>` : ""}
      </div>`).join("")}</section>` : ""}
    ${s.hmw ? `<section class="cs cs-hmw"><small class="lbl">How might we</small><p>${esc(s.hmw.replace(/^how might we\s*/i, ""))}</p></section>` : ""}
    ${s.process?.length ? `<section class="cs cs-process"><h2>${s.process.some((x) => x.ai || /AI/.test(x.by || "")) ? "My AI-led process" : "My process"}</h2>
      <div class="legend"><span class="who who-me">Me</span><span class="who who-ai">AI</span></div><ol>${s.process.map((x, i) => `
      <li class="${x.img || x.evidence?.length ? "has-img" : ""}">
        ${x.evidence?.length ? slides(x) : x.img ? `<img class="ph-img" src="${esc(x.img)}" alt="" loading="lazy">` : ""}
        <div class="ph-body">
          <div class="ph-head"><span class="n">${String(i + 1).padStart(2, "0")}</span><h3>${esc(x.step)}</h3></div>
          ${x.what ? `<p class="ph-what">${esc(x.what)}</p>` : ""}
          ${x.why ? `<p class="ph-why"><span>Why</span>${esc(x.why)}</p>` : ""}
          ${x.me || x.ai ? `<div class="split">
            ${x.me ? `<div class="side side-me"><span class="who who-me">Me</span><p>${esc(x.me)}</p></div>` : ""}
            ${x.ai ? (x.aiWhy ? `<button type="button" class="side side-ai flip" aria-pressed="false" aria-label="AI's part. Press to see why I used AI here">
              <span class="face front"><span class="who who-ai">AI</span><span class="txt">${esc(x.ai)}</span><span class="turn" aria-hidden="true">Why AI? ↻</span></span>
              <span class="face back"><span class="who who-ai">Why AI here</span><span class="txt">${esc(x.aiWhy)}</span><span class="turn" aria-hidden="true">↺</span></span>
            </button>` : `<div class="side side-ai"><span class="who who-ai">AI</span><p>${esc(x.ai)}</p></div>`) : ""}
          </div>` : wwh({ how: x.how })}
        </div></li>`).join("")}</ol>
      ${s.overrule ? `<p class="overrule"><small class="lbl">Where I overruled the AI</small>${esc(s.overrule)}</p>` : ""}</section>` : ""}
    ${s.decisions?.length ? `<section class="cs cs-decisions"><h2>Design decisions</h2><div class="dgrid">${s.decisions.map((d) => `
      <button type="button" class="dcard flip-d" aria-pressed="false" aria-label="${esc(d.what)}. Press to see how, and what it cost">
        <span class="face front">
          ${d.img ? `<img class="d-img" src="${esc(d.img)}" alt="" loading="lazy">` : ""}
          <span class="d-title">${esc(d.what)}</span>
          ${d.why ? `<span class="d-why">${esc(d.why)}</span>` : ""}
          <span class="turn" aria-hidden="true">${d.cost ? "How, and what it cost" : "How"} ↻</span>
        </span>
        <span class="face back">
          <span class="d-title">${esc(d.what)}</span>
          ${d.how ? `<span class="d-lbl">How</span><span class="d-txt">${esc(d.how)}</span>` : ""}
          ${d.cost ? `<span class="d-lbl">What it cost</span><span class="d-txt d-cost">${esc(d.cost)}</span>` : ""}
          <span class="turn" aria-hidden="true">↺</span>
        </span>
      </button>`).join("")}</div></section>` : ""}
    ${s.beforeAfter ? `<section class="cs cs-ba"><h2>Before and after</h2><div class="ba-grid">
      ${["before", "after"].map((k) => { const x = s.beforeAfter[k]; return `
      <div class="ba ba-${k}" tabindex="0">
        <figure class="ba-pic"><img src="${esc(x.img)}" alt="${esc(x.alt || "")}" loading="lazy" style="object-position:${esc(x.pos || "50% 50%")}">
          <figcaption><span class="ba-tag">${k === "before" ? "Before" : "After"}</span><span class="ba-head">${esc(x.headline)}</span></figcaption></figure>
        <div class="ba-cards">${x.cards.map((c, i) => `
          <div class="ba-card" style="--i:${i}">${c.quote ? `<q>${esc(c.quote)}</q>` : `<b>${esc(c.big)}</b>`}<span>${esc(c.text)}</span></div>`).join("")}
        </div>
      </div>`; }).join("")}</div></section>`
    : s.outcome ? `<section class="cs cs-outcome"><small class="lbl">Outcome</small><p>${esc(s.outcome)}</p></section>` : ""}
    ${s.quote ? `<section class="cs cs-quote"><figure><blockquote>${esc(s.quote.text)}</blockquote><figcaption>${esc(s.quote.by)}</figcaption></figure></section>` : ""}
    ${s.reflect ? `<section class="cs cs-next"><div class="nx-grid">
      <div class="nx"><small class="lbl">What's next</small><p>${esc(s.reflect.next)}</p></div>
      <div class="nx"><small class="lbl">What I learned</small><p>${esc(s.reflect.learned)}</p></div>
    </div></section>` : ""}
    <section class="cs cs-close">${endCta(a, s.live)}</section>`;

  // Step media as slides: the illustration first, then real photos as evidence.
  // Dots only; auto-advances every 3.5s while in view; click a photo for the viewer.
  const slides = (x) => {
    const s = [...(x.img ? [{ src: x.img, art: true }] : []), ...x.evidence];
    return `<div class="slides" data-i="0">
      <div class="sl-track" aria-label="${esc(x.step)}: illustration and ${x.evidence.length} photos">${s.map((v, k) => `
        <figure class="sl ${v.art ? "sl-art" : ""}">${v.art
          ? `<img class="ph-img" src="${esc(v.src)}" alt="" loading="lazy">`
          : `<button type="button" class="sl-open" aria-label="Open photo: ${esc(v.cap)}"><img src="${esc(v.src)}" alt="${esc(v.cap)}" loading="lazy"></button>`}</figure>`).join("")}
      </div>
      <div class="sl-dots">${s.map((v, k) => `<button type="button" class="${k ? "" : "on"}" aria-label="Show image ${k + 1} of ${s.length}"></button>`).join("")}</div>
    </div>`;
  };
  const slideTo = (box, i) => {
    const t = box.querySelector(".sl-track"), n = t.children.length;
    i = (i + n) % n;
    t.scrollTo({ left: i * t.clientWidth, behavior: reduce.matches ? "auto" : "smooth" });
  };
  const slideSync = (box) => {
    const t = box.querySelector(".sl-track"), i = Math.round(t.scrollLeft / t.clientWidth);
    if (box.dataset.i == i) return;
    box.dataset.i = i; box._p = 0; box.style.setProperty("--p", 0);
    box.querySelectorAll(".sl-dots button").forEach((d, k) => d.classList.toggle("on", k === i));
  };
  document.addEventListener("scroll", (e) => {
    if (e.target.classList?.contains("sl-track")) slideSync(e.target.closest(".slides"));
  }, true);
  document.addEventListener("click", (e) => {
    const d = e.target.closest(".sl-dots button");
    if (d) { const box = d.closest(".slides"); slideTo(box, [...d.parentNode.children].indexOf(d)); box.dataset.t = Date.now(); }
  });
  // Auto-advance: only slides on screen, not while hovered/focused or the viewer is open
  const seen = new Set();
  const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((en) => en.isIntersecting ? seen.add(en.target) : seen.delete(en.target)), { threshold: 0.5 }) : null;
  const watchSlides = (root) => root.querySelectorAll(".slides").forEach((s) => io?.observe(s));
  // Each set keeps its own clock; the active dot fills up as a progress bar
  const SLIDE_MS = 3500;
  let lastT = performance.now();
  const tick = (now) => {
    const dt = Math.min(now - lastT, 100); lastT = now;
    seen.forEach((box) => {
      if (!box.isConnected) return seen.delete(box);
      const held = reduce.matches || document.hidden || lb.open || box.matches(":hover, :focus-within") || Date.now() - (+box.dataset.t || 0) < 3000;
      if (held) return;
      box._p = (box._p || 0) + dt / SLIDE_MS;
      if (box._p >= 1) { box._p = 0; slideTo(box, +box.dataset.i + 1); }
      box.style.setProperty("--p", box._p.toFixed(4));
    });
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  // Photo viewer (overlay): one framed photo with its note, count, close and arrows hugging it
  const lb = { open: false, el: null, items: [], i: 0, from: null, x0: null };
  const lbBuild = () => {
    const el = document.createElement("div");
    el.className = "lb"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Photos");
    el.innerHTML = `<div class="lb-panel">
        <div class="lb-pic"><img alt=""></div>
        <div class="lb-bar"><p class="lb-cap"></p><span class="lb-count"></span></div>
        <button type="button" class="lb-x" aria-label="Close">✕</button>
        <button type="button" class="lb-prev" aria-label="Previous photo">←</button>
        <button type="button" class="lb-next" aria-label="Next photo">→</button>
      </div>`;
    document.body.append(el);
    el.addEventListener("click", (e) => {
      if (e.target.closest(".lb-x") || e.target === el) lbClose();
      else if (e.target.closest(".lb-prev")) lbGo(lb.i - 1);
      else if (e.target.closest(".lb-next")) lbGo(lb.i + 1);
    });
    return el;
  };
  const lbGo = (i) => {
    i = Math.max(0, Math.min(lb.items.length - 1, i));
    const img = lb.el.querySelector(".lb-pic img"), v = lb.items[i], first = !lb.el.classList.contains("on") || lb.i === i;
    const show = () => {
      img.src = v.src; img.alt = v.cap;
      lb.el.querySelector(".lb-cap").textContent = v.cap;
      lb.el.querySelector(".lb-count").textContent = `${i + 1} / ${lb.items.length}`;
      lb.el.querySelector(".lb-prev").disabled = i === 0;
      lb.el.querySelector(".lb-next").disabled = i === lb.items.length - 1;
      const done = () => lb.el.classList.remove("swap");
      img.complete ? requestAnimationFrame(done) : (img.onload = done);
    };
    lb.i = i;
    if (first || reduce.matches) return show();
    lb.el.classList.add("swap");
    setTimeout(show, 180);
  };
  const lbOpen = (box, btn) => {
    lb.el ||= lbBuild();
    const imgs = [...box.querySelectorAll(".sl-open img")];
    lb.items = imgs.map((im) => ({ src: im.getAttribute("src"), cap: im.alt }));
    lb.from = btn; lb.open = true; lb.i = -1;
    lbGo(imgs.indexOf(btn.querySelector("img")));
    document.documentElement.classList.add("lb-on");
    lb.el.classList.add("on");
    requestAnimationFrame(() => lb.el.querySelector(".lb-x").focus({ preventScroll: true }));
  };
  const lbClose = () => {
    lb.open = false;
    lb.el.classList.remove("on");
    document.documentElement.classList.remove("lb-on");
    lb.from?.focus({ preventScroll: true });
  };
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".sl-open");
    if (b) lbOpen(b.closest(".slides"), b);
  });
  // While the viewer is open, page gestures (wheel/swipe/keys) don't switch pages; swipe moves photos
  const lbGuard = (e) => {
    if (!lb.open) return;
    e.stopPropagation();
    if (e.type === "touchstart") { lb.x0 = e.touches[0].clientX; return; }
    if (e.type === "touchend") {
      const dx = lb.x0 == null ? 0 : e.changedTouches[0].clientX - lb.x0; lb.x0 = null;
      if (Math.abs(dx) > 50) lbGo(lb.i + (dx < 0 ? 1 : -1));
      return;
    }
    if (e.type !== "keydown") return;
    if (e.key === "Escape") lbClose();
    else if (e.key === "ArrowRight") lbGo(lb.i + 1);
    else if (e.key === "ArrowLeft") lbGo(lb.i - 1);
    else if (e.key === "Tab") { // keep focus inside
      const f = [...lb.el.querySelectorAll("button:not(:disabled)")];
      const k = f.indexOf(document.activeElement);
      e.preventDefault(); f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    } else return;
    if (e.key !== "Tab") e.preventDefault();
  };
  ["keydown", "wheel", "touchstart", "touchmove", "touchend"].forEach((t) => document.addEventListener(t, lbGuard, { capture: true, passive: t !== "keydown" }));

  const renderCase = (p) => {
    const i = P.indexOf(p), n = P[(i + 1) % P.length];
    cas.style.cssText = tint(p);
    cas.innerHTML = `
      <section class="c-hero${p.image ? " has-cover" : ""}">
        <div class="c-head">
          <a class="back" href="#">← All work</a>
          <h1><span>${esc(p.title)}</span></h1>
          <p class="sub">${esc(p.line)}</p>
        </div>
        ${p.image ? `<span class="c-cover vt-cover" style="--ar:${COVER_AR[p.image] || "4 / 3"}"><img src="${esc(p.image)}" alt="" style="object-position:${esc(p.imagePos || "50% 50%")}"></span>` : ""}
      </section>
      <section class="c-info">
        <dl class="meta">
          <div><dt>Role</dt><dd>${esc(p.role)}</dd></div>
          <div><dt>Timeline</dt><dd>${esc(p.timeline)}</dd></div>
          <div><dt>Team</dt><dd>${esc(p.team)}</dd></div>
          <div><dt>Status</dt><dd>${esc(p.tag)}</dd></div>
        </dl>
        ${p.article && !p.study ? artCard(p.article) : ""}
      </section>
      <section class="c-body">
        ${p.study ? renderStudy(p.study, p.article) : `
        <div class="tldr">
          <div><b>Problem</b>One line on the problem goes here.</div>
          <div><b>What I did</b>One line on your role and the key decision.</div>
          <div><b>Result</b>${esc(p.result)}</div>
        </div>
        <div class="slot">Case study blocks go here (see KIT.md)</div>`}
        <p class="next-label">Next project</p>
        <a class="card band next" href="#${esc(n.id)}" style="${tint(n)}">
          <span class="top">
            <span class="mark" aria-hidden="true"></span>
            <p class="desc">${esc(n.line)}</p>
            <h3>${esc(n.title)}</h3>
          </span>
          <span class="pic">${n.image ? `<img src="${esc(n.image)}" alt="" loading="lazy" style="object-position:${esc(n.imagePos || "50% 50%")}">` : `<span class="ph">Project image</span>`}</span>
        </a>
      </section>`;
    watchSlides(cas);
  };

  /* ---------- 4. The diagonal transition (used everywhere) ----------
     dir "forward": old view tilts up and away, new one rises from below.
     dir "back":    the mirror image. */
  let busy = false, swallow = false;
  const ease = "cubic-bezier(.76,0,.24,1)";

  // Fallback for browsers without View Transitions: a tilted panel wipe
  const veilWipe = async (fn, dir) => {
    const s = dir === "back" || dir === "uncover" ? -1 : 1;
    await veil.animate(
      [{ transform: `translateY(${120 * s}vh) rotate(${8 * s}deg)` }, { transform: "translateY(-20vh) rotate(0deg)" }],
      { duration: 650, easing: ease, fill: "forwards" }).finished;
    fn();
    await veil.animate(
      [{ transform: "translateY(-20vh) rotate(0deg)" }, { transform: `translateY(${-170 * s}vh) rotate(${-6 * s}deg)` }],
      { duration: 650, easing: ease, fill: "forwards" }).finished;
  };

  const transition = async (fn, dir = "forward") => {
    if (busy) return;
    busy = true;
    root.dataset.dir = dir;
    try {
      if (reduce.matches) fn();
      else if (document.startViewTransition) {
        // If the browser aborts the transition (e.g. the window resizes), the swap still happens; skip the animation quietly
        const vt = document.startViewTransition(fn);
        vt.ready.catch(() => {});
        await vt.finished.catch(() => {});
      }
      else await veilWipe(fn, dir);
    } finally {
      delete root.dataset.dir;
      busy = false;
      swallow = true; // eat the rest of this trackpad / wheel gesture
    }
  };

  const toCards = () => homeState === "hero" && transition(() => { setHome("cards"); scrollTo(0, 0); }, "forward");
  const toHero = () => homeState === "cards" && transition(() => { scrollTo(0, 0); setHome("hero"); }, "back");

  /* ---------- 5. One scroll = one switch ----------
     Wheel, swipe and keys are read as a gesture, not as distance. */
  let lastWheel = 0, gestureFromTop = false, atTopSince = performance.now();
  addEventListener("scroll", () => { atTopSince = scrollY <= 0 ? (atTopSince || performance.now()) : 0; }, { passive: true });
  // Only go back to the hero if the page was already resting at the top,
  // so momentum from scrolling up the page doesn't trigger it by accident
  const restingAtTop = () => scrollY <= 0 && atTopSince && performance.now() - atTopSince > 250;

  // On a case study, scrolling up from the very top goes back to the cards
  // (diagonal back, the hero image shrinks into its card)
  const caseToWork = () => {
    if (location.hash) history.pushState(null, "", location.pathname + location.search);
    go("work");
  };

  addEventListener("wheel", (e) => {
    const onCase = !cas.hidden;
    if (home.hidden && !onCase) return;
    const now = performance.now(), gap = now - lastWheel;
    lastWheel = now;
    if (gap > 200) gestureFromTop = restingAtTop(); // a new gesture starts
    if (busy) return e.preventDefault();
    if (swallow) { if (gap < 200) return e.preventDefault(); swallow = false; }
    if (onCase) {
      if (e.deltaY < -4 && gestureFromTop && scrollY <= 0) { e.preventDefault(); caseToWork(); }
      return;
    }
    if (homeState === "hero") {
      e.preventDefault();
      if (e.deltaY > 4) toCards();
    } else if (e.deltaY < -4 && gestureFromTop && scrollY <= 0) {
      e.preventDefault();
      toHero();
    }
  }, { passive: false });

  let y0 = null, touchFromTop = false, touchDone = false;
  addEventListener("touchstart", (e) => { y0 = e.touches[0].clientY; touchFromTop = restingAtTop(); touchDone = false; }, { passive: true });
  addEventListener("touchend", () => { touchDone = false; }, { passive: true });
  addEventListener("touchmove", (e) => {
    const onCase = !cas.hidden;
    if ((home.hidden && !onCase) || y0 === null) return;
    if (touchDone || busy) return e.preventDefault(); // rest of the swipe that switched
    const dy = y0 - e.touches[0].clientY;
    if (onCase) {
      if (dy < -60 && touchFromTop && scrollY <= 0) { e.preventDefault(); touchDone = true; caseToWork(); }
      return;
    }
    if (homeState === "hero") {
      e.preventDefault();
      if (dy > 40) { touchDone = true; toCards(); }
    } else if (dy < -60 && touchFromTop && scrollY <= 0) {
      e.preventDefault(); touchDone = true; toHero();
    }
  }, { passive: false });

  addEventListener("keydown", (e) => {
    if (e.target.closest("input,textarea,select")) return;
    const down = ["ArrowDown", "PageDown", " "].includes(e.key), up = ["ArrowUp", "PageUp"].includes(e.key);
    if (!cas.hidden) { if (up && scrollY <= 0 && !busy) { e.preventDefault(); caseToWork(); } return; }
    if (home.hidden) return;
    if (homeState === "hero" && down) { e.preventDefault(); toCards(); }
    else if (homeState === "cards" && up && scrollY <= 0) { e.preventDefault(); toHero(); }
  });
  $("#toWork").addEventListener("click", toCards);

  /* ---------- 6. Routing between home and case studies ---------- */
  let lastHomeY = 0;
  const showCase = (p) => {
    if (!home.hidden) lastHomeY = scrollY;
    renderCase(p);
    home.hidden = true; aboutv.hidden = true; cas.hidden = false;
    document.body.classList.remove("on-about");
    document.body.classList.add("on-case");
    document.body.style.setProperty("--nav-ink", S.projectColors ? p.ink : "var(--ink)");
    document.body.style.setProperty("--nav-bg", S.projectColors ? p.color : "var(--bg)");
    syncChrome();
    scrollTo(0, 0);
  };
  const showHome = (state, y = 0) => {
    cas.hidden = true; aboutv.hidden = true; home.hidden = false;
    document.body.classList.remove("on-case", "on-about");
    setHome(state);
    scrollTo(0, y);
  };

  let aboutFrom = "hero";
  const showAbout = () => {
    if (!home.hidden) lastHomeY = scrollY;
    home.hidden = true; cas.hidden = true; aboutv.hidden = false;
    document.body.classList.remove("on-case");
    document.body.classList.add("on-about");
    syncChrome();
    scrollTo(0, 0);
  };

  // The card image that grows into a case-study hero (and shrinks back)
  const cardPic = (id) => $(`.cards a[href="#${id}"] .pic`);
  const clearCover = () => document.querySelectorAll(".cards .vt-cover").forEach((el) => el.classList.remove("vt-cover"));
  let curCase = null;

  const go = (id) => {
    const p = P.find((x) => x.id === id);
    if (p) {
      clearCover();
      // From the cards: the diagonal still runs, and the card's image lifts out and grows into the hero
      const fromCards = !home.hidden && homeState === "cards" && p.image;
      // From a case study's "Next project" card: that card's image grows the same way
      const nextPic = !cas.hidden && p.image && $(`#case .next[href="#${p.id}"] .pic`);
      if (fromCards) cardPic(p.id).classList.add("vt-cover");
      if (nextPic) { $("#case .c-cover")?.classList.remove("vt-cover"); nextPic.classList.add("vt-cover"); }
      curCase = p;
      return transition(() => showCase(p), fromCards || nextPic ? "cover" : "forward").then(clearCover);
    }
    if (id === "about") {
      if (!aboutv.hidden) return;
      // From the hero the portrait itself grows into the page; elsewhere, the diagonal
      const fromHero = !home.hidden && homeState === "hero";
      aboutFrom = home.hidden ? "cards" : homeState;
      return transition(showAbout, fromHero ? "expand" : "forward");
    }
    if (!aboutv.hidden) {
      // Leaving About: shrink the photo back into the hero, or go to the cards
      // "return" (Back link, browser Back) goes to where you came from
      const state = id === "work" ? "cards" : id === "return" ? aboutFrom : "hero";
      return transition(() => showHome(state, 0), state === "hero" ? "collapse" : "back");
    }
    if (!cas.hidden) {
      // Leaving a case study: "All work" lands on the cards where you were
      const state = id === "top" ? "hero" : "cards";
      const shrink = state === "cards" && curCase && curCase.image;
      const from = curCase;
      clearCover();
      return transition(() => {
        showHome(state, state === "cards" ? lastHomeY : 0);
        if (shrink) cardPic(from.id).classList.add("vt-cover"); // the hero image shrinks back into its card
      }, shrink ? "uncover" : "back").then(clearCover);
    }
    if (id === "work") return homeState === "hero" ? toCards() : scrollTo({ top: 0, behavior: "smooth" });
    if (id === "top") return homeState === "cards" ? (scrollTo(0, 0), toHero()) : null;
    // About / Contact from the hero: open up the page, then scroll there
    if (homeState === "hero") setHome("cards");
    document.getElementById(id)?.scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth" });
  };

  // Case studies use real hashes (#volo) so they can be shared and use Back.
  addEventListener("hashchange", () => {
    const id = location.hash.slice(1);
    if (P.some((x) => x.id === id) || id === "about" || !cas.hidden || !aboutv.hidden)
      go(id || (aboutv.hidden ? "work" : "return"));
  });
  // In-page links: "#" (logo), "#work", "#about", "#contact", "All work"
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href").slice(1);
    if (P.some((x) => x.id === id) || id === "about") return; // the hash change handles these
    e.preventDefault();
    if (location.hash) history.pushState(null, "", location.pathname + location.search);
    const back = a.classList.contains("back");
    go(back && !cas.hidden ? "work" : back && !aboutv.hidden ? "return" : id || "top");
  });

  // AI cards flip to show why AI was used: hover on desktop, tap or Enter anywhere
  document.addEventListener("click", (e) => {
    const f = e.target.closest(".flip, .flip-d");
    if (!f) return;
    const on = !f.classList.contains("flipped");
    f.classList.toggle("flipped", on);
    f.setAttribute("aria-pressed", String(on));
  });

  /* ---------- 7. Light / dark switch (remembered in this browser) ---------- */
  const themeBtn = $("#theme");
  // Uses its own class on <body> (t-light / t-dark) so a host that changes
  // <html> can't undo the choice
  const sysDark = () => root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
  let theme = null;
  const isDark = () => (theme ? theme === "dark" : sysDark());
  const setTheme = (t) => {
    theme = t;
    document.body.classList.toggle("t-dark", t === "dark");
    document.body.classList.toggle("t-light", t === "light");
    themeBtn.setAttribute("aria-label", t === "dark" ? "Switch to light theme" : "Switch to dark theme");
    themeBtn.setAttribute("aria-pressed", String(t === "dark"));
    try { localStorage.setItem("theme", t); } catch {}
  };
  let saved = null; try { saved = localStorage.getItem("theme"); } catch {}
  setTheme(saved || (isDark() ? "dark" : "light"));
  themeBtn.addEventListener("click", () => setTheme(isDark() ? "light" : "dark"));

  // Deep link on load (e.g. sharing #volo)
  const start = location.hash.slice(1);
  const sp = P.find((x) => x.id === start);
  if (sp) showCase(sp); else if (start === "about") showAbout(); else syncChrome();

  /* ---------- 8. Loader ----------
     Each project image pops open inside the previous one (a growing
     rectangle from the centre), the last one is the portrait. Below, a
     counter rolls its digits up to 100. Then the portrait glides into its
     spot in the hero and the page shows. */
  const loader = $("#loader");
  const finishLoading = () => { loader?.remove(); document.body.classList.remove("is-loading"); busy = false; };
  if (loader && !reduce.matches) {
    busy = true; // no scroll switches while loading
    const box = $("#ldBox"), count = $("#ldCount");
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const ez = "cubic-bezier(.76,0,.24,1)";

    // Rolling digits: three columns of 0–9, each slides to its digit
    count.innerHTML = [0, 1, 2].map(() =>
      `<span class="dg"><span class="col">${"0123456789".split("").map((d) => `<span>${d}</span>`).join("")}</span></span>`).join("") +
      `<span class="pct">%</span>`;
    const cols = [...count.querySelectorAll(".col")];
    const setCount = (n) => String(Math.round(n)).padStart(3, "0").split("").forEach((d, i) => {
      cols[i].style.transform = `translateY(${-d}em)`;
      cols[i].parentElement.style.opacity = i === 0 && n < 100 ? .25 : 1;
    });
    setCount(0);

    const srcs = [...P.filter((p) => p.image).map((p) => p.image), S.portraitSquare || S.portrait].filter(Boolean);
    const load = (src) => new Promise((r) => { const i = new Image(); i.onload = i.onerror = () => r(i); i.src = src; });

    (async () => {
      // Wait for the images (at most ~2.5s), nudging the counter meanwhile
      let n = 0;
      const ticking = setInterval(() => setCount(n = Math.min(n + 3, 12)), 160);
      await Promise.race([Promise.all(srcs.map(load)), wait(2500)]);
      clearInterval(ticking);

      // Pop each image open inside the last one
      const steps = srcs.length;
      for (let i = 0; i < steps; i++) {
        const img = document.createElement("img");
        img.className = "ld-img"; img.alt = ""; img.src = srcs[i];
        if (i === steps - 1) img.style.objectPosition = "50% 30%";
        box.appendChild(img);
        img.animate([{ clipPath: "inset(38% 38% round 10px)", transform: "scale(1.25)" },
                     { clipPath: "inset(0% 0% round 0px)", transform: "scale(1)" }],
                    { duration: 720, easing: ez, fill: "both" });
        setCount(Math.round(12 + (88 * (i + 1)) / steps * (i === steps - 1 ? 1 : 0.92 + Math.random() * 0.08)));
        await wait(i === steps - 1 ? 900 : 430);
      }
      setCount(100);
      await wait(500);

      // Hand-off: on the hero, the portrait glides into place; elsewhere just fade
      const target = !home.hidden && homeState === "hero" && $(".hero .portrait");
      const fade = loader.animate([{ backgroundColor: getComputedStyle(loader).backgroundColor }, { backgroundColor: "transparent" }],
                                  { duration: 700, easing: "ease", fill: "forwards" });
      count.animate([{ opacity: 1 }, { opacity: 0, transform: "translate(-50%, 20px)" }], { duration: 400, easing: "ease", fill: "forwards" });
      document.body.classList.remove("is-loading");
      if (target) {
        const a = box.getBoundingClientRect(), b = target.getBoundingClientRect();
        box.style.transformOrigin = "0 0";
        await box.animate([{ transform: "none" },
          { transform: `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${b.width / a.width})` }],
          { duration: 700, easing: ez, fill: "forwards" }).finished;
      } else {
        await box.animate([{ opacity: 1 }, { opacity: 0, transform: "scale(.9)" }], { duration: 500, easing: "ease", fill: "forwards" }).finished;
      }
      await fade.finished.catch(() => {});
      finishLoading();
    })().catch(finishLoading);
  } else finishLoading();
}

/* Bento width follows the real cards row (padding changes on wide screens) */
(function(){
  const ul=document.querySelector('.cards'); if(!ul) return;
  const set=()=>{const cs=getComputedStyle(ul),n=ul.children.length||4;
    const w=ul.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)-(n-1)*parseFloat(cs.columnGap||cs.gap||0);
    if(w>0) ul.style.setProperty('--cards-row',w+'px');};
  set(); new ResizeObserver(set).observe(ul); addEventListener('resize',set);
})();

/* Seasonal snow on Home and About (SITE.snow). A light canvas layer under the nav;
   it ignores clicks, pauses on case studies and hidden tabs, and skips reduced motion.
   Snow settles along the top of the portrait, the "See the work" button and the project
   cards, following their rounded corners. Sweeping the cursor through settled snow rolls
   it into a snowball that grows as it goes; push one past the edge and it falls. */
(function(){
  const S = window.SITE || {}, mode = S.snow ?? "auto", d = new Date(), m = d.getMonth(), day = d.getDate();
  const season = m === 11 || (m === 0 && day <= 10);
  if (mode === false || (mode === "auto" && !season)) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cv = document.createElement("canvas"); cv.className = "snow"; cv.setAttribute("aria-hidden", "true");
  document.body.appendChild(cv);
  const ctx = cv.getContext("2d"), caseV = document.getElementById("case");
  let W = 0, H = 0, dpr = 1, flakes = [], raf = 0, last = 0, mx = -999, my = -999, pmx = -999, pmy = -999, cvx = 0, cvy = 0, held = null, dragged = false;
  const touchOnly = matchMedia("(hover: none) and (pointer: coarse)").matches;
  const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const make = (y) => ({ x: Math.random() * W, y: y ?? Math.random() * H, r: rnd(0.7, 2), vx: 0,
    v: rnd(16, 46), sway: rnd(0, 6.28), sw: rnd(0.4, 1.3), a: rnd(0.45, 0.95) });
  const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(150, W * H / 10000)); while (flakes.length < n) flakes.push(make()); flakes.length = n; };
  const on = () => caseV ? caseV.hidden : true;
  addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; if (held) dragged = true; }, { passive: true });
  // Grab a snowball: press on it, drag, let go to throw it. The press doesn't reach the
  // card or button underneath, and a drag doesn't count as a click.
  addEventListener("pointerdown", (e) => { if (e.button !== 0) return; const hit = on() && hitBall(e.clientX, e.clientY, true); if (!hit) return;
    e.preventDefault(); e.stopPropagation(); held = hit; dragged = false; }, true);
  addEventListener("pointerup", () => { if (!held) return; held.vx = clamp(cvx, -1400, 1400); held.vy = clamp(cvy, -1400, 900); held.held = false; held = null;
    document.documentElement.style.cursor = ""; }, true);
  addEventListener("click", (e) => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);
  document.documentElement.addEventListener("pointerleave", () => { mx = my = pmx = -999; });

  // Surfaces snow settles on. Each keeps N height samples across its width (a card that
  // widens on hover just stretches its snow), the shape of its rounded top, and its snowballs.
  const KINDS = [
    { sel: "#home .portrait", max: 15, balls: 3, R: [5, 11], big: 18 },
    { sel: "#toWork", max: 6, balls: 1, R: [3, 5], big: 8 },
    { sel: "#home .cards .card", max: 9, balls: 2, R: [4, 8], big: 13 },
  ];
  const N = 90, state = new WeakMap(), falling = [];
  const surf = (el, k) => { let s = state.get(el); if (!s) { s = { k, h: new Float32Array(N), t: new Float32Array(N), balls: [], w: 0 }; state.set(el, s); } return s; };
  // Rounded top edge: B = how far below the element's top the surface sits at each sample,
  // C = how much snow each sample can hold (less where the corner curves down, none on the wall)
  const shape = (s, el, r) => { if (Math.abs(s.w - r.width) < 0.5 && Math.abs(s.hh - r.height) < 0.5) return; s.hh = r.height; s.w = r.width; s.cw = r.width / N;
    s.rad = clamp(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, 0, Math.min(r.width, r.height) / 2);
    s.B = new Float32Array(N); s.C = new Float32Array(N);
    for (let i = 0; i < N; i++) { const x = (i + 0.5) * s.cw; s.B[i] = s.base(x); const a = s.rad - Math.min(x, r.width - x);
      s.C[i] = s.k.max * (a <= 0 ? 1 : Math.pow(Math.max(0, 1 - (a / s.rad) ** 2), 1.2)); } };
  const baseFn = (s) => (x) => { const a = s.rad - Math.min(x, s.w - x); if (a <= 0) return 0; const q = Math.min(a, s.rad); return s.rad - Math.sqrt(s.rad * s.rad - q * q); };
  const live = () => { const out = [];
    for (const k of KINDS) document.querySelectorAll(k.sel).forEach((el) => {
      if (el.closest("[hidden]")) return; const r = el.getBoundingClientRect();
      if (r.width < 30 || r.bottom < 0 || r.top > H || r.top < 4) return;
      if (getComputedStyle(el).opacity < 0.5) return; const s = surf(el, k); s.base = s.base || baseFn(s); shape(s, el, r); out.push({ r, s }); });
    return out; };
  const col = (s, x) => clamp(Math.floor(x / s.cw), 0, N - 1);
  // Height of the snow surface (distance above the element's top line) at x px from its left edge
  const ground = (s, x) => s.base(clamp(x, 0, s.w)) - s.h[col(s, x)];

  const tick = (t) => { raf = requestAnimationFrame(tick); const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
    const show = on(); cv.style.opacity = show ? 1 : 0; if (sleigh && !show) sleigh.el.style.opacity = 0; if (!show) return;
    if (mx > -999 && pmx > -999 && dt > 0) { cvx = cvx * 0.6 + ((mx - pmx) / dt) * 0.4; cvy = cvy * 0.6 + ((my - pmy) / dt) * 0.4; } else { cvx *= 0.6; cvy *= 0.6; } pmx = mx; pmy = my;
    const dark = document.documentElement.dataset.theme === "dark";
    const ink = getComputedStyle(document.body).color; ctx.clearRect(0, 0, W, H);
    const surfaces = live();
    // Flakes: fall, sway, drift away from the cursor, settle on surfaces
    ctx.fillStyle = dark ? "#fff" : ink;
    for (const f of flakes) {
      const dx = f.x - mx, dy = f.y - my, d2 = dx * dx + dy * dy;
      if (d2 < 8100) { const dd = Math.sqrt(d2) || 1, push = (1 - dd / 90) * 260; f.vx += (dx / dd) * push * dt + cvx * 0.03 * dt * 60 * (1 - dd / 90); f.y += (dy / dd) * push * 0.3 * dt; }
      f.vx *= Math.pow(0.08, dt);
      f.y += f.v * dt; f.sway += f.sw * dt; f.x += (Math.sin(f.sway) * 12 + f.vx) * dt;
      for (const { r, s } of surfaces) {
        if (f.x <= r.left || f.x >= r.right) continue;
        const i = col(s, f.x - r.left), top = r.top + s.B[i] - s.h[i];
        if (f.y < top - f.r || f.y > r.top + s.B[i] + 6) continue;
        const span = Math.max(3, Math.round(N * 18 / r.width));
        for (let j = -span; j <= span; j++) { const q = i + j; if (q < 0 || q >= N) continue;
          const w = Math.cos((j / (span + 1)) * Math.PI / 2) ** 2; s.t[q] = Math.min(s.C[q], s.t[q] + f.r * 0.7 * w); }
        // and a thin even layer everywhere, so the whole top turns white over time
        for (let q = 0; q < N; q++) if (s.t[q] < s.C[q] * 0.6) s.t[q] += 0.03;
        if (touchOnly && s.t[N >> 1] > s.k.max * 0.25 && s.balls.length < s.k.balls && Math.random() < 0.02) {
          const R = rnd(s.k.R[0], s.k.R[1]); s.balls.push(ball(rnd(0.15, 0.85) * r.width, 0.5, R, 0)); }
        Object.assign(f, make(-4)); break; }
      if (f.y > H + 4) Object.assign(f, make(-4)); if (f.x > W + 4) f.x = -4; if (f.x < -4) f.x = W + 4;
      ctx.globalAlpha = f.a * (dark ? 0.7 : 0.45); ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = dark ? 0.95 : 1;
    const shade = dark ? "rgba(0,0,0,0)" : "rgba(0,0,0,.2)";
    for (const { r, s } of surfaces) {
      const tt = s.t, h = s.h;
      for (let i = 2; i < N - 2; i++) { const avg = (tt[i - 2] + tt[i - 1] + tt[i + 1] + tt[i + 2]) / 4, dd = tt[i] - avg;
        if (dd > 0.3) { tt[i] -= dd * 0.25; tt[i - 1] += dd * 0.125; tt[i + 1] += dd * 0.125; } }
      const ease = Math.min(1, dt * 0.9);
      for (let i = 0; i < N; i++) { tt[i] = Math.min(tt[i], s.C[i]); h[i] += (tt[i] - h[i]) * (tt[i] < h[i] ? 1 : ease); }
      // Cursor sweeping through settled snow starts a snowball
      const lx = mx - r.left, inBand = lx > 4 && lx < r.width - 4 && my > r.top + ground(s, lx) - 14 && my < r.top + s.B[col(s, lx)] + 10;
      if (inBand && Math.abs(cvx) > 60 && h[col(s, lx)] > 2 && s.balls.length < s.k.balls + 4 &&
          !s.balls.some((b) => Math.abs(b.x - lx) < b.r + 22)) {
        const dir = Math.sign(cvx); s.balls.push(ball(clamp(lx + dir * 8, 2, r.width - 2), 2.5, 2.5, cvx * 0.5)); }
      // Snowballs: pushed by the cursor, roll with a little momentum, pick up snow as they roll,
      // roll down the rounded corners on their own, and fall once they leave the top
      for (let b = s.balls.length - 1; b >= 0; b--) { const ball = s.balls[b], x0 = ball.x;
        if (ball.r < ball.R) ball.r += (ball.R - ball.r) * Math.min(1, dt * 0.6);
        const by = r.top + ground(s, ball.x) - ball.r * 0.8, dx = r.left + ball.x - mx, dy = by - my, reach = ball.r + 8;
        if (Math.abs(dx) < reach && Math.abs(dy) < ball.r + 12 && Math.abs(cvx) > 120 && Math.abs(cvx) > 2 * Math.abs(cvy) && Math.sign(cvx) === Math.sign(dx || cvx)) {
          const dir = dx !== 0 ? Math.sign(dx) : Math.sign(cvx) || 1, target = lx + dir * reach;
          ball.x = target; ball.vx = Math.sign(cvx) === dir ? clamp(cvx, -900, 900) * 0.8 : (target - x0) / Math.max(dt, 0.008) * 0.5;
        } else {
          const slope = (s.base(clamp(ball.x + 1, 0, s.w)) - s.base(clamp(ball.x - 1, 0, s.w))) / 2;
          ball.vx += slope * 900 * dt; ball.vx *= Math.pow(0.04, dt); ball.x += ball.vx * dt; }
        const moved = Math.abs(ball.x - x0); ball.spin += (ball.x - x0) / Math.max(ball.r, 1);
        if (moved > 0.05) { let area = 0; const a = col(s, ball.x - ball.r * 0.7), z = col(s, ball.x + ball.r * 0.7);
          for (let q = a; q <= z; q++) { const take = Math.min(Math.max(0, h[q] - 1.2), moved * 0.4); h[q] -= take; tt[q] = Math.min(tt[q], h[q]); area += take * s.cw; }
          const nr = Math.min(s.k.big, Math.sqrt(ball.r * ball.r + area * 0.5 / Math.PI)); ball.r = nr; ball.R = Math.max(ball.R, nr); }
        if (ball.x < 1 || ball.x > r.width - 1) { Object.assign(ball, { x: r.left + ball.x, y: by, vy: 0 }); falling.push(ball); s.balls.splice(b, 1); }
      }
      // Snowballs side by side push each other apart instead of overlapping
      s.balls.sort((a, b) => a.x - b.x);
      for (let b = 1; b < s.balls.length; b++) { const A = s.balls[b - 1], Z = s.balls[b], gap = A.r + Z.r - (Z.x - A.x);
        if (gap > 0) { const wa = Z.r * Z.r / (A.r * A.r + Z.r * Z.r); A.x -= gap * wa; Z.x += gap * (1 - wa);
          const v = (A.vx * A.r * A.r + Z.vx * Z.r * Z.r) / (A.r * A.r + Z.r * Z.r); if (A.vx > Z.vx) { A.vx = v; Z.vx = v; } } }
      // Draw the snow: an uneven top over the element's own rounded edge
      ctx.fillStyle = "#fff"; ctx.shadowColor = shade; ctx.shadowBlur = 4; ctx.shadowOffsetY = 1;
      const X = (i) => r.left + (i + 0.5) * s.cw;
      ctx.beginPath(); ctx.moveTo(r.left, r.top + s.base(0)); let px = r.left, py = r.top + s.base(0);
      for (let i = 0; i < N; i++) { const x = X(i), y = r.top + 0.5 + s.B[i] - h[i];
        ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2); px = x; py = y; }
      ctx.quadraticCurveTo(px, py, r.right, r.top + s.base(s.w));
      for (let i = N - 1; i >= 0; i--) ctx.lineTo(X(i), r.top + 0.5 + s.B[i]);
      ctx.closePath(); ctx.fill();
      for (const ball of s.balls) { ball.sx = r.left + ball.x; ball.sy = r.top + ground(s, ball.x) - ball.r * 0.8; drawBall(ball, ball.sx, ball.sy, shade); }
      ctx.shadowColor = "rgba(0,0,0,0)";
    }
    for (let b = falling.length - 1; b >= 0; b--) { let f = falling[b];
      if (f.dust) { f.vy += 700 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.life -= dt * 1.4; if (f.life <= 0) { falling.splice(b, 1); continue; }
        ctx.globalAlpha = f.life; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill(); ctx.globalAlpha = dark ? 0.95 : 1; continue; }
      if (f.held) { const nx = f.x + (mx - f.x) * Math.min(1, dt * 25), ny = f.y + (my - f.y) * Math.min(1, dt * 25); f.spin += (nx - f.x) / f.r; f.x = nx; f.y = ny; drawBall(f, f.x, f.y, shade); continue; }
      const py = f.y; f.vy += 1100 * dt; f.vx *= Math.pow(0.6, dt); f.x += f.vx * dt; f.y += f.vy * dt; f.spin += f.vx * dt / f.r;
      if (f.vy > 0) for (const { r, s } of surfaces) { const lx = f.x - r.left; if (lx < f.r * 0.5 || lx > r.width - f.r * 0.5) continue;
        const gy = r.top + ground(s, lx) - f.r * 0.8; if (py <= gy + 1 && f.y >= gy) { f.x = lx; f.vx *= 0.5; s.balls.push(f); falling.splice(b, 1); f = null; break; } }
      if (!f) continue;
      if (f.y - f.r > H) { falling.splice(b, 1); continue; } drawBall(f, f.x, f.y, shade); }
    if (sleigh) drawSleigh(t, surfaces);
    // Grab hand over a snowball
    if (!held) document.documentElement.style.cursor = hitBall(mx, my) ? "grab" : ""; else document.documentElement.style.cursor = "grabbing";
  };
  function ball(x, r, R, vx) { const n = 9, lump = []; for (let i = 0; i < n; i++) lump.push(rnd(-0.05, 0.05)); return { x, r, R, vx, spin: 0, lump }; }
  // Find the snowball under a point; picking one up takes it off its surface
  function hitBall(x, y, take) {
    for (const f of falling) if (!f.dust && Math.hypot(f.x - x, f.y - y) < f.r + 6) { if (take) f.held = true; return f; }
    for (const k of KINDS) for (const el of document.querySelectorAll(k.sel)) { const s = state.get(el); if (!s) continue;
      for (let i = 0; i < s.balls.length; i++) { const b = s.balls[i]; if (b.sx == null || Math.hypot(b.sx - x, b.sy - y) > b.r + 6) continue;
        if (take) { s.balls.splice(i, 1); Object.assign(b, { x: b.sx, y: b.sy, vy: 0, held: true }); falling.push(b); }
        return b; } }
    return null;
  }
  function drawBall(o, x, y, shade) { const r = o.r, spin = o.spin;
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, "#fff"); g.addColorStop(1, "#e2e2e2");
    ctx.fillStyle = g; ctx.shadowColor = shade; ctx.shadowBlur = 4; ctx.shadowOffsetY = 1;
    ctx.beginPath(); const L = o.lump || [0], n = L.length;
    for (let i = 0; i <= n; i++) { const a0 = (i / n) * 6.283 + spin, rr = r * (1 + L[i % n]), a1 = ((i + 0.5) / n) * 6.283 + spin, rm = r * (1 + (L[i % n] + L[(i + 1) % n]) / 2) * 1.02;
      if (!i) ctx.moveTo(x + Math.cos(a0) * rr, y + Math.sin(a0) * rr);
      else ctx.quadraticCurveTo(x + Math.cos(a1 - 6.283 / n) * rm, y + Math.sin(a1 - 6.283 / n) * rm, x + Math.cos(a0) * rr, y + Math.sin(a0) * rr); }
    ctx.fill();
    // a faint fleck that turns with the ball, so rolling reads as rolling
    if (r > 3) { ctx.shadowColor = "rgba(0,0,0,0)"; ctx.fillStyle = "rgba(0,0,0,.07)";
      ctx.beginPath(); ctx.arc(x + Math.cos(spin) * r * 0.5, y + Math.sin(spin) * r * 0.5, r * 0.18, 0, 6.283); ctx.fill(); }
    ctx.fillStyle = "#fff";
  }
  // Santa's sleigh flies in and lands on the snow on top of the portrait (SITE.sleigh)
  const sleigh = S.sleigh === false ? null : (() => { const el = document.createElement("div"); el.className = "sleigh fly";
    el.innerHTML = `<div class="sl-part sl-d1"><svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 82 112"><g transform="translate(0 6)"> <g class="lb2"><path d="M70 66 L75 83 L74 99" stroke="#4a2f20" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g> <g class="lf2"><path d="M42 66 L41 83 L45 99" stroke="#4a2f20" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g> <g class="lb"><path d="M60 68 L64 84 L60 99" stroke="#7a4f35" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g> <g class="lf"><path d="M31 68 L27 84 L30 99" stroke="#7a4f35" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g> <ellipse cx="50" cy="61" rx="25" ry="10.5" fill="#8a5a3c"/> <path d="M74 56 q8 -6 6 3" fill="#f3e6d6"/> <path d="M31 60 L22 40 L31 37 L38 56 Z" fill="#8a5a3c"/> <ellipse cx="21" cy="36" rx="9" ry="5.6" fill="#8a5a3c" transform="rotate(-14 21 36)"/> <ellipse cx="13" cy="38.5" rx="4.2" ry="3.2" fill="#6e4630"/> <circle cx="20" cy="34" r="1.2" fill="#1b1b1b"/> <path d="M27 31 l5 -3" stroke="#8a5a3c" stroke-width="3" stroke-linecap="round"/> <path d="M24 31 C24 22 20 18 16 12 M22 24 l-6 -3 M20 19 l-1 -6 M26 30 C30 22 34 20 36 12 M31 22 l5 -3 M34 16 l-1 -6" stroke="#c9a37a" stroke-width="2" fill="none" stroke-linecap="round"/> <path d="M30 55 q6 4 14 2" stroke="#b33a2e" stroke-width="2.4" fill="none"/> <circle cx="37" cy="58" r="1.8" fill="#e8c35a"/> </g></svg></div><div class="sl-part sl-d2"><svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 82 112"><g transform="translate(0 6)"> <g class="lb2"><path d="M70 66 L75 83 L74 99" stroke="#4a2f20" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g> <g class="lf2"><path d="M42 66 L41 83 L45 99" stroke="#4a2f20" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g> <g class="lb"><path d="M60 68 L64 84 L60 99" stroke="#7a4f35" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g> <g class="lf"><path d="M31 68 L27 84 L30 99" stroke="#7a4f35" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g> <ellipse cx="50" cy="61" rx="25" ry="10.5" fill="#8a5a3c"/> <path d="M74 56 q8 -6 6 3" fill="#f3e6d6"/> <path d="M31 60 L22 40 L31 37 L38 56 Z" fill="#8a5a3c"/> <ellipse cx="21" cy="36" rx="9" ry="5.6" fill="#8a5a3c" transform="rotate(-14 21 36)"/> <ellipse cx="13" cy="38.5" rx="4.2" ry="3.2" fill="#6e4630"/> <circle cx="20" cy="34" r="1.2" fill="#1b1b1b"/> <path d="M27 31 l5 -3" stroke="#8a5a3c" stroke-width="3" stroke-linecap="round"/> <path d="M24 31 C24 22 20 18 16 12 M22 24 l-6 -3 M20 19 l-1 -6 M26 30 C30 22 34 20 36 12 M31 22 l5 -3 M34 16 l-1 -6" stroke="#c9a37a" stroke-width="2" fill="none" stroke-linecap="round"/> <path d="M30 55 q6 4 14 2" stroke="#b33a2e" stroke-width="2.4" fill="none"/> <circle cx="37" cy="58" r="1.8" fill="#e8c35a"/> </g></svg></div><div class="sl-part sl-s"><span class="sl-say">Merry Christmas!</span><svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="168 0 156 112"><path d="M268 54 C262 26 296 20 300 40 C304 52 298 62 284 62 Z" fill="#7a5230"/> <path d="M276 30 q6 -4 12 0" stroke="#5b3b22" stroke-width="2" fill="none"/> <circle cx="238" cy="54" r="19" fill="#d23a2f"/> <path d="M220 50 q-10 2 -14 10" stroke="#d23a2f" stroke-width="7" stroke-linecap="round" fill="none"/> <circle cx="205" cy="61" r="4" fill="#f4f1ec"/> <circle cx="232" cy="31" r="10" fill="#f1c7a5"/> <path d="M222 33 C222 48 234 52 242 44 C244 40 243 36 242 34 Z" fill="#f7f5f2"/> <path d="M223 27 C224 14 238 10 250 14 L246 26 Z" fill="#d23a2f"/> <path d="M250 14 C256 16 258 22 256 27" stroke="#d23a2f" stroke-width="5" stroke-linecap="round" fill="none"/> <circle cx="256" cy="29" r="3.6" fill="#f7f5f2"/> <rect x="220" y="24" width="29" height="6" rx="3" fill="#f7f5f2"/> <circle cx="228" cy="31" r="1.1" fill="#1b1b1b"/> <circle cx="226" cy="35" r="1.6" fill="#e9a58c"/> <path d="M182 62 C176 62 172 56 176 50 C179 46 186 47 186 53 L190 66 L300 66 C306 66 312 58 314 48 L318 48 C318 66 312 92 292 92 L204 92 C192 92 186 80 182 62 Z" fill="#c0392b"/> <path d="M190 72 L306 72" stroke="#e0b04a" stroke-width="2.2"/> <path d="M200 86 L296 86" stroke="#9c2b20" stroke-width="2"/> <path d="M210 92 L210 102 M286 92 L286 102" stroke="#d9b25a" stroke-width="3"/> <path d="M174 92 C170 104 180 106 190 106 L300 106 C312 106 318 102 320 96" stroke="#d9b25a" stroke-width="3.4" fill="none" stroke-linecap="round"/> </svg></div>`;
    document.body.appendChild(el);
    return { el, parts: [...el.querySelectorAll(".sl-part")], t0: 0, mode: "wait", seen: 0 }; })();
  // The team is three pieces that each follow the flight path: lead reindeer, second reindeer, sleigh.
  // Units are the original drawing's (330 wide); A = each piece's ground point in its own drawing,
  // OFF = that point's place in the team, so followers trail the leader along the curve.
  const PART = [{ vb: [0, 82], A: [41, 105], off: 0 }, { vb: [0, 82], A: [41, 105], off: 78 }, { vb: [168, 156], A: [246, 106], off: 205 }];
  // States: wait → in (flying) → landed (bubble shows) → back to wait when the hero goes away
  function drawSleigh(t, surfaces) {
    const L = sleigh, el = L.el, P = document.querySelector("#home .portrait"), hit = P && surfaces.find((o) => state.get(P) === o.s);
    const loading = document.body.classList.contains("is-loading") || !document.querySelector(".is-hero");
    if (!hit || loading) { el.classList.remove("talk"); el.style.opacity = 0; L.mode = "wait"; L.seen = 0; return; }
    const { r, s } = hit;
    if (L.mode === "wait") { if (!L.seen) L.seen = t; if (t - L.seen < 900) { el.style.opacity = 0; return; }
      L.mode = "in"; L.t0 = t; L.arc = null; el.classList.add("fly"); el.classList.remove("talk"); }
    const w = Math.max(140, r.width * 0.66), u = w / 330, X0 = r.left + (r.width - w) / 2;
    // where each piece stands once landed: on the snow over the portrait
    const lead = [X0 + 41 * u, 0]; lead[1] = r.top + ground(s, lead[0] - r.left) + 1.5;
    const D = 7200, k = L.mode === "in" ? Math.min(1, (t - L.t0) / D) : 1;
    const dtS = Math.min(0.05, (t - (L.lt || t)) / 1000); L.lt = t;
    const pose = []; // [x, y, rotation] per piece
    if (k < 1) {
      // Lead reindeer's path: in from the right, dive, swing up above the portrait, glide down,
      // then run level along the top so the second reindeer and the sleigh settle in behind it
      const [lx, ly] = lead, h = 110 * u;
      const pts = [[W + w * 1.5, H * 0.08], [W * 0.86, H * 0.3], [W * 0.72, H * 0.4], [Math.min(W * 0.6, lx + w * 2), ly - h * 2.4],
        [lx + w * 1.15, ly - h * 1.1], [lx + 205 * u, ly - 1], [lx + 78 * u, ly], [lx, ly]];
      const n = pts.length - 1, Pt = (j) => pts[Math.max(0, Math.min(n, j))];
      const at = (g) => { g = Math.max(0, Math.min(1, g)); const f = Math.min(n - 1e-6, g * n), i = Math.floor(f), v = f - i;
        const cr = (c) => { const p0 = Pt(i - 1)[c], p1 = Pt(i)[c], p2 = Pt(i + 1)[c], p3 = Pt(i + 2)[c];
          return 0.5 * ((2 * p1) + (-p0 + p2) * v + (2 * p0 - 5 * p1 + 4 * p2 - p3) * v * v + (-p0 + 3 * p1 - 3 * p2 + p3) * v * v * v); };
        return [cr(0), cr(1)]; };
      if (!L.arc) { L.arc = [0]; let q = at(0); for (let j = 1; j <= 300; j++) { const c = at(j / 300); L.arc.push(L.arc[j - 1] + Math.hypot(c[0] - q[0], c[1] - q[1])); q = c; } }
      const total = L.arc[300], byDist = (d) => { if (d <= 0) { const a = at(0); return [a[0] - d * 0.9, a[1] + d * 0.3]; }
        let j = 1; while (j < 300 && L.arc[j] < d) j++; return at((j - 1 + (d - L.arc[j - 1]) / Math.max(1e-6, L.arc[j] - L.arc[j - 1])) / 300); };
      const ease = k < 0.7 ? (k / 0.7) * 0.82 : 0.82 + 0.18 * (1 - Math.pow(1 - (k - 0.7) / 0.3, 2));
      const dLead = ease * total;
      PART.forEach((p, i) => { const d = dLead - p.off * u, a = byDist(d), b = byDist(d - 6), c = byDist(d + 6);
        // lean with the curve: nose down when diving, up when climbing (the drawing faces left)
        let ang = Math.atan2(c[1] - b[1], c[0] - b[0]) * 57.3 - 180; while (ang < -180) ang += 360; while (ang > 180) ang -= 360;
        ang = Math.max(-28, Math.min(28, ang * 0.8));
        const bob = i < 2 ? Math.sin(t / 160 + i * 1.7) * 2.2 * (1 - k) : Math.sin(t / 300) * 1.2 * (1 - k);
        const prev = L.rot?.[i] ?? ang; const rr = prev + (ang - prev) * Math.min(1, dtS * 8);
        pose.push([a[0], a[1] + bob, rr]); });
      L.rot = pose.map((q) => q[2]);
    } else {
      if (L.mode === "in") { L.mode = "landed"; el.classList.remove("fly"); L.tl = t; L.rot = null;
        puff(X0 + 246 * u, r.top + ground(s, X0 + 246 * u - r.left), w); setTimeout(() => L.mode === "landed" && el.classList.add("talk"), 350); }
      const bt = (t - L.tl) / 1000, hop = -Math.abs(Math.sin(bt * 7)) * 3 * Math.exp(-bt * 4);
      PART.forEach((p, i) => { const x = X0 + (p.off + 41) * u; pose.push([x, r.top + ground(s, x - r.left) + 1.5 + hop * (i === 2 ? 1 : 0.6), 0]); });
    }
    el.style.opacity = 1;
    PART.forEach((p, i) => { const e = L.parts[i], [x, y, rot] = pose[i], pw = p.vb[1] * u, ax = (p.A[0] - p.vb[0]) * u, ay = p.A[1] * u;
      e.style.width = pw + "px"; e.style.transformOrigin = `${ax}px ${ay}px`;
      e.style.transform = `translate(${x - ax}px,${y - ay}px) rotate(${rot}deg)`; });
    // Reins: slack lines from each reindeer's chest back to the next piece, sagging between them
    const pt = (i, lx, ly) => { const p = PART[i], [x, y, rot] = pose[i], dx = (lx - p.A[0]) * u, dy = (ly - p.A[1]) * u, c = Math.cos(rot / 57.3), sn = Math.sin(rot / 57.3);
      return [x + dx * c - dy * sn, y + dx * sn + dy * c]; };
    ctx.save(); ctx.globalAlpha = 1; ctx.shadowColor = "rgba(0,0,0,0)"; ctx.strokeStyle = "#5a3a26"; ctx.lineWidth = Math.max(1, 1.3 * u * 2.2);
    for (const [a, b] of [[pt(0, 70, 70), pt(1, 33, 68)], [pt(1, 70, 70), pt(2, 182, 68)]]) {
      const mx2 = (a[0] + b[0]) / 2, my2 = (a[1] + b[1]) / 2 + 6 * u * 2.2;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(mx2, my2, b[0], b[1]); ctx.stroke(); }
    ctx.restore();
  }
  // A small burst of snow where the sleigh touches down
  function puff(cx, cy, w) { for (let i = 0; i < 26; i++) falling.push({ dust: true, x: cx + rnd(-w * 0.45, w * 0.25), y: cy - 2, r: rnd(0.8, 2.2),
    vx: rnd(-120, 120), vy: rnd(-220, -80), spin: 0, life: 1 }); }

  size(); addEventListener("resize", size);
  document.addEventListener("visibilitychange", () => { cancelAnimationFrame(raf); last = 0; if (!document.hidden) raf = requestAnimationFrame(tick); });
  raf = requestAnimationFrame(tick);
})();
