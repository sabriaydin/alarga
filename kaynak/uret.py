# Siteyi üretir: sayfalar/ içindeki parçaları ortak üst ve alt bölümle birleştirip deponun köküne yazar.
# Kullanım: python kaynak/uret.py      (yalnızca Python gerekir, ek paket yoktur)
import html, json, os, re, struct

K = os.path.dirname(os.path.abspath(__file__))
C = os.path.dirname(K)
SITE = 'https://sabriaydin.github.io/alarga/'
AYLAR = 'Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split()
E = lambda t: html.escape(t, quote=True)
oku = lambda *y: open(os.path.join(K, *y), encoding='utf-8').read()
NOTLAR, SURUM = json.loads(oku('guncellemeler.json')), json.loads(oku('surum.json'))
KONU = dict(makine='Makineler', us='Üs ve üretim', silah='Silahlar', dunya='Dünya', arayuz='Arayüz', ag='Ortak oyun')
DURUM = dict(var='Oyunda', surer='Üzerinde çalışılıyor', plan='Planlanıyor')

REHBER = [
    ('baslangic', 'İlk adımlar', 'İlk keşif, ilk loot ve ilk kapalı üs için izlenecek sıra.', 'asama3-insa-dis'),
    ('kontroller', 'Kontroller', 'Bütün tuşlar, tuş takımı üzerinde.', 'silah-kurma'),
    ('gozcu', 'Gözcü’den korunmak', 'Işığının anlamı, görüşü, zayıf noktaları ve izini kaybettirme yolları.', 'gozcu-sis-3-alarm'),
    ('forklift', 'Forklift’ten korunmak', 'Hücumundan kaçmak, sersemletmek ve bataryasını koparmak.', 'forklift-oyun-hucum'),
    ('silahlar', 'Silahlar', 'Çivi tabancası ile boru tüfeğin farkı ve tüfeğin yapımı.', 'tufek-ates'),
    ('gurultu', 'Gürültü', 'Hangi hareket kaç metreden duyulur ve duvar neyi değiştirir.', 'silah-kosu'),
    ('uretim', 'Toplama ve üretim', 'Neyin nereden çıktığı, dokuz tarif ve sökülen makine parçalarının kullanımı.', 'asama3-esya-us'),
    ('insa', 'Üs kurmak', 'Yapı parçaları, yerleştirme kuralları ve malzeme hesaplayıcı.', 'asama3-insa-onizleme'),
    ('ortak-oyun', 'Ortak oyun', 'Arkadaşlarla aynı dünyada oynamak ve bugünkü sınırlar.', 'asama3-insa-gece'),
]


def olcu(yol):
    """WebP dosyasının en ve boyu (sayfa yüklenirken yer ayırmak için)."""
    b = open(yol, 'rb').read(40)
    if b[12:16] == b'VP8X':
        return int.from_bytes(b[24:27], 'little') + 1, int.from_bytes(b[27:30], 'little') + 1
    if b[12:16] == b'VP8L':
        n = int.from_bytes(b[21:25], 'little')
        return (n & 0x3FFF) + 1, (n >> 14 & 0x3FFF) + 1
    w, h = struct.unpack('<HH', b[26:30])
    return w & 0x3FFF, h & 0x3FFF


def img(ad, alt, kok, sizes='100vw', hemen=False):
    # -k küçük (1280), eksiz sayfa boyu (2560), -b büyütme penceresi (3840)
    w, h = olcu(os.path.join(C, 'gorsel', 'ekran', ad + '.webp'))
    k = olcu(os.path.join(C, 'gorsel', 'ekran', ad + '-k.webp'))[0]
    y = f'{kok}gorsel/ekran/{ad}'
    return f'<img src="{y}-k.webp" srcset="{y}-k.webp {k}w, {y}.webp {w}w" sizes="{sizes}" width="{w}" height="{h}" alt="{E(alt)}"' + (' fetchpriority="high">' if hemen else ' loading="lazy" decoding="async">')


