# Little Paws, Big Hearts

İstanbul Aydın Üniversitesi İngilizce Öğretmenliği Bölümü hayvan refahı farkındalık projesinin web sitesi.
İki dilli (İngilizce / Türkçe), animasyonlu bir resimli kitap ve oyunlar içerir.

- `site/`: yayınlanan statik site (HTML, CSS, JavaScript; derleme adımı yok)
  - `/` giriş sayfası (`index.html`): iki alan arasında seçim
  - `/kids` Çocuk Alanı (`kids.html`): animasyonlu kitap ve oyunlar
  - `/adults` Yetişkin Alanı (`adults.html`): hayvan refahı rehberi ve proje bilgileri
- `site/js/content.js`: Çocuk Alanı metinleri, `site/js/adults.js`: Yetişkin Alanı metinleri
- `tools/build_rigs.py`: karakter sayfalarından animasyonlu SVG karakterleri üretir
- `little-paws-big-hearts/characters/`: karakter sayfaları
- `ILLUSTRASYON-REHBERI.md`: illüstrasyon üretimi ve siteye ekleme rehberi

Yerelde açmak için `site/index.html` dosyasını tarayıcıda açmak yeterli.
Vercel `vercel.json` ile `site/` klasörünü yayınlar; `cleanUrls` sayesinde sayfalar `/kids` ve `/adults` adreslerinde açılır.

## Baskı materyalleri (afiş ve sticker)

- `print/posters/`: A3 Türkçe afişler (HTML), `print/stickers/stickers.html`: sticker tasarımları
- `print/out/`: baskıya hazır çıktılar
  - `afis-*.pdf` (A3, tamamen vektör: karakterler ve sahneler `print/assets/vec/` SVG'lerinden), `afis-*.png` (300 dpi), `afis-*-onizleme.jpg`
  - `sticker-pdf/*.pdf`: tek tek sticker'lar, tamamen vektör (ölçeklenebilir), şeffaf zeminli, beyaz kesim kenarı vektör yol
  - `sticker/*.png`: 300 dpi, şeffaf zeminli, 2 mm beyaz kesim paylı tek tek sticker'lar
  - `sticker-sayfasi-A4.pdf`: vektör A4 sayfa, makasla kesim için ince gri kesim çizgili
  - `qr/`: şeffaf arka planlı vektör QR kodlar (SVG + PDF; siyah, mor, beyaz) — `python3 tools/build_qr.py`
- Yeniden üretmek için:
  ```
  python3 tools/build_print_assets.py   # karakter kesimleri ve QR kodlar
  python3 tools/vectorize_print.py      # karakter ve sahneleri vektöre (SVG) çevir
  cd tools && npm install && cd ..
  node tools/build_print.js             # afişler + ham sticker'lar
  python3 tools/stickers.py             # kesim konturu ve A4 sayfa
  ```

## Animasyonlar (tanıtım videosu, sunum, stand ekranı)

Tek bir JavaScript animasyon motoru (`site/film/`) bütün animasyonları üretir. Tarayıcıda canlı oynar,
videoya da kare kare (takılmasız) dönüştürülür.

- Tarayıcıda: `site/film/index.html?mode=promo&format=landscape&lang=tr`
  - `mode`: `promo` (tanıtım, 25 sn), `deck` (sunum açılışı, 39 sn), `loop` (stand ekranı, 36 sn, döngü)
  - `format`: `landscape` (16:9) ya da `portrait` (9:16, yalnızca tanıtım)
  - `lang`: `tr` ya da `en` · tıklayınca baştan oynar
  - Yayındaki site: `https://littlepawsbighearts.vercel.app/film/?mode=loop&lang=tr` (stand ekranında tam ekran açılabilir)
- Videolar `film/out/` klasörüne üretilir (repoya eklenmez, boyutları büyük):
  ```
  cd site && python3 -m http.server 8765 &      # yerel sunucu
  node tools/render_film.js promo portrait tr    # tek video
  node tools/render_film.js deck landscape en --preview   # yalnızca kontrol kareleri
  ```
  Ses kanalı (`tools/film_audio.py`) sitedeki ninni melodisi ve efektlerden kodla üretilir; stand döngüsü sessizdir.
- Giriş sayfasındaki canlı karakter sahnesi: `site/js/parade.js`

