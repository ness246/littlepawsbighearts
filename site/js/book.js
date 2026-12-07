/* 3D kitap: kapalı kapakla başlar, sayfalar sırttan dönerek çevrilir (HTWKR tarzı).
   Görünümler: 0 = ön kapak, 1..N = çift sayfalar, N+1 = arka kapak. */
(function () {
  const T = (o) => (o ? o[window.LPBH_LANG] : "");
  const ui = (k, ...a) => { const v = window.UI[k][window.LPBH_LANG]; return typeof v === "function" ? v(...a) : v; };
  const PAGES = window.PAGES;
  const N = PAGES.length;
  const LAST = N + 1;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let view = 0;
  let busy = false;
  const promised = PAGES.find((p) => p.promises) ? [false, false, false, false] : [];

  // Tekrarlanabilir rastgelelik: iki yarıdaki kopyalar aynı görünsün
  function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
  const hash = (str) => [...str].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 7);

  /* ---------------- Ortam animasyonları ---------------- */
  const BUTTERFLY = `<svg viewBox="0 0 40 30"><g stroke="#2d2433" stroke-width="2"><path class="wing-l" d="M20 15 C8 0 0 6 4 14 C0 22 10 28 20 16Z" fill="var(--c)"/><path class="wing-r" d="M20 15 C32 0 40 6 36 14 C40 22 30 28 20 16Z" fill="var(--c)"/></g><rect x="18.5" y="9" width="3" height="13" rx="1.5" fill="#2d2433"/></svg>`;
  const HEART = `<svg viewBox="0 0 100 90"><path d="M50 84 C20 62 4 44 4 26 C4 12 15 4 28 4 C38 4 46 10 50 18 C54 10 62 4 72 4 C85 4 96 12 96 26 C96 44 80 62 50 84 Z" fill="var(--c,#f0708a)" stroke="#2d2433" stroke-width="6"/></svg>`;
  const LEAF = `<svg viewBox="0 0 30 30"><path d="M4 26 C4 10 14 4 28 2 C26 16 20 26 4 26Z" fill="var(--c)" stroke="#2d2433" stroke-width="2"/><path d="M4 26 L20 10" stroke="#2d2433" stroke-width="1.5"/></svg>`;

  function fxHTML(type, seedStr) {
    const r = rng(hash(seedStr) || 1);
    const parts = [];
    const p = (cls, style, inner = "") => parts.push(`<span class="fx ${cls}" style="${style}">${inner}</span>`);
    const n = (k) => Array.from({ length: k });
    switch (type) {
      case "butterflies":
        n(3).forEach((_, i) => p("butterfly", `--x:${15 + r() * 50}%;--y:${15 + r() * 35}%;--d:${9 + r() * 6}s;--delay:${-r() * 9}s;--c:${["#f7b733", "#8fd3f4", "#f48fb1"][i]}`, BUTTERFLY));
        break;
      case "leaves":
        n(7).forEach(() => p("leafy", `--x:${r() * 100}%;--d:${7 + r() * 6}s;--delay:${-r() * 12}s;--s:${0.7 + r() * 0.6};--c:${r() > 0.5 ? "#7cb342" : "#e08a2c"}`, LEAF));
        break;
      case "sunny":
        p("sunglow", `--x:5.5%;--y:12%`);
        n(10).forEach(() => p("sparkle", `--x:${55 + r() * 30}%;--y:${60 + r() * 25}%;--d:${1.6 + r() * 2}s;--delay:${-r() * 3}s`));
        n(2).forEach((_, i) => p("butterfly", `--x:${20 + i * 30}%;--y:${30 + r() * 20}%;--d:${10 + r() * 5}s;--delay:${-r() * 8}s;--c:${i ? "#f48fb1" : "#8fd3f4"}`, BUTTERFLY));
        break;
      case "snow":
        n(46).forEach(() => p("flake", `--x:${r() * 100}%;--d:${6 + r() * 7}s;--delay:${-r() * 13}s;--s:${0.4 + r() * 0.9};--dx:${-20 + r() * 40}px`));
        break;
      case "hearts":
        n(9).forEach(() => p("rise-heart", `--x:${62 + r() * 30}%;--y:${55 + r() * 20}%;--d:${3.5 + r() * 3}s;--delay:${-r() * 6}s;--s:${0.6 + r() * 0.8};--c:${r() > 0.5 ? "#f0708a" : "#ffb3c6"}`, HEART));
        break;
      case "fireflies":
        n(16).forEach(() => p("firefly", `--x:${r() * 100}%;--y:${30 + r() * 65}%;--d:${4 + r() * 5}s;--delay:${-r() * 8}s;--dx:${-60 + r() * 120}px;--dy:${-50 + r() * 100}px`));
        n(10).forEach(() => p("twinkle", `--x:${r() * 100}%;--y:${r() * 35}%;--d:${1.5 + r() * 2.5}s;--delay:${-r() * 4}s`));
        break;
      case "pulse":
        p("big-heart", `--x:50%;--y:34%`, HEART);
        n(6).forEach(() => p("rise-heart", `--x:${60 + r() * 35}%;--y:${60 + r() * 20}%;--d:${4 + r() * 3}s;--delay:${-r() * 7}s;--s:${0.5 + r() * 0.6};--c:#fff0ee`, HEART));
        break;
      case "bubbles":
        n(12).forEach(() => p("soap", `--x:${45 + r() * 50}%;--d:${5 + r() * 5}s;--delay:${-r() * 10}s;--s:${0.5 + r()}`));
        break;
      case "stars":
        n(22).forEach(() => p("twinkle", `--x:${r() * 100}%;--y:${r() * 60}%;--d:${1.5 + r() * 3}s;--delay:${-r() * 4}s`));
        p("shooting", `--x:70%;--y:12%`);
        break;
    }
    return `<div class="fx-layer fx-${type}" aria-hidden="true">${parts.join("")}</div>`;
  }

  /* ---------------- Sahne parçaları ---------------- */
  const SW = 1586, SH = 992; // illüstrasyon boyutu
  function lidsHTML(id) {
    const data = window.SCENE_RIG[id];
    if (!data) return "";
    const r = rng(hash(id + "lids"));
    return data.chars.map((c) => {
      const delay = -(r() * 5).toFixed(2);
      const dur = (4.5 + r() * 2.5).toFixed(2);
      const ci = data.chars.indexOf(c);
      return c.eyes.map((i) => {
        const e = data.eyes[i];
        const w = e.w + 8, h = e.h + 8;
        return `<span class="s-lid" data-c="${ci}" style="left:${((e.x - w / 2) / SW) * 100}%;top:${((e.y - h / 2) / SH) * 100}%;width:${(w / SW) * 100}%;height:${(h / SH) * 100}%;--lid:${e.lid};animation-duration:${dur}s;animation-delay:${delay}s"></span>`;
      }).join("");
    }).join("");
  }
  function hotspotsHTML(id) {
    const data = window.SCENE_RIG[id];
    if (!data) return "";
    return data.chars.map((c, ci) =>
      `<button type="button" class="hot" data-c="${ci}" data-who="${c.who}" data-x="${(c.x / SW) * 100}" data-y="${(c.y / SH) * 100}" style="left:${(c.x / SW) * 100}%;top:${(c.y / SH) * 100}%" aria-label="${window.NAMES[c.who]}"></button>`
    ).join("");
  }
  function wordHTML(p) {
    const w = T(p.word);
    const letters = [...w].map((ch, i) => ch === " " ? " " : `<span style="--i:${i}">${ch}</span>`).join("");
    return `<h2 class="word" style="--len:${Math.max(w.length, 4)}"><span class="word-kicker">${T(p.kicker)}</span><span class="word-letters">${letters}</span></h2>`;
  }
  function textHTML(p) {
    let s = `<h3>${T(p.title)}</h3>`;
    if (p.text) s += `<p>${T(p.text)}</p>`;
    if (p.tip) s += `<div class="tip"><span aria-hidden="true">🐾</span><span><b>${ui("tipLabel")}</b> ${T(p.tip)}</span></div>`;
    if (p.promises) {
      s += `<div class="promises">${T(p.promises).map((txt, i) =>
        `<button type="button" class="promise" data-promise="${i}" aria-pressed="${promised[i]}"><span class="box"></span>${txt}</button>`).join("")}</div>
        <div class="promise-done">${promised.every(Boolean) ? ui("promiseDone") : ""}</div>`;
    }
    return s;
  }
  const cache = new Map();
  function spreadHTML(p) {
    const key = p.id + window.LPBH_LANG;
    if (!cache.has(key)) {
      cache.set(key, `<div class="spread${p.dark ? " dark" : ""}" data-page="${p.id}" style="--bg:${p.bg};--word:${p.tint}">
        <img class="layer-bg" src="img/${p.id}-bg.webp" alt="" draggable="false">
        ${fxHTML(p.fx, p.id)}
        ${wordHTML(p)}
        <div class="fg-wrap">
          <img class="layer-fg" src="img/${p.id}-fg.webp" alt="" draggable="false">
          ${lidsHTML(p.id)}
        </div>
        ${hotspotsHTML(p.id)}
        <div class="textbox">${textHTML(p)}</div>
      </div>`);
    }
    return cache.get(key);
  }
  function coverHTML() {
    return `<div class="cover front-cover">
      <div class="cover-kicker">${ui("coverKicker")}</div>
      <h1>${ui("brand")}</h1>
      <p>${ui("coverText")}</p>
      <div class="cover-rigs" data-rigs="bonbon,kiko,pamuk,pip"></div>
      <button type="button" class="open-btn" data-go="next">${ui("open")} →</button>
      <div class="cover-hint">${ui("tapHint")}</div>
    </div>`;
  }
  function backHTML() {
    return `<div class="cover back-cover">
      <div class="cover-kicker">♥</div>
      <h1>${ui("theEnd")}</h1>
      <p>${ui("endText")}</p>
      <div class="cover-rigs" data-rigs="bonbon,kiko"></div>
      <div class="back-actions">
        <button type="button" class="open-btn" data-go="first">${ui("readAgain")}</button>
        <button type="button" class="open-btn alt" data-scroll="#games">${ui("toGames")}</button>
      </div>
      <p class="credit">${ui("credit")}</p>
    </div>`;
  }

  // Kapaklar animasyonlu karakter içerdiği için bir kez kurulur
  const nodes = {};
  function coverNode(kind) {
    if (!nodes[kind]) {
      const tmp = document.createElement("div");
      tmp.innerHTML = kind === "front" ? coverHTML() : backHTML();
      nodes[kind] = tmp.firstElementChild;
      hydrate(nodes[kind]);
    }
    return nodes[kind];
  }

  // HTML'e yerleştirilen rig yer tutucularını gerçek karakterlerle doldur
  function hydrate(root) {
    root.querySelectorAll("[data-rigs]").forEach((box) => {
      if (box.childElementCount) return;
      box.dataset.rigs.split(",").forEach((who, i) => {
        const el = window.Rig.create(who, { cls: "cover-rig" });
        el.style.setProperty("--n", i);
        el.dataset.tap = who;
        box.appendChild(el);
      });
    });
  }

  /* Her görünüm TEK bir "sayfa" öğesidir ve kitabın tamamını kaplar:
     çift sayfa iki yarıya bölünmez, kapaklar kendi yarısına oturur.
     Böylece animasyonlar iki kopya arasında kaymaz, sırtta kesilme olmaz. */
  const pages = new Map();
  function pageEl(v) {
    const key = v + window.LPBH_LANG;
    if (pages.has(key)) return pages.get(key);
    const el = document.createElement("div");
    el.className = "page";
    if (v === 0) {
      el.classList.add("is-cover");
      const slot = document.createElement("div");
      slot.className = "cover-slot right";
      slot.appendChild(coverNode("front"));
      el.appendChild(slot);
    } else if (v === LAST) {
      el.classList.add("is-cover");
      const slot = document.createElement("div");
      slot.className = "cover-slot left";
      slot.appendChild(coverNode("back"));
      el.appendChild(slot);
    } else {
      el.innerHTML = spreadHTML(PAGES[v - 1]);
    }
    pages.set(key, el);
    return el;
  }
  // Dönen yaprak için animasyonsuz, durağan kopya (yarım sayfa)
  function stillHalf(v, side) {
    const src = pageEl(v);
    const copy = src.cloneNode(true);
    copy.classList.add("still");
    copy.removeAttribute("style");
    const pos = document.createElement("div");
    pos.className = `half-pos ${side}`;
    pos.appendChild(copy);
    return pos;
  }

  /* ---------------- DOM ---------------- */
  const bookEl = document.getElementById("book3d");
  const shift = bookEl.querySelector(".book-shift");
  const pagesEl = document.getElementById("pages");
  const underShade = document.getElementById("underShade");
  const leaf = document.getElementById("leaf");
  const faceFront = leaf.querySelector(".front");
  const faceBack = leaf.querySelector(".back");
  const faceF = faceFront.querySelector(".face-content");
  const faceB = faceBack.querySelector(".face-content");
  const dotsEl = document.getElementById("dots");
  const caption = document.getElementById("caption");
  const prevBtn = document.querySelector(".turn-prev");
  const nextBtn = document.querySelector(".turn-next");

  const offset = (v) => (v === 0 ? -25 : v === LAST ? 25 : 0);
  let current = null;

  function settle() {
    const el = pageEl(view);
    el.style.clipPath = "";
    pagesEl.replaceChildren(el);
    current = el;
    shift.style.transform = `translateX(${offset(view)}%)`;
    afterChange(true);
  }

  function afterChange(pop) {
    bookEl.dataset.state = view === 0 ? "front" : view === LAST ? "back" : "open";
    dotsEl.querySelectorAll(".dot").forEach((d, i) => d.setAttribute("aria-selected", i === view));
    prevBtn.disabled = view === 0;
    nextBtn.disabled = view === LAST;
    renderCaption();
    if (pop) popWord(current);
  }
  function popWord(el) {
    el && el.querySelectorAll(".word").forEach((w) => { w.classList.remove("pop"); void w.offsetWidth; w.classList.add("pop"); });
  }

  function renderCaption() {
    if (view === 0) caption.innerHTML = `<h3>${ui("brand")}</h3><p>${ui("coverText")}</p>`;
    else if (view === LAST) caption.innerHTML = `<h3>${ui("theEnd")}</h3><p>${ui("endText")}</p>`;
    else caption.innerHTML = textHTML(PAGES[view - 1]);
    caption.dataset.dark = view > 0 && view < LAST && PAGES[view - 1].dark ? "1" : "";
  }

  // Resimlerin çözülmesini bekle (en fazla 400 ms)
  function ready(containers) {
    const imgs = containers.flatMap((c) => [...c.querySelectorAll("img")]);
    const all = Promise.all(imgs.map((i) => (i.decode ? i.decode().catch(() => {}) : null)));
    return Promise.race([all, new Promise((r) => setTimeout(r, 400))]);
  }
  // Bütün sayfaları boşta önceden kur ve resimlerini çöz
  function preload() {
    let v = 1;
    const next = () => {
      if (v >= LAST) { coverNode("back"); return; }
      const el = pageEl(v++);
      ready([el]).then(() => setTimeout(next, 40));
    };
    next();
  }

  function animate(el, frames, opts) {
    const a = el.animate(frames, opts);
    return Promise.race([a.finished, new Promise((r) => setTimeout(r, opts.duration + 120))]).then(() => a);
  }

  async function go(to) {
    if (busy || to < 0 || to > LAST || to === view) return;
    const from = view;
    const dir = to > from ? 1 : -1;
    // Birden fazla sayfa atlanıyorsa ara sayfaları hızlıca çevir
    if (Math.abs(to - from) > 1) {
      for (let v = from + dir; dir > 0 ? v <= to : v >= to; v += dir) await turn(v, true, v === to);
      return;
    }
    await turn(to, false, true);
  }

  async function turn(to, fast, isFinal) {
    const from = view;
    const dir = to > from ? 1 : -1;
    if (reduceMotion) { view = to; if (isFinal) settle(); return; }
    busy = true;
    const cur = current;
    const nxt = pageEl(to);
    // İleri: eski sayfanın yalnızca sol yarısı, yeni sayfanın yalnızca sağ yarısı görünür (geri: tersi).
    // Yeni sayfa en baştan yerine konur; animasyonları kesintisiz sürer, sonda hiçbir şey taşınmaz.
    const showLeft = "inset(0 50% 0 0)", showRight = "inset(0 0 0 50%)";
    cur.style.clipPath = dir > 0 ? showLeft : showRight;
    nxt.style.clipPath = dir > 0 ? showRight : showLeft;
    pagesEl.insertBefore(nxt, cur);
    // Dönen yaprak: iki yüz de durağan kopya
    leaf.className = `leaf ${dir > 0 ? "right" : "left"}`;
    faceF.replaceChildren(stillHalf(from, dir > 0 ? "right" : "left"));
    faceB.replaceChildren(stillHalf(to, dir > 0 ? "left" : "right"));
    leaf.hidden = false;
    await ready([faceF, faceB, nxt]);
    nxt.querySelectorAll(".word.pop").forEach((w) => w.classList.remove("pop"));
    window.AudioFX.play("flip");
    bookEl.dataset.state = "turning";
    const dur = fast ? 520 : 1000;
    const sign = dir > 0 ? -1 : 1;
    const easing = "cubic-bezier(.42,.02,.32,1)";
    underShade.className = `under-shade ${dir > 0 ? "right" : "left"}`;
    underShade.hidden = false;
    // Ön ve arka yüz tam 90°'de değişir: arka yüz gizleme kuralına güvenmeden, ayna sızıntısı olmaz
    const swapOut = [{ opacity: 1 }, { opacity: 1, offset: 0.5 }, { opacity: 0, offset: 0.5001 }, { opacity: 0 }];
    const swapIn = [{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 1, offset: 0.5001 }, { opacity: 1 }];
    const anims = [
      animate(leaf, [
        { transform: "rotateY(0deg)" },
        { transform: `rotateY(${sign * 40}deg) skewY(${sign * 1.6}deg)`, offset: 0.25 },
        { transform: `rotateY(${sign * 90}deg)`, offset: 0.5 },
        { transform: `rotateY(${sign * 140}deg) skewY(${-sign * 1.6}deg)`, offset: 0.75 },
        { transform: `rotateY(${sign * 180}deg)` }
      ], { duration: dur, easing, fill: "forwards" }),
      animate(faceFront, swapOut, { duration: dur, easing, fill: "forwards" }),
      animate(faceBack, swapIn, { duration: dur, easing, fill: "forwards" }),
      animate(faceFront.querySelector(".shade"), [{ opacity: 0 }, { opacity: 0.5, offset: 0.5 }, { opacity: 0.5 }], { duration: dur, easing }),
      animate(faceBack.querySelector(".shade"), [{ opacity: 0.5 }, { opacity: 0.5, offset: 0.5 }, { opacity: 0 }], { duration: dur, easing }),
      animate(underShade, [{ opacity: 1 }, { opacity: 0 }], { duration: dur, easing, fill: "forwards" }),
      animate(shift, [{ transform: `translateX(${offset(from)}%)` }, { transform: `translateX(${offset(to)}%)` }], { duration: dur, easing, fill: "forwards" })
    ];
    const done = await Promise.all(anims);
    // Yeni sayfa zaten yerinde: yalnızca kırpmayı kaldır, eskisini çıkar
    nxt.style.clipPath = "";
    cur.remove();
    cur.style.clipPath = "";
    current = nxt;
    shift.style.transform = `translateX(${offset(to)}%)`;
    leaf.hidden = true;
    underShade.hidden = true;
    faceF.replaceChildren();
    faceB.replaceChildren();
    done.forEach((a) => a.cancel && a.cancel());
    view = to;
    busy = false;
    if (isFinal) afterChange(false);
    else dotsEl.querySelectorAll(".dot").forEach((d, i) => d.setAttribute("aria-selected", i === view));
  }

  /* ---------------- Etkileşim ---------------- */
  function bubble(container, xPct, yPct, text) {
    container.querySelectorAll(":scope > .bubble").forEach((o) => o.remove()); // tek balon
    const b = document.createElement("div");
    b.className = "bubble";
    b.textContent = text;
    b.style.left = `${xPct}%`;
    b.style.top = `${yPct}%`;
    container.appendChild(b);
    setTimeout(() => b.remove(), 2600);
  }
  // Kalpler karakterin başının üstünden süzülerek yükselir
  function hearts(container, xPct, yPct, n = 5) {
    for (let i = 0; i < n; i++) {
      const h = document.createElement("span");
      h.className = "float-heart";
      h.innerHTML = HEART;
      h.style.left = `${xPct + (i - (n - 1) / 2) * 2.2}%`;
      h.style.top = `${yPct}%`;
      h.style.setProperty("--dx", `${(Math.random() - 0.5) * 4}cqw`);
      h.style.setProperty("--c", ["#f0708a", "#ffb3c6", "#f7b733"][i % 3]);
      h.style.animationDelay = `${i * 70}ms`;
      container.appendChild(h);
      setTimeout(() => h.remove(), 1600);
    }
  }
  const lineIdx = {};
  function nextLine(who) {
    const lines = window.HELLO_LINES[who][window.LPBH_LANG];
    lineIdx[who] = ((lineIdx[who] ?? -1) + 1) % lines.length;
    return lines[lineIdx[who]];
  }
  // Sahnedeki karaktere dokunuldu: gözler mutlu kapanır, sahne hafifçe esner, ses + balon + kalpler
  function sceneTap(btn) {
    const spread = btn.closest(".spread");
    const who = btn.dataset.who;
    const x = +btn.dataset.x, y = +btn.dataset.y;
    const lids = spread.querySelectorAll(`.s-lid[data-c="${btn.dataset.c}"]`);
    lids.forEach((l) => l.classList.add("happy"));
    setTimeout(() => lids.forEach((l) => l.classList.remove("happy")), 1100);
    const wrap = spread.querySelector(".fg-wrap");
    wrap.style.transformOrigin = `${x}% 100%`;
    wrap.animate([
      { transform: "scale(1, 1)" }, { transform: "scale(1.012, .986)", offset: 0.3 },
      { transform: "scale(.996, 1.008)", offset: 0.65 }, { transform: "scale(1, 1)" }
    ], { duration: 520, easing: "ease-out", composite: "replace" });
    window.AudioFX.play(who);
    bubble(spread, x, y - 17, nextLine(who));
    hearts(spread, x, y - 12);
  }
  function rigTap(el) {
    const who = el.dataset.who;
    window.Rig.act(el, "happy", 1300);
    window.AudioFX.play(who);
    const line = nextLine(who);
    window.Rig.talk(el, line);
    const box = el.closest(".cover");
    if (box) {
      const b = box.getBoundingClientRect(), r = el.getBoundingClientRect();
      bubble(box, ((r.left + r.width / 2 - b.left) / b.width) * 100, ((r.top - b.top) / b.height) * 100, line);
    }
  }

  function togglePromise(i) {
    promised[i] = !promised[i];
    document.querySelectorAll(`[data-promise="${i}"]`).forEach((b) => b.setAttribute("aria-pressed", promised[i]));
    window.AudioFX.play(promised[i] ? "star" : "tap");
    const all = promised.every(Boolean);
    document.querySelectorAll(".promise-done").forEach((d) => { d.textContent = all ? ui("promiseDone") : ""; });
    if (all && promised[i]) {
      window.AudioFX.play("success");
      document.querySelectorAll('.spread[data-page="promise"]').forEach((s) => confetti(s));
    }
  }
  function confetti(container) {
    const colors = ["#f7b733", "#f0708a", "#8fd3f4", "#9be15d", "#c39bff"];
    for (let i = 0; i < 60; i++) {
      const c = document.createElement("span");
      c.className = "confetti";
      c.style.left = `${Math.random() * 100}%`;
      c.style.background = colors[i % colors.length];
      c.style.setProperty("--d", `${1.6 + Math.random() * 1.6}s`);
      c.style.setProperty("--r", `${Math.random() * 720}deg`);
      c.style.animationDelay = `${Math.random() * 0.4}s`;
      container.appendChild(c);
      setTimeout(() => c.remove(), 3800);
    }
  }
  window.LPBH_confetti = confetti;

  function onBookClick(e) {
    const t = e.target;
    const go_ = t.closest("[data-go]");
    if (go_) { e.stopPropagation(); return go(go_.dataset.go === "first" ? 1 : view + 1); }
    const sc = t.closest("[data-scroll]");
    if (sc) { e.stopPropagation(); return document.querySelector(sc.dataset.scroll).scrollIntoView({ behavior: "smooth" }); }
    const hot = t.closest(".hot");
    if (hot) { e.stopPropagation(); return sceneTap(hot); }
    const rig = t.closest("[data-tap]");
    if (rig) { e.stopPropagation(); return rigTap(rig); }
    const pr = t.closest("[data-promise]");
    if (pr) { e.stopPropagation(); return togglePromise(+pr.dataset.promise); }
    if (t.closest(".textbox, .caption")) return;
    if (!t.closest(".page") || busy) return;
    // Kapalı kitapta kapağa tıklamak açar/geri döner; açıkken sağ yarı ileri, sol yarı geri
    if (view === 0) return go(1);
    if (view === LAST) return go(LAST - 1);
    const r = bookEl.getBoundingClientRect();
    go(e.clientX > r.left + r.width / 2 ? view + 1 : view - 1);
  }
  bookEl.addEventListener("click", onBookClick);
  caption.addEventListener("click", onBookClick);

  prevBtn.addEventListener("click", () => go(view - 1));
  nextBtn.addEventListener("click", () => go(view + 1));

  let bookVisible = true;
  new IntersectionObserver(([en]) => { bookVisible = en.isIntersecting; }, { threshold: 0.4 }).observe(document.getElementById("book"));
  document.addEventListener("keydown", (e) => {
    if (!bookVisible || e.target.closest("input, textarea")) return;
    if (e.key === "ArrowRight") go(view + 1);
    if (e.key === "ArrowLeft") go(view - 1);
  });
  let sx = null, sy = null;
  bookEl.addEventListener("pointerdown", (e) => { sx = e.clientX; sy = e.clientY; });
  bookEl.addEventListener("pointerup", (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    sx = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(view + (dx < 0 ? 1 : -1));
  });

  function buildDots() {
    dotsEl.innerHTML = "";
    for (let v = 0; v <= LAST; v++) {
      const d = document.createElement("button");
      d.type = "button";
      d.className = "dot";
      d.setAttribute("role", "tab");
      const p = PAGES[v - 1];
      d.style.setProperty("--c", v === 0 || v === LAST ? "#f2c14e" : p.dark ? "#f2c14e" : p.bg);
      d.setAttribute("aria-label", `${v + 1}`);
      d.addEventListener("click", () => go(v));
      dotsEl.appendChild(d);
    }
  }

  window.Book = {
    init(start = 0) {
      buildDots(); view = Math.max(0, Math.min(LAST, start)); settle();
      setTimeout(preload, 300);
    },
    relang() { cache.clear(); pages.clear(); delete nodes.front; delete nodes.back; if (!busy) settle(); },
    go, get view() { return view; }
  };
})();