def sekil(ad, alt, yazi, sinif, kok):
    buyuk = ad + ('-b' if os.path.exists(os.path.join(C, 'gorsel', 'ekran', ad + '-b.webp')) else '')
    boy = '(max-width: 700px) 92vw, ' + {'g4': '400px', 'g12': '1240px'}.get(sinif, '620px')
    return (f'<figure{f" class={chr(34)}{sinif}{chr(34)}" if sinif else ""}><button type="button" class="buyut" data-buyuk="{kok}gorsel/ekran/{buyuk}.webp" aria-label="Büyüt: {E(yazi or alt)}">'
            f'{img(ad, alt, kok, boy)}</button>' + (f'<figcaption>{E(yazi)}</figcaption>' if yazi else '') + '</figure>')


def tarih(t):
    y, a, g = t.split('-')
    return f'<time datetime="{t}">{int(g)} {AYLAR[int(a) - 1]} {y}</time>'


def durum(d):
    return f'<span class="durum {d}">{DURUM[d]}</span>'


def kayitlar(kok):
    o = []
    for n in NOTLAR:
        s = f'<article class="kayit" id="not-{n["no"]}" data-konu="{n["konu"]}"><div><a class="kayit-no" href="#not-{n["no"]}" aria-label="Not {n["no"]} bağlantısı">{n["no"]}</a>{tarih(n["tarih"])}</div><div class="govde">'
        s += f'<h2>{E(n["baslik"])}</h2><p>{durum(n["durum"])}</p><p class="giris">{E(n["ozet"])}</p><p>{E(n["metin"])}</p>'
        for b, l in n['maddeler'].items():
            s += f'<h3>{b}</h3><ul>' + ''.join(f'<li>{E(m)}</li>' for m in l) + '</ul>'
        if 'video' in n:
            v, p, y = n['video']
            s += f'<figure><video controls muted playsinline preload="none" poster="{kok}gorsel/ekran/{p}.webp" width="960" height="540" src="{kok}video/{v}"></video><figcaption>{E(y)}</figcaption></figure>'
        if n['gorseller']:
            s += '<div class="mozaik">' + ''.join(sekil(a, b, c, '', kok) for a, b, c in n['gorseller']) + '</div>'
        o.append(s + '</div></article>')
    return ''.join(o)


def son(kok):
    o = ''
    for n in [n for n in NOTLAR if n['gorseller']][:3]:
        a, b, _ = n['gorseller'][0]
        o += f'<li><a href="{kok}guncellemeler.html#not-{n["no"]}"><div class="kare">{img(a, b, kok, "(max-width: 860px) 92vw, 400px")}</div><h3>{E(n["baslik"])}</h3><p>{E(n["ozet"])}</p></a></li>'
    return f'<ul class="son">{o}</ul>'


def rehber_liste(kok):
    return '<ul class="rehber-liste">' + ''.join(f'<li><a href="{kok}rehber/{d}.html"><strong>{E(b)}</strong><span>{E(o)}</span><div class="kare">{img(g, "", kok, "210px")}</div></a></li>' for d, b, o, g in REHBER) + '</ul>'


def indir_kutu():
    if SURUM['yayinda']:
        boyut = f' ({E(SURUM["boyut"])})' if SURUM['boyut'] else ''
        ozet = f'<p>Dosya özeti (SHA-256): <code>{E(SURUM["sha256"])}</code></p>' if SURUM['sha256'] else ''
        return f'<h2>Sürüm {E(SURUM["surum"])}</h2><p>Windows 10 ve 11 için. Yayım tarihi: {tarih(SURUM["tarih"])}.</p><div class="dugmeler"><a class="dugme" href="{E(SURUM["adres"])}">Windows için indir{boyut}</a><a class="dugme cizgili" href="guncellemeler.html">Bu sürümde neler var?</a></div>{ozet}'
    return ('<h2>Henüz yayımlanmadı</h2><p>Alarga geliştirme aşamasındadır ve herkese açık bir sürümü yoktur. İlk oynanabilir sürüm hazır olduğunda indirme bağlantısı bu sayfada yer alacaktır.</p>'
            '<div class="dugmeler"><span class="dugme kapali">Windows sürümü hazırlanıyor</span><a class="dugme cizgili" href="guncellemeler.html">Gelişmeleri izle</a></div>')


