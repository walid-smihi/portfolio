// Carte électronique en 3D : le défilement déplace la caméra de puce en puce.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

const W = 28, D = 15;
const STOPS = [[-10, 3.2], [-4.6, -2.8], [0.8, 3.1], [5.4, -2.4], [10.6, 3]];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = Math.min(innerWidth, innerHeight) < 600;
let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// Chemin en coudes à 45° entre deux points
function elbow([x1, z1], [x2, z2]) {
  const dx = x2 - x1, dz = z2 - z1, flat = Math.abs(dx) - Math.abs(dz);
  if (flat > 0) { const s = Math.sign(dx) * flat / 2; return [[x1, z1], [x1 + s, z1], [x2 - s, z2], [x2, z2]]; }
  const s = Math.sign(dz) * -flat / 2; return [[x1, z1], [x1, z1 + s], [x2, z2 - s], [x2, z2]];
}

function boardTextures() {
  const S = small ? 72 : 144, w = W * S, h = D * S;
  const mk = (fill) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = fill; g.fillRect(0, 0, w, h); g.lineJoin = g.lineCap = 'round'; return [c, g]; };
  const [cc, col] = mk('#35115c'), [mc, met] = mk('#005a00'); // vert = rugosité, bleu = métal
  const X = (x) => (x + W / 2) * S, Z = (z) => (z + D / 2) * S;
  const line = (pts, width, color) => { col.strokeStyle = color; col.lineWidth = width * S; col.beginPath(); pts.forEach(([x, z], i) => (i ? col.lineTo(X(x), Z(z)) : col.moveTo(X(x), Z(z)))); col.stroke(); };
  const pad = (x, z, r, hole) => {
    for (const [g, f] of [[col, '#f2bd55'], [met, '#0048ff']]) { g.fillStyle = f; g.beginPath(); g.arc(X(x), Z(z), r * S, 0, 7); g.fill(); }
    if (hole) for (const [g, f] of [[col, '#0c0416'], [met, '#00ff00']]) { g.fillStyle = f; g.beginPath(); g.arc(X(x), Z(z), hole * S, 0, 7); g.fill(); }
  };
  const rect = (x, z, a, b) => { for (const [g, f] of [[col, '#f2bd55'], [met, '#0048ff']]) { g.fillStyle = f; g.fillRect(X(x - a / 2), Z(z - b / 2), a * S, b * S); } };
  // plans de cuivre
  for (let i = 0; i < 9; i++) { col.fillStyle = 'rgba(96,44,150,.28)'; col.fillRect(rnd() * w, rnd() * h, (2 + rnd() * 4) * S, (1 + rnd() * 3) * S); }
  // nappes de pistes
  for (let i = 0; i < 46; i++) {
    const a = [(rnd() - .5) * (W - 2), (rnd() - .5) * (D - 2)], b = [a[0] + (rnd() - .5) * 12, a[1] + (rnd() - .5) * 8];
    b[0] = Math.max(-13, Math.min(13, b[0])); b[1] = Math.max(-6.6, Math.min(6.6, b[1]));
    const n = 1 + Math.floor(rnd() * 6);
    for (let k = 0; k < n; k++) { const o = k * .17; const p = elbow([a[0], a[1] + o], [b[0], b[1] + o]); line(p, .065, '#7a3fbd'); pad(p[0][0], p[0][1], .075, .035); pad(p[3][0], p[3][1], .075, .035); }
  }
  // bus entre les puces
  for (let i = 0; i < 3; i++) for (let k = -4; k <= 4; k++) if (k) { const o = k * .16; line(elbow([STOPS[i][0], STOPS[i][1] + o], [STOPS[i + 1][0], STOPS[i + 1][1] + o]), .06, '#8e4fd6'); }
  for (let i = 0; i < 150; i++) pad((rnd() - .5) * (W - 1), (rnd() - .5) * (D - 1), .065, .03);
  for (const [x, z] of [[-13.2, -6.7], [13.2, -6.7], [-13.2, 6.7], [13.2, 6.7]]) pad(x, z, .5, .27);
  // connecteur de bord
  for (let i = 0; i < 26; i++) rect(-4.8 + i * .4, 7.15, .26, .7);
  // sérigraphie
  col.fillStyle = col.strokeStyle = '#cfc4dc'; col.lineWidth = .035 * S;
  const txt = (s, x, z, size) => { col.font = `700 ${size * S}px Archivo, sans-serif`; col.fillText(s, X(x), Z(z)); };
  txt('WALID SMIHI', -12.6, 6.0, .62); txt('ANGERS, REV 2027', -12.6, 6.5, .3);
  STOPS.forEach(([x, z], i) => { const r = i === 4 ? 1.75 : 1.95; col.strokeRect(X(x - r), Z(z - r), 2 * r * S, 2 * r * S); txt('U' + (i + 1), x - r, z - r - .12, .34); });
  // empreinte libre de la dernière puce
  const [ex, ez] = STOPS[4];
  for (let i = 0; i < 10; i++) { const o = -1.08 + i * .24; rect(ex + o, ez - 1.4, .13, .36); rect(ex + o, ez + 1.4, .13, .36); rect(ex - 1.4, ez + o, .36, .13); rect(ex + 1.4, ez + o, .36, .13); }
  rect(ex, ez, 1.5, 1.5);
  const tex = (c, srgb) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  return { map: tex(cc, true), mr: tex(mc) };
}

