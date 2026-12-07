/* Afiş ve sticker baskı dosyalarını üretir.
   Kullanım: node tools/build_print.js            (hepsi)
             node tools/build_print.js afis-1     (adı eşleşenler)
   Çıktı: print/out/  — afişler: A3 PDF + 300 dpi PNG + önizleme JPG; sticker'lar: tek tek PNG (stickers.py ile kesim konturu eklenir) */
const fs = require("fs");
const path = require("path");
const puppeteer = require("puppeteer-core");
const { execFileSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "print", "out");
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const MM = 96 / 25.4; // CSS px / mm
const DPI = 300;
const filter = process.argv[2] || "";

// PDF'in tamamen vektör olması için: PNG karakter/sahne görsellerini SVG sürümleriyle değiştir,
// CSS ile çizilen (Chrome'un PDF'e resim olarak gömdüğü) pati desenini gerçek vektör patilerle yeniden çiz.
async function vectorize(page) {
  await page.evaluate(async () => {
    document.documentElement.classList.add("vec");
    const swaps = [];
    document.querySelectorAll("img").forEach((im) => {
      const src = im.getAttribute("src") || "";
      let m = src.match(/assets\/(char-[a-z]+-[a-z]+)\.png$/);
      let next = m && src.replace(m[0], `assets/vec/${m[1]}.svg`);
      m = src.match(/little-paws-big-hearts\/site\/img\/([a-z]+-(?:bg|fg))\.png$/);
      if (m) next = src.replace(m[0], `print/assets/vec/${m[1]}.svg`).replace("../../print/", "../");
      if (next) swaps.push(new Promise((r) => { im.onload = im.onerror = r; im.src = next; }));
    });
    await Promise.all(swaps);
    // Pati deseni: her desenli kutuya döşenmiş vektör patiler
    const PAW = '<ellipse cx="50" cy="66" rx="22" ry="18"/><ellipse cx="22" cy="42" rx="9" ry="12"/><ellipse cx="40" cy="26" rx="9" ry="12"/><ellipse cx="60" cy="26" rx="9" ry="12"/><ellipse cx="78" cy="42" rx="9" ry="12"/>';
    const MM = 96 / 25.4, T = 34 * MM; // desen karesi 34 mm (CSS ile aynı)
    document.querySelectorAll(".p-head, .poster.dark").forEach((box) => {
      const w = box.offsetWidth, h = box.offsetHeight, sc = T / 160;
      let g = "";
      for (let y = 0; y < h + T; y += T) for (let x = 0; x < w + T; x += T) {
        g += `<g transform="translate(${x} ${y}) scale(${sc})"><g transform="translate(14 18) rotate(-18 20 20) scale(.4)">${PAW}</g><g transform="translate(92 92) rotate(22 20 20) scale(.4)">${PAW}</g></g>`;
      }
      const op = box.classList.contains("dark") ? 0.07 : 0.1;
      const svg = `<svg class="vec-paws" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="position:absolute;inset:0;pointer-events:none;z-index:0"><g fill="#fff3e2" fill-opacity="${op}">${g}</g></svg>`;
      box.insertAdjacentHTML("afterbegin", svg);
    });
  });
}

