/* Sunum sahnesi için sitenin ekran görüntülerini alır: site/film/assets/shot-*.jpg
   Kullanım: (site klasöründe yerel sunucu açıkken) node tools/film_shots.js */
const puppeteer = require("puppeteer-core");
const path = require("path");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const OUT = path.resolve(__dirname, "..", "site", "film", "assets");
(async () => {
  const b = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new" });
  const p = await b.newPage();
  await p.setViewport({ width: 1440, height: 900 });
  for (const lang of ["tr", "en"]) {
    await p.goto(`http://localhost:8765/kids.html?nosplash&page=1&lang=${lang}`, { waitUntil: "networkidle0" });
    await sleep(1800);
    await p.screenshot({ path: path.join(OUT, `shot-kids-${lang}.jpg`), type: "jpeg", quality: 85, clip: { x: 120, y: 70, width: 1200, height: 750 } });
    await p.goto(`http://localhost:8765/adults.html?nosplash&lang=${lang}`, { waitUntil: "networkidle0" });
    await sleep(800);
    await p.screenshot({ path: path.join(OUT, `shot-adults-${lang}.jpg`), type: "jpeg", quality: 85, fullPage: false });
    console.log("ekran görüntüsü:", lang);
  }
  await b.close();
})();
