/* Etkileşimli kuş evi rehberi: malzeme + giriş deliği seçimi → kim taşınır, puanlar, adımlar, alışveriş listesi.
   Ölçüler RSPB/BTO yuva kutusu önerilerine dayanır. */
(function () {
  const T = {
    bhKicker: { en: "Hang it before spring", tr: "Bahar gelmeden as" },
    bhTitle: { en: "How to build a bird house", tr: "Kuş evi nasıl yapılır?" },
    bhLead: {
      en: "City birds struggle to find holes to nest in. A good nest box is dry, safe from cats and has the right hole for the bird you want to help. Pick the material and the hole to see who will move in, then follow the steps.",
      tr: "Şehirdeki kuşlar yuva yapacak kovuk bulmakta zorlanıyor. İyi bir kuş evi kuru kalır, kedilerden korunur ve yardım etmek istediğin kuşa uygun bir deliği vardır. Malzemeyi ve deliği seç, kimin taşınacağını gör, sonra adımları izle."
    },
    bhMatQ: { en: "1. Choose the material", tr: "1. Malzemeyi seç" },
    bhHoleQ: { en: "2. Choose the entrance hole", tr: "2. Giriş deliğini seç" },
    bhStepsTitle: { en: "Step by step", tr: "Adım adım" },
    bhListTitle: { en: "Shopping list", tr: "Alışveriş listesi" },
    who: { en: "Who moves in?", tr: "Kim taşınır?" },
    insulation: { en: "Insulation", tr: "Yalıtım" },
    durability: { en: "Durability", tr: "Dayanıklılık" },
    breathe: { en: "Stays dry inside", tr: "İçi kuru kalır" },
    cost: { en: "Low cost", tr: "Düşük maliyet" },
    good: { en: "Great choice!", tr: "Harika bir seçim!" },
    okay: { en: "Good, with one catch", tr: "İyi, ama bir şartla" },
    bad: { en: "Not a good idea", tr: "Pek iyi bir fikir değil" }
  };
  const MATS = [
    { id: "wood", s: [5, 5, 5, 3], v: "good",
      n: { en: "Untreated wood (15–20 mm)", tr: "Ham ahşap (15–20 mm)" },
      note: { en: "The best choice. Thick wood protects chicks from heat and cold and lets moisture out. Only paint the outside, with a water-based, animal-safe preservative.", tr: "En iyisi. Kalın ahşap yavruları sıcaktan ve soğuktan korur, nemi dışarı verir. Yalnızca dışını, su bazlı ve hayvanlara zararsız bir koruyucuyla boya." } },
    { id: "ply", s: [4, 4, 4, 4], v: "okay",
      n: { en: "Plywood", tr: "Kontrplak" },
      note: { en: "Fine if it is exterior (waterproof) plywood and at least 12 mm thick. Thin or indoor plywood comes apart when it gets wet.", tr: "Dış mekân (su geçirmez) kontrplağıysa ve en az 12 mm kalınlıktaysa olur. İnce ya da iç mekân kontrplağı ıslanınca katmanlarına ayrılır." } },
    { id: "carton", s: [1, 1, 2, 5], v: "bad",
      n: { en: "Milk carton", tr: "Süt kutusu" },
      note: { en: "A popular school craft, but not a home: it is thin, gets very hot in the sun and falls apart in the rain. Use it as a feeder instead.", tr: "Okullarda sık yapılır ama yuva olmaz: incedir, güneşte çok ısınır, yağmurda dağılır. Yuva yerine yemlik yap." } },
    { id: "bottle", s: [1, 3, 1, 5], v: "bad",
      n: { en: "Plastic bottle", tr: "Plastik şişe" },
      note: { en: "It heats up like a greenhouse and condensation forms inside, which is dangerous for chicks. Turn it into a feeder instead.", tr: "Güneşte sera gibi ısınır ve içi terler; yavrular için tehlikelidir. Yuva yerine yemlik yap." } }
  ];
  const HOLES = [
    { id: "h25", mm: 25, sp: "blue",
      n: { en: "25 mm", tr: "25 mm" },
      bird: { en: "Blue tit", tr: "Mavi baştankara" },
      note: { en: "Small tits fit through; house sparrows can't, so the box stays theirs.", tr: "Küçük baştankaralar girer; serçeler bu delikten geçemez, kutu onlara kalır." } },
    { id: "h28", mm: 28, sp: "great",
      n: { en: "28 mm", tr: "28 mm" },
      bird: { en: "Great tit", tr: "Büyük baştankara" },
      note: { en: "Great tits fit through, and blue tits use it too.", tr: "Büyük baştankara girebilir, mavi baştankaralar da kullanır." } },
    { id: "h32", mm: 32, sp: "sparrow",
      n: { en: "32 mm", tr: "32 mm" },
      bird: { en: "House sparrow, just like Pip", tr: "Ev serçesi, tıpkı Pip gibi" },
      note: { en: "Sparrows like to nest in groups, so you can hang two or three boxes on the same wall.", tr: "Serçeler topluca yuva yapmayı sever; aynı duvara iki üç kutu asabilirsin." } },
    { id: "open", mm: 0, sp: "robin",
      n: { en: "Open front", tr: "Açık ön" },
      bird: { en: "Robin, black redstart", tr: "Kızılgerdan, kara kızılkuyruk" },
      note: { en: "The top half of the front stays open. Hide it in ivy or a thick bush, because predators can see in more easily.", tr: "Ön yüzün üst yarısı açık kalır. Sarmaşık ya da sık bir çalının içine gizle; yırtıcılar içeriyi daha kolay görür." } }
  ];
  const STEPS = [
    { icon: "saw", h: { en: "Cut the pieces", tr: "Parçaları kes" },
      p: { en: "Use untreated wood 15–20 mm thick. The inside floor should be about 12 × 12 cm, and the back taller than the front so the roof slopes.", tr: "15–20 mm kalınlığında ham ahşap kullan. İç taban yaklaşık 12 × 12 cm olsun; arka yüz ön yüzden uzun olsun ki çatı eğimli dursun." } },
    { icon: "hole", h: { en: "Drill the hole up high", tr: "Deliği yukarıya aç" },
      p: { en: "Drill the hole at least 12.5 cm above the floor, so cats can't reach in and chicks can't fall out. Don't add a perch: birds don't need one, but predators use it.", tr: "Deliği tabandan en az 12,5 cm yukarıya aç; kediler pençesini uzatamasın, yavrular düşmesin. Tünek ekleme: kuşların ihtiyacı yok, yırtıcıların işine yarar." } },
    { icon: "drops", h: { en: "Keep the rain out", tr: "Yağmuru dışarıda tut" },
      p: { en: "Let the roof stick out over the hole. Drill 4–5 small holes (about 5 mm) in the floor so any water can drain away.", tr: "Çatı deliğin önüne taşsın. Tabana 4–5 küçük (yaklaşık 5 mm) delik aç ki giren su aksın." } },
    { icon: "hinge", h: { en: "Make the lid open", tr: "Kapağı açılır yap" },
      p: { en: "Fix the roof with a hinge or a strip of old bicycle tyre so you can clean it, and close it with a hook so it can't blow open.", tr: "Temizleyebilmek için çatıyı menteşe ya da eski bir bisiklet iç lastiği şeridiyle tuttur; rüzgârda açılmasın diye bir kancayla kapat." } },
    { icon: "tree", h: { en: "Hang it in the right place", tr: "Doğru yere as" },
      p: { en: "Hang it 2–4 m high where cats can't climb, facing north or east, away from strong sun and wind, and tilted slightly forward. Hang it in autumn or winter so birds find it by spring. On campus, ask the university first.", tr: "Kedilerin tırmanamayacağı 2–4 m yüksekliğe, kuzeye ya da doğuya bakacak şekilde, güçlü güneş ve rüzgârdan uzak ve hafif öne eğik as. Kuşlar bahara kadar keşfetsin diye sonbaharda ya da kışın as. Kampüste önce üniversiteden izin al." } },
    { icon: "calendar", h: { en: "Leave it alone, clean in autumn", tr: "Rahatsız etme, sonbaharda temizle" },
      p: { en: "Don't open it from March to August while birds are nesting. In autumn, when it is empty, take out the old nest and rinse it with boiling water; no chemicals.", tr: "Mart'tan Ağustos'a kadar, kuşlar yuvadayken açma. Sonbaharda, kutu boşken eski yuvayı çıkar ve kaynar suyla yıka; kimyasal kullanma." } }
  ];
  const LIST = [
    { en: "Untreated pine plank, 15–20 mm thick, about 15 cm wide and 1.5 m long", tr: "Ham çam tahtası: 15–20 mm kalın, yaklaşık 15 cm geniş, 1,5 m uzun" },
    { en: "Stainless steel screws or galvanised nails", tr: "Paslanmaz vida ya da galvanizli çivi" },
    { en: "A small hinge, or a strip of old bicycle tyre", tr: "Küçük bir menteşe ya da eski bisiklet iç lastiğinden bir şerit" },
    { en: "A saw and a drill", tr: "Testere ve matkap" },
    { en: "A hole saw or spade bit (25, 28 or 32 mm)", tr: "Delik testeresi ya da kaşık matkap ucu (25, 28 ya da 32 mm)" },
    { en: "Water-based, animal-safe wood preservative (outside only)", tr: "Su bazlı, hayvanlara zararsız ahşap koruyucu (yalnızca dışı için)" },
    { en: "A wide strap to hang it (don't nail into the tree)", tr: "Asmak için geniş bir kayış (ağaca çivi çakma)" }
  ];
  const ICONS = {
    saw: '<path d="M3 15 15 3l3 3L6 18Z"/><path d="m7 11 1.5 1.5M10 8l1.5 1.5"/><path d="M15 21h6"/>',
    hole: '<path d="M4 10 12 4l8 6v10H4Z"/><circle cx="12" cy="12" r="3"/>',
    drops: '<path d="M3 9 12 3l9 6"/><path d="M8 14c-1.5 2-2 3-2 4a2 2 0 0 0 4 0c0-1-.5-2-2-4ZM16 14c-1.5 2-2 3-2 4a2 2 0 0 0 4 0c0-1-.5-2-2-4Z"/>',
    hinge: '<rect x="4" y="10" width="16" height="10" rx="1"/><path d="M3 7 12 3l9 4"/><circle cx="12" cy="7" r="1.5"/>',
    tree: '<path d="M12 21v-7"/><path d="M12 3c4 0 7 3 7 6.5S16 15 12 15s-7-2-7-5.5S8 3 12 3Z"/><rect x="9.5" y="7" width="5" height="5" rx="1"/>',
    calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/><path d="m9 15 2 2 4-4"/>'
  };
  const ico = (k) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>`;

  // Seçilen malzemenin ve deliğin küçük çizimi; delikten kuş bakar
  const S = 'stroke="#2d2433" stroke-width="5" stroke-linejoin="round"';
  const BODY = {
    wood: `<path d="M48 82 120 26l72 56Z" fill="#8a5a35" ${S}/><rect x="70" y="74" width="100" height="106" fill="#c98a52" ${S}/><path d="M95 78v98M145 78v98" stroke="#a46b3c" stroke-width="4"/>`,
    ply: `<path d="M48 82 120 26l72 56Z" fill="#d6a25e" ${S}/><path d="M56 76 120 34l64 42" fill="none" stroke="#b9853f" stroke-width="3"/><rect x="70" y="74" width="100" height="106" fill="#ecc68f" ${S}/><path d="M70 120h100M70 150h100" stroke="#d6a25e" stroke-width="3"/>`,
    carton: `<rect x="112" y="12" width="16" height="16" fill="#fff" ${S}/><path d="M66 82 120 26l54 56Z" fill="#fff" ${S}/><rect x="72" y="74" width="96" height="106" fill="#fff" ${S}/><rect x="72" y="146" width="96" height="22" fill="#5d8fd0"/><rect x="72" y="74" width="96" height="106" fill="none" ${S}/>`,
    bottle: `<rect x="104" y="14" width="32" height="14" rx="4" fill="#e85d75" ${S}/><path d="M108 28h24v14c0 6 20 10 20 26v104c0 6-4 8-8 8H96c-4 0-8-2-8-8V68c0-16 20-20 20-26Z" fill="#cfe9f7" fill-opacity=".85" ${S}/><path d="M98 80v84" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>`
  };
  // Kafa: kuş türüne göre renkler
  function bird(sp, cx, cy, k) {
    const C = {
      blue: { cap: "#3f88d8", face: "#fbf7ee", breast: "#f6cf3f", beak: "#2d2433" },
      great: { cap: "#2d2433", face: "#fbf7ee", breast: "#f6cf3f", beak: "#2d2433" },
      sparrow: { cap: "#8d939c", face: "#e9dcc6", breast: "#cdbfa8", beak: "#2d2433" },
      robin: { cap: "#8b7a55", face: "#ef8b3c", breast: "#ef8b3c", beak: "#2d2433" }
    }[sp];
    let x = `<circle cx="${cx}" cy="${cy + 16}" r="17" fill="${C.breast}" stroke="#2d2433" stroke-width="3"/>`;
    if (sp === "great") x += `<rect x="${cx - 3}" y="${cy + 10}" width="6" height="22" fill="#2d2433"/>`;
    if (sp === "sparrow") x += `<path d="M${cx - 15} ${cy + 4}a15 15 0 0 0 30 0" fill="#9a6a3f"/>`;
    x += `<circle cx="${cx}" cy="${cy}" r="13" fill="${C.face}" stroke="#2d2433" stroke-width="3"/>`;
    x += `<path d="M${cx - 13} ${cy - 1}a13 13 0 0 1 26 0Z" fill="${C.cap}" stroke="#2d2433" stroke-width="3" stroke-linejoin="round"/>`;
    if (sp === "blue") x += `<path d="M${cx - 12} ${cy + 2}h24" stroke="#2d4a7a" stroke-width="3"/>`;
    if (sp === "sparrow") x += `<ellipse cx="${cx}" cy="${cy + 14}" rx="5" ry="3" fill="#2d2433"/>`;
    x += `<circle cx="${cx - 5}" cy="${cy + 2}" r="2.4" fill="#2d2433"/><circle cx="${cx + 5}" cy="${cy + 2}" r="2.4" fill="#2d2433"/>`;
    x += `<path d="M${cx - 3} ${cy + 5}h6l-3 4Z" fill="${C.beak}"/>`;
    // deliğe göre ölçekle: küçük delikte küçük, büyük delikte büyük kuş
    return `<g transform="translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})">${x}</g>`;
  }
  function art(mat, hole) {
    const h = HOLES.find((x) => x.id === hole);
    const cx = 120, cy = mat === "bottle" ? 104 : 108;
    let opening, clip;
    if (h.mm) {
      const r = h.mm;
      clip = `<circle cx="${cx}" cy="${cy}" r="${r}"/>`;
      opening = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#3a2c38"/>`;
    } else {
      clip = `<rect x="${cx - 40}" y="${cy - 30}" width="80" height="42"/>`;
      opening = `<rect x="${cx - 40}" y="${cy - 30}" width="80" height="42" fill="#3a2c38"/>`;
    }
    const ring = h.mm ? `<circle cx="${cx}" cy="${cy}" r="${h.mm}" fill="none" stroke="#2d2433" stroke-width="5"/>`
      : `<rect x="${cx - 40}" y="${cy - 30}" width="80" height="42" fill="none" stroke="#2d2433" stroke-width="5"/>`;
    return `
      <svg class="ch-art bh-art" viewBox="36 4 168 192" aria-hidden="true">
        <defs><clipPath id="bhClip">${clip}</clipPath></defs>
        <ellipse cx="120" cy="190" rx="70" ry="7" fill="rgba(45,36,51,.12)"/>
        ${BODY[mat]}
        ${opening}
        <g clip-path="url(#bhClip)">${bird(h.sp, cx, cy + (h.mm ? 2 : -6), h.mm ? h.mm / 17 : 1.3)}</g>
        ${ring}
      </svg>`;
  }

  let mat = "wood", hole = "h25";
  let checked = [];
  try { checked = JSON.parse(localStorage.getItem("lpbh-bhlist") || "[]"); } catch (e) {}

  const $ = (id) => document.getElementById(id);
  if (!$("bhMats")) return;

  function result(lang) {
    const m = MATS.find((x) => x.id === mat), h = HOLES.find((x) => x.id === hole);
    const bars = ["insulation", "durability", "breathe", "cost"].map((k, i) =>
      `<div class="ch-bar"><span>${T[k][lang]}</span><span class="ch-meter" style="--v:${m.s[i] * 20}%" role="img" aria-label="${m.s[i]}/5"><i></i></span><b>${m.s[i]}/5</b></div>`).join("");
    return `${art(mat, hole)}
      <p class="ch-verdict ${m.v}">${T[m.v][lang]}</p>
      <p class="ch-why">${m.note[lang]}</p>
      <div class="bh-who"><small>${T.who[lang]}</small><b>${h.bird[lang]}</b><p>${h.note[lang]}</p></div>
      <div class="ch-bars">${bars}</div>`;
  }

  function render() {
    const lang = window.LPBH_LANG || "en";
    document.querySelectorAll("#birdhouse [data-t]").forEach((el) => { if (T[el.dataset.t]) el.textContent = T[el.dataset.t][lang]; });
    const opt = (list, cur, kind) => list.map((o) =>
      `<button type="button" role="radio" class="ch-opt" id="bh-${kind}-${o.id}" data-kind="${kind}" data-id="${o.id}" aria-checked="${o.id === cur}">${o.n[lang]}</button>`).join("");
    $("bhMats").innerHTML = opt(MATS, mat, "mat");
    $("bhHoles").innerHTML = opt(HOLES, hole, "hole");
    $("bhResult").innerHTML = result(lang);
    $("bhSteps").innerHTML = STEPS.map((s) => `<li class="ch-step">${ico(s.icon)}<div><h3>${s.h[lang]}</h3><p>${s.p[lang]}</p></div></li>`).join("");
    $("bhList").innerHTML = LIST.map((l, i) =>
      `<li><label><input type="checkbox" id="bhl-${i}" data-i="${i}"${checked.includes(i) ? " checked" : ""}> <span>${l[lang]}</span></label></li>`).join("");
  }

  $("birdhouse").querySelector(".ch-choices").addEventListener("click", (e) => {
    const b = e.target.closest(".ch-opt");
    if (!b) return;
    if (b.dataset.kind === "mat") mat = b.dataset.id; else hole = b.dataset.id;
    render();
    document.getElementById(b.id).focus();
  });
  $("bhList").addEventListener("change", (e) => {
    const i = +e.target.dataset.i;
    checked = e.target.checked ? [...checked, i] : checked.filter((x) => x !== i);
    try { localStorage.setItem("lpbh-bhlist", JSON.stringify(checked)); } catch (e2) {}
  });
  window.addEventListener("lpbh:lang", render);
})();