async function settle(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; }))));
  });
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: "new", args: ["--allow-file-access-from-files"] });
  // Afişler (A3)
  for (const f of fs.readdirSync(path.join(ROOT, "print", "posters")).filter((f) => f.endsWith(".html") && f.includes(filter))) {
    const name = f.replace(".html", "");
    const page = await browser.newPage();
    const w = Math.round(297 * MM), h = Math.round(420 * MM);
    await page.setViewport({ width: w, height: h, deviceScaleFactor: DPI / 96 });
    await page.goto("file://" + path.join(ROOT, "print", "posters", f), { waitUntil: "networkidle0" });
    await settle(page);
    await vectorize(page);
    // Taşma kontrolü: gövde içeriği alt bilginin altına kayıyor mu, metin satırları üst üste biniyor mu?
    const overflow = await page.evaluate(() => {
      const body = document.querySelector(".p-body"), foot = document.querySelector(".p-foot");
      if (!body || !foot) return 0;
      const last = [...body.children].reduce((m, el) => Math.max(m, el.getBoundingClientRect().bottom), 0);
      return Math.round((last - foot.getBoundingClientRect().top) / (96 / 25.4));
    });
    if (overflow > -2) console.log(`  UYARI: ${name} gövdesi alt bilgiye ${overflow + 2} mm fazla yaklaşıyor/taşıyor`);
    await page.pdf({ path: path.join(OUT, name + ".pdf"), width: "297mm", height: "420mm", printBackground: true, preferCSSPageSize: true });
    await page.screenshot({ path: path.join(OUT, name + ".png"), clip: { x: 0, y: 0, width: w, height: h } });
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
    await page.screenshot({ path: path.join(OUT, name + "-onizleme.jpg"), type: "jpeg", quality: 80, clip: { x: 0, y: 0, width: w, height: h } });
    console.log("afiş:", name);
    await page.close();
  }
  // Sticker'lar: önce şeffaf PNG (A4 sayfa ve kesim yolu için), sonra her biri ayrı vektör PDF
  const sf = path.join(ROOT, "print", "stickers", "stickers.html");
  if (fs.existsSync(sf) && "sticker".includes(filter || "sticker")) {
    const RAW = path.join(OUT, "sticker-ham");
    fs.mkdirSync(RAW, { recursive: true });
    const page = await browser.newPage();
    await page.setViewport({ width: 1400, height: 1000, deviceScaleFactor: DPI / 96 });
    await page.goto("file://" + sf, { waitUntil: "networkidle0" });
    await settle(page);
    await vectorize(page);
    const ids = await page.$$eval(".sticker", (els) => els.map((e) => e.id));
    const clips = {};
    for (const id of ids) {
      // Sticker'ın kutusundan taşan parçalar (karakterler, eğik bantlar) kesilmesin diye
      // bütün alt öğelerin kapladığı alan ölçülür; diğer sticker'lar o sırada gizlenir.
      const clip = await page.evaluate((id) => {
        document.querySelectorAll(".sticker").forEach((s) => { s.style.visibility = s.id === id ? "visible" : "hidden"; });
        const el = document.getElementById(id);
        let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
        [el, ...el.querySelectorAll("*")].forEach((n) => {
          const q = n.getBoundingClientRect();
          if (!q.width || !q.height) return;
          l = Math.min(l, q.left); t = Math.min(t, q.top); r = Math.max(r, q.right); b = Math.max(b, q.bottom);
        });
        const pad = 16; // kesim kenarı için pay (CSS px ≈ 4 mm)
        const x = Math.floor(l - pad + scrollX), y = Math.floor(t - pad + scrollY);
        const box = el.getBoundingClientRect();
        // ox/oy: sticker kutusunun bu alan içindeki yeri (PDF'te tek başına yerleştirmek için)
        return { x, y, width: Math.ceil(r - l + pad * 2), height: Math.ceil(b - t + pad * 2), ox: box.left + scrollX - x, oy: box.top + scrollY - y };
      }, id);
      clips[id] = clip;
      await page.screenshot({ path: path.join(RAW, id + ".png"), omitBackground: true, clip, captureBeyondViewport: true });
    }
    fs.writeFileSync(path.join(RAW, "clips.json"), JSON.stringify(clips));
    execFileSync("python3", [path.join(__dirname, "stickers.py"), "--paths"], { stdio: "inherit" });
    const cuts = JSON.parse(fs.readFileSync(path.join(RAW, "cutpaths.json"), "utf8"));
    const PDFDIR = path.join(OUT, "sticker-pdf");
    fs.mkdirSync(PDFDIR, { recursive: true });
    for (const id of ids) {
      const c = clips[id];
      // Her sticker kendi boş sayfasına tek başına konur: PDF düzeni diğer sticker'lardan etkilenmez
      await page.goto("file://" + sf, { waitUntil: "networkidle0" });
      await settle(page);
      await vectorize(page);
      await page.evaluate((id, c, d) => {
        const el = document.getElementById(id);
        el.style.position = "absolute";
        el.style.left = c.ox + "px";
        el.style.top = c.oy + "px";
        el.style.zIndex = 1;
        document.body.replaceChildren(el);
        document.body.style.cssText = `margin:0;padding:0;width:${c.width}px;height:${c.height}px;position:relative;overflow:hidden;display:block`;
        // beyaz kesim kenarı: vektör yol, sticker'ın arkasında
        document.body.insertAdjacentHTML("afterbegin", `<svg width="${c.width}" height="${c.height}" viewBox="0 0 ${c.width} ${c.height}" style="position:absolute;left:0;top:0;z-index:0"><path d="${d}" fill="#ffffff"/></svg>`);
        document.head.insertAdjacentHTML("beforeend", `<style>@page { size: ${c.width}px ${c.height}px; margin: 0 } html { width:${c.width}px; height:${c.height}px; }</style>`);
      }, id, c, cuts[id]);
      await page.pdf({ path: path.join(PDFDIR, id + ".pdf"), printBackground: true, preferCSSPageSize: true, pageRanges: "1" });
      console.log("sticker:", id);
    }
    await page.close();
  }
  await browser.close();
})();
