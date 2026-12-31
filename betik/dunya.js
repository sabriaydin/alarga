// Dünya sayfası: haritadaki yerlerin bilgisi ve hava durumu seçici. Betik kapalıyken yerler tabloya bağlanır, hava görüntüleri yan yana durur.
(() => {
  const harita = document.querySelector('.harita'), bilgi = document.querySelector('.harita-bilgi');
  if (harita && bilgi) {
    const yerler = [...harita.querySelectorAll('a')];
    const sec = a => {
      const [ad, tehlike, ne, insa] = [...document.getElementById(a.hash.slice(1)).children].map(h => h.textContent);
      yerler.forEach(y => y === a ? y.setAttribute('aria-current', 'true') : y.removeAttribute('aria-current'));
      bilgi.querySelector('h3').textContent = ad;
      bilgi.querySelector('p').textContent = ne;
      const [t, i] = bilgi.querySelectorAll('dd');
      t.textContent = tehlike;
      i.textContent = insa;
    };
    yerler.forEach(a => a.addEventListener('click', e => { e.preventDefault(); sec(a); }));
    sec(yerler[0]);
    bilgi.hidden = false;
  }

  const hava = document.querySelector('.havalar');
  if (hava) {
    const g = [...hava.querySelectorAll('figure')], s = document.createElement('div');
    s.className = 'sekmeler';
    s.setAttribute('role', 'group');
    s.setAttribute('aria-label', 'Hava durumu');
    const goster = n => {
      g.forEach((f, i) => f.classList.toggle('etkin', i === n));
      [...s.children].forEach((b, i) => b.setAttribute('aria-pressed', i === n));
    };
    g.forEach((f, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = f.querySelector('figcaption').textContent;
      b.addEventListener('click', () => goster(i));
      s.append(b);
    });
    hava.before(s);
    hava.classList.add('tek');
    goster(0);
  }
})();
