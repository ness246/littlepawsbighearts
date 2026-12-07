/* Animasyonu kare kare yakalayıp MP4 üretir (takılmasız, her seferinde aynı sonuç).
   Kullanım:
     node tools/render_film.js promo landscape tr             → film/out/promo-landscape-tr.mp4 (müzikli)
     node tools/render_film.js promo portrait en --preview    → yalnızca 12 karelik kontrol
   Gerekli: site klasöründe yerel sunucu (cd site && python3 -m http.server 8765), ffmpeg (pip: imageio-ffmpeg) */
const fs = require("fs");
const path = require("path");
const { spawn, execFileSync } = require("child_process");
const puppeteer = require("puppeteer-core");

const [mode = "promo", format = "landscape", lang = "tr"] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const PREVIEW = process.argv.includes("--preview");
const FPS = 30;
const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "film", "out");
const FFMPEG = execFileSync("python3", ["-c", "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())"]).toString().trim();
const name = `${mode}-${mode === "promo" ? format + "-" : ""}${lang}`;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: "new" });
  const page = await browser.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));
  const W = format === "portrait" && mode === "promo" ? 1080 : 1920, H = W === 1080 ? 1920 : 1080;
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  await page.goto(`http://localhost:${process.env.PORT || 8765}/film/?render&mode=${mode}&format=${format}&lang=${lang}`, { waitUntil: "networkidle0" });
  await page.evaluate(() => window.FILM.ready());
  const info = await page.evaluate(() => ({ duration: window.FILM.duration, cues: window.FILM.cues }));
  const shot = async (t) => { await page.evaluate((t) => window.FILM.setTime(t), t); return page.screenshot({ type: "jpeg", quality: 92 }); };

  if (PREVIEW) {
    const times = Array.from({ length: 12 }, (_, i) => +(info.duration * (i + 0.5) / 12).toFixed(2));
    const dir = path.join(OUT, "onizleme", name);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    for (const t of times) fs.writeFileSync(path.join(dir, `${t.toFixed(2).padStart(5, "0")}.jpg`), await shot(t));
    console.log("önizleme:", name, errs.length ? "HATA: " + errs.join(" | ") : "");
    await browser.close();
    return;
  }

  // Kareler doğrudan ffmpeg'e akar
  const silent = path.join(OUT, `.${name}-sessiz.mp4`);
  const ff = spawn(FFMPEG, ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-",
    "-vf", "scale=out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-movflags", "+faststart", silent]);
  ff.stderr.on("data", (d) => process.stderr.write(d));
  const total = Math.round(info.duration * FPS);
  const t0 = Date.now();
  for (let f = 0; f < total; f++) {
    const buf = await shot(f / FPS);
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    if (f % 300 === 0) console.log(`  ${name}: ${f}/${total} kare`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on("close", r));
  await browser.close();

  // Müzik ve efektler (stand döngüsü sessiz)
  const final = path.join(OUT, `${name}.mp4`);
  if (mode === "loop") {
    fs.renameSync(silent, final);
  } else {
    const wav = path.join(OUT, `.${name}.wav`);
    const cuesFile = path.join(OUT, `.${name}-cues.json`);
    fs.writeFileSync(cuesFile, JSON.stringify(info));
    execFileSync("python3", [path.join(__dirname, "film_audio.py"), cuesFile, wav], { stdio: "inherit" });
    execFileSync(FFMPEG, ["-y", "-loglevel", "error", "-i", silent, "-i", wav, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", final]);
    [silent, wav, cuesFile].forEach((f) => fs.unlinkSync(f));
  }
  console.log(`hazır: ${path.relative(ROOT, final)} (${((Date.now() - t0) / 1000).toFixed(0)} sn)${errs.length ? " HATA: " + errs.join(" | ") : ""}`);
})();
