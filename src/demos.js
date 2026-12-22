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
  // CircSim : un circuit RC, puis la charge du condensateur tracée point par point
  circuit(g, w, h, t) {
    const c = t % 8, p = Math.min(1, c / 5), fs = Math.max(12, Math.min(16, w / 30));
    const L = w * .08, R = w * .38, T = h * .22, B = h * .78, mid = (T + B) / 2;
    g.strokeStyle = vio; g.lineWidth = 2.2; g.lineCap = 'round';
    const line = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
    line([[L, mid - 14], [L, T], [L + (R - L) * .3, T]]);
    const zx = L + (R - L) * .3, zw = (R - L) * .4, zz = Array.from({ length: 9 }, (_, i) => [zx + zw * i / 8, T + (i % 2 ? -8 : 8) * (i && i < 8 ? 1 : 0)]);
    g.strokeStyle = gold; line(zz); g.strokeStyle = vio;
    line([[zx + zw, T], [R, T], [R, mid - 6]]); line([[R, mid + 6], [R, B], [L, B], [L, mid + 14]]);
    g.strokeStyle = gold; g.lineWidth = 3; line([[R - 16, mid - 6], [R + 16, mid - 6]]); line([[R - 16, mid + 6], [R + 16, mid + 6]]);
    line([[L - 14, mid - 14], [L + 14, mid - 14]]); g.lineWidth = 2.2; line([[L - 8, mid + 14], [L + 8, mid + 14]]);
    text(g, 'R', zx + zw / 2, T - 22, fs, white, 'center'); text(g, 'C', R + 30, mid, fs, white, 'left'); text(g, 'E', L - 26, mid, fs, white, 'center');
    const loop = [[L, B], [L, T], [R, T], [R, B], [L, B]], seg = loop.slice(1).map(([x, y], i) => Math.hypot(x - loop[i][0], y - loop[i][1])), tot = seg.reduce((a, b) => a + b, 0);
    if (p < 1) for (let i = 0; i < 7; i++) { let d = ((c * .35 + i / 7) % 1) * tot, j = 0; while (d > seg[j]) d -= seg[j++]; const [x1, y1] = loop[j], [x2, y2] = loop[j + 1], f = d / seg[j]; dot(g, x1 + (x2 - x1) * f, y1 + (y2 - y1) * f, 3.2 * Math.exp(-p * 2), pink); }
    const X0 = w * .52, X1 = w * .95, Y0 = h * .8, Y1 = h * .18;
    g.strokeStyle = dim; g.lineWidth = 1.5; line([[X0, Y1 - 6], [X0, Y0], [X1, Y0]]);
    g.setLineDash([5, 6]); line([[X0, Y1], [X1, Y1]]); g.setLineDash([]);
    g.strokeStyle = gold; g.lineWidth = 3; g.beginPath();
    for (let i = 0; i <= 60 * p; i++) { const u = i / 60, x = X0 + (X1 - X0) * u, y = Y0 - (Y0 - Y1) * (1 - Math.exp(-u * 5)); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    text(g, 'Vc(t)', X0 + 8, Y1 - 16, fs, white); text(g, 't', X1, Y0 + 16, fs, white, 'center');
    if (c > 5.3) { text(g, 'τ = RC', (X0 + X1) / 2, h * .9, fs, pink, 'center'); text(g, 'Vc = E(1 − e^(−t/τ))', (X0 + X1) / 2, h * .52, fs * .9, white, 'center'); }
  },
  tree(g, w, h, t) {
    if (!demos.nodes) { let q = 5; const r = () => ((q = (q * 16807) % 2147483647) / 2147483647); const n = [{ x: .5, y: .1, d: 0, p: -1 }]; const grow = (i, a, b, d) => { if (d > 5) return; const c = d < 3 ? 3 : 2; for (let k = 0; k < c; k++) if (d < 2 || r() > .28) { const l = a + (b - a) * k / c, m = a + (b - a) * (k + 1) / c; n.push({ x: (l + m) / 2, y: .1 + d * .16, d, p: i, o: r() }); grow(n.length - 1, l, m, d + 1); } }; grow(0, .04, .96, 1); demos.nodes = n; const deep = n.map((_, i) => i).filter((i) => n[i].d === 5); demos.best = new Set(); for (let i = deep[Math.floor(deep.length * .62)]; i >= 0; i = n[i].p) demos.best.add(i); }
    const n = demos.nodes, c = t % 8;
    n.forEach((a, i) => { if (a.p < 0) return; const b = n[a.p], v = Math.max(0, Math.min(1, (c - a.d * .7 - a.o * 1.2) * 2)), win = c > 5.2 && demos.best.has(i); if (!v) return; g.strokeStyle = win ? gold : dim; g.lineWidth = win ? 4 : 1.6; g.beginPath(); g.moveTo(b.x * w, b.y * h); g.lineTo((b.x + (a.x - b.x) * v) * w, (b.y + (a.y - b.y) * v) * h); g.stroke(); });
    n.forEach((a, i) => { const v = a.d ? Math.max(0, Math.min(1, (c - a.d * .7 - a.o * 1.2 - .4) * 3)) : 1, win = c > 5.2 && demos.best.has(i); if (v) dot(g, a.x * w, a.y * h, (win ? 7 : a.d ? 4 : 8) * v, win || !a.d ? gold : vio); });
  },
  // Passerelle : un pont bloc par bloc, un saut par-dessus l'adversaire, un point
  game(g, w, h, t) {
    const b = Math.max(20, Math.min(h / 17, w / 17)), gy = h - b * 4, c = t % 10, R = (x, y, a, d, f) => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), Math.ceil(a), Math.ceil(d)); };
    const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#41afc8'); sky.addColorStop(.75, '#a6e3dc'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    R(w * .84, h * .13, b * 2, b * 2, '#fff0bd');
    for (let i = 0; i < 4; i++) { const x = ((i * .31 + t * .006) % 1.25 - .15) * w, y = h * [.1, .3, .2, .42][i]; R(x, y, b * 4, b * .7, '#ffffffa0'); R(x + b, y - b * .6, b * 2.2, b * .6, '#ffffffa0'); }
    for (let k = 0; k < 2; k++) for (let i = 0; i * b * 9 < w + b * 9; i++) for (let s = 0; s < 5; s++) R(i * b * 9 - s * b + (k ? b * 4 : 0) - b, h - b * (k ? 3.4 : 5.4) + s * b, b * (2 + s * 2), b * 6, k ? '#d7aa68' : '#e6c88d');
    const block = (x, y, f = '#e9c27a', s = '#c9974f') => { R(x, y, b, b, f); R(x, y, b, b * .14, '#f8dda4'); R(x + b * .25, y + b * .4, b * .22, b * .14, s); R(x + b * .6, y + b * .65, b * .18, b * .12, s); R(x, y + b * .9, b, b * .1, s); };
    const A = 5, B = w - b * 8, pit = w - b * 3.5, pitL = b * 1.5;
    const hole = (x, f, d) => { R(x, gy, b * 2, b * 2, '#7cc9cf'); R(x, gy + b, b * 2, b, f); R(x, gy + b * 1.3, b * 2, b * .2, '#fff'); R(x, gy + b * 1.75, b * 2, b * .25, d); };
    for (let r = 0; r < 3; r++) { for (let i = 0; i < A; i++) if (r < 2 || i < 4) block(i * b, gy + r * b); for (let x = B; x < w; x += b) if (r < 2 || x > B + b) block(x, gy + r * b); }
    hole(pitL - b * .5, '#d8352f', '#9b1f1b'); hole(pit, '#2c62d6', '#1a3f94');
    const n = Math.ceil((B - A * b) / b), walk = Math.min(1, c / 5.2), x0 = b * 4, x1 = B + b * .3, done = c > 8.8;
    let x = x0 + (x1 - x0) * walk, y = gy, jump = 0;
    for (let i = 0; i < n; i++) if (A * b + i * b < x + b * 1.6 && !(done && (c - 8.8) * 12 > i % 12)) block(A * b + i * b, gy, '#d8352f', '#9b1f1b');
    if (c > 5.2) { jump = Math.min(1, (c - 5.2) / 1.1); x = x1 + (pit + b - x1) * jump; y = gy - Math.sin(jump * Math.PI) * b * 4.2; if (jump === 1) y = gy + Math.min(1, (c - 6.3) * 4) * b * 1.6; }
    const man = (px, py, f, d, hair, dir, sw, run) => {
      const u = b / 8, q = (a, e, l, m, k) => R(px + (dir > 0 ? a : -a - l) * u, py - e * u, l * u, m * u, k), l = run ? Math.sin(t * 14) * 1.6 : 0;
      q(-2.6 + l, 4, 2.2, 4, '#3a2417'); q(.4 - l, 4, 2.2, 4, '#4b3020'); q(-3, 10, 6, 6, f); q(-3, 4.8, 6, .9, d); q(-3, 15.4, 6, 5.4, '#f0bd8f'); q(-3.2, 16.6, 6.4, 2.2, hair); q(-3.2, 14.6, 6.4, 1.1, f); q(1, 13, 1.1, 1.4, '#20150f');
      g.save(); g.translate(px + dir * 2.4 * u, py - 8.4 * u); g.scale(dir, 1); g.rotate(sw); g.fillStyle = '#f2fbff'; g.fillRect(2.4 * u, -9 * u, 1.4 * u, 8.4 * u); g.fillStyle = '#7a4d2a'; g.fillRect(1.6 * u, -1 * u, 3 * u, 1.2 * u); g.fillStyle = d; g.fillRect(-.6 * u, -1 * u, 3.4 * u, 1.9 * u); g.restore();
    };
    man(B + b * 2.6, gy, '#2c62d6', '#1a3f94', '#f2c94c', jump > .6 ? 1 : -1, .2 + Math.sin(t * 9) * .45 * (c > 4 && c < 7 ? 1 : .15), false);
    if (c < 6.9) { g.save(); if (jump === 1) { g.beginPath(); g.rect(0, 0, w, gy + b * 1.1); g.clip(); } man(x, y, '#d8352f', '#9b1f1b', '#3b2416', 1, .25, c < 5.2); g.restore(); }
    if (c > 6.5 && c < 9.2) { const p = c - 6.5; for (let i = 0; i < 26; i++) { const a = i * 2.4, v = 3 + (i * 7 % 5); R(pit + b + Math.cos(a) * v * b * .42 * p, gy - b * p * (v * 1.1) + p * p * b * 2.4, b * .2, b * .2, ['#d8352f', '#ffc24a', '#fff'][i % 3]); } text(g, '+1', pit + b, gy - b * (1.4 + Math.min(1, p) * 1.6), b * 1.5, '#d8352f', 'center'); }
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
