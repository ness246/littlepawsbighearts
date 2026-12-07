/* Küçük Patiler, Kocaman Kalpler — animasyon motoru.
   Adres parametreleri:
     mode=promo|deck|loop   tanıtım videosu / sunum açılışı / stand döngüsü
     format=landscape|portrait
     lang=tr|en
     render                 video üretimi: zaman dışarıdan FILM.setTime(t) ile verilir
   Her karenin görüntüsü yalnızca t'ye bağlıdır (durumsuz), bu yüzden kare kare yakalanabilir. */
(function () {
  const P = new URLSearchParams(location.search);
  const MODE = ["promo", "deck", "loop"].includes(P.get("mode")) ? P.get("mode") : "promo";
  const PORTRAIT = P.get("format") === "portrait" && MODE === "promo";
  const L = P.get("lang") === "en" ? "en" : "tr";
  const RENDER = P.has("render");

  const stage = document.getElementById("stage");
  stage.className = PORTRAIT ? "portrait" : "landscape";
  const W = PORTRAIT ? 1080 : 1920, H = PORTRAIT ? 1920 : 1080;
  const U = Math.min(W, H) / 100; // 1 cqmin, piksel
  if (RENDER) document.body.classList.add("render");

  /* ---------------- Metinler ---------------- */
  const TX = {
    brand: { tr: "Küçük Patiler, Kocaman Kalpler", en: "Little Paws, Big Hearts" },
    brandLines: { tr: "Küçük Patiler,|Kocaman Kalpler", en: "Little Paws,|Big Hearts" },
    kicker: { tr: "Bir hayvan sevgisi projesi", en: "An animal love project" },
    uni: { tr: "İstanbul Aydın Üniversitesi · İngilizce Öğretmenliği Bölümü", en: "Istanbul Aydın University · English Language Teaching" },
    probKick: { tr: "Ama her gün…", en: "But every day…" },
    prob: { tr: "Sokaktaki dostlarımız açlıkla, soğukla ve şiddetle karşılaşıyor.", en: "Street animals face hunger, cold and violence." },
    step: { tr: "Küçük adım", en: "Small step" },
    msg: { tr: "Küçük adımlar, kocaman kalpler.", en: "Small steps, big hearts." },
    cta: { tr: "Tara, öğren, yardım et!", en: "Scan, learn, help!" },
    zones: { tr: "Çocuk Alanı · Yetişkin Alanı", en: "Kids Zone · Adult Zone" },
    thanks: { tr: "Teşekkürler!", en: "Thank you!" },
    goal: { tr: "Amacımız", en: "Our goal" },
    goals: {
      tr: ["Hayvan refahı konusunda farkındalık yaratmak", "Empati, sorumluluk ve saygı geliştirmek", "Öğrencileri küçük ama anlamlı adımlara teşvik etmek"],
      en: ["Raise awareness of animal welfare", "Build empathy, responsibility and respect", "Encourage students to take small, meaningful steps"]
    },
    acts: { tr: "Neden bu konu?", en: "Why this topic?" },
    actsList: {
      tr: ["Açlık ve susuzluk", "Güvensiz yaşam koşulları", "Hastalık ve ihmal", "Şiddet", "Hayvan refahı, temel ihtiyaçları karşılamaktır"],
      en: ["Hunger and thirst", "Unsafe living conditions", "Illness and neglect", "Violence", "Animal welfare means meeting their basic needs"]
    },
    site: { tr: "Web sitemiz", en: "Our website" },
    siteKids: { tr: "Çocuk Alanı: animasyonlu kitap ve 4 oyun", en: "Kids Zone: an animated book and 4 games" },
    siteAdults: { tr: "Yetişkin Alanı: 24 saat hikâyesi, tüyo kartları, kedi evi rehberi, Pati Pasaportu", en: "Adult Zone: a 24-hour story, tip cards, a cat house guide and the Paw Passport" },
    team: { tr: "Proje ekibi", en: "Project team" },
    partners: { tr: "İstanbul Aydın Üniversitesi · İngilizce Öğretmenliği Bölümü", en: "Istanbul Aydın University · English Language Teaching Department" },
    numbers: { tr: "Şiddet görürsen sesini çıkar", en: "If you see cruelty, speak up" },
    emergency: { tr: "Acil durum", en: "Emergency" },
    beyaz: { tr: "İBB Beyaz Masa", en: "İBB Beyaz Masa (Istanbul)" }
  };
  const ACT = {
    food: { tr: ["Yanında mama taşı", "Çantanda küçük bir poşet kuru mama bulundur."], en: ["Carry a little food", "Keep a small bag of dry food in your bag."] },
    water: { tr: ["Temiz su koy", "Gölgeye bir kap su bırak, her gün değiştir."], en: ["Leave fresh water", "A bowl of water in the shade, changed daily."] },
    shelter: { tr: ["Kışın yuva yap", "İçi samanlı, kuru bir kutu hayat kurtarır."], en: ["Build a winter shelter", "A dry box filled with straw saves lives."] },
    speak: { tr: ["Sesini çıkar", "Şiddet görürsen hemen 112'yi ara."], en: ["Speak up", "If you see cruelty, call 112 right away."] },
    gentle: { tr: ["Nazik ol", "Önce sahibine sor, elini koklat."], en: ["Be gentle", "Ask the owner first, let the dog sniff your hand."] },
    adopt: { tr: ["Satın alma, sahiplen", "Bir evcil hayvan 10–15 yıllık bir sözdür."], en: ["Adopt, don't shop", "A pet is a 10–15 year promise."] }
  };
  const TEAM = ["Ayşe Tuğçe Ayan", "Hümeyra Kahraman", "Elif Ece Coşkun"];
  const t_ = (k) => TX[k][L];

  /* ---------------- Yardımcılar ---------------- */
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const prog = (t, a, b) => clamp((t - a) / (b - a));
  const easeOut = (p) => 1 - Math.pow(1 - p, 3);
  const easeInOut = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
  const backOut = (p) => { const c = 1.9; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
  const bounce = (p) => { const n = 7.5625, d = 2.75; if (p < 1 / d) return n * p * p; if (p < 2 / d) return n * (p -= 1.5 / d) * p + 0.75; if (p < 2.5 / d) return n * (p -= 2.25 / d) * p + 0.9375; return n * (p -= 2.625 / d) * p + 0.984375; };
  function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
  function el(tag, cls, parent, style, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (style) e.style.cssText = style;
    if (html != null) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  }
  const set = (e, o, tr) => { e.style.opacity = o; if (tr != null) e.style.transform = tr; };
  // Harf harf beliren başlık (kelimeler bölünmez)
  function letters(parent, text) {
    let n = 0;
    // "|" satır sonu demektir
    parent.innerHTML = text.split("|").map((line) => line.split(" ").map((w) => `<span class="w">${[...w].map((c) => `<span data-i="${n++}">${c}</span>`).join("")}</span>`).join(" ")).join("<br>");
    return [...parent.querySelectorAll("[data-i]")];
  }
  function popLetters(spans, lt, start, step = 0.03) {
    spans.forEach((s, i) => {
      const p = prog(lt, start + i * step, start + i * step + 0.45);
      s.style.opacity = clamp(p * 2);
      s.style.transform = `translateY(${(1 - backOut(p)) * 50}%) scale(${0.4 + 0.6 * backOut(p)})`;
    });
  }

  /* ---------------- Karakterler ---------------- */
  const rigs = [];
  function rig(who, parent, css) {
    const box = el("div", "rigbox", parent, css);
    const svg = window.Rig.create(who);
    clearTimeout(svg._blinkT); // göz kırpma zamana bağlı yapılır
    box.appendChild(svg);
    const r = { box, svg, seed: rigs.length * 1.37 };
    rigs.push(r);
    return r;
  }
  const mood = (r, s, on) => window.Rig.mood(r.svg, s, !!on);
  function blinkAll(t) {
    rigs.forEach((r) => { const ph = (t + r.seed) % 3.9; mood(r, "blink", ph < 0.14 && !r.svg.classList.contains("is-happy")); });
  }

  /* ---------------- Objeler ---------------- */
  const BOWL = (fill, top) => `<svg viewBox="0 0 120 70"><path d="M8 22 L112 22 L100 64 L20 64 Z" fill="${fill}" stroke="#2d2433" stroke-width="5" stroke-linejoin="round"/><ellipse cx="60" cy="22" rx="52" ry="10" fill="#5d4a42" stroke="#2d2433" stroke-width="5"/>${top}</svg>`;
  const KIBBLE = '<g fill="#b8743f" stroke="#2d2433" stroke-width="2.5"><circle cx="44" cy="17" r="6"/><circle cx="60" cy="13" r="6"/><circle cx="76" cy="17" r="6"/><circle cx="52" cy="21" r="5"/><circle cx="68" cy="21" r="5"/></g>';
  const WATER = '<ellipse class="wl" cx="60" cy="22" rx="46" ry="7" fill="#bfe9fb"/>';
  const HOUSE_BACK = '<svg viewBox="0 0 300 240" preserveAspectRatio="none"><path d="M30 80 L150 18 L270 80 Z" fill="#9c6a3b" stroke="#2d2433" stroke-width="7" stroke-linejoin="round"/><rect x="40" y="78" width="220" height="140" fill="#7c5230" stroke="#2d2433" stroke-width="7"/></svg>';
  const HOUSE_FRONT = '<svg viewBox="0 0 300 240" preserveAspectRatio="none"><path d="M40 78 H260 V218 H40 Z M110 218 V150 A40 40 0 0 1 190 150 V218 Z" fill="#dca267" fill-rule="evenodd" stroke="#2d2433" stroke-width="7" stroke-linejoin="round"/><path d="M110 218 Q150 196 190 218" fill="#f2c94c" stroke="#2d2433" stroke-width="4"/><path d="M20 82 L150 10 L280 82" fill="none" stroke="#2d2433" stroke-width="12" stroke-linecap="round"/><path d="M20 82 L150 10 L280 82" fill="none" stroke="#e85d75" stroke-width="6" stroke-linecap="round"/><rect x="30" y="218" width="240" height="18" rx="4" fill="#8a8f98" stroke="#2d2433" stroke-width="5"/></svg>';
  const PHONE = '<svg viewBox="0 0 120 120"><rect x="30" y="6" width="60" height="108" rx="12" fill="#2d2433"/><rect x="36" y="18" width="48" height="80" rx="5" fill="#fff8ef"/><text x="60" y="66" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-weight="800" font-size="26" fill="#e85d75">112</text></svg>';
  const HEART = (c = "#f0708a") => `<svg viewBox="0 0 100 90"><path d="M50 84 C20 62 4 44 4 26 C4 12 15 4 28 4 C38 4 46 10 50 18 C54 10 62 4 72 4 C85 4 96 12 96 26 C96 44 80 62 50 84 Z" fill="${c}" stroke="#2d2433" stroke-width="6"/></svg>`;
  const HOME_HEART = '<svg viewBox="0 0 220 230"><g stroke="#2d2433" stroke-width="7" stroke-linejoin="round"><rect x="26" y="96" width="168" height="130" rx="6" fill="#fff4e8"/><path d="M6 104 L110 10 L214 104 Z" fill="#e85d75"/><path d="M88 226 L88 168 Q110 146 132 168 L132 226 Z" fill="#f2c14e"/></g><path d="M110 70 C96 58 88 51 88 43 C88 36 93 32 99 32 C104 32 108 35 110 39 C112 35 116 32 121 32 C127 32 132 36 132 43 C132 51 124 58 110 70 Z" fill="#fff4e8"/></svg>';
  const ICONS = {
    goal1: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
    goal2: '<ellipse cx="12" cy="15.5" rx="4" ry="3.3"/><circle cx="6.5" cy="10.5" r="1.7"/><circle cx="10" cy="7" r="1.7"/><circle cx="14" cy="7" r="1.7"/><circle cx="17.5" cy="10.5" r="1.7"/>',
    goal3: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    poster: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    home: '<path d="M4 11 12 4l8 7"/><path d="M6 10v9h12v-9"/><path d="M10 19v-5h4v5"/>',
    plus: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>',
    box: '<path d="M3 9h18v11H3Z"/><path d="M3 9l3-4h12l3 4"/><path d="M9 14h6"/>',
    bowl: '<path d="M4 11h16l-1.6 6.4a2 2 0 0 1-1.9 1.6H7.5a2 2 0 0 1-1.9-1.6Z"/><path d="M8 8c0-1 1-1 1-2M12 8c0-1 1-1 1-2M16 8c0-1 1-1 1-2"/>',
    web: '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 8h18M8 21h8M12 18v3"/>'
  };
  const icon = (k) => `<svg viewBox="0 0 24 24">${ICONS[k]}</svg>`;

  // Yükselen kalpler (zamana bağlı, rastgelelik sabit tohumla)
  function hearts(parent, n, seed, area) {
    const r = rng(seed);
    const list = Array.from({ length: n }, () => {
      const h = el("div", "heart", parent, "", HEART(["#f0708a", "#ffb3c6", "#f7b733"][Math.floor(r() * 3)]));
      return { h, x: area.x + r() * area.w, y: area.y, d: 2 + r() * 1.6, o: r() * 2.5, s: 0.6 + r() * 0.8, dx: (r() - 0.5) * 8 };
    });
    return (lt) => list.forEach((q) => {
      const p = ((lt + q.o) % q.d) / q.d;
      q.h.style.left = `${q.x + Math.sin(p * 6) * q.dx * 0.3}%`;
      q.h.style.top = `${q.y - p * 30}%`;
      q.h.style.opacity = lt < 0.2 ? 0 : Math.sin(p * Math.PI);
      q.h.style.transform = `scale(${q.s})`;
    });
  }

  /* ---------------- Sahneler ---------------- */
  const scenes = [];
  const cues = [];
  function scene(a, b, opts = {}) {
    const root = el("div", "scene", stage);
    const s = { a, b, root, fadeIn: opts.fadeIn !== false, fadeOut: opts.fadeOut !== false, update: () => {} };
    scenes.push(s);
    return s;
  }
  function bg(root, color, paws = true) {
    el("div", "layer", root, `background:${color}`);
    return paws ? el("div", "pawbg", root) : null;
  }
  const drift = (paw, t) => paw && (paw.style.transform = `translate(${(t * 1.2 * U) % (18 * U)}px, ${-(t * 1.2 * U) % (18 * U)}px)`);

  // 1) Başlık
  function sTitle(a, b, opt = {}) {
    const s = scene(a, b, opt);
    const paw = bg(s.root, "radial-gradient(circle at 50% 40%, #4f3570, #2d2440 70%)");
    const kick = el("div", "kick abs", s.root, `left:0;right:0;text-align:center;top:${PORTRAIT ? 16 : 13}%`, t_("kicker"));
    const title = el("div", "title abs", s.root, `left:5%;right:5%;top:${PORTRAIT ? 21 : 20}%;font-size:${PORTRAIT ? 13 : 12}cqmin`);
    const spans = letters(title, t_("brandLines"));
    const uni = opt.uni ? el("div", "txt abs", s.root, `left:0;right:0;text-align:center;top:${PORTRAIT ? 44 : 52}%;color:var(--cream);opacity:.8;font-size:3.6cqmin`, t_("uni")) : null;
    const ground = el("div", "ground", s.root, `height:${PORTRAIT ? 16 : 17}%;background:#3b3056`);
    const row = PORTRAIT
      ? [["bonbon", 22, 30], ["kiko", 46, 30], ["pamuk", 70, 30], ["pip", 88, 20]]
      : [["bonbon", 31, 33], ["kiko", 44, 33], ["pamuk", 57, 33], ["pip", 69, 23]];
    const rs = row.map(([w, x, h]) => ({ r: rig(w, s.root, `left:${x}%;bottom:${PORTRAIT ? 9 : 8}%;height:${h}cqmin;transform:translateX(-50%)`), x }));
    rs.forEach((q, k) => cues.push({ t: a + 1.25 + k * 0.15, s: "pop" }));
    s.update = (t) => {
      const lt = t - a;
      drift(paw, t);
      set(kick, prog(lt, 0.1, 0.5), `translateY(${(1 - easeOut(prog(lt, 0.1, 0.5))) * 3 * U}px)`);
      popLetters(spans, lt, 0.3);
      if (uni) set(uni, prog(lt, 1.6, 2.1) * 0.85);
      set(ground, 1, `translateY(${(1 - easeOut(prog(lt, 0, 0.6))) * 20 * U}px)`);
      rs.forEach((q, k) => {
        const p = prog(lt, 0.75 + k * 0.15, 1.35 + k * 0.15);
        q.r.box.style.opacity = p > 0 ? 1 : 0;
        q.r.box.style.transform = `translateX(-50%) translateY(${(1 - bounce(p)) * -70 * U}px)`;
        mood(q.r, "happy", lt > 1.35 + k * 0.15 && lt < 2.6 + k * 0.15);
      });
    };
  }

  // 2) Sorun: yağmurlu gece, titreyen Pamuk
  function sProblem(a, b) {
    const s = scene(a, b);
    el("div", "layer", s.root, "background:linear-gradient(#1c2240, #3b3056)");
    const rain = el("div", "rain", s.root);
    el("div", "ground", s.root, `height:${PORTRAIT ? 14 : 16}%;background:#2a2340`);
    const pam = rig("pamuk", s.root, PORTRAIT ? "left:50%;bottom:8%;height:42cqmin;transform:translateX(-50%)" : "left:72%;bottom:9%;height:48cqmin;transform:translateX(-50%)");
    const kick = el("div", "kick abs", s.root, PORTRAIT ? "left:8%;right:8%;top:12%" : "left:7%;top:24%;width:56%", t_("probKick"));
    const txt = el("div", "big abs", s.root, PORTRAIT ? "left:8%;right:8%;top:17%;color:var(--cream);font-size:8.6cqmin" : "left:7%;top:31%;width:56%;color:var(--cream);font-size:8cqmin");
    const words = t_("prob").split(" ");
    txt.innerHTML = words.map((w) => `<span style="display:inline-block">${w}</span>`).join(" ");
    const ws = [...txt.children];
    cues.push({ t: a + 0.1, s: "whoosh" });
    s.update = (t) => {
      const lt = t - a;
      rain.style.backgroundPosition = `${-lt * 30 * U}px ${lt * 110 * U}px`;
      set(kick, prog(lt, 0.2, 0.6));
      ws.forEach((w, i) => { const p = prog(lt, 0.5 + i * 0.16, 0.9 + i * 0.16); set(w, p, `translateY(${(1 - easeOut(p)) * 2 * U}px)`); });
      mood(pam, "shiver", true);
      pam.box.style.opacity = prog(lt, 0.2, 0.7);
    };
  }

  // 3) Eylemler: her biri kendi rengi, karakteri ve objesiyle
  function sActions(a, ids, beat) {
    const s = scene(a, a + ids.length * beat);
    const backs = ids.map((id) => el("div", "layer", s.root, `background:${{ food: "#ffe6cc", water: "#dcefff", shelter: "#dfe6ff", speak: "#fde3e8", gentle: "#c2f5cb", adopt: "#efe4ff" }[id]}`));
    const groups = ids.map((id, k) => {
      const g = el("div", "layer", s.root);
      g.appendChild(backs[k]); // arka plan kendi içeriğiyle aynı katmanda: ikisi birlikte gelir
      el("div", "ground", g, `height:${PORTRAIT ? 13 : 15}%;background:rgba(45,36,51,.08)`);
      const tb = el("div", "abs", g, PORTRAIT ? "left:8%;right:8%;top:9%" : "left:7%;top:24%;width:48%");
      const pill = el("div", "pill", tb, "font-size:3.8cqmin", `${t_("step")} ${k + 1}/${ids.length}`);
      const w = el("div", "big", tb, `font-size:${PORTRAIT ? 12 : 11.5}cqmin;margin-top:2.4cqmin;color:var(--ink)`, ACT[id][L][0]);
      const sub = el("div", "txt", tb, `font-size:${PORTRAIT ? 5.6 : 5}cqmin;margin-top:2cqmin;color:var(--muted)`, ACT[id][L][1]);
      const who = { food: "bonbon", water: "pip", shelter: "pamuk", speak: "kiko", gentle: "bonbon", adopt: "bonbon" }[id];
      const cx = PORTRAIT ? 62 : 74;
      const pos = { x: cx, bottom: PORTRAIT ? 9 : 10, h: who === "pip" ? (PORTRAIT ? 44 : 36) : (PORTRAIT ? 62 : 50) };
      const extra = { id, g, pill, w, sub };
      if (id === "shelter") {
        extra.back = el("div", "abs prop", g, `left:${PORTRAIT ? 36 : 60}%;bottom:${PORTRAIT ? 8 : 8}%;width:${PORTRAIT ? 58 : 34}cqmin;height:${PORTRAIT ? 48 : 29}cqmin`, HOUSE_BACK);
        extra.flakes = Array.from({ length: 26 }, (_, i) => { const r = rng(90 + i); return { f: el("div", "flake", g), x: r() * 100, sp: 6 + r() * 8, o: r() * 100 }; });
      }
      extra.r = rig(who, g, `left:${pos.x}%;bottom:${pos.bottom}%;height:${pos.h}cqmin;transform:translateX(-50%)`);
      extra.pos = pos;
      if (id === "food" || id === "water") {
        extra.prop = el("div", "abs prop", g, `left:${PORTRAIT ? 10 : 48}%;bottom:${PORTRAIT ? 9 : 10}%;width:${PORTRAIT ? 34 : 22}cqmin`, BOWL(id === "food" ? "#e85d75" : "#4fa9dc", id === "food" ? KIBBLE : WATER));
      }
      if (id === "shelter") extra.front = el("div", "abs prop", g, `left:${PORTRAIT ? 36 : 60}%;bottom:${PORTRAIT ? 8 : 8}%;width:${PORTRAIT ? 58 : 34}cqmin;height:${PORTRAIT ? 48 : 29}cqmin`, HOUSE_FRONT);
      if (id === "speak") extra.prop = el("div", "abs prop", g, `left:${PORTRAIT ? 10 : 50}%;bottom:${PORTRAIT ? 16 : 18}%;width:${PORTRAIT ? 30 : 18}cqmin`, PHONE);
      if (id === "gentle") extra.prop = el("div", "abs prop", g, `left:${PORTRAIT ? 12 : 52}%;bottom:${PORTRAIT ? 34 : 42}%;width:${PORTRAIT ? 24 : 14}cqmin`, HEART());
      if (id === "adopt") extra.prop = el("div", "abs prop", g, `left:${PORTRAIT ? 6 : 46}%;bottom:${PORTRAIT ? 8 : 9}%;width:${PORTRAIT ? 40 : 28}cqmin`, HOME_HEART);
      extra.hearts = hearts(g, 5, 300 + k, { x: pos.x - 8, y: PORTRAIT ? 62 : 48, w: 16 });
      return extra;
    });
    ids.forEach((_, k) => cues.push({ t: a + k * beat, s: "whoosh" }, { t: a + k * beat + beat * 0.55, s: "chime" }));
    s.update = (t) => {
      const lt = t - a;
      const k = clamp(Math.floor(lt / beat), 0, ids.length - 1);
      groups.forEach((G, i) => {
        const gl = lt - i * beat;
        // Yeni sahne (arka planı ve içeriğiyle) bir öncekinin üzerinden soldan sağa silinerek gelir;
        // önceki sahne üstü tamamen kapanana kadar görünür kalır, arada boş an olmaz.
        const last = i === ids.length - 1;
        const vis = gl > -0.45 && (last ? gl < beat : gl < beat + 0.1);
        G.g.style.visibility = vis ? "visible" : "hidden";
        if (!vis) return;
        const wipe = i === 0 ? easeOut(prog(gl, -0.45, 0)) : easeInOut(prog(gl, -0.45, 0.05));
        G.g.style.clipPath = wipe >= 1 ? "none" : `inset(0 0 0 ${(1 - wipe) * 100}%)`;
        G.g.style.transform = "";
        set(G.pill, prog(gl, -0.05, 0.2));
        set(G.w, prog(gl, 0, 0.3), `translateY(${(1 - easeOut(prog(gl, 0, 0.3))) * 3 * U}px)`);
        set(G.sub, prog(gl, 0.15, 0.45));
        const r = G.r;
        if (G.id === "food" || G.id === "water") {
          const p = prog(gl, 0.25, 0.7);
          set(G.prop, p > 0 ? 1 : 0, `translateY(${(1 - bounce(p)) * -30 * U}px)`);
          if (G.id === "water") { const wl = G.prop.querySelector(".wl"); wl.style.opacity = prog(gl, 0.7, 1.1); }
          mood(r, "eat", gl > 0.8 && gl < beat * 0.6);
          mood(r, "happy", gl > beat * 0.6);
        }
        if (G.id === "shelter") {
          const p = backOut(prog(gl, 0.25, 0.7));
          [G.back, G.front].forEach((e) => set(e, prog(gl, 0.25, 0.4), `scale(${0.6 + 0.4 * p})`));
          // Pamuk evin solundan başlar, evin ortasına yürür (ev: sol kenar + genişliğin yarısı)
          const m = easeInOut(prog(gl, beat * 0.4, beat * 0.62));
          const houseLeft = PORTRAIT ? 36 : 60, houseW = PORTRAIT ? 58 : 34;
          const houseX = houseLeft + (houseW * U / W) * 50;
          const startX = PORTRAIT ? 20 : 44;
          r.box.style.left = `${startX + (houseX - startX) * m}%`;
          r.box.style.bottom = `${(PORTRAIT ? 9 : 10) + m * (PORTRAIT ? 3 : 4)}%`;
          r.box.style.height = `${(PORTRAIT ? 56 : 50) - m * (PORTRAIT ? 20 : 20)}cqmin`;
          mood(r, "shiver", gl < beat * 0.4);
          mood(r, "sleep", gl > beat * 0.65);
          G.flakes.forEach((q) => { const y = ((gl * q.sp + q.o) % 100); q.f.style.left = `${q.x}%`; q.f.style.top = `${y}%`; });
        }
        if (G.id === "speak") {
          set(G.prop, prog(gl, 0.25, 0.45), `rotate(${Math.sin(gl * 30) * 8 * (gl < beat * 0.55 ? 1 : 0)}deg) scale(${backOut(prog(gl, 0.25, 0.6))})`);
          mood(r, "sad", gl > 0.1 && gl < beat * 0.45);
          mood(r, "happy", gl > beat * 0.55);
        }
        if (G.id === "gentle" || G.id === "adopt") {
          set(G.prop, prog(gl, 0.3, 0.5), `scale(${backOut(prog(gl, 0.3, 0.7)) * (1 + Math.sin(gl * 6) * 0.04)})`);
          mood(r, "happy", gl > 0.6);
        }
        G.hearts(gl > beat * 0.6 ? gl - beat * 0.6 : -1);
      });
    };
  }

  // 4) Mesaj: hep birlikte
  function sMessage(a, b) {
    const s = scene(a, b);
    const paw = bg(s.root, "radial-gradient(circle at 50% 40%, #4f3570, #2d2440 70%)");
    const txt = el("div", "big abs", s.root, `left:6%;right:6%;top:${PORTRAIT ? 20 : 15}%;text-align:center;color:var(--cream);font-size:${PORTRAIT ? 12 : 10.5}cqmin`);
    const spans = letters(txt, t_("msg"));
    el("div", "ground", s.root, `height:${PORTRAIT ? 16 : 18}%;background:#3b3056`);
    const row = PORTRAIT ? [["bonbon", 22], ["kiko", 46], ["pamuk", 70], ["pip", 88]] : [["bonbon", 30], ["kiko", 44], ["pamuk", 58], ["pip", 71]];
    const rs = row.map(([w, x]) => rig(w, s.root, `left:${x}%;bottom:${PORTRAIT ? 10 : 9}%;height:${w === "pip" ? 24 : 34}cqmin;transform:translateX(-50%)`));
    const hu = hearts(s.root, 12, 77, { x: 20, y: PORTRAIT ? 70 : 62, w: 60 });
    cues.push({ t: a + 0.2, s: "whoosh" }, { t: a + 0.9, s: "success" });
    s.update = (t) => {
      const lt = t - a;
      drift(paw, t);
      popLetters(spans, lt, 0.2, 0.035);
      rs.forEach((r, k) => { const ph = (lt - 0.6 - k * 0.25) % 1.4; mood(r, "happy", lt > 0.6 + k * 0.25 && ph < 1.2); });
      hu(lt - 0.8);
    };
  }

  // 5) Çağrı: QR ve adres
  function sCTA(a, b, opt = {}) {
    const s = scene(a, b, opt);
    const paw = bg(s.root, "radial-gradient(circle at 50% 50%, #4f3570, #2d2440 70%)");
    const head = el("div", "big abs", s.root, PORTRAIT ? "left:6%;right:6%;top:9%;text-align:center;color:var(--cream);font-size:9cqmin" : "left:46%;right:5%;top:22%;color:var(--cream);font-size:9cqmin", opt.thanks ? t_("thanks") : t_("cta"));
    const qr = el("div", "qrbox", s.root, PORTRAIT ? "left:50%;top:27%;width:56cqmin;height:56cqmin;margin-left:-28cqmin" : "left:13%;top:20%;width:56cqmin;height:56cqmin", '<img src="assets/qr-home.svg" alt="">');
    const url = el("div", "big abs", s.root, PORTRAIT ? "left:0;right:0;top:61%;text-align:center;color:var(--honey);font-size:4.8cqmin" : "left:46%;top:49%;color:var(--honey);font-size:4.6cqmin", "littlepawsbighearts.vercel.app");
    const zones = el("div", "abs", s.root, PORTRAIT ? "left:0;right:0;top:66%;text-align:center" : "left:46%;top:57%", `<span class="pill" style="font-size:3.6cqmin">${t_("zones")}</span>`);
    const credit = el("div", "txt abs", s.root, PORTRAIT ? "left:6%;right:6%;top:72%;text-align:center;color:var(--cream);opacity:.75;font-size:3cqmin" : "left:46%;right:27%;top:66%;color:var(--cream);opacity:.75;font-size:2.8cqmin", `${t_("uni")}<br>${TEAM.join(" · ")}`);
    const rs = (PORTRAIT ? [["bonbon", 34], ["kiko", 66]] : [["bonbon", 82], ["kiko", 93]]).map(([w, x]) => rig(w, s.root, `left:${x}%;bottom:${PORTRAIT ? 2 : 3}%;height:${PORTRAIT ? 24 : 26}cqmin;transform:translateX(-50%)`));
    cues.push({ t: a + 0.15, s: "whoosh" }, { t: a + 0.7, s: "pop" });
    s.update = (t) => {
      const lt = t - a;
      drift(paw, t);
      set(head, prog(lt, 0.1, 0.45), `translateY(${(1 - easeOut(prog(lt, 0.1, 0.45))) * 3 * U}px)`);
      set(qr, prog(lt, 0.3, 0.5), `scale(${backOut(prog(lt, 0.3, 0.8))})`);
      set(url, prog(lt, 0.7, 1));
      set(zones, prog(lt, 0.9, 1.2));
      set(credit, prog(lt, 1.1, 1.5) * 0.8);
      rs.forEach((r, k) => { r.box.style.opacity = prog(lt, 0.5 + k * 0.15, 0.8 + k * 0.15); mood(r, "happy", ((lt + k * 0.7) % 2.6) < 1.2 && lt > 0.8); });
    };
  }

  // Sunum sahneleri ---------------------------------------------
  function heading(root, text) { return el("div", "big abs", root, "left:7%;top:9%;color:var(--cream);font-size:9cqmin", text); }
  function sGoal(a, b) {
    const s = scene(a, b);
    const paw = bg(s.root, "#2d2440");
    const hd = heading(s.root, t_("goal"));
    const cards = TX.goals[L].map((g, i) => el("div", "card", s.root, `left:7%;top:${29 + i * 21}%;width:58%;font-size:1.15em`, `<span class="ic" style="background:${["#fde3e8", "#c2f5cb", "#fff1b8"][i]}">${icon("goal" + (i + 1))}</span><b>${g}</b>`));
    const r1 = rig("kiko", s.root, "left:76%;bottom:10%;height:46cqmin;transform:translateX(-50%)");
    const r2 = rig("bonbon", s.root, "left:89%;bottom:10%;height:46cqmin;transform:translateX(-50%)");
    el("div", "ground", s.root, "height:12%;background:#3b3056;z-index:-1");
    cards.forEach((_, i) => cues.push({ t: a + 0.8 + i * 0.6, s: "pop" }));
    s.update = (t) => {
      const lt = t - a;
      drift(paw, t);
      set(hd, prog(lt, 0.1, 0.4));
      cards.forEach((c, i) => { const p = prog(lt, 0.8 + i * 0.6, 1.3 + i * 0.6); set(c, p, `translateX(${(1 - easeOut(p)) * -6 * U}px)`); });
      mood(r1, "happy", ((lt) % 3) < 1.1 && lt > 1); mood(r2, "happy", ((lt + 1.4) % 3) < 1.1 && lt > 1);
    };
  }
  function sActivities(a, b) {
    const s = scene(a, b);
    const paw = bg(s.root, "#2d2440");
    const hd = heading(s.root, t_("acts"));
    const ics = ["bowl", "home", "plus", "goal1", "goal2"], cols = ["#ffe6cc", "#dcefff", "#fff1b8", "#fde3e8", "#c2f5cb"];
    const cards = TX.actsList[L].map((g, i) => el("div", "card", s.root, `left:${7 + (i % 2) * 37}%;top:${28 + Math.floor(i / 2) * 21}%;width:35%`, `<span class="ic" style="background:${cols[i]}">${icon(ics[i])}</span><b>${g}</b>`));
    const r = rig("pamuk", s.root, "left:87%;bottom:8%;height:50cqmin;transform:translateX(-50%)");
    cards.forEach((_, i) => cues.push({ t: a + 0.7 + i * 0.5, s: "pop" }));
    s.update = (t) => {
      const lt = t - a;
      drift(paw, t);
      set(hd, prog(lt, 0.1, 0.4));
      cards.forEach((c, i) => { const p = prog(lt, 0.7 + i * 0.5, 1.1 + i * 0.5); set(c, p, `scale(${0.8 + 0.2 * backOut(p)})`); });
      mood(r, "happy", ((lt) % 2.8) < 1.1 && lt > 1.5);
    };
  }
  function sSite(a, b) {
    const s = scene(a, b);
    const paw = bg(s.root, "#2d2440");
    const hd = heading(s.root, t_("site"));
    const k = el("div", "shot", s.root, "left:7%;top:27%;width:42%;height:47%", `<img src="assets/shot-kids-${L}.jpg" alt="">`);
    const ad = el("div", "shot", s.root, "left:52%;top:27%;width:42%;height:47%", `<img src="assets/shot-adults-${L}.jpg" alt="">`);
    const c1 = el("div", "txt abs", s.root, "left:7%;top:78%;width:42%;color:var(--cream);font-size:3.4cqmin", t_("siteKids"));
    const c2 = el("div", "txt abs", s.root, "left:52%;top:78%;width:42%;color:var(--cream);font-size:3.4cqmin", t_("siteAdults"));
    cues.push({ t: a + 0.6, s: "whoosh" }, { t: a + 1.4, s: "whoosh" });
    s.update = (t) => {
      const lt = t - a;
      drift(paw, t);
      set(hd, prog(lt, 0.1, 0.4));
      const p1 = easeOut(prog(lt, 0.6, 1.2)), p2 = easeOut(prog(lt, 1.4, 2));
      set(k, p1, `translateY(${(1 - p1) * 10 * U}px) rotate(${(1 - p1) * -3}deg)`);
      set(ad, p2, `translateY(${(1 - p2) * 10 * U}px) rotate(${(1 - p2) * 3}deg)`);
      set(c1, prog(lt, 1.2, 1.6)); set(c2, prog(lt, 2, 2.4));
      // ekran görüntüleri içinde yavaş kaydırma
      k.querySelector("img").style.transform = `scale(1.04) translateY(${-prog(lt, 2.5, 7.5) * 3}%)`;
      ad.querySelector("img").style.objectPosition = `50% ${prog(lt, 2.5, 7.5) * 40}%`;
    };
  }
  function sTeam(a, b) {
    const s = scene(a, b);
    const paw = bg(s.root, "#2d2440");
    const hd = heading(s.root, t_("team"));
    const row = el("div", "abs", s.root, "left:7%;right:7%;top:36%;display:flex;flex-wrap:wrap;gap:3cqmin");
    const pills = TEAM.map((n, i) => el("div", "", row, "", `<span class="pill" style="font-size:4.4cqmin;background:${["#fde3e8", "#c2f5cb", "#fff1b8", "#dcefff", "#efe4ff", "#ffe6cc"][i]}">${n}</span>`));
    const par = el("div", "txt abs", s.root, "left:7%;top:58%;color:var(--cream);opacity:.8;font-size:3.6cqmin", t_("partners"));
    pills.forEach((_, i) => cues.push({ t: a + 0.6 + i * 0.3, s: "pop" }));
    s.update = (t) => {
      const lt = t - a;
      drift(paw, t);
      set(hd, prog(lt, 0.1, 0.4));
      pills.forEach((pl, i) => { const p = prog(lt, 0.6 + i * 0.3, 1 + i * 0.3); set(pl, p, `scale(${backOut(p)})`); });
      set(par, prog(lt, 1.8, 2.2) * 0.85);
    };
  }
  function sNumbers(a, b) {
    const s = scene(a, b);
    const paw = bg(s.root, "#2d2440");
    const hd = el("div", "big abs", s.root, "left:7%;right:7%;top:14%;text-align:center;color:var(--cream);font-size:8cqmin", t_("numbers"));
    const boxes = [["112", t_("emergency")], ["153", t_("beyaz")]].map(([n, l], i) => el("div", "abs", s.root, `left:${14 + i * 38}%;top:31%;width:34%;padding:4cqmin 5cqmin;border-radius:4cqmin;background:${i ? "#3b3056" : "#e85d75"};color:var(--cream)`, `<div class="txt" style="font-size:3.6cqmin;opacity:.85">${l}</div><div class="big" style="font-size:22cqmin;line-height:1">${n}</div>`));
    const r = rig("kiko", s.root, "left:50%;bottom:3%;height:22cqmin;transform:translateX(-50%)");
    s.update = (t) => {
      const lt = t - a;
      drift(paw, t);
      set(hd, prog(lt, 0.1, 0.4));
      boxes.forEach((bx, i) => { const p = prog(lt, 0.5 + i * 0.3, 0.9 + i * 0.3); set(bx, p, `scale(${backOut(p)})`); });
      mood(r, "happy", (lt % 2.4) < 1 && lt > 1);
    };
  }

  /* ---------------- Senaryolar ---------------- */
  let DURATION;
  if (MODE === "promo") {
    sTitle(0, 3.4, { fadeIn: false });
    sProblem(3.2, 7.8);
    sActions(7.6, ["food", "water", "shelter", "speak"], 2.3);
    sMessage(16.6, 20.8);
    sCTA(20.6, 25, { fadeOut: false });
    DURATION = 25;
  } else if (MODE === "deck") {
    sTitle(0, 4.6, { fadeIn: false, uni: true });
    sGoal(4.4, 11.4);
    sActivities(11.2, 19.2);
    sSite(19, 27.4);
    sTeam(27.2, 33.4);
    sCTA(33.2, 39, { thanks: true, fadeOut: false });
    DURATION = 39;
  } else {
    sTitle(0, 6.2, { uni: true });
    sActions(6, ["food", "water", "shelter", "gentle", "speak", "adopt"], 3);
    sNumbers(23.8, 29.2);
    sCTA(29, 36);
    DURATION = 36;
  }
  cues.push({ t: 0, s: "music" });

  /* ---------------- Oynatma ---------------- */
  const birth = new WeakMap();
  function render(t) {
    scenes.forEach((s) => {
      const fi = s.fadeIn ? prog(t, s.a, s.a + 0.4) : (t >= s.a ? 1 : 0);
      const fo = s.fadeOut ? 1 - prog(t, s.b - 0.4, s.b) : (t <= s.b ? 1 : 0);
      const o = Math.min(fi, fo);
      s.root.style.visibility = o > 0 ? "visible" : "hidden";
      s.root.style.opacity = o;
      if (o > 0) s.update(t);
    });
    blinkAll(t);
  }
  // Video için: karakterlerin CSS animasyonlarını da t'ye bağla
  function syncCSS(t) {
    document.getAnimations().forEach((an) => {
      if (!birth.has(an)) birth.set(an, t);
      an.pause();
      an.currentTime = Math.max(0, (t - birth.get(an)) * 1000);
    });
  }

  window.FILM = {
    duration: DURATION, cues, width: W, height: H, mode: MODE, lang: L,
    setTime(t) { render(t); syncCSS(t); },
    ready: () => document.fonts.ready.then(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))))
  };

  if (!RENDER) {
    // Canlı oynatma: sahneyi pencereye sığdır; döngü modu sürekli döner, diğerleri sonda durur (tıklayınca baştan)
    const fit = () => { const s = Math.min(innerWidth / W, innerHeight / H); stage.style.transform = `scale(${s})`; };
    fit(); addEventListener("resize", fit);
    let t0 = null;
    const loop = (now) => {
      if (t0 === null) t0 = now;
      let t = (now - t0) / 1000;
      if (MODE === "loop") t %= DURATION; else t = Math.min(t, DURATION);
      render(t);
      requestAnimationFrame(loop);
    };
    window.FILM.ready().then(() => requestAnimationFrame(loop));
    addEventListener("click", () => { t0 = null; });
  }
})();