function label(lines, fg, bg) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 512, 512); g.fillStyle = fg; g.beginPath(); g.arc(62, 62, 18, 0, 7); g.fill();
  lines.forEach((s, i) => { let z = i ? 44 : 84; do g.font = `700 ${z--}px Archivo, sans-serif`; while (g.measureText(s).width > 420); g.fillText(s, 46, 250 + i * 66); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export async function start(canvas, panels, words) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: small, powerPreference: 'high-performance' });
  await document.fonts.load('700 40px Archivo');
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.6 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#12061f'); scene.fog = new THREE.Fog('#12061f', 22, 44);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .42;
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 100);
  const key = new THREE.DirectionalLight('#ffe2b8', 2.6); key.position.set(-9, 14, 6); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -16, right: 16, top: 12, bottom: -12, far: 40 }); key.shadow.bias = -.0005; key.shadow.normalBias = .03;
  const rim = new THREE.DirectionalLight('#ff5fb0', .45); rim.position.set(12, 5, -12); scene.add(key, rim);

  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  const { map, mr } = boardTextures();
  add(new RoundedBoxGeometry(W, .32, D, 3, .12), new THREE.MeshStandardMaterial({ color: '#2a0d49', roughness: .5 }), 0, -.171, 0);
  const top = add(new THREE.PlaneGeometry(W - .1, D - .1), new THREE.MeshPhysicalMaterial({ map, roughnessMap: mr, metalnessMap: mr, metalness: 1, roughness: 1, clearcoat: .3, clearcoatRoughness: .45 }), 0, 0, 0);
  top.rotation.x = -Math.PI / 2; top.castShadow = false;

  // puces du parcours
  const epoxy = new THREE.MeshStandardMaterial({ color: '#17131c', roughness: .62 });
  const steel = new THREE.MeshStandardMaterial({ color: '#d9d6df', metalness: 1, roughness: .28 });
  const pins = [];
  words.chips.forEach((lines, i) => {
    const [x, z] = STOPS[i], can = i === 2, s = i === 3 ? 2.9 : 2.5, hgt = can ? .62 : .42;
    add(new RoundedBoxGeometry(s, hgt, s, 4, can ? .12 : .05), can ? steel : epoxy, x, hgt / 2 + .05, z);
    const face = add(new THREE.PlaneGeometry(s * .9, s * .9), new THREE.MeshStandardMaterial({ map: can ? label(lines, '#2d1a44', '#cfcbd8') : label(lines, '#cdc5d8', '#17131c'), roughness: can ? .35 : .6, metalness: can ? .75 : 0 }), x, hgt + .056, z);
    face.rotation.x = -Math.PI / 2; face.castShadow = false;
    if (!can) for (let k = 0; k < 12; k++) { const o = (k - 5.5) * s / 13.5, e = s / 2 + .13; pins.push([x + o, z - e, 0], [x + o, z + e, 0], [x - e, z + o, 1], [x + e, z + o, 1]); }
  });
  const dummy = new THREE.Object3D();
  const inst = (geo, mat, list) => { const m = new THREE.InstancedMesh(geo, mat, list.length); list.forEach(([x, z, r, y = 0], i) => { dummy.position.set(x, y, z); dummy.rotation.y = r ? Math.PI / 2 : 0; dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix); }); m.castShadow = m.receiveShadow = true; scene.add(m); };
  inst(new THREE.BoxGeometry(.1, .12, .34), steel, pins.map(([x, z, r]) => [x, z, r, .07]));

  // petits composants, sans chevauchement
  const used = STOPS.map(([x, z]) => [x, z, 2.35]).concat([[-10.5, 6.3, 2.6], [0, 7.2, 1]]);
  for (let i = 0; i < 4; i++) { const p = elbow(STOPS[i], STOPS[i + 1]); for (let k = 0; k < 3; k++) for (let q = 0; q <= 1; q += .08) used.push([p[k][0] + (p[k + 1][0] - p[k][0]) * q, p[k][1] + (p[k + 1][1] - p[k][1]) * q, .12]); }
  const free = (r) => { for (let t = 0; t < 60; t++) { const x = (rnd() - .5) * (W - 2), z = (rnd() - .5) * (D - 2.4); if (used.every(([a, b, q]) => Math.hypot(a - x, b - z) > q + r)) { used.push([x, z, r]); return [x, z]; } } return null; };
  const some = (n, r) => Array.from({ length: n }, () => free(r)).filter(Boolean);
  for (const [x, z] of some(7, .75)) { add(new THREE.CylinderGeometry(.5, .5, 1.15, 32), new THREE.MeshStandardMaterial({ color: '#241a33', roughness: .4 }), x, .6, z); add(new THREE.CylinderGeometry(.46, .46, .03, 32), steel, x, 1.185, z); }
  for (const [x, z] of some(5, .8)) add(new RoundedBoxGeometry(1.2, .34, .5, 3, .16), steel, x, .2, z);
  for (const [x, z] of some(9, .75)) { add(new RoundedBoxGeometry(.95, .28, .7, 2, .04), epoxy, x, .2, z); inst(new THREE.BoxGeometry(.1, .1, 1.05), steel, [-.3, -.1, .1, .3].map((o) => [x + o, z, 0, .06])); }
  const tiny = some(150, .28).map(([x, z]) => [x, z, rnd() > .5 ? 1 : 0, .11]);
  inst(new THREE.BoxGeometry(.4, .17, .2), steel, tiny);
  inst(new THREE.BoxGeometry(.25, .18, .21), new THREE.MeshStandardMaterial({ color: '#b98a5b', roughness: .55 }), tiny.filter((_, i) => i % 2));
  inst(new THREE.BoxGeometry(.25, .18, .21), new THREE.MeshStandardMaterial({ color: '#141018', roughness: .5 }), tiny.filter((_, i) => !(i % 2)));

  // liaisons lumineuses : elles s'allument à mesure que l'on avance
  const links = [];
  for (let i = 0; i < 4; i++) {
    const path = new THREE.CurvePath(); const p = elbow(STOPS[i], STOPS[i + 1]).map(([x, z]) => new THREE.Vector3(x, .045, z));
    for (let k = 0; k < 3; k++) path.add(new THREE.LineCurve3(p[k], p[k + 1]));
    const mat = new THREE.ShaderMaterial({ transparent: true, uniforms: { lit: { value: 0 }, time: { value: 0 }, dash: { value: i === 3 ? 1 : 0 } },
      vertexShader: 'varying float u;void main(){u=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying float u;uniform float lit,time,dash;void main(){float on=smoothstep(lit+.01,lit-.01,u);vec3 c=mix(vec3(.5,.3,.1),vec3(1.7,.72,.06),on);float q=fract(u*1.6-time*.45);c+=on*vec3(2.4,1.5,.7)*smoothstep(.86,1.,q);float a=dash>.5?step(.5,fract(u*22.-time*.5*on)):1.;if(a<.5)discard;gl_FragColor=vec4(c,1.);}` });
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(path, 160, .062, 8), mat)); links.push(mat);
  }
  // puce à venir : silhouette lumineuse au-dessus de l'empreinte libre
  const [gx, gz] = STOPS[4]; const ghost = new THREE.Group(); ghost.position.set(gx, 1, gz); scene.add(ghost);
  const edge = new THREE.LineBasicMaterial({ color: new THREE.Color(2.6, 1.6, .5), transparent: true });
  ghost.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(2.5, .42, 2.5)), edge));
  const plate = new THREE.Mesh(new THREE.BoxGeometry(2.5, .42, 2.5), new THREE.MeshBasicMaterial({ color: '#ffb83d', transparent: true, opacity: .1, depthWrite: false })); ghost.add(plate);
  const g2 = label(words.ghost, '#ffffff', '#000000'); const tag = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3), new THREE.MeshBasicMaterial({ map: g2, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); tag.rotation.x = -Math.PI / 2; tag.position.y = .22; ghost.add(tag);
  const glow = new THREE.PointLight('#ffb545', 0, 8); glow.position.set(gx, .8, gz); scene.add(glow);

  // caméra : vue d'ensemble, puis une position par étape
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const keys = [{ p: V(-7, 15.5, 21), t: V(1.5, 0, 0) }].concat(STOPS.map(([x, z], i) => ({ p: V(x + [-3.4, 3.2, -3.6, 3.4, -3.2][i], [4.6, 5, 4.2, 5.2, 5][i], z + [6.6, 6.8, 6.4, 7, 7][i]), t: V(x, .1, z) })));
  let composer, bloom;
  if (!small) {
    composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { samples: 4, type: THREE.HalfFloatType }));
    composer.setPixelRatio(renderer.getPixelRatio());
    bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .34, .5, 1.05); composer.addPass(new RenderPass(scene, camera)); composer.addPass(bloom); composer.addPass(new OutputPass());
  }
  let w = 0, h = 0;
  const resize = () => {
    const a = canvas.clientWidth, b = canvas.clientHeight; if (!a || (a === w && b === h)) return; w = a; h = b;
    renderer.setSize(w, h, false); composer?.setSize(w, h); camera.aspect = w / h;
    const wide = w > 860; camera.fov = wide ? 34 : 50;
    camera.updateProjectionMatrix();
  };
  const shift = () => { const wide = w > 860, hero = Math.max(0, 1 - cur); camera.setViewOffset(w, h, wide ? -w * (.22 + hero * .1) : 0, wide ? -h * .04 * hero : h * .2, w, h); };
  const progress = () => {
    const mid = innerHeight / 2, c = panels.map((e) => { const r = e.getBoundingClientRect(); return r.top + r.height / 2; });
    if (c[0] >= mid) return 0; for (let i = 1; i < c.length; i++) if (c[i] > mid) { const f = (mid - c[i - 1]) / (c[i] - c[i - 1]); return i - 1 + THREE.MathUtils.smootherstep(f, .12, .88); } return c.length - 1;
  };
  const mouse = { x: 0, y: 0 }, sway = { x: 0, y: 0 };
  if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', (e) => { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; }, { passive: true });
  let cur = progress(), last = 0, visible = true; const pos = V(0, 0, 0), tar = V(0, 0, 0);
  const frame = (now) => {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, .1); last = now; if (!visible || document.hidden) return;
    resize(); if (!w) return;
    const goal = progress(); cur = still ? goal : cur + (goal - cur) * (1 - Math.exp(-dt * 6));
    const i = Math.min(Math.floor(cur), keys.length - 2), f = cur - i, t = still ? 0 : now / 1000;
    pos.lerpVectors(keys[i].p, keys[i + 1].p, f); tar.lerpVectors(keys[i].t, keys[i + 1].t, f);
    if (i) pos.y += Math.sin(f * Math.PI) * 2.4;
    if (w <= 860 && cur < 1) pos.multiplyScalar(1 + .45 * (1 - cur));
    if (!still) { sway.x += (mouse.x - sway.x) * .05; sway.y += (mouse.y - sway.y) * .05; pos.x += sway.x * 1.8 + Math.sin(t * .3) * .25; pos.y -= sway.y * 1.2; }
    const far = pos.distanceTo(tar); scene.fog.near = far + 5; scene.fog.far = far + 30;
    shift(); camera.position.copy(pos); camera.lookAt(tar);
    links.forEach((m, k) => { m.uniforms.time.value = t; m.uniforms.lit.value = cur < .5 ? 1 : THREE.MathUtils.clamp(cur - 1 - k, 0, 1) * 1.02; });
    const near = THREE.MathUtils.clamp(cur - 3.4, 0, 1.6) / 1.6;
    ghost.position.y = 1.15 - near * .35 + Math.sin(t * 1.4) * .09; ghost.rotation.y = Math.sin(t * .5) * .05; glow.intensity = 5 + near * 22 + Math.sin(t * 2) * 3;
    composer ? composer.render() : renderer.render(scene, camera);
    canvas.classList.add('on');
  };
  const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); seen.observe(canvas);
  requestAnimationFrame(frame);
}
