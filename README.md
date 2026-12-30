# alarga

Alarga oyununun tanıtım sitesi: https://sabriaydin.github.io/alarga/

Site düz HTML, CSS ve JavaScript dosyalarından oluşur. Ek paket gerekmez. Kökteki ve `rehber/` içindeki HTML dosyaları elle değiştirilmez, `kaynak/` klasöründen üretilir:

```
python kaynak/uret.py
```

## Sık yapılan işler

**Güncelleme notu eklemek:** `kaynak/guncellemeler.json` dosyasının en üstüne yeni bir kayıt eklenir. Görüntüler `gorsel/ekran/` klasörüne iki boyda konur: `ad.webp` (1920 geniş) ve `ad-k.webp` (960 geniş). Görüntü yoksa `gorseller` boş bırakılır. Sonra site yeniden üretilir.

**İndirmeyi açmak:** Oyunun zip dosyası GitHub Releases bölümüne yüklenir (depoya konmaz, dosya sınırı 100 MB'dir). `kaynak/surum.json` içinde `yayinda` değeri `true` yapılır; `surum`, `tarih` (2026-12-30 biçiminde), `adres` ve `boyut` doldurulur. Site yeniden üretildiğinde indirme düğmesi açılır.

**Sayfa metni değiştirmek:** `kaynak/sayfalar/` içindeki ilgili dosya değiştirilir ve site yeniden üretilir.

Üretim sırasında `sitemap.xml`, `robots.txt`, `site.webmanifest` ve haber akışı (`guncellemeler.xml`) da kendiliğinden yenilenir.

## İçerik

Görüntüler, sesler, simgeler ve başlık yazı tipi oyunun kendi içeriğinden üretilmiştir. Başka bir oyunun veya markanın içeriği kullanılmamıştır.