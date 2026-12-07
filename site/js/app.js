/* Çocuk Alanı'nın başlangıcı: dil, ses düğmeleri, kelime kutusu. */
(function () {
  const params = new URLSearchParams(location.search);
  let lang = "en";
  try { lang = localStorage.getItem("lpbh-lang") || "en"; } catch (e) {}
  if (params.get("lang") === "tr" || params.get("lang") === "en") lang = params.get("lang");
  window.LPBH_LANG = lang;

  const ui = (k) => window.UI[k][window.LPBH_LANG];

  function renderWords() {
    const L = window.LPBH_LANG;
    document.getElementById("words").innerHTML = window.WORDS.map(([en, tr]) =>
      `<span class="wordchip"><b>${en}</b><small>${tr}</small></span>`).join("");
  }

  function applyLang(first) {
    const L = window.LPBH_LANG;
    document.documentElement.lang = L;
    document.title = ui("brand");
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = ui(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => el.setAttribute("aria-label", ui(el.dataset.i18nAria)));
    document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === L));
    renderWords();
    if (!first) { window.Book.relang(); window.Games.relang(); }
  }
  document.querySelectorAll("[data-lang]").forEach((b) => b.addEventListener("click", () => {
    window.LPBH_LANG = b.dataset.lang;
    try { localStorage.setItem("lpbh-lang", b.dataset.lang); } catch (e) {}
    applyLang(false);
  }));

  // Ses ve müzik düğmeleri
  const soundBtn = document.getElementById("soundBtn");
  const musicBtn = document.getElementById("musicBtn");
  const syncAudioBtns = () => {
    soundBtn.setAttribute("aria-pressed", window.AudioFX.prefs.sound);
    musicBtn.setAttribute("aria-pressed", window.AudioFX.prefs.music);
  };
  soundBtn.addEventListener("click", () => { window.AudioFX.setSound(!window.AudioFX.prefs.sound); syncAudioBtns(); });
  musicBtn.addEventListener("click", () => { window.AudioFX.setMusic(!window.AudioFX.prefs.music); syncAudioBtns(); });
  syncAudioBtns();

  applyLang(true);
  // ?page=3 kitabı o sayfada, ?game=snack oyunu doğrudan açar (sunum için)
  window.Book.init(Number(params.get("page")) || 0);
  window.Games.init();
  if (params.get("game")) window.Games.start(params.get("game"));
})();
