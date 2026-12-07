/* Tüyo kartları: ön yüzde resimli sorun, çevirince çözüm. */
(function () {
  const T = {
    tipsKicker: { en: "Problem → solution", tr: "Sorun → çözüm" },
    tipsTitle: { en: "Care tip cards", tr: "Tüyo kartları" },
    tipsLead: {
      en: "Real situations you may meet on campus or on your street. Tap a card to see what to do.",
      tr: "Kampüste ya da sokağında karşılaşabileceğin gerçek durumlar. Ne yapacağını görmek için karta dokun."
    },
    all: { en: "All", tr: "Hepsi" },
    show: { en: "Show the solution", tr: "Çözümü gör" },
    back: { en: "Back to the problem", tr: "Soruna dön" },
    solution: { en: "What to do", tr: "Ne yapmalı?" },
    vet: { en: "Call a vet if", tr: "Veterinere git, eğer" }
  };
  const CATS = {
    health: { en: "Health", tr: "Sağlık" },
    season: { en: "Seasons", tr: "Mevsim" },
    food: { en: "Feeding", tr: "Beslenme" },
    baby: { en: "Babies", tr: "Yavrular" },
    safety: { en: "Safety", tr: "Güvenlik" },
    care: { en: "Responsibility", tr: "Sorumluluk" }
  };

  // Kart çizimlerindeki büyük objeler (düz, kalın konturlu stil)
  const ART = {
    nest: '<ellipse cx="60" cy="78" rx="46" ry="18" fill="#a46b3c" stroke="#2d2433" stroke-width="5"/><path d="M18 74 q20 -16 42 -4 q22 -12 42 4" fill="none" stroke="#7c5230" stroke-width="5"/><circle cx="48" cy="62" r="13" fill="#d9c2a5" stroke="#2d2433" stroke-width="4"/><circle cx="72" cy="62" r="13" fill="#d9c2a5" stroke="#2d2433" stroke-width="4"/>',
    bandage: '<g transform="rotate(-30 60 60)"><rect x="14" y="44" width="92" height="32" rx="14" fill="#fde4c8" stroke="#2d2433" stroke-width="5"/><rect x="44" y="44" width="32" height="32" fill="#f7c9a2" stroke="#2d2433" stroke-width="4"/><circle cx="54" cy="54" r="2.5" fill="#c99a7a"/><circle cx="66" cy="66" r="2.5" fill="#c99a7a"/></g>',
    sun: '<g stroke="#2d2433" stroke-width="5" stroke-linecap="round"><path d="M60 8v14M60 98v14M8 60h14M98 60h14M23 23l10 10M87 87l10 10M97 23 87 33M33 87 23 97"/><circle cx="60" cy="60" r="26" fill="#ffd23f"/></g>',
    snow: '<g stroke="#2d2433" stroke-width="5" stroke-linecap="round"><path d="M14 92 q6 -26 30 -28 h40 q22 2 28 28 z" fill="#8fb8e8"/><circle cx="34" cy="96" r="10" fill="#2d2433"/><circle cx="90" cy="96" r="10" fill="#2d2433"/></g><g stroke="#fff" stroke-width="4" stroke-linecap="round"><path d="M86 14v26M74 20l24 14M74 34l24 -14"/></g>',
    bowl: '<path d="M10 52 L110 52 L98 96 L22 96 Z" fill="#e85d75" stroke="#2d2433" stroke-width="5" stroke-linejoin="round"/><ellipse cx="60" cy="52" rx="50" ry="10" fill="#7a4b35" stroke="#2d2433" stroke-width="5"/><g fill="#b8743f" stroke="#2d2433" stroke-width="2.5"><circle cx="44" cy="47" r="6"/><circle cx="60" cy="43" r="6"/><circle cx="76" cy="47" r="6"/></g>',
    thermo: '<rect x="48" y="10" width="24" height="70" rx="12" fill="#fff" stroke="#2d2433" stroke-width="5"/><rect x="55" y="34" width="10" height="50" rx="5" fill="#e85d75"/><circle cx="60" cy="90" r="18" fill="#e85d75" stroke="#2d2433" stroke-width="5"/>',
    alert: '<path d="M60 12 L110 100 H10 Z" fill="#ffd23f" stroke="#2d2433" stroke-width="6" stroke-linejoin="round"/><path d="M60 44v26" stroke="#2d2433" stroke-width="8" stroke-linecap="round"/><circle cx="60" cy="84" r="5" fill="#2d2433"/>',
    poison: '<path d="M44 12h32v18l14 18v50a8 8 0 0 1-8 8H38a8 8 0 0 1-8-8V48l14-18Z" fill="#9be15d" stroke="#2d2433" stroke-width="5" stroke-linejoin="round"/><path d="M48 66l24 24M72 66 48 90" stroke="#2d2433" stroke-width="6" stroke-linecap="round"/>',
    vet: '<rect x="14" y="14" width="92" height="92" rx="22" fill="#fff" stroke="#2d2433" stroke-width="5"/><path d="M48 32h24v16h16v24H72v16H48V72H32V48h16Z" fill="#e85d75" stroke="#2d2433" stroke-width="4" stroke-linejoin="round"/>',
    home: '<path d="M10 56 L60 14 L110 56" fill="#e85d75" stroke="#2d2433" stroke-width="5" stroke-linejoin="round"/><rect x="22" y="52" width="76" height="54" fill="#fff4e8" stroke="#2d2433" stroke-width="5"/><path d="M60 94c-10-8-16-12-16-19a8 8 0 0 1 16-3 8 8 0 0 1 16 3c0 7-6 11-16 19Z" fill="#e85d75"/>',
    bug: '<ellipse cx="60" cy="66" rx="24" ry="30" fill="#7a4b35" stroke="#2d2433" stroke-width="5"/><circle cx="60" cy="32" r="13" fill="#5d3a28" stroke="#2d2433" stroke-width="5"/><path d="M36 54 18 44M36 70H14M38 86 20 98M84 54l18-10M84 70h22M82 86l18 12" stroke="#2d2433" stroke-width="5" stroke-linecap="round"/><path d="M10 10l100 100" stroke="#e85d75" stroke-width="10" stroke-linecap="round"/>',
    paw: '<g fill="#2d2433"><ellipse cx="60" cy="74" rx="22" ry="18"/><ellipse cx="30" cy="50" rx="9" ry="12"/><ellipse cx="48" cy="34" rx="9" ry="12"/><ellipse cx="72" cy="34" rx="9" ry="12"/><ellipse cx="90" cy="50" rx="9" ry="12"/></g>'
  };

  const CARDS = [
    { cat: "baby", who: "pamuk", art: "nest", bg: "#fde3e8",
      h: { en: "You found a kitten all alone", tr: "Tek başına bir yavru kedi buldun" },
      p: { en: "It's tiny, it's crying, and there is no mother in sight.", tr: "Minicik, ağlıyor ve ortada annesi görünmüyor." },
      s: { en: ["Don't pick it up right away. The mother is often nearby looking for food.", "Watch from a distance for a few hours.", "If it's in danger (traffic, rain, cold), move it to a warm, safe box.", "Never give cow's milk. Kittens need kitten milk formula from a vet or pet shop."],
           tr: ["Hemen kucağına alma. Anne çoğu zaman yakında yiyecek arıyordur.", "Birkaç saat uzaktan izle.", "Tehlikedeyse (trafik, yağmur, soğuk) sıcak ve güvenli bir kutuya al.", "Asla inek sütü verme. Yavrular için veterinerden ya da pet shoptan yavru mama sütü gerekir."] },
      v: { en: "it is injured, very weak or cold, or the mother doesn't come back.", tr: "yaralıysa, çok halsiz ya da üşümüşse veya anne geri dönmüyorsa." } },
    { cat: "health", who: "kiko", art: "bandage", bg: "#ffe1d6",
      h: { en: "An animal is injured", tr: "Bir hayvan yaralanmış" },
      p: { en: "It's limping or bleeding and won't let anyone come close.", tr: "Topallıyor ya da kanıyor; kimsenin yaklaşmasına izin vermiyor." },
      s: { en: ["Approach slowly and speak softly. Scared, hurt animals may bite.", "If it's safe, cover it with a towel and move it into a box.", "Keep it quiet and warm, and note the exact location.", "Call your municipality's veterinary services, or 112."],
           tr: ["Yavaşça yaklaş, sakin bir sesle konuş. Korkmuş ve canı yanan hayvanlar ısırabilir.", "Güvenliyse üstünü bir havluyla örtüp bir kutuya al.", "Sessiz ve sıcak bir yerde tut, bulunduğu yeri not et.", "Belediyenin veteriner işleri birimini ya da 112'yi ara."] },
      v: { en: "there is bleeding, a broken bone, or it can't stand up.", tr: "kanama, kırık varsa ya da ayağa kalkamıyorsa." } },
    { cat: "season", who: "bonbon", art: "sun", bg: "#fff1b8",
      h: { en: "It's a very hot day", tr: "Hava çok sıcak" },
      p: { en: "The pavement is burning and animals are panting in the sun.", tr: "Kaldırım yanıyor, hayvanlar güneşin altında soluk soluğa." },
      s: { en: ["Put out bowls of fresh water in the shade and change them daily.", "Walk dogs early in the morning or in the evening.", "Check the pavement: if the back of your hand can't stay on it for 7 seconds, it's too hot for paws.", "Never leave an animal in a parked car, not even for a few minutes."],
           tr: ["Gölgeye temiz su kapları koy ve her gün değiştir.", "Köpekleri sabah erken ya da akşam yürüt.", "Kaldırımı kontrol et: elinin üstünü 7 saniye tutamıyorsan, patiler için de çok sıcaktır.", "Hiçbir hayvanı park etmiş bir arabada bırakma, birkaç dakikalığına bile."] },
      v: { en: "it is panting heavily, drooling, wobbling or collapses.", tr: "çok hızlı soluyor, salya akıtıyor, sendeliyor ya da yığılıyorsa." } },
    { cat: "season", who: "pamuk", art: "snow", bg: "#dfe6ff",
      h: { en: "Freezing night", tr: "Dondurucu bir gece" },
      p: { en: "Cats look for any warm spot, even inside parked cars.", tr: "Kediler her sıcak köşeyi arar; park etmiş arabaların motorunu bile." },
      s: { en: ["Bang on the car bonnet before starting the engine. Cats often sleep there.", "Give a little more food in winter; staying warm burns energy.", "Check that water bowls haven't frozen.", "A straw-filled cat house can keep a cat warm all night."],
           tr: ["Arabayı çalıştırmadan önce kaputa vur. Kediler sık sık orada uyur.", "Kışın biraz daha fazla mama ver; sıcak kalmak enerji harcatır.", "Su kaplarının donmadığından emin ol.", "İçi samanlı bir kedi evi bir kediyi bütün gece sıcak tutabilir."] },
      v: { en: "it is shivering hard, very cold to touch or not moving.", tr: "çok titriyorsa, dokununca buz gibiyse ya da hareket etmiyorsa." } },
    { cat: "food", who: "pamuk", art: "bowl", bg: "#ffe6cc",
      h: { en: "What should I feed them?", tr: "Onlara ne vermeliyim?" },
      p: { en: "You want to help, but not every food is safe for animals.", tr: "Yardım etmek istiyorsun ama her yiyecek hayvanlar için güvenli değil." },
      s: { en: ["Dry cat or dog food is the safest choice.", "Never give chocolate, grapes, onions, garlic, cooked bones, or salty and spicy leftovers.", "Feed at the same place and time, in small amounts.", "Clean up what's left so it doesn't bother neighbours or attract pests."],
           tr: ["En güvenli seçim kuru kedi ya da köpek maması.", "Asla çikolata, üzüm, soğan, sarımsak, pişmiş kemik ya da tuzlu, baharatlı artık verme.", "Aynı yerde, aynı saatte ve az miktarda besle.", "Artanları topla; komşuları rahatsız etmesin, haşere çekmesin."] },
      v: { en: "it ate something toxic, like chocolate or grapes.", tr: "çikolata ya da üzüm gibi zehirli bir şey yediyse." } },
    { cat: "health", who: "pamuk", art: "thermo", bg: "#e6f7ea",
      h: { en: "The cat looks sick", tr: "Kedi hasta görünüyor" },
      p: { en: "Runny eyes, a sneeze, and it hasn't touched its food.", tr: "Gözleri akıyor, hapşırıyor ve mamasına dokunmadı." },
      s: { en: ["Watch for warning signs: runny eyes or nose, not eating, vomiting, diarrhoea or hiding.", "Keep it somewhere warm and quiet, with water nearby.", "Don't give human medicine. Many common painkillers are poisonous to cats and dogs.", "Street animals can be treated by municipal vets for free."],
           tr: ["Uyarı işaretlerine dikkat et: göz ya da burun akıntısı, yememe, kusma, ishal ya da saklanma.", "Sıcak ve sessiz bir yerde, yakınında su olacak şekilde tut.", "İnsan ilacı verme. Yaygın ağrı kesicilerin çoğu kedi ve köpekler için zehirlidir.", "Sokak hayvanları belediye veterinerlerinde ücretsiz tedavi edilebilir."] },
      v: { en: "it hasn't eaten for more than a day, or it's breathing with difficulty.", tr: "bir günden uzun süredir yemiyorsa ya da zor nefes alıyorsa." } },
    { cat: "safety", who: "bonbon", art: "alert", bg: "#fff1b8",
      h: { en: "A scared dog is barking at you", tr: "Korkmuş bir köpek sana havlıyor" },
      p: { en: "It's tense, its tail is down, and it won't stop barking.", tr: "Gergin, kuyruğu aşağıda ve havlamayı bırakmıyor." },
      s: { en: ["Don't run and don't stare into its eyes.", "Stand sideways, keep your arms close and speak softly.", "Let it come to you, or walk away slowly.", "Never corner a scared dog or reach over its head."],
           tr: ["Koşma ve gözlerinin içine bakma.", "Yan dur, kollarını yanında tut ve sakin konuş.", "Sana gelmesine izin ver ya da yavaşça uzaklaş.", "Korkmuş bir köpeği asla köşeye sıkıştırma, başının üstünden uzanma."] },
      v: { en: "you were bitten. Wash the wound and see a doctor the same day.", tr: "ısırıldıysan. Yarayı yıka ve aynı gün doktora git." } },
    { cat: "health", who: "kiko", art: "poison", bg: "#e8f8d8",
      h: { en: "You suspect poisoning", tr: "Zehirlenmeden şüpheleniyorsun" },
      p: { en: "The animal is shaking, foaming at the mouth or having a seizure.", tr: "Hayvan titriyor, ağzından köpük geliyor ya da nöbet geçiriyor." },
      s: { en: ["Go to a vet immediately. Every minute matters.", "Don't try to make it vomit unless a vet tells you to.", "Take a sample or a photo of what it may have eaten.", "Report it: poisoning an animal on purpose is a crime in Türkiye."],
           tr: ["Hemen veterinere git. Her dakika önemli.", "Veteriner söylemedikçe kusturmaya çalışma.", "Yemiş olabileceği şeyden örnek al ya da fotoğrafını çek.", "Bildir: bir hayvanı bilerek zehirlemek Türkiye'de suçtur."] },
      v: { en: "you suspect poisoning at all. Don't wait for it to get worse.", tr: "zehirlenmeden en ufak şüphen varsa. Kötüleşmesini bekleme." } },
    { cat: "care", who: "pamuk", art: "vet", bg: "#fde3e8",
      h: { en: "There are more kittens every spring", tr: "Her bahar daha fazla yavru var" },
      p: { en: "The street gets more crowded, and many kittens don't survive.", tr: "Sokak kalabalıklaşıyor ve yavruların çoğu hayatta kalamıyor." },
      s: { en: ["Neutering is the kindest way to reduce the number of stray animals.", "Tell your municipality's veterinary services about unneutered animals.", "They collect, neuter and vaccinate the animals and bring them back to the same place.", "A notched or tagged ear usually means the animal is already neutered."],
           tr: ["Sokak hayvanı sayısını azaltmanın en insancıl yolu kısırlaştırmadır.", "Kısırlaştırılmamış hayvanları belediyenin veteriner işleri birimine bildir.", "Belediye hayvanları alır, kısırlaştırır, aşılar ve aynı yere geri bırakır.", "Kulağında çentik ya da küpe olan hayvan genelde zaten kısırlaştırılmıştır."] },
      v: { en: "you see a pregnant or nursing mother that looks unwell.", tr: "hamile ya da emziren bir anne hasta görünüyorsa." } },
    { cat: "care", who: "bonbon", art: "home", bg: "#efe4ff",
      h: { en: "You want to adopt a pet", tr: "Bir hayvan sahiplenmek istiyorsun" },
      p: { en: "You fell in love with a puppy. Are you ready?", tr: "Bir yavru köpeğe âşık oldun. Peki hazır mısın?" },
      s: { en: ["A pet is a 10–15 year promise. Think about time, money and where you'll live.", "Adopt from a shelter or the municipality instead of buying.", "Plan a first vet visit for vaccines and a check-up.", "In Türkiye, owned cats and dogs must be microchipped and registered."],
           tr: ["Bir evcil hayvan 10–15 yıllık bir sözdür. Zamanını, bütçeni ve yaşayacağın yeri düşün.", "Satın almak yerine barınaktan ya da belediyeden sahiplen.", "Aşılar ve genel kontrol için ilk veteriner ziyaretini planla.", "Türkiye'de sahipli kedi ve köpeklere mikroçip takılması ve kayıt yaptırılması zorunlu."] },
      v: { en: "you can no longer care for it: never abandon it. Contact a shelter to rehome it.", tr: "artık bakamıyorsan: asla sokağa bırakma. Yeni yuva için bir barınakla iletişime geç." } },
    { cat: "health", who: "bonbon", art: "bug", bg: "#ffe6cc",
      h: { en: "Fleas and ticks", tr: "Pire ve kene" },
      p: { en: "Your pet keeps scratching, or you found a tick after a walk.", tr: "Hayvanın sürekli kaşınıyor ya da yürüyüşten sonra bir kene buldun." },
      s: { en: ["Use regular flea and tick treatment recommended by your vet.", "Never use dog flea products on cats. Some contain permethrin, which is deadly for cats.", "Remove ticks with fine tweezers, pulling straight out, close to the skin.", "Check fur and ears after walks in grass or parks."],
           tr: ["Veterinerinin önerdiği pire ve kene ilaçlarını düzenli kullan.", "Köpek pire ilaçlarını asla kedilerde kullanma. Bazıları kediler için öldürücü olan permetrin içerir.", "Keneyi ince uçlu bir cımbızla deriye yakın tutup düz bir şekilde çek.", "Çimenlik ya da parkta yürüyüşten sonra tüyleri ve kulakları kontrol et."] },
      v: { en: "the skin is red and sore, or the animal seems weak after a tick bite.", tr: "deri kızarık ve yaralıysa ya da kene ısırığından sonra halsiz görünüyorsa." } },
    { cat: "baby", who: "pip", art: "nest", bg: "#e3f1ff",
      h: { en: "A baby bird is on the ground", tr: "Yerde bir yavru kuş var" },
      p: { en: "It's hopping around under a tree and can't fly yet.", tr: "Bir ağacın altında zıplıyor ve henüz uçamıyor." },
      s: { en: ["If it has feathers, it's probably learning to fly. Its parents are nearby, so leave it.", "If it has no feathers, gently put it back in the nest if you can reach it.", "Keep cats and dogs away from the area.", "Don't give it bread or water from a dropper; it can choke."],
           tr: ["Tüyleri varsa büyük ihtimalle uçmayı öğreniyordur. Anne babası yakındadır, olduğu yerde bırak.", "Tüysüzse ve yuvaya ulaşabiliyorsan nazikçe yuvasına geri koy.", "Kedileri ve köpekleri oradan uzak tut.", "Ekmek ya da damlalıkla su verme; boğulabilir."] },
      v: { en: "it is injured, or it has no feathers and you can't find the nest.", tr: "yaralıysa ya da tüysüzse ve yuvasını bulamıyorsan." } }
  ];

  const $ = (id) => document.getElementById(id);
  if (!$("tipCards")) return;
  let filter = "all";
  const flipped = new Set();

  function cardHTML(c, i, L) {
    const open = flipped.has(i);
    return `<li class="tip-card-item" data-cat="${c.cat}"${filter !== "all" && filter !== c.cat ? " hidden" : ""}>
      <article class="tcard${open ? " flipped" : ""}" style="--tbg:${c.bg}">
        <div class="tface tfront" aria-hidden="${open}">
          <div class="tart">
            <span class="tchip">${CATS[c.cat][L]}</span>
            <div class="trig" data-who="${c.who}"></div>
            <svg class="tprop" viewBox="0 0 120 120" aria-hidden="true">${ART[c.art]}</svg>
          </div>
          <div class="tbody">
            <h3>${c.h[L]}</h3>
            <p>${c.p[L]}</p>
            <button type="button" class="tflip" data-i="${i}" aria-expanded="${open}"${open ? " tabindex=\"-1\"" : ""}>${T.show[L]} <span aria-hidden="true">↻</span></button>
          </div>
        </div>
        <div class="tface tback" aria-hidden="${!open}">
          <p class="tsol">${T.solution[L]}</p>
          <h3>${c.h[L]}</h3>
          <ol>${c.s[L].map((x) => `<li>${x}</li>`).join("")}</ol>
          <p class="tvet"><b>${T.vet[L]}</b> ${c.v[L]}</p>
          <button type="button" class="tflip back" data-i="${i}" aria-expanded="${open}"${open ? "" : " tabindex=\"-1\""}><span aria-hidden="true">↺</span> ${T.back[L]}</button>
        </div>
      </article>
    </li>`;
  }

  function render() {
    const L = window.LPBH_LANG || "en";
    document.querySelectorAll("#tips [data-t]").forEach((el) => { if (T[el.dataset.t]) el.textContent = T[el.dataset.t][L]; });
    $("tipFilters").innerHTML = ["all", ...Object.keys(CATS)].map((k) =>
      `<button type="button" class="tfilter" data-f="${k}" aria-pressed="${filter === k}">${k === "all" ? T.all[L] : CATS[k][L]}</button>`).join("");
    $("tipCards").innerHTML = CARDS.map((c, i) => cardHTML(c, i, L)).join("");
    // Karakterler: animasyonsuz durur, karta gelince canlanır
    $("tipCards").querySelectorAll(".trig").forEach((box) => {
      if (window.Rig) box.appendChild(window.Rig.create(box.dataset.who, { cls: "tip-rig" }));
    });
  }

  $("tipFilters").addEventListener("click", (e) => {
    const b = e.target.closest(".tfilter");
    if (!b) return;
    filter = b.dataset.f;
    $("tipFilters").querySelectorAll(".tfilter").forEach((x) => x.setAttribute("aria-pressed", x === b));
    $("tipCards").querySelectorAll(".tip-card-item").forEach((li) => { li.hidden = filter !== "all" && li.dataset.cat !== filter; });
  });
  $("tipCards").addEventListener("click", (e) => {
    const b = e.target.closest(".tflip");
    if (!b) return;
    const i = +b.dataset.i;
    const card = b.closest(".tcard");
    const open = !flipped.has(i);
    open ? flipped.add(i) : flipped.delete(i);
    card.classList.toggle("flipped", open);
    card.querySelector(".tfront").setAttribute("aria-hidden", open);
    card.querySelector(".tback").setAttribute("aria-hidden", !open);
    card.querySelectorAll(".tflip").forEach((x) => x.setAttribute("aria-expanded", open));
    card.querySelector(".tfront .tflip").tabIndex = open ? -1 : 0;
    card.querySelector(".tback .tflip").tabIndex = open ? 0 : -1;
    (open ? card.querySelector(".tback .tflip") : card.querySelector(".tfront .tflip")).focus({ preventScroll: true });
    if (!open) { const r = card.querySelector(".rig"); if (r && window.Rig) window.Rig.act(r, "happy", 1200); }
  });
  $("tipCards").addEventListener("pointerover", (e) => {
    const c = e.target.closest(".tcard");
    if (c && !c.dataset.hover) { c.dataset.hover = "1"; const r = c.querySelector(".rig"); if (r && window.Rig) window.Rig.act(r, "happy", 1100); setTimeout(() => delete c.dataset.hover, 1400); }
  });
  window.addEventListener("lpbh:lang", render);
})();
