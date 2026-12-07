/* Pati Pasaportu: gerçek eylemler damga olarak basılır, isimli rozet PNG olarak indirilir. */
(function () {
  const T = {
    ppKicker: { en: "Paw Passport", tr: "Pati Pasaportu" },
    ppTitle: { en: "Collect a stamp for every real action", tr: "Her gerçek adım için bir damga topla" },
    ppLead: {
      en: "Tick what you have actually done. Each action stamps your passport, and you can download your badge to share.",
      tr: "Gerçekten yaptıklarını işaretle. Her adım pasaportuna bir damga basar; rozetini indirip paylaşabilirsin."
    },
    ppNameLabel: { en: "Your name on the passport", tr: "Pasaportta yazacak adın" },
    ppNamePh: { en: "e.g. Tuğçe", tr: "ör. Tuğçe" },
    ppDownload: { en: "Download my badge", tr: "Rozetimi indir" },
    ppNote: { en: "Be honest: stamps only count for things you really did. Your passport stays in this browser.", tr: "Dürüst ol: damgalar yalnızca gerçekten yaptıkların için geçerli. Pasaportun bu tarayıcıda saklanır." },
    ppNeedStamp: { en: "Collect at least one stamp first.", tr: "Önce en az bir damga topla." },
    passport: { en: "PAW PASSPORT", tr: "PATİ PASAPORTU" },
    holder: { en: "Holder", tr: "Sahibi" },
    level: { en: "Level", tr: "Seviye" },
    issued: { en: "Issued", tr: "Tarih" },
    stamps: { en: "Stamps", tr: "Damgalar" },
    noName: { en: "Your name", tr: "Adın" },
    levels: {
      en: ["Empty passport", "Paw Friend in training", "Paw Friend", "Paw Hero"],
      tr: ["Boş pasaport", "Pati Dostu adayı", "Pati Dostu", "Pati Kahramanı"]
    }
  };
  const ACTIONS = [
    { id: "feed", color: "#e85d75", d: "M4 11h16l-1.6 6.4a2 2 0 0 1-1.9 1.6H7.5a2 2 0 0 1-1.9-1.6Z M8 8c0-1 1-1 1-2 M12 8c0-1 1-1 1-2 M16 8c0-1 1-1 1-2",
      a: { en: "I fed a street animal", tr: "Bir sokak hayvanını besledim" }, s: { en: "FED A FRIEND", tr: "MAMA VERDİ" } },
    { id: "water", color: "#3f8fd0", d: "M12 3c-4 5-6 8-6 11a6 6 0 0 0 12 0c0-3-2-6-6-11Z",
      a: { en: "I put out fresh water", tr: "Temiz su koydum" }, s: { en: "FRESH WATER", tr: "TEMİZ SU" } },
    { id: "house", color: "#c98a1e", d: "M4 11 12 4l8 7 M6 10v9h12v-9 M10 19v-4a2 2 0 0 1 4 0v4",
      a: { en: "I built, or helped build, a cat or bird house", tr: "Kedi ya da kuş evi yaptım veya yapımına yardım ettim" }, s: { en: "BUILT A HOME", tr: "YUVA YAPTI" } },
    { id: "shelter", color: "#2e8a57", d: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z",
      a: { en: "I visited or volunteered at a shelter", tr: "Bir barınağı ziyaret ettim ya da gönüllü oldum" }, s: { en: "SHELTER", tr: "BARINAK" } },
    { id: "report", color: "#5b3f8c", d: "M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z M11 18h2",
      a: { en: "I saved the reporting numbers, or reported cruelty", tr: "Bildirim numaralarını kaydettim ya da bir şiddeti bildirdim" }, s: { en: "SPOKE UP", tr: "SESİNİ ÇIKARDI" } },
    { id: "share", color: "#d0532f", d: "M4 5h16v11H9l-5 4Z M8 9h8 M8 12h5",
      a: { en: "I told a friend about animal welfare", tr: "Bir arkadaşıma hayvan refahını anlattım" }, s: { en: "SPREAD THE WORD", tr: "HABER VERDİ" } }
  ];
  const ROT = [-8, 6, -4, 9, -10, 5]; // damgaların eğikliği

  let state = { done: [], name: "" };
  try { state = Object.assign(state, JSON.parse(localStorage.getItem("lpbh-passport") || "{}")); } catch (e) {}
  const save = () => { try { localStorage.setItem("lpbh-passport", JSON.stringify(state)); } catch (e) {} };
  const $ = (id) => document.getElementById(id);
  if (!$("ppBook")) return;
  const lang = () => window.LPBH_LANG || "en";
  const levelIdx = () => { const n = state.done.length; return n === 0 ? 0 : n <= 2 ? 1 : n <= 5 ? 2 : 3; };
  const today = () => new Date().toLocaleDateString(lang() === "tr" ? "tr-TR" : "en-GB", { day: "numeric", month: "long", year: "numeric" });

  const stampSVG = (a, L) => `<svg viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" stroke-width="5"/>
      <circle cx="60" cy="60" r="44" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4"/>
      <g transform="translate(36 20) scale(2)" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${a.d}"/></g>
      <path id="arc-${a.id}" d="M22 64 A38 38 0 0 0 98 64" fill="none"/>
      <text font-family="Bricolage Grotesque, sans-serif" font-weight="800" font-size="11" letter-spacing="1" fill="currentColor"><textPath href="#arc-${a.id}" startOffset="50%" text-anchor="middle">${a.s[L]}</textPath></text>
    </svg>`;

  let rig = null;
  function renderBook(animateId) {
    const L = lang();
    const lv = T.levels[L][levelIdx()];
    $("ppBook").innerHTML = `
      <div class="pp-page pp-left">
        <p class="pp-head">${T.passport[L]}</p>
        <div class="pp-photo"></div>
        <dl>
          <div><dt>${T.holder[L]}</dt><dd class="pp-holder">${escapeHTML(state.name) || `<span class="muted">${T.noName[L]}</span>`}</dd></div>
          <div><dt>${T.level[L]}</dt><dd>${lv}</dd></div>
          <div><dt>${T.issued[L]}</dt><dd>${today()}</dd></div>
        </dl>
        <p class="pp-mrz" aria-hidden="true">P&lt;IAU&lt;LITTLE&lt;PAWS&lt;&lt;BIG&lt;HEARTS&lt;&lt;&lt;${state.done.length}/6</p>
      </div>
      <div class="pp-page pp-right">
        <p class="pp-head">${T.stamps[L]} · ${state.done.length}/6</p>
        <div class="pp-stamps">${ACTIONS.map((a, i) => state.done.includes(a.id)
          ? `<span class="pp-stamp on${animateId === a.id ? " thunk" : ""}" style="color:${a.color};--r:${ROT[i]}deg">${stampSVG(a, L)}</span>`
          : `<span class="pp-stamp" aria-hidden="true"></span>`).join("")}</div>
      </div>`;
    // Pasaport fotoğrafı: seviyeye göre karakter
    const who = ["pip", "pamuk", "bonbon", "kiko"][levelIdx()];
    if (window.Rig) {
      rig = window.Rig.create(who, { cls: "pp-rig" });
      $("ppBook").querySelector(".pp-photo").appendChild(rig);
      if (animateId) setTimeout(() => window.Rig.act(rig, "happy", 1300), 250);
    }
  }
  function render() {
    const L = lang();
    document.querySelectorAll("#passport [data-t]").forEach((el) => { if (T[el.dataset.t]) el.textContent = T[el.dataset.t][L]; });
    $("ppName").placeholder = T.ppNamePh[L];
    $("ppName").value = state.name;
    $("ppActions").innerHTML = ACTIONS.map((a) =>
      `<li><label class="pp-action"><input type="checkbox" id="pp-${a.id}" data-id="${a.id}"${state.done.includes(a.id) ? " checked" : ""}><span class="pp-tick" style="--c:${a.color}"></span><span>${a.a[L]}</span></label></li>`).join("");
    renderBook();
    syncButton();
  }
  function syncButton() {
    const btn = $("ppDownload");
    btn.disabled = state.done.length === 0;
    btn.title = btn.disabled ? T.ppNeedStamp[lang()] : "";
  }
  const escapeHTML = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  $("ppActions").addEventListener("change", (e) => {
    const id = e.target.dataset.id;
    if (!id) return;
    state.done = e.target.checked ? [...state.done, id] : state.done.filter((x) => x !== id);
    save();
    renderBook(e.target.checked ? id : null);
    syncButton();
  });
  $("ppName").addEventListener("input", (e) => {
    state.name = e.target.value.slice(0, 28);
    save();
    const holder = $("ppBook").querySelector(".pp-holder");
    holder.innerHTML = escapeHTML(state.name) || `<span class="muted">${T.noName[lang()]}</span>`;
  });

  /* ---------- Rozet görseli (1080×1350) ---------- */
  async function download() {
    const L = lang();
    const W = 1080, H = 1350;
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const g = c.getContext("2d");
    try { await Promise.all([document.fonts.load('800 80px "Bricolage Grotesque"'), document.fonts.load('800 40px "Nunito"'), document.fonts.load('800 60px "Baloo 2"')]); } catch (e) {}
    // zemin
    g.fillStyle = "#2d2440"; g.fillRect(0, 0, W, H);
    const art = new Image(); art.src = "img/cover.webp";
    try { await art.decode(); } catch (e) {}
    // pasaport kartı
    const R = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
    g.fillStyle = "#fff8ef"; R(60, 60, W - 120, H - 120, 40); g.fill();
    g.fillStyle = "#e85d75"; R(60, 60, W - 120, 150, [40, 40, 0, 0]); g.fill();
    g.fillStyle = "#fff8ef"; g.textAlign = "center";
    g.font = '800 64px "Bricolage Grotesque", sans-serif'; g.fillText(T.passport[L], W / 2, 158);
    // isim ve seviye
    g.fillStyle = "#6a5f72"; g.font = '800 28px "Nunito", sans-serif';
    g.fillText(T.holder[L].toLocaleUpperCase(L === "tr" ? "tr-TR" : "en-US"), W / 2, 290);
    g.fillStyle = "#2d2433"; g.font = '800 92px "Baloo 2", sans-serif';
    g.fillText(state.name || T.noName[L], W / 2, 380, W - 220);
    g.fillStyle = "#e85d75"; g.font = '800 46px "Bricolage Grotesque", sans-serif';
    g.fillText(T.levels[L][levelIdx()], W / 2, 450);
    // damgalar (2 satır x 3)
    const cell = 240, startX = (W - cell * 3) / 2, startY = 470;
    ACTIONS.forEach((a, i) => {
      const cx = startX + (i % 3) * cell + cell / 2, cy = startY + Math.floor(i / 3) * 205 + 96;
      g.save(); g.translate(cx, cy);
      if (state.done.includes(a.id)) {
        g.rotate((ROT[i] * Math.PI) / 180);
        g.strokeStyle = a.color; g.fillStyle = a.color; g.lineWidth = 8;
        g.beginPath(); g.arc(0, 0, 86, 0, Math.PI * 2); g.stroke();
        g.lineWidth = 3; g.setLineDash([6, 6]); g.beginPath(); g.arc(0, 0, 70, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
        g.save(); g.translate(-39, -58); g.scale(3.25, 3.25); g.lineWidth = 2; g.lineCap = "round"; g.lineJoin = "round"; g.stroke(new Path2D(a.d)); g.restore();
        g.font = '800 18px "Bricolage Grotesque", sans-serif'; g.textAlign = "center"; g.fillText(a.s[L], 0, 52, 132);
      } else {
        g.strokeStyle = "#d9cdbd"; g.lineWidth = 4; g.setLineDash([10, 10]);
        g.beginPath(); g.arc(0, 0, 80, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
      }
      g.restore();
    });
    // karakterler
    if (art.naturalWidth) {
      const sw = art.naturalWidth, sh = art.naturalHeight * 0.56, sy = art.naturalHeight * 0.42;
      const dw = W - 120, dh = dw * (sh / sw);
      g.save(); R(60, H - 60 - dh, dw, dh, [0, 0, 40, 40]); g.clip();
      g.drawImage(art, 0, sy, sw, sh, 60, H - 60 - dh, dw, dh);
      g.restore();
    }
    g.fillStyle = "#fff8ef"; g.font = '800 26px "Nunito", sans-serif'; g.textAlign = "center";
    g.fillText(`Little Paws, Big Hearts · IAÜ ELT · ${today()}`, W / 2, H - 22);
    const a = document.createElement("a");
    a.download = L === "tr" ? "pati-pasaportu.png" : "paw-passport.png";
    a.href = c.toDataURL("image/png");
    document.body.appendChild(a); a.click(); a.remove();
  }
  $("ppDownload").addEventListener("click", () => { if (state.done.length) download(); });
  window.addEventListener("lpbh:lang", render);
})();
