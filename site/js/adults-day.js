/* "Bir sokak kedisinin 24 saati": kaydırdıkça ilerleyen hikâye.
   Her saat iki karttan oluşur: önce sorun, sonra yardım. Sahne aktif karta göre değişir. */
(function () {
  const T = {
    dayKicker: { en: "A story in five moments", tr: "Beş anda bir hikâye" },
    dayTitle: { en: "24 hours of a street cat", tr: "Bir sokak kedisinin 24 saati" },
    dayLead: {
      en: "Scroll to follow one day in Pamuk's life, and see where a small act of kindness changes it.",
      tr: "Kaydırarak Pamuk'un bir gününü izle; küçük bir iyiliğin onu nerede değiştirdiğini gör."
    },
    youCan: { en: "You can help", tr: "Sen yardım edebilirsin" },
    toHouse: { en: "Build a cat house", tr: "Kedi evi yap" },
    toPassport: { en: "Start your Paw Passport", tr: "Pati Pasaportunu başlat" }
  };
  // scene: gökyüzü durumu, props: sahnedeki eşyalar, cat: Pamuk'un yeri ve hâli
  const STEPS = [
    { time: "06:30", scene: "dawn", props: [], cat: { at: "street", mood: "low" },
      label: { en: "Morning", tr: "Sabah" },
      h: { en: "Waking up hungry", tr: "Aç uyanmak" },
      p: { en: "Pamuk spent the night under a parked car. She hasn't eaten since yesterday, and the bins are already empty.", tr: "Pamuk geceyi park etmiş bir arabanın altında geçirdi. Dünden beri bir şey yemedi ve çöpler çoktan boşaltıldı." } },
    { time: "06:30", scene: "dawn", props: ["food"], cat: { at: "street", act: "eat" }, help: true,
      h: { en: "A handful of food", tr: "Bir avuç mama" },
      p: { en: "A little dry food in a clean, quiet spot away from traffic is enough to start her day.", tr: "Trafikten uzak, temiz ve sakin bir köşeye konan biraz kuru mama güne başlaması için yeter." } },
    { time: "13:00", scene: "noon", props: ["foodEmpty", "bowlDry"], cat: { at: "street", mood: "low" },
      label: { en: "Noon", tr: "Öğle" },
      h: { en: "Hot pavement, no water", tr: "Sıcak kaldırım, su yok" },
      p: { en: "The pavement is burning and every puddle has dried up. Cats can get dehydrated quickly in summer heat.", tr: "Kaldırım yanıyor, bütün su birikintileri kurumuş. Kediler yaz sıcağında çabucak susuz kalabilir." } },
    { time: "13:00", scene: "noon", props: ["foodEmpty", "water"], cat: { at: "street", act: "eat" }, help: true,
      h: { en: "Fresh water in the shade", tr: "Gölgede temiz su" },
      p: { en: "Put a bowl of clean water in a shady place, and change it every day so it stays clean.", tr: "Gölgede bir yere bir kap temiz su koy ve temiz kalması için her gün değiştir." } },
    { time: "18:00", scene: "rain", props: ["foodEmpty", "water"], cat: { at: "street", mood: "shiver" },
      label: { en: "Evening", tr: "Akşam" },
      h: { en: "Caught in the rain", tr: "Yağmura yakalanmak" },
      p: { en: "The rain starts. Doorways close, and Pamuk's fur is soaked. A wet cat loses body heat fast.", tr: "Yağmur başladı. Kapılar kapandı, Pamuk'un tüyleri sırılsıklam. Islak bir kedi vücut ısısını hızla kaybeder." } },
    { time: "18:00", scene: "rain", props: ["foodEmpty", "water", "house"], cat: { at: "house", act: "happy" }, help: true,
      h: { en: "A dry place to hide", tr: "Saklanacak kuru bir yer" },
      p: { en: "A cat house raised off the ground and filled with straw keeps her dry. You can build one in an afternoon.", tr: "Yerden yükseltilmiş, içi samanla dolu bir kedi evi onu kuru tutar. Bir öğleden sonrada yapabilirsin." } },
    { time: "21:00", scene: "dusk", props: ["house", "stone"], cat: { at: "street", mood: "low", act: "sad" },
      label: { en: "Night", tr: "Gece" },
      h: { en: "Someone kicks at her", tr: "Biri ona tekme savuruyor" },
      p: { en: "On the way back, a passer-by kicks at Pamuk to scare her away. She runs, shaking.", tr: "Dönüş yolunda biri onu korkutup kaçırmak için tekme savuruyor. Pamuk titreyerek kaçıyor." } },
    { time: "21:00", scene: "dusk", props: ["house", "call"], cat: { at: "street", act: "happy" }, help: true,
      h: { en: "Don't look away", tr: "Görmezden gelme" },
      p: { en: "Stay safe, note what happened and report it to 112 or your municipality. Harming animals is a crime in Türkiye.", tr: "Kendi güvenliğini koru, olanı not al ve 112'ye ya da belediyeye bildir. Türkiye'de hayvana zarar vermek suçtur." } },
    { time: "23:30", scene: "night", props: ["house"], cat: { at: "street", mood: "shiver" },
      label: { en: "Midnight", tr: "Gece yarısı" },
      h: { en: "The coldest hours", tr: "En soğuk saatler" },
      p: { en: "The temperature drops close to zero. Pamuk curls up as small as she can.", tr: "Hava sıfıra yaklaşıyor. Pamuk olabildiğince küçük bir top gibi kıvrılıyor." } },
    { time: "23:30", scene: "night", props: ["house", "zzz"], cat: { at: "house", mood: "sleep" }, help: true,
      h: { en: "Warm until morning", tr: "Sabaha kadar sıcak" },
      p: { en: "Inside the straw, her own body heat warms the small house. Tomorrow, the same small help matters again.", tr: "Samanın içinde kendi vücut ısısı küçük evi ısıtıyor. Yarın aynı küçük yardım yine çok önemli." } },
    { time: "23:30", scene: "night", props: ["house", "zzz"], cat: { at: "house", mood: "sleep" }, final: true,
      h: { en: "Five moments, five small actions", tr: "Beş an, beş küçük adım" },
      p: { en: "Food, water, a dry house, speaking up, and a warm night. None of them takes long.", tr: "Mama, su, kuru bir ev, sesini çıkarmak ve sıcak bir gece. Hiçbiri uzun sürmüyor." } }
  ];

  const bowl = (fill, kibble) => `<svg viewBox="0 0 120 70"><path d="M8 22 L112 22 L100 64 L20 64 Z" fill="${fill}" stroke="#2d2433" stroke-width="5" stroke-linejoin="round"/><ellipse cx="60" cy="22" rx="52" ry="10" fill="#5d4a42" stroke="#2d2433" stroke-width="5"/>${kibble}</svg>`;
  const PROPS = {
    food: bowl("#e85d75", '<g fill="#b8743f" stroke="#2d2433" stroke-width="2.5"><circle cx="44" cy="18" r="6"/><circle cx="60" cy="14" r="6"/><circle cx="76" cy="18" r="6"/><circle cx="52" cy="22" r="5"/><circle cx="68" cy="22" r="5"/></g>'),
    foodEmpty: bowl("#e85d75", ""),
    bowlDry: bowl("#4fa9dc", '<ellipse cx="60" cy="22" rx="40" ry="6" fill="#7a6a62"/>'),
    water: bowl("#4fa9dc", '<ellipse cx="60" cy="22" rx="46" ry="7" fill="#bfe9fb"/>'),
    houseBack: '<svg viewBox="0 0 300 240" preserveAspectRatio="none"><path d="M30 80 L150 18 L270 80 Z" fill="#9c6a3b" stroke="#2d2433" stroke-width="7" stroke-linejoin="round"/><rect x="40" y="78" width="220" height="140" fill="#7c5230" stroke="#2d2433" stroke-width="7"/></svg>',
    houseFront: '<svg viewBox="0 0 300 240" preserveAspectRatio="none"><path d="M40 78 H260 V218 H40 Z M110 218 V150 A40 40 0 0 1 190 150 V218 Z" fill="#dca267" fill-rule="evenodd" stroke="#2d2433" stroke-width="7" stroke-linejoin="round"/><path d="M110 218 Q150 196 190 218" fill="#f2c94c" stroke="#2d2433" stroke-width="4"/><path d="M20 82 L150 10 L280 82" fill="none" stroke="#2d2433" stroke-width="12" stroke-linecap="round"/><path d="M20 82 L150 10 L280 82" fill="none" stroke="#e85d75" stroke-width="6" stroke-linecap="round"/><rect x="30" y="218" width="240" height="18" rx="4" fill="#8a8f98" stroke="#2d2433" stroke-width="5"/></svg>',
    stone: '<svg viewBox="0 0 80 60"><path d="M10 50 Q4 30 20 18 Q40 4 62 16 Q78 30 70 48 Q50 58 10 50Z" fill="#8a8f98" stroke="#2d2433" stroke-width="5"/></svg>',
    call: '<svg viewBox="0 0 120 120"><rect x="30" y="6" width="60" height="108" rx="12" fill="#2d2433"/><rect x="36" y="18" width="48" height="80" rx="5" fill="#fff8ef"/><text x="60" y="66" text-anchor="middle" font-family="Bricolage Grotesque, sans-serif" font-weight="800" font-size="26" fill="#e85d75">112</text></svg>',
    zzz: '<span>z</span><span>z</span><span>Z</span>'
  };

  const stage = document.getElementById("dayStage");
  const stepsEl = document.getElementById("daySteps");
  const propsEl = document.getElementById("dayProps");
  const catBox = document.getElementById("dayCat");
  const clock = document.getElementById("dayClock");
  if (!stage) return;

  // Sahne eşyaları bir kez oluşturulur, görünürlükleri değişir
  const propEls = {};
  for (const k of ["food", "foodEmpty", "bowlDry", "water", "stone", "call", "zzz"]) {
    const e = document.createElement("div");
    e.className = `prop prop-${k}`;
    e.innerHTML = PROPS[k];
    propsEl.appendChild(e);
    propEls[k] = e;
  }
  const houseBack = document.createElement("div");
  houseBack.className = "prop prop-house back"; houseBack.innerHTML = PROPS.houseBack;
  const houseFront = document.createElement("div");
  houseFront.className = "prop prop-house front"; houseFront.innerHTML = PROPS.houseFront;
  stage.insertBefore(houseBack, catBox);
  stage.insertBefore(houseFront, catBox.nextSibling);
  propEls.house = { classList: { toggle: (c, on) => { houseBack.classList.toggle(c, on); houseFront.classList.toggle(c, on); } } };

  const cat = window.Rig ? window.Rig.create("pamuk", { cls: "day-rig" }) : null;
  if (cat) catBox.appendChild(cat);

  let current = -1;
  function apply(i) {
    if (i === current) return;
    current = i;
    const s = STEPS[i];
    stage.dataset.scene = s.scene;
    clock.textContent = s.time;
    for (const [k, el] of Object.entries(propEls)) el.classList.toggle("on", s.props.includes(k));
    catBox.dataset.at = s.cat.at;
    if (cat) {
      ["low", "shiver", "sleep"].forEach((m) => window.Rig.mood(cat, m, s.cat.mood === m));
      if (s.cat.act) setTimeout(() => window.Rig.act(cat, s.cat.act, 1600), 350);
    }
    stepsEl.querySelectorAll(".day-step").forEach((c, k) => c.classList.toggle("active", k === i));
  }

  function render() {
    const lang = window.LPBH_LANG || "en";
    document.querySelectorAll("#day [data-t]").forEach((el) => { if (T[el.dataset.t]) el.textContent = T[el.dataset.t][lang]; });
    stepsEl.innerHTML = STEPS.map((s, i) => `
      <li class="day-step${s.help ? " help" : ""}${s.final ? " final" : ""}" data-i="${i}">
        ${s.label ? `<p class="day-time"><b>${s.time}</b> ${s.label[lang]}</p>` : s.help ? `<p class="day-help">${T.youCan[lang]}</p>` : ""}
        <h3>${s.h[lang]}</h3>
        <p>${s.p[lang]}</p>
        ${s.final ? `<div class="a-actions"><a class="a-btn" href="#cathouse">${T.toHouse[lang]}</a><a class="a-btn ghost" href="#passport">${T.toPassport[lang]}</a></div>` : ""}
      </li>`).join("");
    observe();
    const keep = current; current = -1; apply(keep < 0 ? 0 : keep);
  }

  let io;
  function observe() {
    if (io) io.disconnect();
    // Ekranın ortasından geçen kart aktif sayılır
    io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) apply(+en.target.dataset.i); });
    }, { rootMargin: "-50% 0px -45% 0px" });
    stepsEl.querySelectorAll(".day-step").forEach((c) => io.observe(c));
  }

  window.addEventListener("lpbh:lang", render);
})();
