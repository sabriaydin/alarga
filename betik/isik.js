// Makinelerin ışık katmanı. Maskenin kırmızı kanalı işaret ışığı, yeşil kanalı fardır.
window.isikKatmani = (resim, W, H, kanal) => {
  const t = document.createElement('canvas'), c = t.getContext('2d');
  t.width = W; t.height = H;
  c.drawImage(resim, 0, 0, W, H);
  const v = c.getImageData(0, 0, W, H), d = v.data;
  for (let i = 0; i < d.length; i += 4) { d[i + 3] = d[i + kanal] < 14 ? 0 : d[i + kanal]; d[i] = d[i + 1] = d[i + 2] = 255; }
  c.putImageData(v, 0, 0);
  return t;
};
window.isikCiz = (() => {
  const g = document.createElement('canvas'), k = document.createElement('canvas'), cg = g.getContext('2d'), ck = k.getContext('2d');
  return (c, maske, renk, guc) => {
    const W = maske.width, H = maske.height, w = Math.round(W / 16), h = Math.round(H / 16);
    if (g.width !== W || g.height !== H) { g.width = W; g.height = H; k.width = w; k.height = h; }
    cg.globalCompositeOperation = 'copy';
    cg.drawImage(maske, 0, 0);
    cg.globalCompositeOperation = 'source-in';
    cg.fillStyle = `rgb(${renk.map(v => Math.round(Math.min(1, v * guc) * 255))})`;
    cg.fillRect(0, 0, W, H);
    // Küçültüp büyütmek ışığın çevresine yumuşak hale verir
    ck.clearRect(0, 0, w, h);
    ck.drawImage(g, 0, 0, w, h);
    c.globalCompositeOperation = 'lighter';
    c.drawImage(g, 0, 0);
    c.drawImage(k, 0, 0, W, H);
    c.globalCompositeOperation = 'source-over';
  };
})();
