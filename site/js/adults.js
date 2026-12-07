/* Yetişkin Alanı: içerik (İngilizce + Türkçe) ve sayfanın oluşturulması. */
(function () {
  const params = new URLSearchParams(location.search);
  let lang = "en";
  try { lang = localStorage.getItem("lpbh-lang") || "en"; } catch (e) {}
  if (params.get("lang") === "tr" || params.get("lang") === "en") lang = params.get("lang");

  const C = {
    brand: { en: "Little Paws, Big Hearts", tr: "Küçük Patiler, Kocaman Kalpler" },
    navDay: { en: "24 hours", tr: "24 saat" },
    navWelfare: { en: "Welfare", tr: "Refah" },
    navTips: { en: "Tips", tr: "Tüyolar" },
    navCathouse: { en: "Cat house", tr: "Kedi evi" },
    navBirdhouse: { en: "Bird house", tr: "Kuş evi" },
    navPassport: { en: "Passport", tr: "Pasaport" },
    navReport: { en: "Report", tr: "Bildir" },
    navProject: { en: "Our project", tr: "Projemiz" },
    navKids: { en: "Kids Zone", tr: "Çocuk Alanı" },

    heroKicker: { en: "Adult Zone · Animal welfare", tr: "Yetişkin Alanı · Hayvan refahı" },
    heroTitle: { en: "Loving animals is the start. Caring for them is the work.", tr: "Hayvanları sevmek başlangıç. Onlara bakmak asıl iş." },
    heroLead: {
      en: "Stray animals face hunger, unsafe shelter, illness, neglect and violence. This page explains what animal welfare means and what you can do this week, on campus and on your own street.",
      tr: "Sokak hayvanları açlık, güvensiz barınma, hastalık, ihmal ve şiddetle karşı karşıya. Bu sayfada hayvan refahının ne demek olduğunu ve bu hafta kampüste ve kendi sokağında neler yapabileceğini bulacaksın."
    },
    heroBtn1: { en: "Follow Pamuk's day", tr: "Pamuk'un gününü izle" },
    heroBtn2: { en: "Our project", tr: "Projemiz" },

    welfareKicker: { en: "The basics", tr: "Temel bilgiler" },
    welfareTitle: { en: "What animal welfare means", tr: "Hayvan refahı ne demek?" },
    welfareLead: {
      en: "Animal welfare is not only affection. It means an animal's basic needs are met and it can live without fear or pain. Welfare scientists describe this with the Five Freedoms.",
      tr: "Hayvan refahı yalnızca sevgi göstermek değildir. Hayvanın temel ihtiyaçlarının karşılanması, korku ve acı çekmeden yaşayabilmesi demektir. Bilim insanları bunu Beş Özgürlük ile tanımlar."
    },
    freedomsSource: { en: "Source: the Five Freedoms, UK Farm Animal Welfare Council (1979).", tr: "Kaynak: Beş Özgürlük, Birleşik Krallık Çiftlik Hayvanları Refahı Konseyi (1979)." },
    freedoms: [
      { icon: "bowl", h: { en: "From hunger and thirst", tr: "Açlık ve susuzluktan" }, p: { en: "Fresh water and a proper diet.", tr: "Temiz su ve uygun beslenme." } },
      { icon: "home", h: { en: "From discomfort", tr: "Rahatsızlıktan" }, p: { en: "Shelter and a comfortable place to rest.", tr: "Barınak ve rahat bir dinlenme yeri." } },
      { icon: "plus", h: { en: "From pain, injury and disease", tr: "Acı, yaralanma ve hastalıktan" }, p: { en: "Prevention, quick diagnosis and treatment.", tr: "Koruma, erken teşhis ve tedavi." } },
      { icon: "paw", h: { en: "To behave naturally", tr: "Doğal davranabilmek" }, p: { en: "Enough space and the company of their own kind.", tr: "Yeterli alan ve kendi türünden arkadaşlar." } },
      { icon: "heart", h: { en: "From fear and distress", tr: "Korku ve stresten" }, p: { en: "Conditions and treatment that avoid suffering.", tr: "Acı çektirmeyen koşullar ve davranış." } }
    ],

    problemsKicker: { en: "On the street", tr: "Sokakta" },
    problemsTitle: { en: "What stray animals face, and how you can help", tr: "Sokak hayvanları neyle karşılaşıyor, sen nasıl yardım edebilirsin?" },
    problemHead: { en: "Problem", tr: "Sorun" },
    helpHead: { en: "What you can do", tr: "Yapabileceğin" },
    problems: [
      { h: { en: "Hunger and thirst", tr: "Açlık ve susuzluk" },
        p: { en: "Keep a small bag of dry food in your bag. Leave a bowl of clean water outside, especially in summer, and check it hasn't frozen in winter.", tr: "Çantanda küçük bir poşet kuru mama taşı. Özellikle yazın dışarıya bir kap temiz su koy; kışın donmadığından emin ol." } },
      { h: { en: "Cold and unsafe shelter", tr: "Soğuk ve güvensiz barınma" },
        p: { en: "A box or small house raised off the ground and lined with straw keeps animals dry. Straw stays drier than blankets.", tr: "Yerden yükseltilmiş, içine saman serilmiş bir kutu ya da kulübe hayvanları kuru tutar. Saman, battaniyeden daha kuru kalır." } },
      { h: { en: "Illness and injury", tr: "Hastalık ve yaralanma" },
        p: { en: "Call your municipality's veterinary services for injured animals. Support neutering and vaccination; many municipalities provide them for free.", tr: "Yaralı hayvanlar için belediyenin veteriner işleri birimini ara. Kısırlaştırma ve aşıyı destekle; pek çok belediye bunları ücretsiz yapıyor." } },
      { h: { en: "Neglect", tr: "İhmal" },
        p: { en: "An owned animal left without food, water or care is neglected too. Talk to the owner calmly first, and report it if nothing changes.", tr: "Yiyeceksiz, susuz ya da bakımsız bırakılan sahipli bir hayvan da ihmal ediliyordur. Önce sahibiyle sakin bir şekilde konuş, bir şey değişmezse bildir." } },
      { h: { en: "Violence", tr: "Şiddet" },
        p: { en: "Don't look away. Stay safe, note what you saw, and report it right away.", tr: "Görmezden gelme. Kendi güvenliğini koru, gördüklerini not al ve hemen bildir." } }
    ],

    reportKicker: { en: "Speak up", tr: "Sesini çıkar" },
    reportTitle: { en: "Recognize and report cruelty", tr: "Şiddeti ve ihmali fark et, bildir" },
    signsTitle: { en: "Warning signs", tr: "Uyarı işaretleri" },
    signs: [
      { en: "Open wounds, limping or injuries that are not treated", tr: "Açık yaralar, topallama ya da tedavi edilmeyen yaralanmalar" },
      { en: "A very thin body, with no food or water around", tr: "Çok zayıf bir beden; çevrede yiyecek ya da su olmaması" },
      { en: "Kept chained or locked in a tiny space all the time", tr: "Sürekli zincirde ya da çok dar bir alanda kapalı tutulmak" },
      { en: "Left without shelter in extreme heat or cold", tr: "Aşırı sıcakta ya da soğukta barınaksız bırakılmak" },
      { en: "Someone hitting, kicking, poisoning or throwing things at an animal", tr: "Birinin hayvana vurması, tekme atması, onu zehirlemesi ya da ona bir şey fırlatması" }
    ],
    stepsTitle: { en: "How to report", tr: "Nasıl bildirilir?" },
    steps: [
      { en: "Keep yourself safe. Don't confront anyone aggressively.", tr: "Kendi güvenliğini koru. Kimseyle sert bir şekilde yüzleşme." },
      { en: "Note the place, the time and what you saw. Take photos or video only if it is safe.", tr: "Yeri, saati ve gördüklerini not al. Yalnızca güvenliyse fotoğraf ya da video çek." },
      { en: "Call 112, or your municipality's veterinary services. In Istanbul you can also call the İBB Beyaz Masa line, 153.", tr: "112'yi ya da belediyenin veteriner işleri birimini ara. İstanbul'da İBB Beyaz Masa 153 hattını da arayabilirsin." },
      { en: "Animal rights groups such as HAYTAP can guide you through the next steps.", tr: "HAYTAP gibi hayvan hakları kuruluşları sonraki adımlarda sana yol gösterebilir." }
    ],
    emergency: { en: "Emergency", tr: "Acil" },
    beyazMasa: { en: "İBB Beyaz Masa (Istanbul)", tr: "İBB Beyaz Masa (İstanbul)" },
    lawTitle: { en: "It is a crime", tr: "Bu bir suç" },
    lawText: {
      en: "Since the 2021 amendments to Animal Protection Law No. 5199, harming animals is a criminal offence in Türkiye, not just a fine.",
      tr: "5199 sayılı Hayvanları Koruma Kanunu'nda 2021'de yapılan değişikliklerle Türkiye'de hayvanlara zarar vermek yalnızca para cezası değil, bir suçtur."
    },

    projectKicker: { en: "Istanbul Aydın University", tr: "İstanbul Aydın Üniversitesi" },
    projectTitle: { en: "Our project", tr: "Projemiz" },
    projectLead: {
      en: "We are English Language Teaching students at Istanbul Aydın University. We want to help university students develop empathy, responsibility and respect for animals, and take small but meaningful actions.",
      tr: "İstanbul Aydın Üniversitesi İngilizce Öğretmenliği öğrencileriyiz. Üniversite öğrencilerinin hayvanlara karşı empati, sorumluluk ve saygı geliştirmesine ve küçük ama anlamlı adımlar atmasına yardım etmek istiyoruz."
    },
    topicTitle: { en: "Our topic", tr: "Konumuz" },
    topic: {
      en: "Animal welfare includes not only loving animals but also taking care of their basic needs. Stray animals face hunger, unsafe living conditions, illness, neglect and violence. We want to raise awareness among university students and help them understand that animals have basic needs and should always be treated with kindness and respect.",
      tr: "Hayvan refahı yalnızca hayvanları sevmek değil, temel ihtiyaçlarını karşılamak demektir. Sokak hayvanları açlık, güvensiz yaşam koşulları, hastalık, ihmal ve şiddetle karşı karşıya. Üniversite öğrencileri arasında farkındalık yaratmak ve hayvanların temel ihtiyaçları olduğunu, onlara her zaman nezaket ve saygıyla davranılması gerektiğini anlatmak istiyoruz."
    },
    goalsTitle: { en: "Our goals", tr: "Amaçlarımız" },
    goals: [
      { icon: "heart", h: { en: "Raise awareness", tr: "Farkındalık yaratmak" }, p: { en: "Inform students about animal welfare, neglect and cruelty, and the basic needs of animals.", tr: "Öğrencileri hayvan refahı, ihmal, şiddet ve hayvanların temel ihtiyaçları hakkında bilgilendirmek." } },
      { icon: "paw", h: { en: "Build empathy", tr: "Empati geliştirmek" }, p: { en: "Promote affection, care, responsibility and respect for all living beings.", tr: "Tüm canlılara karşı sevgi, özen, sorumluluk ve saygıyı teşvik etmek." } },
      { icon: "arrow", h: { en: "Encourage action", tr: "Harekete geçirmek" }, p: { en: "Encourage small but meaningful steps, like leaving food and clean water, and reacting to neglect and violence.", tr: "Mama ve temiz su bırakmak, ihmal ve şiddete karşı ses çıkarmak gibi küçük ama anlamlı adımlara teşvik etmek." } }
    ],
    teamTitle: { en: "Project team", tr: "Proje ekibi" },
    partnersTitle: { en: "Institution", tr: "Kurum" },
    partners: { en: ["Istanbul Aydın University", "English Language Teaching Department"], tr: ["İstanbul Aydın Üniversitesi", "İngilizce Öğretmenliği Bölümü"] },

    kidsTitle: { en: "Teaching kindness early", tr: "Nezaketi erken yaşta öğretmek" },
    kidsText: {
      en: "Have children around? Our Kids Zone has an animated picture book and four games for ages 4 to 10, in English and Turkish.",
      tr: "Çevrende çocuklar mı var? Çocuk Alanı'mızda 4–10 yaş için İngilizce ve Türkçe, animasyonlu bir resimli kitap ve dört oyun var."
    },
    kidsBtn: { en: "Open the Kids Zone", tr: "Çocuk Alanı'nı aç" },
    credit: {
      en: "A project by Istanbul Aydın University, English Language Teaching Department.",
      tr: "İstanbul Aydın Üniversitesi İngilizce Öğretmenliği Bölümü tarafından hazırlanmıştır."
    }
  };
  const t = (k, ...a) => { const v = C[k][lang]; return typeof v === "function" ? v(...a) : v; };
  const L = (o) => o[lang];

  // Basit çizgi ikonlar
  const ICON = {
    bowl: '<path d="M4 11h16l-1.6 6.4a2 2 0 0 1-1.9 1.6H7.5a2 2 0 0 1-1.9-1.6Z"/><path d="M8 8c0-1 1-1 1-2M12 8c0-1 1-1 1-2M16 8c0-1 1-1 1-2"/>',
    home: '<path d="M4 11 12 4l8 7"/><path d="M6 10v9h12v-9"/><path d="M10 19v-5h4v5"/>',
    plus: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>',
    paw: '<ellipse cx="12" cy="15.5" rx="4" ry="3.3"/><circle cx="6.5" cy="10.5" r="1.7"/><circle cx="10" cy="7" r="1.7"/><circle cx="14" cy="7" r="1.7"/><circle cx="17.5" cy="10.5" r="1.7"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
    poster: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    box: '<path d="M3 9h18v11H3Z"/><path d="M3 9l3-4h12l3 4"/><path d="M9 14h6"/>',
    web: '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 8h18M8 21h8M12 18v3"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>'
  };
  const icon = (k) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;



  function render() {
    document.documentElement.lang = lang;
    document.title = `${lang === "tr" ? "Yetişkin Alanı" : "Adult Zone"} · ${t("brand")}`;
    document.querySelectorAll("[data-t]").forEach((el) => { if (C[el.dataset.t]) el.textContent = t(el.dataset.t); });
    document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === lang));

    document.getElementById("freedoms").innerHTML = C.freedoms.map((f) =>
      `<li class="freedom">${icon(f.icon)}<h3>${L(f.h)}</h3><p>${L(f.p)}</p></li>`).join("");
    document.getElementById("problems").innerHTML =
      `<div class="prob-row prob-head" aria-hidden="true"><span>${t("problemHead")}</span><span>${t("helpHead")}</span></div>` +
      C.problems.map((p) => `<div class="prob-row"><h3>${L(p.h)}</h3><p>${L(p.p)}</p></div>`).join("");
    document.getElementById("signs").innerHTML = C.signs.map((s) => `<li>${L(s)}</li>`).join("");
    document.getElementById("steps").innerHTML = C.steps.map((s) => `<li>${L(s)}</li>`).join("");
    document.getElementById("goals").innerHTML = C.goals.map((a) =>
      `<li class="activity">${icon(a.icon)}<div><h3>${L(a.h)}</h3><p>${L(a.p)}</p></div></li>`).join("");
    document.getElementById("partners").innerHTML = L(C.partners).map((p) => `<li>${p}</li>`).join("");
    // Diğer bölümler (24 saat, kedi evi, pasaport) dil değişimini buradan duyar
    window.LPBH_LANG = lang;
    window.dispatchEvent(new CustomEvent("lpbh:lang", { detail: lang }));
  }
  document.querySelectorAll("[data-lang]").forEach((b) => b.addEventListener("click", () => {
    lang = b.dataset.lang;
    try { localStorage.setItem("lpbh-lang", lang); } catch (e) {}
    render();
  }));
  window.LPBH_LANG = lang;
  window.ADULT_ICON = icon;
  // Diğer betikler yüklendikten sonra ilk çizim
  window.addEventListener("DOMContentLoaded", render);
})();
