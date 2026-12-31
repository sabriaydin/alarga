// Bütün sayfalarda çalışan işlevler: menü, ilerleme göstergesi, beliren yazılar, görüntü büyütme.
(() => {
  const kok = document.documentElement, sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sec = (s, k = document) => [...k.querySelectorAll(s)];
  if (!sakin && 'IntersectionObserver' in window) kok.classList.add('hareketli');

  // Menü
  const ac = document.querySelector('.menu-ac');
  const menu = v => { document.body.classList.toggle('menu-acik', v); ac.setAttribute('aria-expanded', v); ac.textContent = v ? 'Kapat' : 'Menü'; };
  ac.addEventListener('click', () => menu(!document.body.classList.contains('menu-acik')));
  addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-acik')) { menu(false); ac.focus(); } });
  matchMedia('(min-width: 961px)').addEventListener('change', () => menu(false));

  // Manometre: çivi tabancasının göstergesi, sayfadaki yeri gösterir
  const saat = document.querySelector('.saat'), ust = document.querySelector('.ust-ust'), gun = document.querySelector('.gun');
  const gunResim = gun ? sec('img', gun) : [], gunYazi = gun ? sec('article', gun) : [], perde = gun && gun.querySelector('.gun-perde');
  const PERDE = ['#aeb4b3', '#4a5563'];
  let bekliyor = false;
  function kaydir() {
    bekliyor = false;
    const y = scrollY, tum = kok.scrollHeight - innerHeight;
    saat.classList.toggle('var', y > innerHeight * .6);
    saat.style.setProperty('--aci', (-135 + 270 * Math.min(1, y / Math.max(1, tum))) + 'deg');
    if (ust) ust.classList.toggle('kaydi', y > 40);
    if (!gun) return;
    // Bir gün: görüntüler arasındaki geçişte sis kapanır, ardından yeni an ortaya çıkar
    const r = gun.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))) * (gunResim.length - 1);
    const i = Math.min(gunResim.length - 2, Math.floor(p)), k = p - i, orta = Math.min(1, Math.max(0, (k - .3) / .4));
    const etkin = orta < .5 ? i : i + 1;
    gunResim.forEach((g, n) => { g.style.opacity = n === etkin ? 1 : 0; g.style.transform = sakin ? '' : `scale(${1.02 + .05 * Math.max(0, p - n + 1)})`; });
    perde.style.setProperty('--perde', PERDE[i]);
    perde.style.opacity = Math.sin(orta * Math.PI);
    gunYazi.forEach((a, n) => a.classList.toggle('etkin', n === etkin));
  }
  const iste = () => { if (!bekliyor) { bekliyor = true; requestAnimationFrame(kaydir); } };
  addEventListener('scroll', iste, { passive: true });
  addEventListener('resize', iste);
  kaydir();
  saat.addEventListener('click', () => scrollTo({ top: 0, behavior: sakin ? 'auto' : 'smooth' }));

  // Görünüme girince beliren bölümler
  if (kok.classList.contains('hareketli')) {
    const g = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('gorundu'); g.unobserve(e.target); } }), { threshold: .2 });
    sec('.pus, .ray').forEach(e => g.observe(e));
  }

  // Görüntü büyütme
  const dugmeler = sec('.buyut');
  if (dugmeler.length) {
    const p = document.createElement('dialog');
    p.className = 'pencere';
    p.setAttribute('aria-label', 'Büyütülmüş görüntü');
    p.innerHTML = '<img alt=""><div><p></p><button type="button" data-y="-1">Önceki</button><button type="button" data-y="1">Sonraki</button><button type="button" data-k>Kapat</button></div>';
    document.body.append(p);
    const resim = p.querySelector('img'), yazi = p.querySelector('p');
    let no = 0;
    const goster = n => {
      const acik = dugmeler.filter(d => d.offsetParent);
      no = (n + acik.length) % acik.length;
      const g = acik[no].querySelector('img');
      // Sayfadaki görüntü hemen gösterilir, tam boyu hazır olunca yerine geçer
      const tam = new Image(), hedef = acik[no].dataset.buyuk;
      resim.src = g.currentSrc || g.src;
      tam.src = hedef;
      tam.decode().then(() => { if (acik[no]?.dataset.buyuk === hedef) resim.src = hedef; }, () => {});
      resim.alt = g.alt;
      yazi.textContent = acik[no].closest('figure')?.querySelector('figcaption')?.textContent || g.alt;
    };
    dugmeler.forEach(d => d.addEventListener('click', () => { goster(dugmeler.filter(x => x.offsetParent).indexOf(d)); p.showModal(); }));
    p.addEventListener('click', e => {
      if (e.target.dataset.y) goster(no + +e.target.dataset.y);
      else if ('k' in e.target.dataset || e.target === resim) p.close();
    });
    p.addEventListener('keydown', e => { if (e.key === 'ArrowRight') goster(no + 1); if (e.key === 'ArrowLeft') goster(no - 1); });
  }

  // Güncelleme süzgeci
  sec('.suzgec button').forEach(b => b.addEventListener('click', () => {
    sec('.suzgec button').forEach(x => x.setAttribute('aria-pressed', x === b));
    sec('.kayit').forEach(k => { k.hidden = b.dataset.konu && !k.dataset.konu.split(' ').includes(b.dataset.konu); });
  }));

  // Ses çalan düğmeler (tek seferde bir ses)
  let calan;
  sec('[data-ses]').forEach(b => b.addEventListener('click', () => {
    calan?.pause();
    calan = new Audio(b.dataset.ses);
    calan.volume = .55;
    calan.play().catch(() => {});
  }));
})();
