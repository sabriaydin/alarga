// Rehberlerdeki araçlar: tuş takımı, gürültü halkaları ve malzeme hesaplayıcı.
(() => {
  // Tuş takımı
  const t = document.getElementById('tuslar');
  if (t) {
    const B = {
      KeyW: 'İleri yürümek. Merdivende yukarı çıkmak.', KeyA: 'Sola yürümek.', KeyS: 'Geri yürümek. Geriye gitmek ileri gitmekten yavaştır.', KeyD: 'Sağa yürümek.',
      ShiftLeft: 'Basılı tutunca koşmak. İnşa ederken eşyayı hizalar. Koşu 12 metreden duyulur.', ControlLeft: 'Eğilmek. Eğilerek yürümek ses çıkarmaz.', Space: 'Zıplamak.',
      KeyE: 'Kullanmak ve almak. Sandık, varil ve palet aramak için basılı tutulur.', KeyR: 'Silahı doldurmak. İnşa kipinde parçayı döndürmek.', Tab: 'Çantayı açmak ve kapatmak.', KeyQ: 'Üretim ekranını açmak ve kapatmak.', KeyG: 'Büyük haritayı açmak. Basılı tutulur, bırakılınca harita kapanır.', KeyB: 'İnşa kipini açmak ve kapatmak.', KeyX: 'İnşa kipinde bakılan parçayı sökmek. 1,2 saniye basılı tutulur.',
      F2: 'Arkadaş davet listesini açmak.', F3: 'Oyundayken gelen daveti kabul etmek.', F4: 'Oyundayken gelen daveti reddetmek.', Escape: 'Duraklatma menüsünü açmak, açık pencereyi kapatmak.'
    };
    ['Temel', 'Duvar', 'Kapılı duvar', 'Pencereli duvar', 'Kapı', 'Tavan', 'Sandık', 'Tezgâh'].forEach((a, i) => { B['Digit' + (i + 1)] = ['Çivi tabancasını ele almak. ', 'Boru tüfeği ele almak. '][i] ?? ''; B['Digit' + (i + 1)] += `İnşa kipinde ${a.toLocaleLowerCase('tr')} seçmek.`; });
    const S = [
      ['Escape:Esc', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8'],
      ['Digit1:1', 'Digit2:2', 'Digit3:3', 'Digit4:4', 'Digit5:5', 'Digit6:6', 'Digit7:7', 'Digit8:8', 'Digit9:9', 'Digit0:0'],
      ['Tab:Tab:1.5', 'KeyQ:Q', 'KeyW:W', 'KeyE:E', 'KeyR:R', 'KeyT:T', 'KeyY:Y', 'KeyU:U', 'KeyI:I', 'KeyO:O'],
      ['CapsLock::1.8', 'KeyA:A', 'KeyS:S', 'KeyD:D', 'KeyF:F', 'KeyG:G', 'KeyH:H', 'KeyJ:J', 'KeyK:K'],
      ['ShiftLeft:Shift:2.3', 'KeyZ:Z', 'KeyX:X', 'KeyC:C', 'KeyV:V', 'KeyB:B', 'KeyN:N', 'KeyM:M'],
      ['ControlLeft:Ctrl:1.6', 'MetaLeft::1.1', 'AltLeft:Alt:1.1', 'Space:Boşluk:5.2', 'AltRight::1.1']
    ];
    const bilgi = document.querySelector('.tus-bilgi'), dugme = {};
    for (const s of S) {
      const r = document.createElement('div');
      for (const x of s) {
        const [k, y = k, g = 1] = x.split(':'), d = document.createElement(B[k] ? 'button' : 'span');
        d.className = 'tus' + (B[k] ? ' kullan' : '');
        d.style.setProperty('--g', g);
        d.textContent = y;
        if (B[k]) { d.type = 'button'; dugme[k] = d; d.addEventListener('click', () => goster(k)); } else d.setAttribute('aria-hidden', 'true');
        r.append(d);
      }
      t.append(r);
    }
    const goster = k => { Object.values(dugme).forEach(d => d.classList.remove('basili')); dugme[k].classList.add('basili'); bilgi.textContent = `${dugme[k].textContent}: ${B[k]}`; };
    // Tarayıcının kendi işini yapan tuşlar (Tab, Boşluk, F3 gibi) engellenmez
    addEventListener('keydown', e => { if (dugme[e.code] && !e.repeat && !['Tab', 'Space', 'F3'].includes(e.code)) goster(e.code); });
  }

  // Gürültü halkaları: 15 metreye kadar 12,5 birim 1 metredir, daha uzun seslerde ölçek üçte bire iner
  const h = document.getElementById('halkalar');
  if (h) {
    const ds = [...h.querySelectorAll('[data-m]')], dis = h.querySelector('.dis'), ic = h.querySelector('.ic'), yazi = [...h.querySelectorAll('.olcek-yazi text')];
    const sec = b => { ds.forEach(x => x.setAttribute('aria-pressed', x === b)); const k = b.dataset.m > 15 ? 3 : 1, r = b.dataset.m * 12.5 / k; yazi.forEach((y, i) => { y.textContent = `${(i + 1) * 5 * k} m`; }); for (const [c, v] of [[dis, r], [ic, r * .6]]) { c.setAttribute('r', v); c.style.r = v + 'px'; } };
    ds.forEach(b => b.addEventListener('click', () => sec(b)));
    sec(ds.find(b => b.getAttribute('aria-pressed') === 'true'));
  }

  // Malzeme hesaplayıcı: [ad, başlangıç, tahta, hurda, tel]
  const m = document.getElementById('hesap');
  if (m) {
    const P = [['Temel', 1, 6, 0, 0], ['Duvar', 3, 5, 0, 0], ['Kapılı duvar', 1, 5, 0, 0], ['Pencereli duvar', 0, 5, 2, 0], ['Kapı', 1, 3, 1, 0], ['Tavan', 1, 6, 0, 0], ['Sandık', 0, 8, 6, 0], ['Tezgâh', 0, 10, 10, 2]], M = ['tahta', 'hurda', 'tel'];
    const kutu = m.querySelector('.hesap'), top = m.querySelector('.toplam'), sayi = [];
    const yaz = () => { top.innerHTML = M.map((a, i) => `<div><img src="../gorsel/simge/${a}.webp" alt="" width="48" height="48"><span><b>${P.reduce((s, p, n) => s + p[i + 2] * sayi[n].value, 0)}</b> ${a}</span></div>`).join(''); };
    P.forEach((p, n) => {
      const mal = M.map((a, i) => p[i + 2] && `${p[i + 2]} ${a}`).filter(Boolean).join(', ');
      kutu.insertAdjacentHTML('beforeend', `<label for="p${n}">${p[0]}<small>${mal}</small></label><div class="sayac"><button type="button" aria-label="${p[0]} azalt">–</button><input id="p${n}" type="number" inputmode="numeric" min="0" max="99" value="${p[1]}"><button type="button" aria-label="${p[0]} artır">+</button></div>`);
      const s = kutu.lastElementChild, g = s.querySelector('input'), [az, art] = s.querySelectorAll('button');
      sayi.push(g);
      const ver = v => { g.value = Math.min(99, Math.max(0, Math.round(v) || 0)); yaz(); };
      az.addEventListener('click', () => ver(+g.value - 1));
      art.addEventListener('click', () => ver(+g.value + 1));
      g.addEventListener('change', () => ver(+g.value));
    });
    yaz();
  }
})();
