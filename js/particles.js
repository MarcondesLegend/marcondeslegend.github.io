/* =========================================================
   MARCONDES — efeitos de canvas
   Estátua: fragmentação da imagem REAL presa ao scroll (desmonta/remonta).
   Adão: mosaico fino dourado revelado por-pixel no hover (sem flood).
   Técnicas genéricas, arte autoral gerada, cor dourada, nome do cliente.
   ========================================================= */
(function () {
  'use strict';
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HOVER = matchMedia('(hover:hover)').matches;
  const G = '216,162,74';

  const loadImg = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  function fit(c) {
    const r = c.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    c.width = Math.max(1, Math.round(r.width * dpr)); c.height = Math.max(1, Math.round(r.height * dpr));
    const ctx = c.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { w: r.width, h: r.height, dpr, ctx };
  }
  const debounce = (fn, ms) => { let t; return () => { clearTimeout(t); t = setTimeout(fn, ms); }; };
  const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;

  /* =========================================================
     ESTÁTUA — POEIRA DOURADA presa ao scroll.
     Pó de ouro cai do alto, troca para a cor real e ladrilha a imagem.
     Rola pra baixo → materializa. Rola pra cima → se desfaz.
     ========================================================= */
  async function statueFX(canvas) {
    const img = await loadImg(canvas.dataset.img);
    if (!img) return;
    const Gr = 216, Gg = 162, Gb = 74;
    let dim, P = [], cell = 8, photo;

    function build() {
      dim = fit(canvas);
      photo = document.createElement('canvas'); photo.width = dim.w; photo.height = dim.h;
      const px = photo.getContext('2d');
      const ar = img.width / img.height, car = dim.w / dim.h; let dw, dh;
      if (ar > car) { dh = dim.h; dw = dh * ar; } else { dw = dim.w; dh = dw / ar; }
      px.drawImage(img, (dim.w - dw) / 2, (dim.h - dh) / 2, dw, dh);
      const sd = px.getImageData(0, 0, dim.w, dim.h).data;
      cell = Math.max(4, Math.round(dim.w / 240));
      const cols = Math.ceil(dim.w / cell), rows = Math.ceil(dim.h / cell);
      P = [];
      for (let gy = 0; gy < rows; gy++) for (let gx = 0; gx < cols; gx++) {
        const hx = gx * cell + cell / 2, hy = gy * cell + cell / 2;
        const k = (Math.min(dim.h - 1, hy | 0) * dim.w + Math.min(dim.w - 1, hx | 0)) * 4;
        const r = sd[k], g = sd[k + 1], b = sd[k + 2];
        if (r + g + b < 40) continue;
        P.push({ hx, hy, r, g, b,
          sx: hx + (Math.random() - .5) * dim.w * .12,
          sy: -Math.random() * dim.h - hy * .5,
          delay: Math.random() * .35 });
      }
    }
    build();

    let p = 0;
    const prog = () => { const r = canvas.getBoundingClientRect(), cc = r.top + r.height / 2; return clamp01(1 - Math.abs(cc - innerHeight / 2) / (innerHeight * .95)); };
    const SPAN = .38;
    function frame() {
      p += (prog() - p) * .12;
      const ctx = dim.ctx;
      ctx.clearRect(0, 0, dim.w, dim.h);
      if (p < .003) { requestAnimationFrame(frame); return; }  // fora de vista: poupa CPU
      const ph = clamp01((p - .42) / .22);            // foto HQ entra cedo e rápido (cheia ~p=.64)
      if (ph < 1) {                                    // partículas só enquanto a foto não dominou
        const fade = 1 - ph;
        for (let i = 0; i < P.length; i++) {
          const q = P[i];
          let le = (p - q.delay * SPAN) / (1 - SPAN); le = le < 0 ? 0 : le > 1 ? 1 : le; le = le * le * (3 - 2 * le);
          const X = q.sx + (q.hx - q.sx) * le, Y = q.sy + (q.hy - q.sy) * le;
          const cm = clamp01((le - .1) / .6);
          const r = (Gr + (q.r - Gr) * cm) | 0, g = (Gg + (q.g - Gg) * cm) | 0, b = (Gb + (q.b - Gb) * cm) | 0;
          const sz = cell * (1 + (1 - le) * .5);
          ctx.globalAlpha = (le < 1 ? le : 1) * fade;
          ctx.fillStyle = `rgb(${r},${g},${b})`;
          ctx.fillRect(X - sz / 2, Y - sz / 2, sz, sz);
        }
      }
      if (ph > 0) { ctx.globalAlpha = ph; ctx.drawImage(photo, 0, 0); }   // imagem nítida em alta qualidade
      ctx.globalAlpha = 1;
      requestAnimationFrame(frame);
    }
    if (REDUCE) { dim.ctx.drawImage(photo, 0, 0); return; }
    requestAnimationFrame(frame);
    addEventListener('resize', debounce(build, 220));
  }

  /* =========================================================
     ADÃO — ONDULAÇÃO (lente líquida + anéis dourados no cursor).
     ========================================================= */
  async function adamFX(canvas) {
    const img = await loadImg(canvas.dataset.img);
    if (!img) return;
    let dim, gold, dimmed, lensCv, lctx;
    let mx = -9999, my = -9999, auto = 0;

    function buildGold() {
      const c = document.createElement('canvas'); c.width = dim.w; c.height = dim.h; const x = c.getContext('2d');
      const ar = img.width / img.height, car = dim.w / dim.h; let sw, sh, sx, sy;
      if (ar > car) { sh = img.height; sw = sh * car; sx = (img.width - sw) / 2; sy = 0; }
      else { sw = img.width; sh = sw / car; sx = 0; sy = (img.height - sh) / 2; }
      x.drawImage(img, sx, sy, sw, sh, 0, 0, dim.w, dim.h);
      x.globalCompositeOperation = 'color'; x.fillStyle = `rgb(${G})`; x.fillRect(0, 0, dim.w, dim.h);
      x.globalCompositeOperation = 'source-over'; return c;
    }
    function build() {
      dim = fit(canvas);
      gold = buildGold();
      dimmed = document.createElement('canvas'); dimmed.width = dim.w; dimmed.height = dim.h;
      const dc = dimmed.getContext('2d'); dc.globalAlpha = .14; dc.drawImage(gold, 0, 0);
      lensCv = document.createElement('canvas'); lensCv.width = canvas.width; lensCv.height = canvas.height; lctx = lensCv.getContext('2d');
    }
    build();
    canvas.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    canvas.addEventListener('pointerleave', () => { mx = my = -9999; });

    function frame(now) {
      dim.ctx.clearRect(0, 0, dim.w, dim.h);
      dim.ctx.drawImage(dimmed, 0, 0, dim.w, dim.h);
      let cx = mx, cy = my;
      if (mx < -9000 && !HOVER) { auto += .02; cx = dim.w * (.5 + .4 * Math.sin(auto)); cy = dim.h * (.5 + .35 * Math.cos(auto * 1.2)); }
      if (cx > -9000) {
        const R = Math.max(120, dim.w * .14), mag = 1.12;
        lctx.setTransform(dim.dpr, 0, 0, dim.dpr, 0, 0); lctx.clearRect(0, 0, dim.w, dim.h);
        lctx.save(); lctx.translate(cx, cy); lctx.scale(mag, mag); lctx.translate(-cx, -cy); lctx.drawImage(gold, 0, 0, dim.w, dim.h); lctx.restore();
        lctx.globalCompositeOperation = 'destination-in';
        const g = lctx.createRadialGradient(cx, cy, 0, cx, cy, R); g.addColorStop(0, '#fff'); g.addColorStop(.7, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        lctx.fillStyle = g; lctx.fillRect(0, 0, dim.w, dim.h); lctx.globalCompositeOperation = 'source-over';
        dim.ctx.drawImage(lensCv, 0, 0, dim.w, dim.h);
        dim.ctx.strokeStyle = `rgba(${G},.5)`; dim.ctx.lineWidth = 1.4;
        for (let k = 0; k < 5; k++) { const rr = ((now * .12 + k * R / 5) % R); dim.ctx.globalAlpha = (1 - rr / R) * .5; dim.ctx.beginPath(); dim.ctx.arc(cx, cy, rr, 0, 6.2832); dim.ctx.stroke(); }
        dim.ctx.globalAlpha = 1;
      }
      requestAnimationFrame(frame);
    }
    if (REDUCE) { dim.ctx.globalAlpha = .5; dim.ctx.drawImage(gold, 0, 0, dim.w, dim.h); dim.ctx.globalAlpha = 1; return; }
    requestAnimationFrame(frame);
    addEventListener('resize', debounce(build, 220));
  }

  function init() {
    const s = document.getElementById('statueCanvas'); if (s) statueFX(s);
    const a = document.getElementById('adamCanvas'); if (a) adamFX(a);
  }
  if (document.readyState === 'complete') init(); else addEventListener('load', init);
})();
