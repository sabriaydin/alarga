// Açılış sahnesi: oyun görüntüsünün derinlik haritasıyla akan sis, zemine boyanmış ad ve imleci arayan Gözcü.
// Fark etme kuralı oyundakinin sadeleştirilmiş hâlidir: 0,3'te durup bakar, 1'de alarm verir, 4 saniye görmezse aramaya döner.
(() => {
  const sahne = document.querySelector('.sahne');
  if (!sahne) return;
  const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tuval = sahne.querySelector('.liman'), ucan = sahne.querySelector('.ucan');
  const gl = tuval.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) { tuval.remove(); ucan.remove(); return; }

  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;
uniform sampler2D uR,uD,uN,uY;uniform vec2 uB,uK,uO,uP,uG,uH;uniform vec3 uC;uniform float uT,uI,uA,uW,uZ;
float n(vec2 p,float k){vec4 t=texture2D(uN,p);return k<.5?t.r:t.g;}
void main(){
  vec2 e=vec2(gl_FragCoord.x,uB.y-gl_FragCoord.y);
  vec2 s=e/uB,u=uO+s*uK;
  float d=texture2D(uD,u).r;
  u+=uP*(1.-d)*.012;
  d=texture2D(uD,u).r;
  vec3 c=texture2D(uR,u).rgb;
  float l=dot(c,vec3(.3,.59,.11));
  // Zemine boyanmış ad: ufuk noktasına doğru daralır, betonun kendi dokusu boyanın içinden görünür
  float py=u.y-.555,yu=.262,ya=.408;
  if(py>yu&&py<ya){
    float v=(1./yu-1./py)/(1./yu-1./ya),x=.5+(u.x-.47)/py*ya/(2.*uW);
    if(x>0.&&x<1.){
      float m=texture2D(uY,vec2(x,v)).r,as=smoothstep(.34,.52,n(u*vec2(5.,7.),1.)*.75+l*.45);
      c=mix(c,vec3(.95,.91,.80)*(.42+l*1.45),m*(.28+.70*as));
    }
  }
  float a=uB.x/uB.y;
  float n1=n(vec2(u.x*.55+uT*.0045,u.y*.75),0.),n2=n(vec2(u.x*.95-uT*.010,u.y*1.3+.3),1.);
  float yer=exp(-abs(u.y-.60)*7.)*.55;
  float f=smoothstep(.10,.95,d)*(.10+.62*n1)+yer*smoothstep(.35,.75,n2)*.8+smoothstep(.45,.85,n2)*.16;
  vec3 sis=mix(vec3(.66,.69,.69),vec3(.80,.77,.71),s.x);
  c=mix(c,sis,clamp(f,0.,.85));
  // Işık konisi: sis içinde görünür, vurduğu yüzeyi de aydınlatır
  vec2 g=(e-uG)/uB.y,h=normalize((uH-uG)/uB.y+vec2(1e-4));
  float bo=dot(g,h),yan=abs(g.x*h.y-g.y*h.x),el=length((uH-uG)/uB.y);
  float ko=smoothstep(1.,.15,yan/max(.012,bo*.30+.012))*step(0.,bo);
  float isik=ko*(1./(1.+bo*2.6))*(.40+.75*n2);
  float leke=smoothstep(.22,.0,length((e-uH)/uB.y))*.55;
  float hale=.020/(dot(g,g)*9.+.012);
  c*=mix(1.,.80,uA);
  vec3 ek=uC*(isik*.55+hale*.45)*uI+c*uC*(ko*.6+leke*1.1)*uI;
  c=1.-(1.-min(c,vec3(1.)))*exp(-ek*1.15);
  c=mix(c,c*vec3(1.25,.62,.55)+vec3(.10,.0,.0),uA*.55);
  c=mix(c,c*vec3(.30,.38,.58),uZ);
  c*=1.-.22*smoothstep(.45,1.15,length((s-.5)*vec2(min(a,1.2),1.)));
  gl_FragColor=vec4(c,1.);
}`;
  const pr = gl.createProgram();
  for (const [t, k] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
    const s = gl.createShader(t);
    gl.shaderSource(s, k);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); tuval.remove(); ucan.remove(); return; }
    gl.attachShader(pr, s);
  }
  gl.linkProgram(pr);
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(pr, 0, 'a');
  gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  const U = {};
  for (const k of ['uR', 'uD', 'uN', 'uY', 'uB', 'uK', 'uO', 'uP', 'uG', 'uH', 'uC', 'uT', 'uI', 'uA', 'uW', 'uZ']) U[k] = gl.getUniformLocation(pr, k);

  const yukle = y => new Promise((t, h) => { const i = new Image(); i.onload = () => t(i); i.onerror = h; i.src = y; });
  function doku(no, kaynak, tekrar) {
    gl.activeTexture(gl.TEXTURE0 + no);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, kaynak);
    for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, tekrar ? gl.REPEAT : gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, tekrar ? gl.REPEAT : gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v);
  }
  async function adDokusu() {
    await document.fonts.load('200px "Alarga Sablon"').catch(() => {});
    const t = document.createElement('canvas'), c = t.getContext('2d');
    t.width = 2048; t.height = 512;
    c.fillStyle = '#000'; c.fillRect(0, 0, 2048, 512);
    c.font = '400px "Alarga Sablon"';
    const o = c.measureText('ALARGA'), en = o.actualBoundingBoxRight + o.actualBoundingBoxLeft, boy = o.actualBoundingBoxAscent + o.actualBoundingBoxDescent;
    c.setTransform(2040 / en, 0, 0, 504 / boy, 4 + o.actualBoundingBoxLeft * 2040 / en, 4 + o.actualBoundingBoxAscent * 504 / boy);
    c.fillStyle = '#fff'; c.fillText('ALARGA', 0, 0);
    return t;
  }

  // Gözcü: 15 derecede bir çekilmiş kareler, ışığı ayrı katman olarak renklendirilir
  const ACI = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5], kare = {}, ck = ucan.getContext('2d');
  ucan.width = 420; ucan.height = 280;
  const RENK = { ara: [1, .68, .20], bak: [.80, .90, 1], alarm: [1, .10, .05] }, CSS = { ara: '#f2a33a', bak: '#dfeaf2', alarm: '#ff5a48' }, AD = { ara: 'Arıyor', bak: 'Fark etti', alarm: 'Alarm' };
  function ciz(no, renk, guc) {
    const k = kare[no];
    if (!k) return;
    ck.clearRect(0, 0, 420, 280);
    ck.drawImage(k[0], 0, 0, 420, 280);
    isikCiz(ck, k[1], renk, guc);
  }

  const gosterge = document.querySelector('.gosterge'), durumYazi = gosterge.querySelector('output'), sesDugme = gosterge.querySelector('.ses');
  const sesler = {};
  let sesli = false;
  sesDugme.addEventListener('click', () => {
    sesli = !sesli;
    sesDugme.setAttribute('aria-pressed', sesli);
    sesDugme.textContent = sesli ? 'Sesi kapat' : 'Sesi aç';
    if (sesli && !sesler.ugultu) for (const [k, y] of Object.entries({ ugultu: 'gozcu-ugultu', bak: 'gozcu-fark-etme', alarm: 'gozcu-siren', ara: 'gozcu-sakin' })) { sesler[k] = new Audio(`ses/${y}.mp3`); sesler[k].volume = k === 'ugultu' ? .16 : .3; }
    if (sesli) { sesler.ugultu.loop = true; sesler.ugultu.play().catch(() => {}); } else Object.values(sesler).forEach(s => s.pause());
  });
  function cal(k) { if (sesli && gorunur && sesler[k]) { sesler[k].currentTime = 0; sesler[k].play().catch(() => {}); } }

  let durum = 'ara', fark = 0, sonHizli = -99, alarmda = 0, gorunur = true, gerekli = 0, onceki = 0, zaman = 0, surat = 0, W = 1, H = 1, oran = 1;
  const fare = { x: 0, y: 0, son: -99, hiz: 0, var: false }, hedef = { x: 0, y: 0 }, yer = { x: 0, y: 0 }, par = { x: 0, y: 0 }, renk = [...RENK.ara];
  function gec(d) {
    if (d === durum) return;
    durum = d;
    durumYazi.textContent = AD[d];
    gosterge.style.setProperty('--isik', CSS[d]);
    cal(d);
  }
  function boyut() {
    const r = sahne.getBoundingClientRect();
    oran = Math.min(devicePixelRatio || 1, 1.5);
    W = r.width; H = r.height;
    tuval.width = Math.round(W * oran); tuval.height = Math.round(H * oran);
    gl.viewport(0, 0, tuval.width, tuval.height);
    // Görüntü alanı kaplar, alt kenar ve sokağın ortası korunur
    const a = W / H, g = 16 / 9, kx = a > g ? 1 : a / g, ky = a > g ? g / a : 1;
    const ox = Math.max(0, Math.min(1 - kx, .47 - kx / 2));
    gl.uniform2f(U.uB, tuval.width, tuval.height);
    gl.uniform2f(U.uK, kx * .985, ky * .985);
    gl.uniform2f(U.uO, ox + kx * .0075, 1 - ky + ky * .004);
    gl.uniform1f(U.uW, Math.min(.335, Math.min(.47 - ox, ox + kx - .47) * .93));
    if (!yer.x) { yer.x = W * .60; yer.y = H * .30; hedef.x = W * .45; hedef.y = H * .75; }
  }
  sahne.addEventListener('pointermove', e => {
    const r = sahne.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (fare.var) fare.hiz += Math.hypot(x - fare.x, y - fare.y) / r.width;
    fare.x = x; fare.y = y; fare.son = zaman; fare.var = true;
  });
  sahne.addEventListener('pointerleave', () => { fare.var = false; });

  function adim(an) {
    gerekli = 0;
    if (!gorunur || document.hidden) return;
    const dt = Math.min(.05, (an - onceki) / 1000 || .016);
    onceki = an; zaman += dt;
    // Fark etme
    surat += (fare.hiz / dt - surat) * (1 - Math.exp(-dt * 8));
    const gurultu = surat;
    fare.hiz = 0;
    if (gurultu > .55) sonHizli = zaman;
    const yeni = Math.min(1, Math.max(0, fark + (gurultu > .55 ? Math.min(1.3, gurultu * .5) : -.22) * dt));
    if (durum === 'alarm') {
      fark = 1;
      if (zaman - sonHizli > 4 && zaman - alarmda > 4) { fark = .5; gec('bak'); }
    } else {
      fark = yeni;
      if (fark >= 1) { alarmda = zaman; gec('alarm'); } else if (fark >= .3) gec('bak'); else if (fark < .12) gec('ara');
    }
    gosterge.style.setProperty('--f', fark.toFixed(3));
    // Bakılan yer: imleç hareketsizse kendi arama düzenine döner
    const izle = fare.var && zaman - fare.son < 4;
    const bx = izle ? fare.x : W * (.47 + .27 * Math.sin(zaman * .42)), by = izle ? fare.y : H * (.72 + .10 * Math.sin(zaman * .83));
    const h = 1 - Math.exp(-dt * (durum === 'alarm' ? 7 : durum === 'bak' ? 4.5 : 2));
    hedef.x += (bx - hedef.x) * h; hedef.y += (by - hedef.y) * h;
    const ux = durum === 'alarm' && izle ? Math.min(W * .85, Math.max(W * .15, fare.x + (fare.x < W / 2 ? .24 : -.24) * W)) : W * (.60 + .09 * Math.sin(zaman * .19));
    const uy = H * (W < 760 ? .24 : .30) + Math.sin(zaman * 1.3) * 7;
    yer.x += (ux - yer.x) * (1 - Math.exp(-dt * .9)); yer.y += (uy - yer.y) * (1 - Math.exp(-dt * 1.6));
    const cizilen = goster();
    if (!sakin) iste();
    return cizilen;
  }
  function goster() {
    const dx = hedef.x - yer.x, dy = hedef.y - yer.y;
    const no = Math.max(-5, Math.min(5, Math.round(Math.atan2(dx, Math.abs(dy) * .8 + W * .12) * 57.3 / 15)));
    const nab = durum === 'alarm' ? .55 + .45 * Math.cos(zaman * 6.28) : durum === 'bak' ? (zaman * 5 % 1 > .3 ? 1 : .55) : 1;
    renk.forEach((v, i) => { renk[i] += (RENK[durum][i] - v) * .18; });
    ciz(no, renk, .35 + .75 * nab);
    const w = ucan.clientWidth, yan = Math.max(-1, Math.min(1, dx / W)) * 7;
    ucan.style.transform = `translate3d(${yer.x - w / 2}px,${yer.y - w / 3}px,0) rotate(${yan + Math.sin(zaman * 1.1) * 1.2}deg)`;
    const nokta = (window.NOKTA?.gozcu?.[(no + 24) % 24] || {}).Goz || [.5, .58];
    const gx = yer.x + (nokta[0] - .5) * w, gy = yer.y + (nokta[1] - .5) * w * 2 / 3;
    par.x += ((hedef.x / W - .5) - par.x) * .04; par.y += ((hedef.y / H - .5) - par.y) * .04;
    gl.uniform2f(U.uP, par.x, par.y);
    gl.uniform2f(U.uG, gx * oran, gy * oran);
    gl.uniform2f(U.uH, hedef.x * oran, hedef.y * oran);
    gl.uniform3fv(U.uC, renk);
    gl.uniform1f(U.uT, zaman);
    gl.uniform1f(U.uI, (Math.abs(no) > 4 ? .7 : 1) * (.45 + .55 * nab));
    gl.uniform1f(U.uA, durum === 'alarm' ? .35 + .65 * nab : 0);
    gl.uniform1f(U.uZ, Math.min(1, Math.max(0, scrollY / (H * 1.1))));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const iste = () => { if (!gerekli) gerekli = requestAnimationFrame(adim); };

  Promise.all([yukle('gorsel/ekran/rihtim-giris.webp'), yukle('gorsel/ekran/giris-derin.webp'), yukle('gorsel/doku/sis-gurultu.webp'), adDokusu()]).then(([r, d, n, y]) => {
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    doku(0, r); doku(1, d); doku(2, n, true); doku(3, y);
    gl.uniform1i(U.uR, 0); gl.uniform1i(U.uD, 1); gl.uniform1i(U.uN, 2); gl.uniform1i(U.uY, 3);
    boyut();
    sahne.classList.add('canli');
    gosterge.hidden = sakin;
    if (matchMedia('(hover: none)').matches) gosterge.querySelector('p').textContent = 'Gözcü ani hareketi fark eder. Parmağınızı limanda yavaş gezdirin.';
    new ResizeObserver(() => { boyut(); if (sakin) goster(); }).observe(sahne);
    new IntersectionObserver(l => {
      gorunur = l[0].isIntersecting;
      if (sesli) gorunur ? sesler.ugultu.play().catch(() => {}) : Object.values(sesler).forEach(s => s.pause());
      if (gorunur) iste();
    }).observe(sahne);
    document.addEventListener('visibilitychange', () => { if (document.hidden) Object.values(sesler).forEach(s => s.pause()); else { if (sesli && gorunur) sesler.ugultu.play().catch(() => {}); iste(); } });
    iste();
    return Promise.all(ACI.map(async a => { const no = String((a + 24) % 24).padStart(2, '0'); const [r, l] = await Promise.all([yukle(`gorsel/doner/kucuk-${no}.webp`), yukle(`gorsel/doner/gozcu-${no}-i.webp`)]); kare[a] = [r, isikKatmani(l, 420, 280, 0)]; if (sakin && a === -2) goster(); }));
  }).catch(e => { console.error('Açılış sahnesi yüklenemedi', e); });
})();
