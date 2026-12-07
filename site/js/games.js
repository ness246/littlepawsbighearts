/* Boowa & Kwala (UpToTen) tarzı sahneli oyunlar: sesli yönerge, sürükle-bırak, canlı karakterler. */
(function () {
  const G = window.GAMES_TEXT;
  const L = () => window.LPBH_LANG;
  const T = (o, ...a) => { const v = o[L()]; return typeof v === "function" ? v(...a) : v; };
  const ui = (k) => window.UI[k][L()];
  const FX = window.AudioFX;
  const Rig = window.Rig;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  const root = document.getElementById("gameRoot");
  let cleanup = null;
  let current = null;

  /* ---------------- Ortak yardımcılar ---------------- */
  function h(tag, cls, html, style) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    if (style) Object.assign(e.style, style);
    return e;
  }
  // Konumlar sahnenin yüzdesi cinsinden
  function place(e, { x, y, bottom, w, hgt }) {
    if (x != null) e.style.left = `${x}%`;
    if (y != null) e.style.top = `${y}%`;
    if (bottom != null) e.style.bottom = `${bottom}%`;
    if (w != null) e.style.width = `${w}%`;
    if (hgt != null) e.style.height = `${hgt}%`;
    return e;
  }
  function addRig(stage, who, pos, cls = "") {
    const r = Rig.create(who, { cls: `g-rig ${cls}` });
    place(r, pos);
    stage.appendChild(r);
    // Giriş animasyonu bitince sınıfı kaldır; yoksa başka bir animasyondan sonra yeniden oynar
    if (cls.includes("enter")) setTimeout(() => r.classList.remove("enter"), 900);
    return r;
  }
  function rectOf(el, shrink = 0) {
    const r = el.getBoundingClientRect();
    const dx = r.width * shrink, dy = r.height * shrink;
    return { left: r.left + dx, right: r.right - dx, top: r.top + dy, bottom: r.bottom - dy, cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: r.width, h: r.height };
  }
  const inside = (r, x, y) => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  function pctIn(stage, clientX, clientY) {
    const s = stage.getBoundingClientRect();
    return [((clientX - s.left) / s.width) * 100, ((clientY - s.top) / s.height) * 100];
  }
  function hearts(stage, x, y, n = 7, kind = "heart") {
    for (let i = 0; i < n; i++) {
      const p = h("span", `g-burst ${kind}`, kind === "star" ? "★" : "♥");
      place(p, { x, y });
      p.style.setProperty("--a", `${(i / n) * 360 + Math.random() * 25}deg`);
      p.style.setProperty("--c", ["#f0708a", "#f7b733", "#ffb3c6", "#8fd3f4"][i % 4]);
      stage.appendChild(p);
      setTimeout(() => p.remove(), 1200);
    }
  }
  function bubble(stage, x, y, text, ms = 2400) {
    const b = h("div", "g-bubble", text);
    place(b, { x, y });
    stage.appendChild(b);
    setTimeout(() => b.remove(), ms);
    return b;
  }
  // Üstteki yönerge balonu + sesli okuma
  function instruct(stage, text, opts = {}) {
    let box = stage.querySelector(".g-say");
    if (!box) {
      box = h("div", "g-say", `<span class="g-say-icon" aria-hidden="true">💬</span><span class="g-say-text"></span>`);
      stage.appendChild(box);
    }
    box.dataset.text = text;
    box.querySelector(".g-say-text").textContent = text;
    box.classList.remove("in"); void box.offsetWidth; box.classList.add("in");
    if (opts.rig) Rig.talk(opts.rig, text, { onend: opts.onend });
    else if (opts.onend) setTimeout(opts.onend, 0);
  }
  function stars(stage, total) {
    const bar = h("div", "g-stars", Array.from({ length: total }, () => `<span>★</span>`).join(""));
    stage.appendChild(bar);
    return {
      fill(i) { const s = bar.children[i]; if (s) { s.classList.add("on"); FX.play("star"); } },
      el: bar
    };
  }
  function bigButton(stage, label, cls, pos, onClick) {
    const b = h("button", `g-big ${cls || ""}`, label);
    b.type = "button";
    place(b, pos);
    b.addEventListener("click", (e) => { e.stopPropagation(); FX.play("pop"); onClick(); });
    stage.appendChild(b);
    return b;
  }

  // Sürükle-bırak (kısa dokunuş da "bırakma" sayılır, küçükler için kolaylık)
  function draggable(token, { onDrop, onTap }) {
    let sx, sy, moved = false, active = false;
    token.addEventListener("pointerdown", (e) => {
      if (token.classList.contains("locked")) return;
      e.preventDefault();
      active = true; moved = false; sx = e.clientX; sy = e.clientY;
      token.setPointerCapture(e.pointerId);
      token.classList.add("dragging");
      FX.play("tap");
    });
    token.addEventListener("pointermove", (e) => {
      if (!active) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
      token.style.transform = `translate(${dx}px, ${dy}px) scale(1.12) rotate(${dx / 40}deg)`;
    });
    const end = async (e) => {
      if (!active) return;
      active = false;
      token.classList.remove("dragging");
      let ok;
      if (!moved) ok = onTap ? await onTap(token) : false;
      else ok = await onDrop(token, e.clientX, e.clientY);
      if (!ok) {
        token.classList.add("return");
        token.style.transform = "";
        setTimeout(() => token.classList.remove("return"), 350);
      }
    };
    token.addEventListener("pointerup", end);
    token.addEventListener("pointercancel", end);
  }
  // Bir öğeyi hedef noktaya uçur ve küçült
  async function flyTo(token, stage, xPct, yPct, scale = 0.2) {
    const s = stage.getBoundingClientRect();
    const r = token.getBoundingClientRect();
    const tx = s.left + (xPct / 100) * s.width - (r.left + r.width / 2);
    const ty = s.top + (yPct / 100) * s.height - (r.top + r.height / 2);
    const cur = new DOMMatrix(getComputedStyle(token).transform);
    token.classList.add("flying");
    token.style.transform = `translate(${cur.m41 + tx}px, ${cur.m42 + ty}px) scale(${scale})`;
    await wait(450);
  }

  function finale(stage, { title, text, rigs = ["bonbon", "kiko", "pamuk", "pip"], replay }) {
    FX.play("success");
    window.LPBH_confetti && window.LPBH_confetti(stage);
    const panel = h("div", "g-finale", `<div class="g-finale-card"><div class="g-finale-rigs"></div><h3>${title}</h3><p>${text}</p><div class="g-finale-btns"></div></div>`);
    const rigBox = panel.querySelector(".g-finale-rigs");
    rigs.forEach((who, i) => {
      const r = Rig.create(who, { cls: "finale-rig" });
      r.style.setProperty("--n", i);
      rigBox.appendChild(r);
      setTimeout(() => Rig.act(r, "happy", 1500), 300 + i * 180);
    });
    const btns = panel.querySelector(".g-finale-btns");
    const again = h("button", "g-pill", `↻ ${ui("again")}`); again.type = "button";
    again.addEventListener("click", () => { FX.play("pop"); replay(); });
    const home = h("button", "g-pill alt", `🏠 ${ui("home")}`); home.type = "button";
    home.addEventListener("click", () => { FX.play("pop"); showHub(); });
    btns.append(again, home);
    stage.appendChild(panel);
  }

  function makeStage(bg, extraCls = "") {
    root.innerHTML = "";
    const wrap = h("div", "g-wrap");
    const stage = h("div", `g-stage ${extraCls}`);
    stage.style.backgroundImage = `url("img/${bg}")`;
    const home = h("button", "g-home", "🏠");
    home.type = "button";
    home.setAttribute("aria-label", ui("home"));
    home.addEventListener("click", () => { FX.play("pop"); showHub(); });
    stage.appendChild(home);
    wrap.appendChild(stage);
    root.appendChild(wrap);
    return stage;
  }
  const svgBowl = (water) => `<svg viewBox="0 0 120 70" class="bowl-svg">
    <path d="M8 22 L112 22 L100 64 L20 64 Z" fill="${water ? "#4fa9dc" : "#e85d75"}" stroke="#2d2433" stroke-width="5" stroke-linejoin="round"/>
    <ellipse cx="60" cy="22" rx="52" ry="10" fill="${water ? "#5d6b8a" : "#7a4b35"}" stroke="#2d2433" stroke-width="5"/>
    <ellipse class="bowl-fill" cx="60" cy="22" rx="46" ry="7" fill="${water ? "#bfe9fb" : "#c98a52"}"/>
    ${water ? "" : `<g fill="#b8743f" stroke="#2d2433" stroke-width="2.5"><circle cx="44" cy="18" r="6"/><circle cx="60" cy="14" r="6"/><circle cx="76" cy="18" r="6"/><circle cx="54" cy="22" r="5"/><circle cx="68" cy="22" r="5"/></g>`}
  </svg>`;

  /* ================= OYUN 1: Mama Zamanı ================= */
  function gameSnack() {
    const S = G.snack;
    let r = 0;
    let stage, rig, tray, bowl;

    function round() {
      const rd = S.rounds[r];
      const name = window.NAMES[rd.who];
      stage = makeStage(rd.wild ? "respect-bg.webp" : "share-bg.webp", rd.wild ? "night" : "");
      const bar = stars(stage, S.rounds.length);
      for (let i = 0; i < r; i++) bar.el.children[i].classList.add("on");
      const big = rd.who === "pip" ? { x: 60, bottom: 7, hgt: 46 } : { x: 56, bottom: 5, hgt: 66 };
      rig = addRig(stage, rd.who, big, "enter");
      tray = h("div", "g-tray");
      place(tray, { x: 4, bottom: 5, w: 44, hgt: 30 });
      stage.appendChild(tray);
      rd.foods.forEach((f, i) => {
        const tk = h("div", "g-token", `<span class="emo">${f.e}</span><span class="lbl">${T(f.n)}</span>`);
        tk.dataset.i = i;
        tk.style.left = `${4 + i * 33}%`;
        tray.appendChild(tk);
        draggable(tk, {
          onDrop: (t, x, y) => inside(rectOf(rig, 0.12), x, y) ? feed(t, f) : false,
          onTap: (t) => feed(t, f)
        });
      });
      FX.play(rd.who);
      setTimeout(() => instruct(stage, rd.wild ? T(S.kikoIntro) : T(S.intro, name)), 500);
    }

    async function feed(token, f) {
      const rd = S.rounds[r];
      if (!f.ok) {
        FX.play("wrong");
        Rig.act(rig, "sad", 1800);
        token.classList.add("nope", "locked");
        instruct(stage, f.why[L()]);
        return false;
      }
      tray.querySelectorAll(".g-token").forEach((t) => t.classList.add("locked"));
      const rr = rectOf(rig); const [mx, my] = pctIn(stage, rr.cx, rr.top + rr.h * 0.42);
      await flyTo(token, stage, mx, my, 0.15);
      token.remove();
      if (!rd.wild) { Rig.act(rig, "eat", 1700); FX.play("munch"); await wait(1700); }
      Rig.act(rig, "happy", 1600);
      FX.play(rd.who);
      hearts(stage, mx, my - 10);
      FX.play("success");
      bar(stage).fill(r);
      instruct(stage, f.why[L()], {
        onend: () => {}
      });
      await wait(2600);
      if (rd.wild) return nextBtn(), true;
      waterStep();
      return true;
    }

    function waterStep() {
      const rd = S.rounds[r];
      tray.innerHTML = "";
      bowl = h("div", "g-bowl", svgBowl(true));
      place(bowl, { x: rd.who === "pip" ? 48 : 44, bottom: 5, w: 13 });
      stage.appendChild(bowl);
      const jug = h("div", "g-token big", `<span class="emo">💧</span><span class="lbl">${L() === "tr" ? "Su" : "Water"}</span>`);
      jug.style.left = "34%";
      tray.appendChild(jug);
      const pour = async (t) => {
        jug.classList.add("locked");
        const br = rectOf(bowl); const [bx, by] = pctIn(stage, br.cx, br.top);
        await flyTo(t, stage, bx, by - 6, 0.6);
        t.classList.add("tilt");
        FX.play("pour");
        bowl.classList.add("full");
        await wait(1100);
        t.remove();
        Rig.act(rig, "eat", 1300);
        await wait(1300);
        Rig.act(rig, "happy", 1500);
        hearts(stage, bx, by - 5, 6, "star");
        instruct(stage, T(S.drink));
        await wait(1800);
        nextBtn();
        return true;
      };
      draggable(jug, { onDrop: (t, x, y) => inside(rectOf(bowl, -0.3), x, y) ? pour(t) : false, onTap: pour });
      instruct(stage, T(S.water, window.NAMES[rd.who]));
    }

    function nextBtn() {
      bigButton(stage, `${ui("nextBtn")} ➜`, "go pulse", { x: 40, y: 44 }, () => {
        r++;
        if (r < S.rounds.length) round();
        else {
          stage = makeStage("share-bg.webp");
          finale(stage, { title: T(S.doneTitle), text: T(S.doneText), replay: () => { r = 0; round(); } });
        }
      });
    }
    // yıldız çubuğuna erişim
    const bar = (st) => ({ fill: (i) => { const s = st.querySelector(".g-stars").children[i]; s && s.classList.add("on"); FX.play("star"); } });

    round();
  }

  /* ================= OYUN 2: Nazik mi? ================= */
  function gameKind() {
    const S = G.kind;
    const order = [...S.items.keys()].sort(() => Math.random() - 0.5);
    let i = 0, score = 0, rig = null, rigWho = null;
    const stage = makeStage("gentle-bg.webp");
    const bar = stars(stage, order.length);
    const card = h("div", "g-card");
    place(card, { x: 4, y: 17, w: 46 });
    stage.appendChild(card);
    const fb = h("div", "g-feedback");
    place(fb, { x: 4, y: 50, w: 46 });
    stage.appendChild(fb);
    const btnKind = bigButton(stage, `<span>💚</span>${T(S.kindBtn)}`, "round kind", { x: 6, bottom: 6 }, () => answer(true));
    const btnNot = bigButton(stage, `<span>💔</span>${T(S.notKindBtn)}`, "round notkind", { x: 28, bottom: 6 }, () => answer(false));
    let nextB = null;

    function show() {
      const it = S.items[order[i]];
      fb.textContent = ""; fb.className = "g-feedback";
      card.innerHTML = `<div class="emo">${it.e}</div><p>${T(it.q)}</p>`;
      card.classList.remove("in"); void card.offsetWidth; card.classList.add("in");
      if (rigWho !== it.who) {
        if (rig) { rig.classList.add("leave"); const old = rig; setTimeout(() => old.remove(), 400); }
        rig = addRig(stage, it.who, it.who === "pip" ? { x: 62, bottom: 8, hgt: 48 } : { x: 58, bottom: 4, hgt: 66 }, "enter");
        rigWho = it.who;
      }
      btnKind.disabled = btnNot.disabled = false;
      btnKind.hidden = btnNot.hidden = false;
      if (i === 0) instruct(stage, T(S.intro));
    }
    function answer(saysKind) {
      const it = S.items[order[i]];
      btnKind.disabled = btnNot.disabled = true;
      const correct = saysKind === it.kind;
      // karakter davranışın kendisine tepki verir
      if (it.kind) { Rig.act(rig, "happy", 1700); FX.play(it.who); const rr = rectOf(rig); const [x, y] = pctIn(stage, rr.cx, rr.top + rr.h * 0.3); hearts(stage, x, y); }
      else { Rig.act(rig, "sad", 2200); }
      if (correct) { score++; bar.fill(i); FX.play("success"); }
      else FX.play("wrong");
      const msg = (correct ? T(S.right) : T(S.notQuite)) + T(it.why);
      fb.textContent = msg;
      fb.className = `g-feedback ${correct ? "good" : "bad"} in`;
      // Cevaptan sonra iki büyük düğme yerine "Sıradaki" görünür
      btnKind.hidden = btnNot.hidden = true;
      nextB = bigButton(stage, `${ui("nextBtn")} ➜`, "go pulse", { x: 12, bottom: 12 }, () => {
        nextB.remove();
        i++;
        if (i < order.length) show();
        else finale(stage, { title: T(S.doneTitle), text: T(S.doneText, score, order.length), replay: gameKind });
      });
    }
    show();
  }

  /* ================= OYUN 3: Kış Yuvası ================= */
  const BOX_BACK = `<svg viewBox="0 0 300 220" preserveAspectRatio="none"><path d="M30 70 L270 70 L270 210 L30 210Z" fill="#b57d47" stroke="#2d2433" stroke-width="7" stroke-linejoin="round"/><path d="M30 70 L60 20 L240 20 L270 70Z" fill="#9c6a3b" stroke="#2d2433" stroke-width="7" stroke-linejoin="round"/></svg>`;
  const BOX_FRONT = `<svg viewBox="0 0 300 220" preserveAspectRatio="none"><path d="M18 110 L282 110 L282 214 L18 214Z" fill="#dca267" stroke="#2d2433" stroke-width="7" stroke-linejoin="round"/><path d="M18 110 L-2 80 L60 80 L74 110Z" fill="#e8b57e" stroke="#2d2433" stroke-width="6" stroke-linejoin="round"/><path d="M282 110 L302 80 L240 80 L226 110Z" fill="#e8b57e" stroke="#2d2433" stroke-width="6" stroke-linejoin="round"/><path d="M60 160 L120 160 M180 185 L240 185" stroke="#b9824d" stroke-width="7" stroke-linecap="round"/></svg>`;
  const STRAW = `<svg viewBox="0 0 300 80" preserveAspectRatio="none"><g stroke="#2d2433" stroke-width="4" stroke-linecap="round"><path d="M20 70 Q150 -10 280 70Z" fill="#f2c94c"/><path d="M60 60 L90 20 M110 58 L120 12 M150 58 L160 8 M190 58 L205 14 M230 62 L250 28" fill="none" stroke="#c99a1f" stroke-width="5"/></g></svg>`;
  const ITEM_ICON = {
    box: `<svg viewBox="0 0 300 220">${BOX_BACK.replace(/<\/?svg[^>]*>/g, "")}${BOX_FRONT.replace(/<\/?svg[^>]*>/g, "")}</svg>`,
    straw: STRAW,
    food: svgBowl(false),
    water: svgBowl(true)
  };
  function gameWinter() {
    const S = G.winter;
    let step = 0;
    const stage = makeStage("warm-bg.webp", "winter");
    stage.insertAdjacentHTML("beforeend", `<div class="g-snow">${Array.from({ length: 40 }, () => `<i style="--x:${Math.random() * 100}%;--d:${5 + Math.random() * 6}s;--delay:${-Math.random() * 10}s;--s:${0.4 + Math.random() * 0.8}"></i>`).join("")}</div>`);
    const bar = stars(stage, S.steps.length);
    // Yerleştirme alanları
    const zone = { box: { x: 56, bottom: 6, w: 32, hgt: 36 }, straw: { x: 58, bottom: 21, w: 28, hgt: 9 }, food: { x: 41, bottom: 5, w: 12 }, water: { x: 89, bottom: 5, w: 10 } };
    const slots = {};
    for (const s of S.steps) {
      const sl = h("div", `g-slot slot-${s.id}`, `<span>${s.e}</span>`);
      place(sl, zone[s.id]);
      if (s.id === "food" || s.id === "water") sl.style.height = "12%";
      stage.appendChild(sl);
      slots[s.id] = sl;
    }
    const boxBack = h("div", "g-boxpart back", BOX_BACK); place(boxBack, zone.box);
    const strawEl = h("div", "g-boxpart straw", STRAW); place(strawEl, zone.straw);
    const boxFront = h("div", "g-boxpart front", BOX_FRONT); place(boxFront, zone.box);
    stage.append(boxBack, strawEl, boxFront);
    const pamuk = addRig(stage, "pamuk", { x: 3, bottom: 7, hgt: 50 }, "enter");
    Rig.mood(pamuk, "shiver", true);
    const shelf = h("div", "g-shelf");
    place(shelf, { x: 20, y: 18, w: 36, hgt: 22 });
    stage.appendChild(shelf);
    const order = [...S.steps].sort(() => Math.random() - 0.5);
    order.forEach((s) => {
      const tk = h("div", `g-token item-${s.id}`, `<span class="icon">${ITEM_ICON[s.id]}</span><span class="lbl">${T(s.n)}</span>`);
      shelf.appendChild(tk);
      const tryPlace = async (t) => {
        const need = S.steps[step];
        if (s.id !== need.id) {
          FX.play("wrong");
          instruct(stage, T(S.wrongOrder, T(need.n)));
          slots[need.id].classList.add("hint");
          setTimeout(() => slots[need.id].classList.remove("hint"), 1500);
          return false;
        }
        t.classList.add("locked");
        const sr = rectOf(slots[s.id]); const [px, py] = pctIn(stage, sr.cx, sr.cy);
        await flyTo(t, stage, px, py, 0.6);
        t.remove();
        slots[s.id].classList.add("filled");
        if (s.id === "box") { boxBack.classList.add("on"); boxFront.classList.add("on"); }
        else if (s.id === "straw") strawEl.classList.add("on");
        else { const b = h("div", "g-bowl on", svgBowl(s.id === "water")); place(b, zone[s.id]); if (s.id === "water") b.classList.add("full"); stage.appendChild(b); }
        FX.play("sparkle");
        hearts(stage, px, py, 6, "star");
        bar.fill(step);
        step++;
        if (step < S.steps.length) { instruct(stage, `${T(s.done)} ${T(S.steps[step].say)}`); markNext(); }
        else { instruct(stage, T(s.done)); markNext(); finish(); }
        return true;
      };
      draggable(tk, { onDrop: (t, x, y) => inside(rectOf(slots[s.id], -0.25), x, y) ? tryPlace(t) : false, onTap: tryPlace });
    });
    function markNext() {
      Object.values(slots).forEach((sl) => sl.classList.remove("next"));
      if (S.steps[step]) slots[S.steps[step].id].classList.add("next");
    }
    markNext();
    // ara sıra titreyip "brrr" desin
    const brr = setInterval(() => {
      if (!pamuk.classList.contains("is-shiver")) return;
      FX.play("shiver");
      bubble(stage, 12, 28, "Brrr!", 1400);
    }, 5200);
    cleanup = () => clearInterval(brr);
    async function finish() {
      clearInterval(brr);
      Rig.mood(pamuk, "shiver", false);
      Rig.act(pamuk, "happy", 1200);
      FX.play("pamuk");
      await wait(900);
      // Pamuk kutuya yürür
      pamuk.classList.add("walk");
      place(pamuk, { x: 61, bottom: 14, hgt: 38 });
      FX.play("whoosh");
      await wait(1300);
      pamuk.classList.remove("walk");
      Rig.mood(pamuk, "sleep", true);
      FX.play("purr");
      stage.insertAdjacentHTML("beforeend", `<div class="g-zzz" style="left:74%;top:30%"><b>z</b><b>z</b><b>Z</b></div>`);
      await wait(1600);
      finale(stage, { title: T(S.doneTitle), text: T(S.doneText), rigs: ["pamuk"], replay: gameWinter });
    }
    setTimeout(() => { FX.play("pamuk"); instruct(stage, `${T(S.intro)} ${T(S.steps[0].say)}`); }, 500);
  }

  /* ================= OYUN 4: Kiko'yu Bul ================= */
  const BUSH = (c1, c2) => `<svg viewBox="0 0 220 140"><g stroke="#123" stroke-width="6" stroke-linejoin="round"><path d="M10 135 C0 95 30 70 55 78 C55 40 100 30 118 55 C135 25 190 35 185 78 C215 70 225 115 210 135Z" fill="${c1}"/></g><path d="M50 110 q15 -18 30 0 M120 95 q14 -16 28 0 M160 118 q12 -14 24 0" fill="none" stroke="${c2}" stroke-width="6" stroke-linecap="round"/></svg>`;
  function gameFind() {
    const S = G.find;
    const ROUNDS = 3;
    let round = 0, spot = -1, found = false;
    const stage = makeStage("respect-bg.webp", "night find");
    const bar = stars(stage, ROUNDS);
    stage.insertAdjacentHTML("beforeend", `<div class="g-fireflies">${Array.from({ length: 12 }, () => `<i style="--x:${Math.random() * 100}%;--y:${35 + Math.random() * 55}%;--d:${4 + Math.random() * 4}s;--delay:${-Math.random() * 6}s;--dx:${-60 + Math.random() * 120}px;--dy:${-40 + Math.random() * 80}px"></i>`).join("")}</div>`);
    const xs = [4, 23, 43, 62, 80];
    const kiko = addRig(stage, "kiko", { x: 0, bottom: -10, hgt: 44 }, "hiding");
    const bushes = xs.map((x, i) => {
      const b = h("button", "g-bush", BUSH(["#3f8f5a", "#4a9e63", "#357d4e"][i % 3], "#2a6640"));
      b.type = "button";
      b.setAttribute("aria-label", `${i + 1}`);
      place(b, { x, bottom: 2, w: 17 });
      b.addEventListener("click", (e) => { e.stopPropagation(); look(i, b); });
      stage.appendChild(b);
      return b;
    });
    const veil = h("div", "g-veil");
    stage.appendChild(veil);
    const moveLight = (e) => {
      const [x, y] = pctIn(stage, e.clientX, e.clientY);
      veil.style.setProperty("--mx", `${x}%`); veil.style.setProperty("--my", `${y}%`);
    };
    stage.addEventListener("pointermove", moveLight);
    stage.addEventListener("pointerdown", moveLight);
    let emptyIdx = 0;

    function hide() {
      found = false;
      let n; do { n = Math.floor(Math.random() * xs.length); } while (n === spot);
      spot = n;
      kiko.classList.remove("peek", "out");
      place(kiko, { x: xs[n] - 1.3, bottom: -10 });
      veil.classList.remove("off");
      setTimeout(() => kiko.classList.add("peek"), 400);
    }
    async function look(i, b) {
      if (found) return;
      b.classList.remove("rustle"); void b.offsetWidth; b.classList.add("rustle");
      FX.play("rustle");
      if (i !== spot) {
        const lines = T(S.empty);
        const r = rectOf(b); const [x, y] = pctIn(stage, r.cx, r.top);
        bubble(stage, x, y - 6, lines[emptyIdx++ % lines.length], 1500);
        if (Math.random() < 0.3) setTimeout(() => FX.play("owl"), 300);
        return;
      }
      found = true;
      veil.classList.add("off");
      kiko.classList.add("out");
      FX.play("kiko");
      Rig.act(kiko, "happy", 900);
      bar.fill(round);
      instruct(stage, T(S.found));
      const btn = bigButton(stage, `🤫 ${T(S.watchBtn)}`, "go shh", { x: 34, y: 40 }, async () => {
        btn.remove();
        Rig.act(kiko, "happy", 1800);
        const r = rectOf(kiko); const [x, y] = pctIn(stage, r.cx, r.top + r.h * 0.3);
        hearts(stage, x, y, 8);
        FX.play("sparkle");
        round++;
        if (round >= ROUNDS) {
          await wait(1200);
          finale(stage, { title: T(S.doneTitle), text: T(S.doneText), rigs: ["kiko"], replay: gameFind });
          return;
        }
        instruct(stage, T(S.happy));
        await wait(2400);
        hide();
      });
    }
    hide();
    setTimeout(() => instruct(stage, T(S.intro)), 500);
  }

  /* ---------------- Oyun menüsü ---------------- */
  const GAMES = { snack: gameSnack, kind: gameKind, winter: gameWinter, find: gameFind };
  function start(id) {
    if (cleanup) { cleanup(); cleanup = null; }
    current = id;
    GAMES[id]();
    root.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  function showHub() {
    if (cleanup) { cleanup(); cleanup = null; }
    current = null;
    root.innerHTML = "";
    const hub = h("div", "g-hub");
    G.list.forEach((g) => {
      const tile = h("button", "g-tile", `<div class="g-tile-art"></div><h3>${T(g.title)}</h3><p>${T(g.desc)}</p><span class="g-play">▶</span>`);
      tile.type = "button";
      tile.style.setProperty("--tile", g.color);
      const r = Rig.create(g.who, { cls: "tile-rig" });
      tile.querySelector(".g-tile-art").appendChild(r);
      tile.addEventListener("pointerenter", () => Rig.act(r, "happy", 1000));
      tile.addEventListener("click", () => { FX.play(g.who); start(g.id); });
      hub.appendChild(tile);
    });
    root.appendChild(hub);
  }

  window.Games = {
    init: showHub,
    start,
    relang() { current ? start(current) : showHub(); }
  };
})();
