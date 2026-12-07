/* Etkileşimli kedi evi rehberi: malzeme seçimi → puanlar, adımlar, alışveriş listesi. */
(function () {
  const T = {
    chKicker: { en: "Build one this winter", tr: "Bu kış bir tane yap" },
    chTitle: { en: "How to build a cat house", tr: "Kedi evi nasıl yapılır?" },
    chLead: {
      en: "A good shelter keeps a cat dry and lets her own body heat warm the space. Pick your materials to see how well they work, then follow the steps.",
      tr: "İyi bir barınak kediyi kuru tutar ve kendi vücut ısısının içeriyi ısıtmasını sağlar. Malzemelerini seç, ne kadar işe yaradıklarını gör, sonra adımları izle."
    },
    chBoxQ: { en: "1. Choose the box", tr: "1. Kutuyu seç" },
    chBedQ: { en: "2. Choose what goes inside", tr: "2. İçine ne koyacağını seç" },
    chStepsTitle: { en: "Step by step", tr: "Adım adım" },
    chListTitle: { en: "Shopping list", tr: "Alışveriş listesi" },
    warmth: { en: "Warmth", tr: "Sıcak tutma" },
    durability: { en: "Durability", tr: "Dayanıklılık" },
    rain: { en: "Rainproof", tr: "Yağmura dayanım" },
    cost: { en: "Low cost", tr: "Düşük maliyet" },
    good: { en: "Great combination!", tr: "Harika bir seçim!" },
    okay: { en: "Good, with one catch", tr: "İyi, ama bir şartla" },
    bad: { en: "Not a good idea", tr: "Pek iyi bir fikir değil" }
  };
  const BOXES = [
    { id: "styro", s: [5, 3, 4, 5],
      n: { en: "Styrofoam box", tr: "Strafor kutu" },
      note: { en: "Ask fish sellers or markets; they often give them away. Very warm, but cats may scratch it, so tape the edges.", tr: "Balıkçılara ya da marketlere sor; çoğu zaman ücretsiz verirler. Çok sıcak tutar ama kediler tırmalayabilir, kenarları bantla." } },
    { id: "tote", s: [4, 5, 5, 3],
      n: { en: "Plastic storage box", tr: "Plastik saklama kutusu" },
      note: { en: "Strong and waterproof. Line the inside with styrofoam sheets so it stays warm.", tr: "Sağlam ve su geçirmez. Sıcak tutması için içini strafor levhalarla kapla." } },
    { id: "wood", s: [3, 5, 3, 2],
      n: { en: "Wooden house", tr: "Ahşap kulübe" },
      note: { en: "Lasts for years but costs more. It needs a sloped roof and paint against the rain.", tr: "Yıllarca dayanır ama daha pahalı. Yağmura karşı eğimli bir çatı ve boya gerekir." } },
    { id: "carton", s: [2, 1, 1, 5],
      n: { en: "Cardboard box", tr: "Karton kutu" },
      note: { en: "Only for a covered, dry place and a few days. It soaks up rain and falls apart.", tr: "Yalnızca üstü kapalı, kuru bir yerde ve birkaç günlüğüne. Yağmuru emer ve dağılır." } }
  ];
  const BEDS = [
    { id: "straw", d: 1, ok: true,
      n: { en: "Straw", tr: "Saman" },
      note: { en: "The best choice. It stays dry and cats can burrow into it.", tr: "En iyi seçim. Kuru kalır ve kediler içine gömülebilir." } },
    { id: "news", d: 0, ok: "meh",
      n: { en: "Newspaper", tr: "Gazete kâğıdı" },
      note: { en: "Better than nothing for a night or two, but it gets damp quickly. Switch to straw.", tr: "Bir iki gece için hiç yoktan iyidir ama çabuk nemlenir. Samana geç." } },
    { id: "blanket", d: -2, ok: false,
      n: { en: "Blanket or towel", tr: "Battaniye ya da havlu" },
      note: { en: "It soaks up moisture, then stays wet and cold. It can even freeze.", tr: "Nemi emer, sonra ıslak ve soğuk kalır. Donabilir bile." } },
    { id: "hay", d: -1, ok: false,
      n: { en: "Hay (dried grass)", tr: "Kuru ot" },
      note: { en: "It looks like straw, but it absorbs moisture and can go mouldy.", tr: "Samana benzer ama nemi emer ve küflenebilir." } }
  ];
  const STEPS = [
    { icon: "chat", h: { en: "Ask first", tr: "Önce izin al" },
      p: { en: "On campus, ask the university first. On your street, choose a spot your neighbours are okay with.", tr: "Kampüste önce üniversiteden izin al. Sokağında komşuların da onaylayacağı bir yer seç." } },
    { icon: "door", h: { en: "Cut the door", tr: "Kapıyı kes" },
      p: { en: "Cut a round door about 15 cm wide, 5–8 cm above the floor so rain doesn't run in. A small door keeps the heat in and bigger animals out.", tr: "Yaklaşık 15 cm genişliğinde yuvarlak bir kapı kes; yağmur girmesin diye tabandan 5–8 cm yukarıda olsun. Küçük kapı ısıyı içeride, büyük hayvanları dışarıda tutar." } },
    { icon: "layers", h: { en: "Insulate", tr: "Yalıt" },
      p: { en: "In a plastic or wooden box, line the floor and walls with styrofoam sheets. Leave enough room for a cat to turn around.", tr: "Plastik ya da ahşap kutuda tabanı ve duvarları strafor levhalarla kapla. Kedinin dönebileceği kadar yer bırak." } },
    { icon: "straw", h: { en: "Fill with straw", tr: "Samanla doldur" },
      p: { en: "Fill the inside loosely with straw, about 10–15 cm deep. Never use blankets or towels.", tr: "İçini yaklaşık 10–15 cm gevşek samanla doldur. Asla battaniye ya da havlu kullanma." } },
    { icon: "bricks", h: { en: "Raise and place it", tr: "Yükselt ve yerleştir" },
      p: { en: "Put it on bricks or a pallet in a quiet place, with the door facing a wall or away from the wind.", tr: "Tuğla ya da paletin üstüne, sakin bir yere koy; kapı bir duvara ya da rüzgârın tersine baksın." } },
    { icon: "calendar", h: { en: "Check it every week", tr: "Her hafta kontrol et" },
      p: { en: "Replace wet or dirty straw. Keep food and water outside the house, under cover, so the inside stays dry.", tr: "Islak ya da kirli samanı değiştir. Mamayı ve suyu evin dışında, üstü kapalı bir yerde tut ki içerisi kuru kalsın." } }
  ];
  const LIST = [
    { en: "A styrofoam box, or a plastic storage box (60–80 L)", tr: "Bir strafor kutu ya da plastik saklama kutusu (60–80 L)" },
    { en: "Styrofoam sheets, about 2 cm thick", tr: "Yaklaşık 2 cm kalınlığında strafor levhalar" },
    { en: "Straw (a small bale is enough for several houses)", tr: "Saman (küçük bir balya birkaç ev için yeter)" },
    { en: "A box cutter", tr: "Maket bıçağı" },
    { en: "Strong waterproof tape", tr: "Sağlam, su geçirmez bant" },
    { en: "Two bricks or a small pallet", tr: "İki tuğla ya da küçük bir palet" },
    { en: "A marker to draw the door", tr: "Kapıyı çizmek için bir kalem" }
  ];
  const ICONS = {
    chat: '<path d="M4 5h16v11H9l-5 4Z"/><path d="M8 9h8M8 12h5"/>',
    door: '<rect x="4" y="5" width="16" height="15" rx="2"/><circle cx="12" cy="13" r="4"/>',
    layers: '<path d="M12 4 3 9l9 5 9-5Z"/><path d="m3 14 9 5 9-5"/>',
    straw: '<path d="M5 20c2-6 3-10 3-15M10 20c0-6 1-11 2-15M15 20c0-6-1-10-1-15M19 20c-2-5-3-9-3-14"/><path d="M3 20h18"/>',
    bricks: '<rect x="3" y="13" width="8" height="5"/><rect x="13" y="13" width="8" height="5"/><rect x="7" y="7" width="10" height="5"/>',
    calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/><path d="m9 15 2 2 4-4"/>'
  };
  const ico = (k) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>`;

  // Seçilen kutunun küçük çizimi
  const HOUSE_ART = {
    styro: '<rect x="30" y="60" width="180" height="110" rx="8" fill="#f4f6fb" stroke="#2d2433" stroke-width="6"/><rect x="24" y="48" width="192" height="20" rx="6" fill="#e6eaf3" stroke="#2d2433" stroke-width="6"/>',
    tote: '<rect x="30" y="62" width="180" height="108" rx="12" fill="#8fb8e8" stroke="#2d2433" stroke-width="6"/><rect x="22" y="46" width="196" height="22" rx="8" fill="#5d8fd0" stroke="#2d2433" stroke-width="6"/>',
    wood: '<path d="M18 74 L120 22 L222 74 Z" fill="#b5472f" stroke="#2d2433" stroke-width="6" stroke-linejoin="round"/><rect x="34" y="72" width="172" height="98" fill="#c98a52" stroke="#2d2433" stroke-width="6"/><path d="M34 100h172M34 130h172" stroke="#a46b3c" stroke-width="4"/>',
    carton: '<rect x="30" y="64" width="180" height="106" fill="#d9a066" stroke="#2d2433" stroke-width="6"/><path d="M30 64 L10 40 L80 40 L96 64Z M210 64 L230 40 L160 40 L144 64Z" fill="#e3b07a" stroke="#2d2433" stroke-width="6" stroke-linejoin="round"/>'
  };
  const BED_ART = {
    straw: '<path d="M88 168 Q120 140 152 168Z" fill="#f2c94c" stroke="#2d2433" stroke-width="4"/><path d="M100 160l-6-10M118 156l2-12M136 160l8-10" stroke="#c99a1f" stroke-width="4" stroke-linecap="round"/>',
    news: '<path d="M88 168 L96 148 L150 150 L154 168Z" fill="#eceae4" stroke="#2d2433" stroke-width="4"/><path d="M104 156h36M104 162h28" stroke="#9a9590" stroke-width="3"/>',
    blanket: '<path d="M86 168 Q100 146 120 156 Q140 146 154 168Z" fill="#e85d75" stroke="#2d2433" stroke-width="4"/><path d="M100 168l-4 8M120 168v9M140 168l4 8" stroke="#7cc8f2" stroke-width="4" stroke-linecap="round"/>',
    hay: '<path d="M88 168 Q120 140 152 168Z" fill="#a8b35a" stroke="#2d2433" stroke-width="4"/><circle cx="108" cy="160" r="3" fill="#6b7a3a"/><circle cx="130" cy="156" r="3" fill="#6b7a3a"/>'
  };

  let box = "styro", bed = "straw";
  let checked = [];
  try { checked = JSON.parse(localStorage.getItem("lpbh-chlist") || "[]"); } catch (e) {}

  const $ = (id) => document.getElementById(id);
  if (!$("chBoxes")) return;

  function result(lang) {
    const b = BOXES.find((x) => x.id === box), d = BEDS.find((x) => x.id === bed);
    const scores = [Math.max(1, Math.min(5, b.s[0] + d.d)), b.s[1], Math.max(1, Math.min(5, b.s[2] + Math.min(0, d.d))), b.s[3]];
    let verdict = "good", why = b.note[lang];
    if (!d.ok) { verdict = "bad"; why = d.note[lang]; }
    else if (d.ok === "meh") { verdict = "okay"; why = d.note[lang]; }
    else if (box === "carton") { verdict = "bad"; why = b.note[lang]; }
    else if (box === "wood") { verdict = "okay"; }
    const bars = ["warmth", "durability", "rain", "cost"].map((k, i) =>
      `<div class="ch-bar"><span>${T[k][lang]}</span><span class="ch-meter" style="--v:${scores[i] * 20}%" role="img" aria-label="${scores[i]}/5"><i></i></span><b>${scores[i]}/5</b></div>`).join("");
    return `
      <svg class="ch-art" viewBox="0 0 240 190" aria-hidden="true">
        <ellipse cx="120" cy="180" rx="104" ry="8" fill="rgba(45,36,51,.12)"/>
        ${HOUSE_ART[box]}
        <circle cx="120" cy="134" r="30" fill="#3a2c38" stroke="#2d2433" stroke-width="5"/>
        ${BED_ART[bed]}
      </svg>
      <p class="ch-verdict ${verdict}">${T[verdict][lang]}</p>
      <p class="ch-why">${why}</p>
      <div class="ch-bars">${bars}</div>`;
  }

  function render() {
    const lang = window.LPBH_LANG || "en";
    document.querySelectorAll("#cathouse [data-t]").forEach((el) => { if (T[el.dataset.t]) el.textContent = T[el.dataset.t][lang]; });
    const opt = (list, cur, kind) => list.map((o) =>
      `<button type="button" role="radio" class="ch-opt" id="ch-${kind}-${o.id}" data-kind="${kind}" data-id="${o.id}" aria-checked="${o.id === cur}">${o.n[lang]}</button>`).join("");
    $("chBoxes").innerHTML = opt(BOXES, box, "box");
    $("chBeds").innerHTML = opt(BEDS, bed, "bed");
    $("chResult").innerHTML = result(lang);
    $("chSteps").innerHTML = STEPS.map((s) => `<li class="ch-step">${ico(s.icon)}<div><h3>${s.h[lang]}</h3><p>${s.p[lang]}</p></div></li>`).join("");
    $("chList").innerHTML = LIST.map((l, i) =>
      `<li><label><input type="checkbox" id="chl-${i}" data-i="${i}"${checked.includes(i) ? " checked" : ""}> <span>${l[lang]}</span></label></li>`).join("");
  }

  document.querySelector("#cathouse .ch-choices").addEventListener("click", (e) => {
    const b = e.target.closest(".ch-opt");
    if (!b) return;
    if (b.dataset.kind === "box") box = b.dataset.id; else bed = b.dataset.id;
    render();
    document.getElementById(b.id).focus();
  });
  $("chList").addEventListener("change", (e) => {
    const i = +e.target.dataset.i;
    checked = e.target.checked ? [...checked, i] : checked.filter((x) => x !== i);
    try { localStorage.setItem("lpbh-chlist", JSON.stringify(checked)); } catch (e2) {}
  });
  window.addEventListener("lpbh:lang", render);
})();
