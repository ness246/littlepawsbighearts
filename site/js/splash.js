/* Açılış ekranı: her yüklemede görünür, yalnızca dokunarak/tıklayarak ya da bir tuşla kapanır.
   <body> açılışının hemen ardından yüklenir ki içerik görünmeden örtsün. ?nosplash ile atlanabilir. */
(function () {
  const params = new URLSearchParams(location.search);
  if (params.has("nosplash")) return;

  let lang = "en";
  try { lang = localStorage.getItem("lpbh-lang") || "en"; } catch (e) {}
  if (params.get("lang") === "tr" || params.get("lang") === "en") lang = params.get("lang");
  const title = lang === "tr" ? "Küçük Patiler, Kocaman Kalpler" : "Little Paws, Big Hearts";
  const kicker = lang === "tr" ? "Bir hayvan sevgisi projesi" : "An animal love project";
  const start = lang === "tr" ? "Başlamak için dokun" : "Tap to start";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Harfler kelime kelime gruplanır ki satır kelimenin ortasından bölünmesin
  let n = 0;
  const letters = title.split(" ").map((w) =>
    `<span class="sp-word">${[...w].map((ch) => `<span style="--i:${n++}">${ch}</span>`).join("")}</span>`).join(" ");

  const el = document.createElement("div");
  el.className = "splash" + (reduce ? " calm" : "");
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-label", title);
  el.innerHTML = `
    <div class="sp-pattern" aria-hidden="true"></div>
    <div class="sp-center">
      <p class="sp-kicker">${kicker}</p>
      <h1 class="sp-title">${letters}</h1>
      <button type="button" class="sp-start">${start}</button>
    </div>`;
  document.documentElement.classList.add("splash-on");
  document.body.prepend(el);
  const btn = el.querySelector(".sp-start");
  btn.focus({ preventScroll: true });

  let closed = false;
  function close() {
    if (closed) return;
    closed = true;
    el.classList.add("out");
    document.documentElement.classList.remove("splash-on");
    setTimeout(() => el.remove(), reduce ? 200 : 900);
    // QR ile bir bölüme gelindiyse (ör. #report) açılış kapanınca oraya git
    if (location.hash.length > 1) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) setTimeout(() => target.scrollIntoView({ behavior: reduce ? "auto" : "smooth" }), 250);
    }
  }
  // Yalnızca kullanıcının dokunuşuyla kapanır (otomatik kapanma yok)
  el.addEventListener("click", close);
  el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " " || e.key === "Escape") { e.preventDefault(); close(); } });
})();
