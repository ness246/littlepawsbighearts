# İllüstrasyon Rehberi — Little Paws, Big Hearts

Sitede şu an benim SVG ile çizdiğim yer tutucu karakterler var. Bu rehber, onların yerine ChatGPT ile gerçek illüstrasyon üretmek için.

## Karakterler

| İsim | Tür | Kişilik | Renkler |
|---|---|---|---|
| **Bonbon** | Kaniş (poodle) | Neşeli, sevecen; barınaktan sahiplenilmiş | Krem / açık pembe tüyler, pembe tasma, sarı künye |
| **Kiko** | Tilki | Utangaç, yabani, meraklı | Turuncu, beyaz yanaklar ve göğüs, koyu kahve kulak içi ve pati |
| **Pamuk** | Sokak kedisi | Sakin, tatlı | Beyaz, sağ kulağı ve sağ gözü çevresi gri lekeli |
| **Pip** | Serçe | Minik, hareketli | Kahverengi, krem göğüs, sarı gaga |

## 1. Adım — Önce karakter sayfası (en önemli adım)

ChatGPT her görselde karakteri biraz farklı çizer. Bunu önlemek için **önce her karakterin bir karakter sayfasını** üretip kaydedin, sonraki her sahnede o görseli ek olarak yükleyip "bu karakteri kullan" deyin.

**Ortak stil cümlesi** (her prompt'un sonuna ekleyin):

```
Style: flat children's picture-book illustration, simple rounded shapes, thick dark plum outlines (#2d2433), limited soft color palette, subtle grain texture, no gradients, no text, cute and friendly, suitable for ages 4–10.
```

**Karakter sayfası prompt'u (örnek: Bonbon):**

```
Character sheet of "Bonbon", a small cream-colored poodle with fluffy pale-pink ear puffs and a round top-knot, a pink collar with a small yellow round tag, black dot eyes and pink cheeks. Show him from the front, from the side, sitting, walking and happy-jumping, on a plain white background. Keep proportions identical in every pose.
[Ortak stil cümlesi]
```

Diğerleri için ilk cümleyi değiştirin:

- **Kiko:** `"Kiko", a small shy orange fox with white cheeks and chest, dark brown inner ears and paws, a big bushy tail with a white tip, black dot eyes and pink cheeks.`
- **Pamuk:** `"Pamuk", a white street cat with a grey patch on her right ear and around her right eye, a grey spot on her side, pink nose, black oval eyes and pink cheeks.`
- **Pip:** `"Pip", a tiny round brown sparrow with a cream belly, darker brown wing, a small yellow beak, black dot eye and pink cheek.`

## 2. Adım — Sayfa sahneleri (iki katman)

Referanstaki "How to Talk to White Kids" sitesinde karakterler büyük kelimenin **önünde** duruyor. Bunu yapabilmek için her sahneyi **iki ayrı görsel** olarak üretin:

1. **Arka plan** (karaktersiz, yazısız), 16:10 yatay
2. **Karakterler** (şeffaf arka planlı PNG), aynı 16:10 kadraj

Önemli kurallar:
- Büyük kelime **kodla** yazılıyor, görsele yazı koydurmayın.
- Üst kısmın ortası (kelimenin geleceği alan) ve sol alt köşe (metin kutusu) boş kalsın. Karakterleri **sağ alt yarıya** yerleştirin.

| Sayfa | Dosya adı | Arka plan prompt'u | Karakter prompt'u |
|---|---|---|---|
| HELLO | `hello` | Soft pink background with a gentle rolling hill at the bottom | Bonbon, Kiko and Pamuk sitting side by side waving, Pip sitting on Bonbon's head |
| NOTICE | `notice` | Warm orange street with simple pastel houses, a low brick wall on the right | Pamuk sitting on the wall, Pip on a rooftop |
| SHARE | `share` | Sunny yellow summer day, a small sun in the top-left corner | Pamuk next to a blue water bowl and a red food bowl, Pip drinking from the water bowl |
| WARM | `warm` | Periwinkle winter evening, falling snow, snowy ground | Pamuk peeking happily out of a cardboard box with a red blanket |
| GENTLE | `gentle` | Mint green background, soft grass | Bonbon big and happy with floating hearts, a child's hand gently petting him |
| RESPECT | `respect` | Dark green forest at night with simple triangle pine trees and a moon on the right | Kiko standing among bushes, looking curious, far away |
| PROTECT | `protect` | Coral background with a big soft pale heart shape | Kiko with a small bandage on his ear, Bonbon hugging him |
| ADOPT | `adopt` | Lavender background | A small cozy house with a heart on the roof, Bonbon happily sitting in front |
| CARE | `care` | Light blue background | Bonbon with a water bowl, a ball and a small vet cross badge |
| PROMISE | `promise` | Dark purple night with confetti dots | All four friends together, happy |

Kapak için tek görsel yeterli: dört karakter yan yana, mor gece arka planı, üst yarısı boş.

## 3. Adım — Vektörizasyon (isteğe bağlı)

Site PNG ile de sorunsuz çalışır. Vektörizasyon daha temiz kenarlar ve daha küçük dosya sağlar:

- **Illustrator → Image Trace** ("Limited Color" ayarı, 8–16 renk) veya **vectorizer.ai**
- Düz renkli, kalın konturlu bu stil vektörde temiz çıkar. Suluboya ya da yoğun doku vektörde bozulur, o yüzden "no gradients" ifadesi prompt'ta önemli.
- Grenli dokuyu görsele koymayın, sitede CSS ile zaten ekleniyor.

## 4. Adım: Görselleri siteye eklemek

- Sahne görselleri `site/img/` içinde WebP olarak duruyor: `<sayfa>-bg.webp` (arka plan) ve `<sayfa>-fg.webp` (şeffaf karakter katmanı). Aynı adla yeni bir dosya koymak yeterli.
- Tüm metinler (iki dil) `site/js/content.js` içinde.
- **Animasyonlu karakterler** (kapak ve oyunlar) karakter sayfalarından otomatik üretiliyor. Karakter sayfası değişirse şunu çalıştırın:
  `python3 tools/build_rigs.py`
  Betik oturan pozu keser, vektöre çevirir (vtracer) ve kafa, kuyruk, kanat parçalarına ayırıp `site/js/rigs.js` dosyasını yazar. Parça sınırları betiğin başındaki çokgenlerde tanımlı.
- Kitap sahnelerindeki göz kırpma ve dokunma noktaları `tools/scene_rig.json` dosyasında.

## Sunum ipuçları

- `kids.html?page=5` belirli bir sayfayı açar, `?lang=tr` Türkçe başlatır, `kids.html?game=snack` (snack / kind / winter / find) doğrudan bir oyunu açar.
- Kitapta ← → ok tuşları ve telefonda kaydırma çalışır.
- "Bana oku" düğmesi sayfayı seçili dilde sesli okur (okul öncesi çocuklar için).
- "Kelime Kutusu"ndaki kelimelere tıklayınca İngilizce okunuşu duyulur.
