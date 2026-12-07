/* Giriş sayfasındaki canlı sahne: dört dost yan yana; ara sıra biri zıplayıp selam verir, dokununca tepki verir. */
(function () {
  const box = document.getElementById("parade");
  if (!box || !window.Rig) return;
  const LINES = {
    bonbon: { tr: "Hav hav! Ben Bonbon!", en: "Woof! I'm Bonbon!" },
    kiko: { tr: "Merhaba! Ben Kiko!", en: "Hi! I'm Kiko!" },
    pamuk: { tr: "Miyav! Ben Pamuk!", en: "Meow! I'm Pamuk!" },
    pip: { tr: "Cik cik! Ben Pip!", en: "Tweet! I'm Pip!" }
  };
  const lang = () => document.documentElement.lang === "tr" ? "tr" : "en";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const HEART = '<svg viewBox="0 0 100 90"><path d="M50 84 C20 62 4 44 4 26 C4 12 15 4 28 4 C38 4 46 10 50 18 C54 10 62 4 72 4 C85 4 96 12 96 26 C96 44 80 62 50 84 Z" fill="#f0708a" stroke="#2d2433" stroke-width="6"/></svg>';

  const rigs = ["bonbon", "kiko", "pamuk", "pip"].map((who) => {
    const slot = document.createElement("button");
    slot.type = "button";
    slot.className = `parade-slot is-${who}`;
    slot.setAttribute("aria-label", LINES[who].en);
    const r = window.Rig.create(who);
    slot.appendChild(r);
    box.appendChild(slot);
    slot.addEventListener("click", (e) => { e.preventDefault(); cheer(slot, r, who); });
    return { slot, r, who };
  });

  function cheer(slot, r, who) {
    window.Rig.act(r, "happy", 1300);
    slot.querySelectorAll(".parade-bubble").forEach((b) => b.remove());
    const b = document.createElement("span");
    b.className = "parade-bubble";
    b.textContent = LINES[who][lang()];
    slot.appendChild(b);
    setTimeout(() => b.remove(), 2200);
    for (let i = 0; i < 3; i++) {
      const h = document.createElement("span");
      h.className = "parade-heart";
      h.innerHTML = HEART;
      h.style.left = `${35 + i * 15}%`;
      h.style.animationDelay = `${i * 120}ms`;
      slot.appendChild(h);
      setTimeout(() => h.remove(), 1600);
    }
  }
  if (!reduce) {
    let k = 0;
    setInterval(() => {
      if (document.hidden) return;
      const q = rigs[k++ % rigs.length];
      cheer(q.slot, q.r, q.who);
    }, 2600);
  }
})();
