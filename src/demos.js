// Une petite animation par projet, dessinée seulement quand elle est à l'écran.
const gold = '#ffc24a', pink = '#ff5fa2', vio = '#a678e8', dim = '#4b2c6e', white = '#f7f0ff';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const text = (g, s, x, y, size, c, al = 'left') => { g.fillStyle = c; g.font = `650 ${size}px Archivo, sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };

const demos = {
  trace(g, w, h, t, L) {
    const xs = [.16, .5, .84].map((x) => x * w), n = [4, 5, 4], fs = Math.max(13, Math.min(17, w / 34));
    const ys = n.map((c) => Array.from({ length: c }, (_, i) => h * (.24 + .64 * i / (c - 1))));
    L.forEach((s, i) => text(g, s, xs[i], h * .1, fs, white, 'center'));
    const A = [[0, 0], [0, 1], [1, 1], [1, 2], [2, 3], [3, 3], [3, 4]], B = [[0, 0], [1, 1], [2, 1], [3, 2], [4, 3]], cyc = t % 9;
    [A, B].forEach((E, s) => E.forEach(([a, b], k) => {
      const p = Math.max(0, Math.min(1, (cyc - s * 1.6 - k * .35) / .7)), bad = cyc > 5 && ((s === 0 && a === 1) || (s === 1 && (b === 1)));
      const x1 = xs[s], x2 = xs[s + 1], y1 = ys[s][a], y2 = ys[s + 1][b], m = (x1 + x2) / 2;
      g.strokeStyle = bad ? pink : vio; g.lineWidth = bad ? 3.5 : 2; g.setLineDash([600 * p, 1200]); g.beginPath(); g.moveTo(x1, y1); g.bezierCurveTo(m, y1, m, y2, x2, y2); g.stroke(); g.setLineDash([]);
    }));
    ys.forEach((c, s) => c.forEach((y, i) => { const bad = cyc > 5 && ((s === 0 && i === 1) || (s === 1 && (i === 1 || i === 2)) || (s === 2 && i === 1)); const r = bad ? 11 + Math.sin(t * 6) * 2 : 9; dot(g, xs[s], y, r, bad ? pink : gold); dot(g, xs[s], y, 4, '#1c0c2e'); }));
    if (cyc > 5) text(g, L[3], xs[0], ys[0][1] + 30, fs, pink, 'center');
  },
  voice(g, w, h, t, L) {
    const n = Math.floor(w / 11), k = Math.floor(t / 2.4) % 4, f = (t / 2.4) % 1;
    for (let i = 0; i < n; i++) { const u = i / n, e = Math.sin(u * Math.PI) ** 1.4, a = e * (.14 + .86 * Math.abs(Math.sin(u * 19 + t * 5) * Math.sin(u * 7 - t * 2.3))) * h * .25 * (.5 + .5 * Math.sin(Math.min(1, f * 1.4) * Math.PI)); g.fillStyle = u < f ? gold : dim; g.beginPath(); g.roundRect(i * 11 + 3, h * .4 - a - 2, 5, 2 * a + 4, 2.5); g.fill(); }
    const s = [['good morning', 'bonjour'], ['where are we going', 'où allons-nous'], ['it works offline', 'ça marche hors ligne'], ['see you soon', 'à bientôt']][k], z = Math.max(15, Math.min(24, w / 20));
    text(g, s[0].slice(0, Math.ceil(s[0].length * Math.min(1, f * 1.8))), w / 2, h * .74, z * .8, vio, 'center'); if (f > .5) text(g, s[1], w / 2, h * .87, z, white, 'center');
  },
  turtle(g, w, h, t) {
    const N = 120, c = (t * 22) % (N + 50), s = Math.min(w, h) / 2 * .0078; let x = w / 2, y = h / 2, a = 0;
    g.lineWidth = 2.2; g.lineCap = 'round'; const m = Math.min(c, N);
    for (let i = 0; i < m; i++) { const q = Math.min(1, m - i), l = i * s * 1.65 * q, X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; g.strokeStyle = [gold, pink, vio][i % 3]; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); x = X; y = Y; if (q === 1) a += 2.129; }
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = white; g.beginPath(); g.moveTo(13, 0); g.lineTo(-8, 8); g.lineTo(-4, 0); g.lineTo(-8, -8); g.fill(); g.restore();
  },
  kanji(g, w, h, t) {
    const N = 20, list = '水火山木月', k = Math.floor(t / 4) % list.length, f = (t / 4) % 1;
    if (demos.k !== k) { const c = document.createElement('canvas'); c.width = c.height = N; const q = c.getContext('2d', { willReadFrequently: true }); q.fillStyle = '#fff'; q.font = `700 ${N * .92}px "Noto Sans JP","Yu Gothic","Hiragino Sans","Noto Sans CJK JP",sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(list[k], N / 2, N / 2 + 1); demos.px = q.getImageData(0, 0, N, N).data; demos.k = k; }
    const s = Math.min(w * .8, h * .84) / N, ox = (w - N * s) / 2, oy = (h - N * s) / 2, steps = 81, p = Math.floor(Math.min(1, f * 1.25) * (steps - 1)), wx = (p % 9) * 2, wy = Math.floor(p / 9) * 2;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const v = demos.px[(j * N + i) * 4 + 3] / 255, done = j < wy || (j < wy + 4 && i < wx + 4); g.globalAlpha = .12 + v * .88; g.fillStyle = v > .1 ? (done ? gold : white) : dim; g.fillRect(ox + i * s + 1, oy + j * s + 1, s - 2, s - 2); }
    g.globalAlpha = 1; g.strokeStyle = pink; g.lineWidth = 3; g.strokeRect(ox + wx * s, oy + wy * s, s * 4, s * 4);
  },
  tree(g, w, h, t) {
    if (!demos.nodes) { let q = 5; const r = () => ((q = (q * 16807) % 2147483647) / 2147483647); const n = [{ x: .5, y: .1, d: 0, p: -1 }]; const grow = (i, a, b, d) => { if (d > 5) return; const c = d < 3 ? 3 : 2; for (let k = 0; k < c; k++) if (d < 2 || r() > .28) { const l = a + (b - a) * k / c, m = a + (b - a) * (k + 1) / c; n.push({ x: (l + m) / 2, y: .1 + d * .16, d, p: i, o: r() }); grow(n.length - 1, l, m, d + 1); } }; grow(0, .04, .96, 1); demos.nodes = n; const deep = n.map((_, i) => i).filter((i) => n[i].d === 5); demos.best = new Set(); for (let i = deep[Math.floor(deep.length * .62)]; i >= 0; i = n[i].p) demos.best.add(i); }
    const n = demos.nodes, c = t % 8;
    n.forEach((a, i) => { if (a.p < 0) return; const b = n[a.p], v = Math.max(0, Math.min(1, (c - a.d * .7 - a.o * 1.2) * 2)), win = c > 5.2 && demos.best.has(i); if (!v) return; g.strokeStyle = win ? gold : dim; g.lineWidth = win ? 4 : 1.6; g.beginPath(); g.moveTo(b.x * w, b.y * h); g.lineTo((b.x + (a.x - b.x) * v) * w, (b.y + (a.y - b.y) * v) * h); g.stroke(); });
    n.forEach((a, i) => { const v = a.d ? Math.max(0, Math.min(1, (c - a.d * .7 - a.o * 1.2 - .4) * 3)) : 1, win = c > 5.2 && demos.best.has(i); if (v) dot(g, a.x * w, a.y * h, (win ? 7 : a.d ? 4 : 8) * v, win || !a.d ? gold : vio); });
  },
};

export function play() {
  const live = new Set();
  const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? live.add(e.target) : live.delete(e.target))), { rootMargin: '80px' });
  document.querySelectorAll('canvas[data-demo]').forEach((c) => io.observe(c));
  const draw = (now) => {
    live.forEach((c) => {
      const r = Math.min(devicePixelRatio, 2), w = c.clientWidth, h = c.clientHeight; if (!w) return;
      if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); }
      const g = c.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h);
      demos[c.dataset.demo](g, w, h, still ? 6.2 : now / 1000, (c.dataset.words || '').split('|'));
    });
    if (still) setTimeout(() => requestAnimationFrame(draw), 400); else requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}
