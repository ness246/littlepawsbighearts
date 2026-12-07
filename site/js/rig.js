/* Karakter rig'leri: vektör çizimi parçalara (kafa, kuyruk, kanat) bölüp canlandırır.
   Rig.create("kiko") bir <svg> döndürür; Rig.act(el, "happy") ile tepki verdirilir. */
(function () {
  const DATA = window.RIG_DATA;
  const pts = (arr) => arr.map((p) => p.join(",")).join(" ");
  const NS = "http://www.w3.org/2000/svg";

  // Ortak tanımlar (çizim + kırpma maskeleri) belgeye bir kez eklenir
  function installDefs() {
    let defs = "";
    for (const [name, r] of Object.entries(DATA)) {
      defs += `<g id="rig-${name}-art">${r.art}</g>`;
      const cut = [];
      if (r.head) {
        defs += `<clipPath id="rig-${name}-head"><polygon points="${pts(r.head)}"/></clipPath>`;
        cut.push(`<polygon points="${pts(r.head)}" fill="#000"/>`);
      }
      if (r.tail) {
        defs += `<clipPath id="rig-${name}-tail"><polygon points="${pts(r.tail)}"/></clipPath>`;
        cut.push(`<polygon points="${pts(r.tail)}" fill="#000"/>`);
      }
      for (const k of ["wingL", "wingR", "crest"]) {
        if (!r[k]) continue;
        defs += `<clipPath id="rig-${name}-${k}"><polygon points="${pts(r[k])}"/></clipPath>`;
        cut.push(`<polygon points="${pts(r[k])}" fill="#000"/>`);
      }
      // Gövde: parçaların çıkarıldığı hâli. Boyun şeridi gövdede kalır ki kafa dönünce boşluk görünmesin.
      const keep = r.neckKeep
        ? `<rect x="${r.neckKeep[0]}" y="${r.neckKeep[1]}" width="${r.neckKeep[2] - r.neckKeep[0]}" height="${r.neckKeep[3] - r.neckKeep[1]}" fill="#fff"/>`
        : "";
      defs += `<mask id="rig-${name}-body" maskUnits="userSpaceOnUse" x="0" y="0" width="${r.w}" height="${r.h}">
        <rect width="${r.w}" height="${r.h}" fill="#fff"/>${cut.join("")}${keep}</mask>`;
    }
    const holder = document.createElement("div");
    holder.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${defs}</defs></svg>`;
    document.body.prepend(holder.firstChild);
  }

  const origin = (p) => `transform-origin:${p[0]}px ${p[1]}px`;

  function faceOverlays(r) {
    let s = "";
    r.eyes.forEach((e, i) => {
      const rx = e.w / 2 + 7, ry = e.h / 2 + 7;
      // göz kırpma kapağı (yukarıdan aşağı iner)
      s += `<g class="lid" style="transform-origin:${e.x}px ${e.y - ry}px">
        <ellipse cx="${e.x}" cy="${e.y}" rx="${rx}" ry="${ry}" fill="${e.lid}"/>
        <path d="M${e.x - e.w / 2} ${e.y + 4} Q${e.x} ${e.y + e.h / 3 + 4} ${e.x + e.w / 2} ${e.y + 4}" fill="none" stroke="#2d1f2c" stroke-width="8" stroke-linecap="round"/>
      </g>`;
      // mutlu gözler (^ ^)
      s += `<g class="happy-eye">
        <ellipse cx="${e.x}" cy="${e.y}" rx="${rx}" ry="${ry}" fill="${e.lid}"/>
        <path d="M${e.x - e.w / 2} ${e.y + 8} Q${e.x} ${e.y - e.h / 2} ${e.x + e.w / 2} ${e.y + 8}" fill="none" stroke="#2d1f2c" stroke-width="9" stroke-linecap="round"/>
      </g>`;
      // gözyaşı
      if (i === 0) s += `<path class="tear" d="M${e.x - e.w / 2} ${e.y + e.h / 2} q-10 22 0 30 q10 -8 0 -30z" fill="#7cc8f2" stroke="#2d1f2c" stroke-width="4"/>`;
    });
    const [mx, my, mw] = r.mouth;
    s += `<g class="mouth" style="transform-origin:${mx}px ${my}px">
      <ellipse cx="${mx}" cy="${my}" rx="${mw / 2}" ry="${mw / 2.3}" fill="#4a2232" stroke="#2d1f2c" stroke-width="6"/>
      <ellipse cx="${mx}" cy="${my + mw / 5}" rx="${mw / 3.2}" ry="${mw / 6}" fill="#f28da0"/>
    </g>`;
    return s;
  }

  function create(name, opts = {}) {
    const r = DATA[name];
    const use = (clip) => `<use href="#rig-${name}-art"${clip ? ` clip-path="url(#rig-${name}-${clip})"` : ""}/>`;
    let inner = "";
    if (r.tail) inner += `<g class="part tail" style="${origin(r.tailPivot)}">${use("tail")}</g>`;
    if (r.wingL) inner += `<g class="part wing wingL" style="${origin(r.wingLPivot)}">${use("wingL")}</g>`;
    if (r.wingR) inner += `<g class="part wing wingR" style="${origin(r.wingRPivot)}">${use("wingR")}</g>`;
    if (r.filler) {
      // Kanatlar oynayınca altındaki boşluğu gövde renginde bir dolgu kapatır
      const [cx, cy, rx, ry, fill] = r.filler;
      inner += `<ellipse class="filler" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="#2d1f2c" stroke-width="12"/>`;
    }
    inner += `<g class="part body"><use href="#rig-${name}-art" mask="url(#rig-${name}-body)"/></g>`;
    if (r.crest) inner += `<g class="part crest" style="${origin(r.crestPivot)}">${use("crest")}</g>`;
    if (r.head) {
      inner += `<g class="part head" style="${origin(r.headPivot)}">${use("head")}${faceOverlays(r)}</g>`;
    } else {
      inner += `<g class="part head nohead" style="transform-origin:${r.w / 2}px ${r.h * 0.75}px">${faceOverlays(r)}</g>`;
    }
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", `0 0 ${r.w} ${r.h}`);
    svg.setAttribute("class", `rig rig-${name} ${opts.cls || ""}`);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", name[0].toUpperCase() + name.slice(1));
    svg.dataset.who = name;
    svg.style.aspectRatio = `${r.w} / ${r.h}`;
    svg.innerHTML = `<g class="rig-root" style="transform-origin:${r.w / 2}px ${r.h}px">${inner}</g>`;
    // Rastgele aralıklarla göz kırp
    const blink = () => {
      if (!svg.isConnected) return;
      act(svg, "blink", 160);
      svg._blinkT = setTimeout(blink, 2200 + Math.random() * 3800);
    };
    svg._blinkT = setTimeout(blink, 800 + Math.random() * 3000);
    // Her rig farklı fazda nefes alsın
    svg.style.setProperty("--phase", `${-Math.random() * 4}s`);
    return svg;
  }

  const timers = new WeakMap();
  // Geçici durum: "happy", "sad", "talk", "eat", "blink", "wave"...
  function act(svg, state, ms = 1400) {
    if (!svg) return;
    const cls = `is-${state}`;
    svg.classList.remove(cls);
    void svg.getBoundingClientRect();
    svg.classList.add(cls);
    const map = timers.get(svg) || {};
    clearTimeout(map[state]);
    if (ms > 0) map[state] = setTimeout(() => svg.classList.remove(cls), ms);
    timers.set(svg, map);
  }
  // Kalıcı durum (ör. titreme, uyuma) aç/kapat
  function mood(svg, state, on) { svg.classList.toggle(`is-${state}`, on); }

  // Karakter konuşuyormuş gibi ağzını oynat (ses yok; metin balonda görünür)
  function talk(svg, text, opts = {}) {
    if (!svg) return;
    mood(svg, "talk", true);
    setTimeout(() => { mood(svg, "talk", false); opts.onend && opts.onend(); }, Math.min(2600, 500 + text.length * 40));
  }

  installDefs();
  window.Rig = { create, act, mood, talk, DATA };
})();