SAAT = ('<button type="button" class="saat" aria-label="Sayfanın başına dön"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="49" fill="#17130f"/><circle cx="50" cy="50" r="45" fill="#8a6a35"/><circle cx="50" cy="50" r="41" fill="#ece4cd"/>'
        '<path d="M50 16A34 34 0 0 1 74 74" fill="none" stroke="#c4501f" stroke-width="4" stroke-dasharray="38 200" stroke-dashoffset="-42"/>'
        + ''.join(f'<path d="M50 13v{8 if i % 5 == 0 else 5}" stroke="#17130f" stroke-width="{2.6 if i % 5 == 0 else 1.3}" transform="rotate({-135 + i * 13.5} 50 50)"/>' for i in range(21))
        + '<g class="ibre"><path d="M50 17L53 55H47Z" fill="#17130f"/></g><circle cx="50" cy="50" r="6" fill="#17130f"/></svg></button>')


def sayfa(dosya, meta, govde):
    kok = '../' * dosya.count('/')
    if dosya == '404.html':
        kok = '/alarga/'
    baslik, vakit, ustte = meta['baslik'], meta.get('vakit', 'gunduz'), 'ust-ust' in meta.get('ozel', '')
    etkin = meta.get('bolum', '')

    def bag(ad, metin, sinif=''):
        return f'<a href="{kok}{ad}"{f" class={chr(34)}{sinif}{chr(34)}" if sinif else ""}' + (' aria-current="page"' if etkin == ad else '') + f'>{metin}</a>'
    menu = bag('oyun.html', 'Oyun') + bag('dunya.html', 'Dünya') + bag('makineler.html', 'Makineler') + bag('rehber/index.html', 'Rehber') + bag('galeri.html', 'Görseller') + bag('guncellemeler.html', 'Güncellemeler') + bag('indir.html', 'İndir', 'dugme')
    adres = SITE + ('' if dosya == 'index.html' else dosya.replace('index.html', ''))
    tam = 'Alarga: Açık dünya hayatta kalma oyunu' if dosya == 'index.html' else f'{baslik} | Alarga'

    def degistir(m):
        t, _, a = m.group(1).partition(':')
        a = a.split('|')
        if t == 'r':
            return sekil(a[0], a[1], a[2] if len(a) > 2 else '', a[3] if len(a) > 3 else '', kok)
        if t == 'i':
            return img(a[0], a[1], kok, a[2] if len(a) > 2 else '100vw')
        if t == 'bas':
            return f'<header class="bas">{img(a[0], "", kok, "100vw", True)}<div class="sis"></div><div class="kab"><h1>{a[1]}</h1><p class="giris">{a[2]}</p></div></header>'
        return {'kok': lambda: kok, 'durum': lambda: durum(a[0]), 'kayitlar': lambda: kayitlar(kok), 'son': lambda: son(kok), 'rehber': lambda: rehber_liste(kok), 'indir': indir_kutu,
                'esya': lambda: f'<img src="{kok}gorsel/simge/{a[0]}.webp" width="128" height="128" alt="" loading="lazy">',
                'suzgec': lambda: '<div class="suzgec" role="group" aria-label="Konuya göre süz"><button type="button" aria-pressed="true" data-konu="">Hepsi</button>' + ''.join(f'<button type="button" aria-pressed="false" data-konu="{k}">{v}</button>' for k, v in KONU.items() if any(n['konu'] == k for n in NOTLAR)) + '</div>'}[t]()
    govde = re.sub(r'\[\[(.+?)\]\]', degistir, govde, flags=re.S)
    if dosya.startswith('rehber/') and dosya != 'rehber/index.html':
        i = next(i for i, r in enumerate(REHBER) if dosya == f'rehber/{r[0]}.html')
        yan = '<a href="index.html">Bütün rehberler</a>' + ''.join(f'<a href="{d}.html"{" aria-current=" + chr(34) + "page" + chr(34) if d == REHBER[i][0] else ""}>{b}</a>' for d, b, _, _ in REHBER)
        alt = (f'<a href="{REHBER[i - 1][0]}.html">Önceki: {REHBER[i - 1][1]}</a>' if i else '<span></span>') + (f'<a href="{REHBER[i + 1][0]}.html">Sonraki: {REHBER[i + 1][1]}</a>' if i + 1 < len(REHBER) else '')
        govde = (f'<header class="bas">{img(REHBER[i][3], "", kok, "100vw", True)}<div class="sis"></div><div class="kab"><h1>{E(REHBER[i][1])}</h1><p class="giris">{E(REHBER[i][2])}</p></div></header>'
                 f'<div class="bolum"><div class="kab belge"><aside><nav aria-label="Rehberler">{yan}</nav></aside><article>{govde}<nav class="sonraki" aria-label="Rehberler arasında geçiş">{alt}</nav></article></div></div>')
    veri = ''
    if dosya == 'index.html':
        veri = {'@context': 'https://schema.org', '@type': 'VideoGame', 'name': 'Alarga', 'url': SITE, 'description': meta['aciklama'], 'image': SITE + 'gorsel/paylasim.jpg', 'genre': ['Açık dünya', 'Hayatta kalma', 'Üs kurma'],
                'gamePlatform': 'PC', 'operatingSystem': 'Windows', 'applicationCategory': 'Game', 'playMode': ['SinglePlayer', 'CoOp'], 'inLanguage': 'tr', 'creativeWorkStatus': 'Geliştirme aşamasında'}
    elif dosya.startswith('rehber/') and dosya != 'rehber/index.html':
        veri = {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': n, 'name': a, 'item': u} for n, (a, u) in enumerate([('Alarga', SITE), ('Rehber', SITE + 'rehber/'), (baslik, adres)], 1)]}
    if veri:
        veri = '<script type="application/ld+json">' + json.dumps(veri, ensure_ascii=False).replace('</', '<\\/') + '</script>\n'
    if ustte:
        veri += f'<link rel="preload" href="{kok}gorsel/ekran/rihtim-giris.webp" as="image" type="image/webp">\n'
    # Paylaşım görüntüsü: sayfanın başlık görüntüsünün JPEG kopyası varsa o, yoksa ortak görüntü
    ilk = re.search(r'gorsel/ekran/([\w-]+?)(?:-k)?\.webp', govde)
    pay = f'gorsel/paylasim/{ilk.group(1)}.jpg' if ilk and dosya not in ('index.html', '404.html') else ''
    ortak = not pay or not os.path.exists(os.path.join(C, *pay.split('/')))
    pay = 'gorsel/paylasim.jpg' if ortak else pay
    betik = ''.join(f'<script src="{kok}betik/{b}.js" defer></script>' for b in meta.get('betik', '').split() + ['ortak'])
    s = f'''<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(tam)}</title>
<meta name="description" content="{E(meta['aciklama'])}">
{'<meta name="robots" content="noindex">' if dosya == '404.html' else f'<link rel="canonical" href="{adres}">'}
<meta property="og:type" content="website">
<meta property="og:locale" content="tr_TR">
<meta property="og:site_name" content="Alarga">
<meta property="og:title" content="{E(tam)}">
<meta property="og:description" content="{E(meta['aciklama'])}">
<meta property="og:url" content="{adres}">
<meta property="og:image" content="{SITE}{pay}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{'Konteyner sokağının zeminine boyanmış ALARGA yazısı' if ortak else E(baslik) + ' sayfasının oyun içi görüntüsü'}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="{'#0c121a' if vakit == 'gece' or ustte else '#cdd1ce'}">
<link rel="icon" href="{kok}gorsel/simge-192.png" sizes="192x192">
<link rel="apple-touch-icon" href="{kok}gorsel/simge-180.png">
<link rel="manifest" href="{kok}site.webmanifest">
<link rel="alternate" type="application/atom+xml" title="Alarga güncelleme notları" href="{kok}guncellemeler.xml">
<link rel="preload" href="{kok}yazi/AlargaSablon.ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="{kok}stil/site.css">
<noscript><style>.menu-ac,.saat,.suzgec,.doner{{display:none!important}}@media(max-width:960px){{.ust{{position:static}}.ust .kab{{flex-wrap:wrap}}.ust nav{{position:static;height:auto;visibility:visible;opacity:1;flex:1 0 100%}}}}</style></noscript>
{veri}</head>
<body class="{vakit}">
<a class="atla" href="#icerik">İçeriğe geç</a>
<header class="ust{' ust-ust' if ustte else ''}"><div class="kab"><a class="marka" href="{kok}index.html" aria-label="Alarga ana sayfa">Alarga</a><button type="button" class="menu-ac" aria-expanded="false" aria-controls="menu">Menü</button><nav id="menu" aria-label="Ana menü">{menu}</nav></div></header>
<main id="icerik">
{govde.strip()}
</main>
<footer class="alt"><div class="kab"><div class="yigin"><a class="marka" href="{kok}index.html">Alarga</a><p>Açık dünya hayatta kalma oyunu. Keşfet, lootla, üssünü kur, canavarlarla savaş.</p></div>
<ul><li><a href="{kok}oyun.html">Oyun hakkında</a></li><li><a href="{kok}dunya.html">Dünya</a></li><li><a href="{kok}makineler.html">Makineler</a></li><li><a href="{kok}galeri.html">Görseller</a></li><li><a href="{kok}guncellemeler.html">Güncelleme notları</a></li><li><a href="{kok}indir.html">İndir</a></li></ul>
<ul><li><a href="{kok}rehber/baslangic.html">İlk adımlar</a></li><li><a href="{kok}rehber/kontroller.html">Kontroller</a></li><li><a href="{kok}rehber/silahlar.html">Silahlar</a></li><li><a href="{kok}rehber/insa.html">Üs kurmak</a></li><li><a href="{kok}rehber/index.html">Bütün rehberler</a></li></ul>
<ul><li><a href="https://github.com/sabriaydin/alarga/issues">Hata veya öneri bildir</a></li><li><a href="{kok}guncellemeler.xml">Haber akışı (Atom)</a></li><li><a href="{kok}yasal.html">Gizlilik ve telif</a></li></ul>
<p class="ince">Alarga geliştirme aşamasındadır. Görüntüler geliştirme sürümünden alınmıştır, içerik ve sayısal değerler değişebilir. Bu site çerez kullanmaz.<br>© 2026 Alarga. Bütün hakları saklıdır.</p></div></footer>
{SAAT}
{betik}
</body>
</html>
'''
    # Kesme işareti her yerde aynı biçimde yazılır
    s = re.sub(r"(?<=\w)(?:'|&#x27;)(?=[a-zçğıöşü])", '’', s)
    yol = os.path.join(C, *dosya.split('/'))
    os.makedirs(os.path.dirname(yol), exist_ok=True)
    open(yol, 'w', encoding='utf-8', newline='\n').write(s)
    return adres


adresler = []
P = os.path.join(K, 'sayfalar')
for k, _, fs in os.walk(P):
    for f in sorted(fs):
        ad = os.path.relpath(os.path.join(k, f), P).replace(os.sep, '/')
        bas, _, govde = oku('sayfalar', *ad.split('/')).partition('\n---\n')
        a = sayfa(ad, dict(s.split(': ', 1) for s in bas.strip().splitlines()), govde)
        if ad != '404.html':
            adresler.append(a)
open(os.path.join(C, 'sitemap.xml'), 'w', encoding='utf-8', newline='\n').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'<url><loc>{a}</loc></url>\n' for a in sorted(adresler)) + '</urlset>\n')
akis = f'<?xml version="1.0" encoding="UTF-8"?>\n<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="tr">\n<title>Alarga güncelleme notları</title>\n<id>{SITE}guncellemeler.html</id>\n<link href="{SITE}guncellemeler.html"/>\n<link rel="self" href="{SITE}guncellemeler.xml"/>\n<updated>{max(n["tarih"] for n in NOTLAR)}T12:00:00+03:00</updated>\n<author><name>Alarga</name></author>\n'
for n in NOTLAR:
    u = f'{SITE}guncellemeler.html#not-{n["no"]}'
    akis += f'<entry><title>{E(n["baslik"])}</title><id>{u}</id><link href="{u}"/><updated>{n["tarih"]}T12:00:00+03:00</updated><summary>{E(n["ozet"])}</summary></entry>\n'
open(os.path.join(C, 'guncellemeler.xml'), 'w', encoding='utf-8', newline='\n').write(akis + '</feed>\n')
json.dump({'name': 'Alarga', 'short_name': 'Alarga', 'lang': 'tr', 'start_url': './', 'display': 'browser', 'background_color': '#0c121a', 'theme_color': '#0c121a', 'icons': [{'src': f'gorsel/simge-{b}.png', 'sizes': f'{b}x{b}', 'type': 'image/png'} for b in (192, 512)]}, open(os.path.join(C, 'site.webmanifest'), 'w', encoding='utf-8'), ensure_ascii=False)
open(os.path.join(C, 'robots.txt'), 'w', newline='\n').write(f'User-agent: *\nAllow: /\nSitemap: {SITE}sitemap.xml\n')
open(os.path.join(C, '.nojekyll'), 'w').close()
print(len(adresler) + 1, 'sayfa üretildi')
