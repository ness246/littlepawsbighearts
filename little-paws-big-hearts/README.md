# Little Paws, Big Hearts — Görsel paketi

Bu paket yerleşik ImageGen aracıyla üretilmiştir.

## İçerik
- characters/: Bonbon, Kiko, Pamuk ve Pip için beş pozlu referans sayfaları.
- site/img/: 10 sahnenin ayrı arka plan (-bg.png) ve şeffaf karakter (-fg.png) katmanları ile cover.png.
- preview.html: Katmanları HTML başlıklarla birlikte gösteren yerel önizleme.
- page-images.js: Sayfa kimliğine göre görsel yolları.
- prompts.json: Üretimde kullanılan istemler.

## Siteye ekleme
1. site/img klasörünün içeriğini mevcut sitenizin site/img klasörüne kopyalayın.
2. Mevcut app.js içindeki her sayfa nesnesine page-images.js dosyasındaki ilgili image değerini ekleyin. Örnek:

```js
{
  id: "share",
  image: { bg: "img/share-bg.png", fg: "img/share-fg.png" }
}
```

3. Katman sırası: arka plan → HTML büyük kelime → şeffaf karakterler → açıklama metni.
4. İki resim aynı kapsayıcıyı doldurmalı; farklı kırpma veya object-fit ayarları kullanmayın.
5. Kapak için img/cover.png kullanın. Üst yarı başlık için ayrılmıştır.

Orijinal site dosyaları bu çalışma alanında bulunmadığı için mevcut site üzerinde değişiklik yapılmamıştır. Önizleme yalnızca görselleri ve katman düzenini gösterir; orijinal sitenin seslendirme, dil seçimi veya sayfa gezinmesi uygulaması değildir.
