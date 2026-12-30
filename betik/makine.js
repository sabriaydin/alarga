// Döndürülebilen makine görüntüsü: 24 kare, ayrı ışık katmanı, parçaları gösteren noktalar.
(() => {
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = 24, iki = i => String(i).padStart(2, '0');
  document.querySelectorAll('.doner').forEach(kutu => {
    const ad = kutu.dataset.makine, kok = kutu.dataset.kok || '', dosya = kutu.closest('.dosya');
    const govde = kutu.querySelector('.doner-kutu'), t = govde.querySelector('canvas'), c = t.getContext('2d');
    const W = t.width, H = t.height;
    const kare = [], noktalar = window.NOKTA?.[ad] || [], yerler = {};
    let aci = +(kutu.dataset.ilk || 2), hiz = 0, hedef = null, tutulan = null, secili = null, gorunur = false, bekle = 0, sonrasi = 0, zaman = 0, onceki = 0;
    let renk = [1, .66, .18], isik = kutu.dataset.isik || 'ara';
    const RENK = { ara: [1, .66, .18], bak: [.85, .92, 1], alarm: [1, .08, .04], isaret: [.10, .62, 1] };

    function boya(k, guc) {
      isikCiz(c, k[1], renk, guc);
      if (k[2]) isikCiz(c, k[2], [1, .88, .68], 1);
    }
    function ciz() {
      const i = ((Math.round(aci) % N) + N) % N;
      let k = kare[i];
      for (let u = 1; !k && u < 4; u++) k = kare[(i + u) % N] || kare[(i - u + N) % N];
      if (!k) return;
      c.clearRect(0, 0, W, H);
      c.drawImage(k[0], 0, 0, W, H);
      const guc = isik === 'alarm' ? .55 + .5 * Math.cos(zaman * 6.28) : isik === 'bak' ? (zaman * 5 % 1 > .35 ? 1.1 : .3) : .95;
      boya(k, sakin ? 1 : Math.max(.12, guc));
      for (const [p, d] of Object.entries(yerler)) {
        const n = noktalar[i]?.[p];
        if (!n) continue;
        d.style.left = n[0] * 100 + '%'; d.style.top = n[1] * 100 + '%';
        d.classList.toggle('gizli', !n[2]);
        d.tabIndex = n[2] ? 0 : -1;
      }
    }
    function adim(an) {
      bekle = 0;
      if (!gorunur || document.hidden) return;
      const dt = Math.min(.05, (an - onceki) / 1000 || .016);
      onceki = an; zaman += dt;
      if (hedef !== null) {
        const f = ((hedef - aci) % N + N * 1.5) % N - N / 2;
        aci += f * (1 - Math.exp(-dt * 7));
        if (Math.abs(f) < .1) hedef = null;
      } else if (!tutulan) {
        aci += hiz * dt;
        hiz *= Math.exp(-dt * 3);
        if (!sakin && !secili && zaman > sonrasi) aci += dt * 1.6;
      }
      ciz();
      if (!sakin || hedef !== null || Math.abs(hiz) > .2 || tutulan) iste();
    }
    const iste = () => { if (!bekle) bekle = requestAnimationFrame(adim); };

    // Parça seçimi
    const liste = dosya ? [...dosya.querySelectorAll('.parcalar button')] : [], bilgi = dosya?.querySelector('.parca-bilgi');
    function sec(b, dondur) {
      secili = b === secili ? null : b;
      liste.forEach(x => x.setAttribute('aria-pressed', x === secili));
      const uy = secili ? secili.dataset.parca.split(' ') : [];
      for (const [p, d] of Object.entries(yerler)) d.classList.toggle('secili', uy.includes(p));
      if (bilgi) bilgi.textContent = secili ? secili.dataset.bilgi : bilgi.dataset.bos;
      if (secili && dondur) {
        // Parçanın göründüğü ve ortaya en yakın olduğu açı
        let en = 9, no = null;
        noktalar.forEach((n, i) => uy.forEach(p => { const q = n[p]; if (q && q[2]) { const f = Math.abs(((i - aci) % N + N * 1.5) % N - N / 2) / N * .5, d = Math.hypot(q[0] - .5, q[1] - .55) + f; if (d < en) { en = d; no = i; } } }));
        hedef = no; hiz = 0;
      }
      sonrasi = zaman + 5;
      iste();
    }
    liste.forEach(b => {
      b.addEventListener('click', () => sec(b, true));
      for (const p of b.dataset.parca.split(' ')) {
        const d = document.createElement('button');
        d.type = 'button'; d.className = 'yer gizli'; d.setAttribute('aria-label', b.dataset.ad);
        d.addEventListener('click', () => sec(b, false));
        govde.append(d);
        yerler[p] = d;
      }
    });

    // Sürükleme ve klavye
    govde.addEventListener('pointerdown', e => { if (e.target.closest('.yer')) return; tutulan = { x: e.clientX, a: aci, t: e.timeStamp }; hiz = 0; hedef = null; govde.setPointerCapture(e.pointerId); iste(); });
    govde.addEventListener('pointermove', e => {
      if (!tutulan) return;
      const y = tutulan.a + (e.clientX - tutulan.x) / govde.clientWidth * N * .8, dt = Math.max(1, e.timeStamp - tutulan.t) / 1000;
      hiz = Math.max(-30, Math.min(30, hiz * .6 + (y - aci) / dt * .4));
      aci = y; tutulan.t = e.timeStamp;
    });
    const birak = () => { if (tutulan) { tutulan = null; sonrasi = zaman + 5; iste(); } };
    govde.addEventListener('pointerup', birak);
    govde.addEventListener('pointercancel', birak);
    t.addEventListener('keydown', e => { const y = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (y) { e.preventDefault(); hedef = Math.round(aci) + y; sonrasi = zaman + 5; iste(); } });

    // Işık durumu
    const sekme = [...kutu.querySelectorAll('[data-durum]')], aciklama = kutu.querySelector('.durum-bilgi');
    sekme.forEach(b => b.addEventListener('click', () => {
      sekme.forEach(x => x.setAttribute('aria-pressed', x === b));
      isik = b.dataset.durum; renk = RENK[isik];
      kutu.style.setProperty('--isik', getComputedStyle(b).getPropertyValue('--r'));
      if (aciklama) aciklama.textContent = b.dataset.bilgi;
      iste();
    }));
    renk = RENK[isik];

    const yukle = y => new Promise((s, h) => { const i = new Image(); i.onload = () => s(i); i.onerror = h; i.src = y; });
    const al = async i => {
      const [a, l] = await Promise.all([yukle(`${kok}gorsel/doner/${ad}-${iki(i)}.webp`), yukle(`${kok}gorsel/doner/${ad}-${iki(i)}-i.webp`)]);
      kare[i] = [a, isikKatmani(l, W, H, 0), ad === 'forklift' && isikKatmani(l, W, H, 1)];
      iste();
    };
    let basladi = false;
    new IntersectionObserver(async l => {
      gorunur = l[0].isIntersecting;
      if (gorunur) iste();
      if (gorunur && !basladi) {
        basladi = true;
        try {
          const sira = [...Array(N).keys()].sort((a, b) => (a % 4 ? 1 : 0) - (b % 4 ? 1 : 0));
          await al(((aci % N) + N) % N);
          for (let i = 0; i < N; i += 6) await Promise.all(sira.slice(i, i + 6).map(al));
        } catch (e) { console.error('Makine görüntüsü yüklenemedi', ad); }
      }
    }, { rootMargin: '300px' }).observe(kutu);
  });
})();
