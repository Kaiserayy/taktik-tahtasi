/* Sahne: saha, kamera, çizgiler, nesneler, üst yazılar. Koordinat: x sağa, z aşağı, birim yaklaşık 1 m. */
(() => {
const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z), FONT = '"Barlow Semi Condensed","Arial Narrow",system-ui,sans-serif';
// w,l: çizim ölçüsü; m: gerçek metre çarpanı; z0: üst kenar
const FIELDS = {
  tam: { n: 'Tam saha', w: 68, l: 105, m: 1 }, yarim: { n: 'Yarı saha', w: 68, l: 52.5, m: 1 }, ucte: { n: 'Son bölge', w: 68, l: 36, m: 1 },
  kucuk: { n: '7v7 sahası', w: 66, l: 95, m: .68 }, futsal: { n: 'Futsal', w: 50, l: 100, m: .4 }, bos: { n: 'Boş zemin', w: 68, l: 105, m: 1 }
};
const GRASS = { mat: ['Yeşil', '#46886a', '#4f9173'], cim: ['Çim', '#3a9150', '#439c5a'], koyu: ['Koyu', '#25503f', '#2b5947'], gece: ['Tahta', '#23292c', '#2a3135'] };
const bounds = f => ({ x: f.w / 2, z0: -(f.l === 105 || f.l === 95 || f.l === 100 ? f.l / 2 : 52.5), get z1() { return this.z0 + f.l; } });
let R, SC, CAM, SUN, ground, shadow, fieldG, dynG, itemG, W = 1, H = 1, cv, ctx, fieldKey = '';
const meshes = new Map(), pops = new Map(), DR = 1.85, cam = { tilt: 32, yaw: 0, zoom: 1, px: 0, pz: 0 };
const lineMat = (c, o = 1) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, side: T.DoubleSide, depthWrite: false });

function init(gl, over) {
  R = new T.WebGLRenderer({ canvas: gl, antialias: true, powerPreference: 'high-performance' });
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  cv = over; ctx = cv.getContext('2d'); SC = new T.Scene(); CAM = new T.PerspectiveCamera(26, 1, 5, 900);
  SUN = Gear.lights(SC); SUN.castShadow = true; SUN.shadow.mapSize.set(2048, 2048); SUN.shadow.radius = 3; SUN.shadow.normalBias = .06;
  Object.assign(SUN.shadow.camera, { left: -62, right: 62, top: 62, bottom: -62, near: 5, far: 170 });
  ground = new T.Mesh(new T.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#46886a' })); SC.add(ground);
  shadow = new T.Mesh(new T.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), new T.ShadowMaterial({ opacity: .32, depthWrite: false }));
  shadow.position.y = .07; shadow.renderOrder = 20; shadow.receiveShadow = true; SC.add(shadow);
  fieldG = new T.Group(); dynG = new T.Group(); itemG = new T.Group(); SC.add(fieldG, dynG, itemG);
}

/* ---- şerit geometrisi ---- */
function strip(out, P, w, closed) {
  const n = P.length; if (n < 2) return; const L = [], Rr = [];
  const dir = (a, b) => { const x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z) || 1; return [x / l, z / l]; };
  for (let i = 0; i < n; i++) {
    const a = i ? dir(P[i - 1], P[i]) : closed ? dir(P[n - 2], P[0]) : null, b = i < n - 1 ? dir(P[i], P[i + 1]) : closed ? dir(P[0], P[1]) : null, u = a || b, v = b || a;
    let nx = -(u[1] + v[1]), nz = u[0] + v[0]; const l = Math.hypot(nx, nz);
    if (l < .01) { nx = -v[1]; nz = v[0]; } else { nx /= l; nz /= l; }
    const k = w / 2 / Math.max(.45, nx * -v[1] + nz * v[0]);
    L.push([P[i][0] + nx * k, P[i][1] + nz * k]); Rr.push([P[i][0] - nx * k, P[i][1] - nz * k]);
  }
  for (let i = 0; i < n - 1; i++) for (const q of [L[i], Rr[i], L[i + 1], Rr[i], Rr[i + 1], L[i + 1]]) out.push(q[0], 0, q[1]);
}
const cum = P => { const s = [0]; for (let i = 1; i < P.length; i++) s.push(s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return s; };
const plen = P => cum(P).pop();
function at(P, d, s = cum(P)) {
  const L = s[s.length - 1]; d = Math.max(0, Math.min(L, d));
  for (let i = 1; i < P.length; i++) if (s[i] >= d) { const k = (d - s[i - 1]) / ((s[i] - s[i - 1]) || 1); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k]; }
  return P[P.length - 1];
}
function cut(P, a, b) { const s = cum(P), o = [at(P, a, s)]; P.forEach((p, i) => { if (s[i] > a + .01 && s[i] < b - .01) o.push(p); }); o.push(at(P, b, s)); return o; }
function dashed(out, P, w, on, off, ph = 0) { const L = plen(P); for (let d = -ph; d < L; d += on + off) if (Math.min(L, d + on) - Math.max(0, d) > .12) strip(out, cut(P, Math.max(0, d), Math.min(L, d + on)), w); }
const mesh = (pos, mat, y, order) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); const m = new T.Mesh(g, mat); m.position.y = y; m.renderOrder = order; return m; };
const arc = (cx, cz, r, a, b, n = 48) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [cx + r * Math.cos(t), cz + r * Math.sin(t)]; });
const clear = g => { while (g.children.length) { const c = g.children[0]; g.remove(c); c.geometry?.dispose(); if (c.material) { c.material.dispose(); } } };

/* ---- saha ---- */
function checker(a, b) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = a; x.fillRect(0, 0, 64, 64); x.fillStyle = b; x.fillRect(0, 0, 32, 32); x.fillRect(32, 32, 32, 32);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
const turf = o => o.theme === 'gece' ? ['', '#2c7a4a', '#338552'] : o.theme === 'stad' ? ['', '#4a9a56', '#54a661'] : GRASS[o.grass] || GRASS.mat, sky = o => o.theme === 'gece' ? '#0b1522' : o.theme === 'stad' ? '#8fa3ad' : turf(o)[1];
let stands = [];
// Stadyum: sade koltuk sıraları, koyu pano, gündüz gölgesi veya gece ışıkları
function seats(night) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'), A = night ? ['#1d3145', '#223950'] : ['#5f8fa3', '#6b9bae'], g = x.createLinearGradient(0, 0, 0, 256);
  for (let r = 0; r < 12; r++) { x.fillStyle = A[r % 2]; x.fillRect(0, r * 21.4, 256, 21.4); x.fillStyle = night ? '#142434' : '#4d798c'; x.fillRect(0, r * 21.4 + 17, 256, 4.4); }
  x.fillStyle = night ? '#2b4258' : '#c3d0d5'; x.fillRect(0, 0, 9, 256); g.addColorStop(0, night ? '#040a12b0' : '#22384680'); g.addColorStop(.6, '#0000'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
function grain() { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); let s = 11; const R = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 5200; i++) { x.fillStyle = R() > .5 ? '#ffffff' : '#06200f'; x.globalAlpha = .05 + R() * .1; x.fillRect(R() * 256, R() * 256, 1.2, 2 + R() * 4); } const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; }
function stadium(o, f, B) {
  const night = o.theme === 'gece', X = B.x, a = B.z0, z = f.l > 60 ? B.z1 : a + 105, cz = (a + z) / 2, hz = (z - a) / 2, tex = seats(night), M = c => new T.MeshBasicMaterial({ color: c, side: T.DoubleSide });
  const Q = (P, uv, mat, d) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([...P[0], ...P[1], ...P[2], ...P[0], ...P[2], ...P[3]], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([...uv[0], ...uv[1], ...uv[2], ...uv[0], ...uv[2], ...uv[3]], 2)); const m = new T.Mesh(g, mat); m.renderOrder = 2; m.userData.d = d; stands.push(m); fieldG.add(m); };
  const ring = (m, r, c, y) => { const x = X + m, h = hz + m, x2 = X + r, h2 = hz + r, q = []; for (const [p, s] of [[[-x2, -h2], [x2, -h]], [[-x2, h], [x2, h2]], [[-x2, -h], [-x, h]], [[x, -h], [x2, h]]]) q.push(p[0], 0, cz + p[1], p[0], 0, cz + s[1], s[0], 0, cz + p[1], s[0], 0, cz + p[1], p[0], 0, cz + s[1], s[0], 0, cz + s[1]); fieldG.add(mesh(q, lineMat(c), y, 1)); };
  ring(4.4, 90, night ? '#1a2a3a' : '#a9b7bd', .012); ring(7.4, 200, night ? '#0b1522' : '#8fa3ad', .014);
  const gr = new T.Mesh(new T.PlaneGeometry(X * 2 + 8.8, hz * 2 + 8.8).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: grain(), transparent: true, opacity: night ? .5 : .7, depthWrite: false })); gr.material.map.repeat.set(9, 13); gr.position.set(0, .013, cz); gr.renderOrder = 2; fieldG.add(gr);
  const U4 = [[0, 0], [1, 0], [1, 1], [0, 1]], sm = new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide }), wall = M(night ? '#15304a' : '#1f5a44'), lip = M(night ? '#6f8aa3' : '#e9eff1'), mid = M(night ? '#2b4056' : '#cdd8dc'), roof = M(night ? '#101d2b' : '#e3eaec');
  for (const [dx, dz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    const W2 = dx ? hz : X, L = dx ? X : hz, pt = (s, o, y) => dx ? [dx * (L + o), y, cz + s * (W2 + o)] : [s * (W2 + o), y, cz + dz * (L + o)], d = [dx, dz], u = W2 / 9, tier = (o0, y0, o1, y1) => Q([pt(-1, o0, y0), pt(1, o0, y0), pt(1, o1, y1), pt(-1, o1, y1)], [[0, 0], [u, 0], [u, 1], [0, 1]], sm, d), band = (o0, y0, o1, y1, m) => Q([pt(-1, o0, y0), pt(1, o0, y0), pt(1, o1, y1), pt(-1, o1, y1)], U4, m, d);
    band(4.6, 0, 4.6, 1, wall); band(4.6, 1, 4.75, 1.12, lip); band(7.6, 0, 7.6, 1.4, mid); tier(7.6, 1.4, 17, 7); band(17, 7, 17.4, 9, mid); tier(17.4, 9, 27, 17); band(19.5, 18.6, 31, 20.5, roof); band(19.3, 18.2, 19.5, 18.7, lip);
  }
  if (!night) { const q = [], w = X * 2 + 8.8; q.push(-X - 4.4, 0, cz - hz - 4.4, -X - 4.4, 0, cz + hz + 4.4, -X + 5, 0, cz - hz - 4.4, -X + 5, 0, cz - hz - 4.4, -X - 4.4, 0, cz + hz + 4.4, -X + 5, 0, cz + hz + 4.4); fieldG.add(mesh(q, lineMat('#0b2a1c', .13), .0165, 3)); return; }
  const m = new T.Mesh(new T.PlaneGeometry(X * 2.7, hz * 2.6).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: glow(), color: '#d8ffe6', transparent: true, opacity: .15, depthWrite: false, blending: T.AdditiveBlending })); m.position.set(0, .012, cz); m.renderOrder = 3; fieldG.add(m);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const P = V(sx * (X + 15), 25, cz + sz * (hz + 15)), pole = new T.Mesh(new T.CylinderGeometry(.35, .6, 25, 8), M('#4a5c6e')); pole.position.set(P.x, 12.5, P.z); fieldG.add(pole);
    const g = new T.Group(); g.position.copy(P); g.add(new T.Mesh(new T.BoxGeometry(7, 4.4, .5), M('#26364a'))); for (let i = 0; i < 12; i++) { const l = new T.Mesh(new T.CircleGeometry(.62, 14), M('#fdfbe8')); l.position.set((i % 4 - 1.5) * 1.65, ((i / 4 | 0) - 1) * 1.36, .3); g.add(l); } g.lookAt(0, 0, cz); fieldG.add(g);
    const s = new T.Sprite(new T.SpriteMaterial({ map: glow(), color: '#eaf4ff', transparent: true, opacity: .38, depthWrite: false, blending: T.AdditiveBlending })); s.scale.set(13, 13, 1); s.position.copy(P); s.renderOrder = 30; fieldG.add(s);
  }
}
// Alan hakimiyeti: tepki süresi, koşu yönü ve hızla her noktaya varış süresi; iki takımın farkı olasılığa çevrilir
let domC, domT, domK; const domS = { a: 50, b: 50 };
function control(items, st, vel) {
  const f = FIELDS[st.field.type] || FIELDS.tam, B = bounds(f), P = items.filter(i => i.t === 'p' && i.tm !== 'c' && (i.s ?? 1) > .3 && Math.abs(i.x) < B.x + .5), w = 84, h = Math.round(f.l * 84 / (B.x * 2)); if (!P.some(i => i.tm === 'a') || !P.some(i => i.tm === 'b')) { domS.a = domS.b = 0; return; }
  if (!domC) { domC = document.createElement('canvas'); domT = new T.CanvasTexture(domC); domT.colorSpace = T.SRGBColorSpace; domT.keep = 1; } if (domC.width !== w || domC.height !== h) { domC.width = w; domC.height = h; domT.dispose(); }
  const key = P.map(p => [p.tm, p.x.toFixed(1), p.z.toFixed(1)]).join() + st.teams.a.c + st.teams.b.c + st.field.type + st.field.theme; if (key !== domK) {
    domK = key; const x = domC.getContext('2d'), im = x.createImageData(w, h), rgb = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, C = { a: rgb(st.teams.a.c), b: rgb(st.teams.b.c) }, mxA = c => (c[0] + c[1] + c[2] > 560 ? 72 : 112) * (st.field.theme === 'gece' ? .8 : 1), MA = mxA(C.a), MB = mxA(C.b), V2 = new Float32Array(w * h);
    const Q = P.map(p => { const v = vel?.[p.id] || [0, 0]; return [p.tm === 'a', p.x + v[0] * .45, p.z + v[1] * .45, p.gk ? (p.tm === 'b' ? B.z0 : f.l > 60 ? B.z1 : 1e9) : null]; }); let A = 0;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = -B.x + (i + .5) / w * B.x * 2, Y = B.z0 + (j + .5) / h * f.l; let a1 = 99, a2 = 99, b1 = 99, b2 = 99;
      for (const p of Q) { let t = .45 + Math.sqrt((p[1] - X) ** 2 + (p[2] - Y) ** 2) / 7.2; if (p[3] != null) t += Math.abs(X) < 20 && Math.abs(Y - p[3]) < 16.5 ? -.35 : 1.2; if (p[0]) { if (t < a1) { a2 = a1; a1 = t; } else if (t < a2) a2 = t; } else if (t < b1) { b2 = b1; b1 = t; } else if (t < b2) b2 = t; }
      const ta = a1 - .16 * Math.exp((a1 - a2) * 2), tb = b1 - .16 * Math.exp((b1 - b2) * 2), pa = 1 / (1 + Math.exp((ta - tb) / .3)); V2[j * w + i] = pa; A += pa; } // ikinci oyuncunun desteği de sayılır
    for (let n = 0; n < w * h; n++) { const v = V2[n] * 2 - 1, m = v > 0, c = m ? C.a : C.b, k = n * 4, gx = (V2[n + 1] ?? V2[n]) - (V2[n - 1] ?? V2[n]), gy = (V2[n + w] ?? V2[n]) - (V2[n - w] ?? V2[n]), e = n % w && n % w < w - 1 ? Math.max(0, 1 - Math.abs(v) / (Math.hypot(gx, gy) * 1.5 + .004)) : 0, al = Math.pow(Math.abs(v), .85) * (m ? MA : MB), t = al + 95 * e, q = t ? 95 * e / t : 0; for (const z of [0, 1, 2]) im.data[k + z] = c[z] + (255 - c[z]) * q; im.data[k + 3] = t; }
    x.putImageData(im, 0, 0); domT.needsUpdate = true; domS.a = Math.round(A / w / h * 100); domS.b = 100 - domS.a; }
  const m = new T.Mesh(new T.PlaneGeometry(B.x * 2, f.l).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: domT, transparent: true, depthWrite: false })); m.position.set(0, .017, (B.z0 + B.z1) / 2); m.renderOrder = 2; dynG.add(m);
}
function field(o) {
  const key = JSON.stringify(o); if (key === fieldKey) return; fieldKey = key;
  clear(fieldG); const f = FIELDS[o.type] || FIELDS.tam, B = bounds(f), X = B.x, a = B.z0, z = B.z1, [, c1, c2] = turf(o), W2 = o.theme === 'gece' ? '#f2fbf6' : '#d9efe3'; stands = []; if (o.theme) stadium(o, f, B);
  ground.material.color.set(c1);
  const quad = (x0, z0, x1, z1) => [x0, 0, z0, x0, 0, z1, x1, 0, z0, x1, 0, z0, x0, 0, z1, x1, 0, z1];
  const pt = o.theme && o.pattern === 'duz' ? 'serit' : o.pattern; if (pt === 'kare') {
    const g = new T.PlaneGeometry(X * 2, f.l).rotateX(-Math.PI / 2), t = checker(c1, c2); t.repeat.set(X * 2 / 14, f.l / 14); t.center.set(.5, .5); t.rotation = Math.PI / 4;
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: t, depthWrite: false, transparent: true })); m.position.set(0, .01, (a + z) / 2); m.renderOrder = 1; fieldG.add(m);
  } else if (pt === 'serit') {
    const q = [], n = Math.max(4, Math.round(f.l / 8.75)); for (let i = 0; i < n; i += 2) q.push(...quad(-X, a + f.l * i / n, X, a + f.l * (i + 1) / n)); fieldG.add(mesh(q, lineMat(c2), .01, 1));
  }
  if (o.lanes) { const lx = [-20.16, -9.16, 9.16, 20.16].map(v => v * X / 34), q = [...quad(lx[0], a, lx[1], z), ...quad(lx[2], a, lx[3], z)], d = [];
    fieldG.add(mesh(q, lineMat('#ffffff', .07), .015, 2)); lx.forEach(x => dashed(d, [[x, a], [x, z]], .16, 1.3, 1)); fieldG.add(mesh(d, lineMat(W2, .75), .02, 3)); }
  if (o.thirds) { const d = [], n = f.l > 60 ? 3 : 2; for (let i = 1; i < n; i++) dashed(d, [[-X, a + f.l * i / n], [X, a + f.l * i / n]], .16, 1.3, 1); fieldG.add(mesh(d, lineMat(W2, .75), .02, 3)); }
  if (o.type !== 'bos') {
    const s = [], w = .2, S = (P, c) => strip(s, P, w, c), rect = (x, z0, z1) => S([[-x, z0], [x, z0], [x, z1], [-x, z1], [-x, z0]], true), dot = (x, zz) => { const p = arc(x, zz, .3, 0, 7, 12); for (let i = 0; i < 12; i++) s.push(x, 0, zz, p[i][0], 0, p[i][1], p[i + 1][0], 0, p[i + 1][1]); };
    rect(X, a, z);
    const small = o.type === 'kucuk', fut = o.type === 'futsal', two = f.l > 60, ends = two ? [[a, 1], [z, -1]] : [[a, 1]];
    if (two) { S([[-X, (a + z) / 2], [X, (a + z) / 2]]); S(arc(0, (a + z) / 2, fut ? 7.5 : small ? 8.5 : 9.15, 0, Math.PI * 2, 72), true); dot(0, (a + z) / 2); }
    else if (o.type === 'yarim') S(arc(0, z, 9.15, -Math.PI, 0));
    for (const [e, d] of ends) {
      if (fut) { const r = 15, g = 3.75; S([...arc(-g, e, r, d > 0 ? Math.PI : -Math.PI, d > 0 ? Math.PI / 2 : -Math.PI / 2), ...arc(g, e, r, d * Math.PI / 2, 0)]); dot(0, e + d * 15); dot(0, e + d * 25); }
      else if (small) { S([[-19, e], [-19, e + d * 13], [19, e + d * 13], [19, e]]); dot(0, e + d * 9.5); }
      else { S([[-20.16, e], [-20.16, e + d * 16.5], [20.16, e + d * 16.5], [20.16, e]]); S([[-9.16, e], [-9.16, e + d * 5.5], [9.16, e + d * 5.5], [9.16, e]]); dot(0, e + d * 11);
        const h = Math.acos(5.5 / 9.15); S(arc(0, e + d * 11, 9.15, d * Math.PI / 2 - h, d * Math.PI / 2 + h)); }
      for (const x of [-X, X]) { const q = x < 0 ? (d > 0 ? [0, Math.PI / 2] : [-Math.PI / 2, 0]) : (d > 0 ? [Math.PI / 2, Math.PI] : [Math.PI, Math.PI * 1.5]); S(arc(x, e, 1, ...q, 10)); }
      const g = Gear.fieldGoal(); g.position.set(0, 0, e); if (d < 0) g.rotation.y = Math.PI; if (fut) g.scale.set(1.03, 1.1, .9); else if (small) g.scale.set(1.1, 1, 1);
      g.name = d > 0 ? 'net0' : 'net1'; g.userData.z = g.scale.z; fieldG.add(g);
    }
    fieldG.add(mesh(s, lineMat(W2, .95), .03, 4));
  }
}

/* ---- kamera ---- */
let MX = 1.1; // kenarda yedek varsa saha biraz küçülür
function place(o) {
  const f = FIELDS[o.type] || FIELDS.tam, hf = cam.half && f.l > 60 ? cam.half : '', b0 = bounds(f), B = { x: b0.x, z0: hf === 'a' ? -3 : b0.z0, z1: hf === 'b' ? 3 : b0.z1 }, A = W / H, land = !hf && A > 1.15 && f.l > 60, yaw = (land ? 90 : 0) + cam.yaw, t = cam.tilt * Math.PI / 180, y = yaw * Math.PI / 180;
  CAM.aspect = A; CAM.updateProjectionMatrix();
  cam.land = land; const mx = MX, mz = o.type === 'bos' ? 1 : o.theme ? 4.4 : 2.6, pts = []; for (const x of [-B.x - mx, B.x + mx]) for (const z of [B.z0 - mz, B.z1 + (f.l > 60 ? mz : 1.5)]) pts.push(V(x, 0, z));
  const back = V(-Math.sin(y) * Math.sin(t), Math.cos(t), Math.cos(y) * Math.sin(t)), up = V(Math.sin(y), 0, -Math.cos(y)), right = V(Math.cos(y), 0, Math.sin(y)), c = V(0, 0, (B.z0 + B.z1) / 2);
  const set = d => { CAM.position.copy(c).addScaledVector(back, d); CAM.up.copy(up); CAM.lookAt(c); CAM.updateMatrixWorld(); };
  let lo = 20, hi = 700, d = 200;
  for (let k = 0; k < 5; k++) {
    lo = 20; hi = 700;
    for (let i = 0; i < 18; i++) { d = (lo + hi) / 2; set(d); let ex = 0, y0 = 9, y1 = -9, x0 = 9, x1 = -9; for (const p of pts) { const q = p.clone().project(CAM); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); } ex = Math.max(x1 - x0, y1 - y0); if (ex > 1.985) lo = d; else hi = d; }
    set(d); let y0 = 9, y1 = -9, x0 = 9, x1 = -9; for (const p of pts) { const q = p.clone().project(CAM); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
    const h = d * Math.tan(CAM.fov * Math.PI / 360); c.addScaledVector(up, (y0 + y1) / 2 * h / Math.max(.35, Math.cos(t))).addScaledVector(right, (x0 + x1) / 2 * h * A);
  }
  c.x += cam.px; c.z += cam.pz; const q = cam.follow; if (q) { c.x += (q.x * .8 - c.x) * q.k; c.z += (q.z * .88 + (B.z0 + B.z1) / 2 * .12 - c.z) * q.k; } set(d / cam.zoom / (q ? 1 + ((f.l > 60 ? 2.1 : 1.45) - 1) * q.k : 1));
}
const px = (x, y, z) => { const v = V(x, y, z).project(CAM); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
const unit = (x, z, y = 0) => H / (2 * Math.tan(CAM.fov * Math.PI / 360) * V(x, y, z).applyMatrix4(CAM.matrixWorldInverse).z * -1);
function floor(sx, sy) { const r = new T.Raycaster(); r.setFromCamera(new T.Vector2(sx / W * 2 - 1, 1 - sy / H * 2), CAM); const { origin: o, direction: d } = r.ray, k = d.y < -.01 ? -o.y / d.y : 300; return [o.x + d.x * k, o.z + d.z * k]; }

/* ---- çizgi yolları ---- */
const KIND = {
  pass: { n: 'Pas', c: '#ffffff', w: .2 }, run: { n: 'Koşu', c: '#ffffff', w: .19 }, drib: { n: 'Top sürme', c: '#ffeb9c', w: .18 }, shot: { n: 'Şut', c: '#ffa196', w: .22 },
  line: { n: 'Çizgi', c: '#ffffff', w: .34 }, ruler: { n: 'Mesafe', c: '#7fe3ff', w: .24 }
};
function path(l) {
  const P = l.pts; if (P.length > 2 || !l.cp) return P; const [a, b] = P, c = l.cp;
  return Array.from({ length: 25 }, (_, i) => { const t = i / 24, u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; });
}
const height = P => Math.min(11, plen(P) * .24);
function near(items, p, r) { let b = null, m = r; for (const i of items) if (i.t === 'p' || i.t === 'ball') { const d = Math.hypot(i.x - p[0], i.z - p[1]); if (d < m) { m = d; b = i; } } return b; }
function trimmed(l, items) { // oyuncunun altından başlamasın
  const P = l.rp || (l.k === 'run' || l.k === 'drib' ? route(l, items).P : path(l)), L = plen(P); if (l.k === 'ruler' || l.k === 'line') return P;
  const a = near(items, P[0], 1.6), b = near(items, P[P.length - 1], 1.6), A = a ? 1.9 * (a.s || 1) : 0, Z = b ? 2.1 * (b.s || 1) : 0; return L > A + Z + 2 ? cut(P, A, L - Z) : P;
}
let LS = 1, AK = 1; // AK: ok kalınlığı ayarı
function drawLine(l, items, prog = 1, ghost) {
  let P = trimmed(l, items), ph = 0; if (prog <= .02) return; if (l.cl) { const q = plen(P); ph = q * l.cl[0]; P = cut(P, ph, q * l.cl[1]); } const L0 = plen(P); if (prog < 1) P = cut(P, 0, L0 * prog); const L = plen(P); if (L < .3) return;
  const K = KIND[l.k] || KIND.pass, mv = l.k !== 'line' && l.k !== 'ruler', w = K.w * (l.w || 1) * LS * (mv ? AK : 1), c = l.c || K.c, out = [], hw = 1.12 * Math.sqrt((l.w || 1) * LS * (mv ? AK : 1)), hl = Math.min(L * .6, hw * 1.15), fd = (l.fade ?? 1) * (mv ? .82 : 1), mat = lineMat(c, ghost ? .35 : fd);
  const arrow = l.k !== 'line' && l.k !== 'ruler' && !(l.cl && l.cl[1] < 1);
  if (l.air && l.k !== 'ruler' && l.k !== 'line') {
    const hh = height(path(l)), n = 36, s = cum(P), pt = i => { const d = L * i / n, q = at(P, d, s), u = d / L0; return V(q[0], .25 + Math.sin(Math.PI * Math.min(1, u)) * hh, q[1]); }, C = Array.from({ length: n + 1 }, (_, i) => pt(i)), e = C[n], dir = e.clone().sub(C[n - 2]).normalize();
    const tube = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(C.slice(0, n - 1)), 40, w * .4, 6), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: fd }));
    const sd = dir.clone().cross(CAM.position.clone().sub(e)).normalize().multiplyScalar(hw / 2), bb = e.clone().addScaledVector(dir, -hl), hd = mesh([...e.toArray(), ...bb.clone().add(sd).toArray(), ...bb.clone().sub(sd).toArray()], lineMat(c, fd), 0, 12); hd.frustumCulled = false; dynG.add(tube, hd);
    dashed(out, P, w * .9, .8, .9); dynG.add(mesh(out, lineMat('#06150e', .2 * fd), .035, 8)); return;
  }
  const body = arrow ? cut(P, 0, L - hl * .85) : P;
  if (l.k === 'pass' || l.k === 'shot') { const o = []; strip(o, body, w + .16); dynG.add(mesh(o, lineMat('#06150e', .15 * fd), .036, 8)); }
  if (l.dash) dashed(out, body, w, 1, .9); else if (l.k === 'run') dashed(out, body, w * 1.1, 1.05, .8, ph % 1.85);
  else if (l.k === 'drib') { const bl = plen(body), n = Math.max(8, Math.ceil(bl / .22)), s = cum(body), Q = []; for (let i = 0; i <= n; i++) { const d = bl * i / n, p = at(body, d, s), q = at(body, d + .15, s), r = at(body, d - .15, s), a = Math.atan2(q[1] - r[1], q[0] - r[0]), m = Math.sin(d * 2 * Math.PI / 2.4) * .28 * Math.min(1, d / 1, (bl - d) / 1.2); Q.push([p[0] - Math.sin(a) * m, p[1] + Math.cos(a) * m]); } strip(out, Q, w); }
  else if (l.k === 'ruler') { dashed(out, body, w, .8, .5); for (const p of [P[0], P[P.length - 1]]) strip(out, arc(...p, .5, 0, Math.PI * 2, 18), .24, true); }
  else strip(out, body, w);
  if (arrow) { const e = P[P.length - 1], q = at(P, L - hl), a = Math.atan2(e[1] - q[1], e[0] - q[0]), n = [-Math.sin(a) * hw / 2, Math.cos(a) * hw / 2], b = [e[0] - Math.cos(a) * hl, e[1] - Math.sin(a) * hl]; out.push(e[0], 0, e[1], b[0] + n[0], 0, b[1] + n[1], b[0] - n[0], 0, b[1] - n[1]); }
  dynG.add(mesh(out, mat, .05, 9));
}

/* ---- bölge, bağlantı, vurgu ---- */
function outline(i) {
  if (i.poly) return i.poly;
  const w = i.w / 2, h = i.h / 2, P = i.sh === 'ell' ? arc(0, 0, 1, 0, Math.PI * 2, 56).map(p => [p[0] * w, p[1] * h]) : i.sh === 'tri' ? [[0, -h], [w, h], [-w, h], [0, -h]] : [[-w, -h], [w, -h], [w, h], [-w, h], [-w, -h]], c = Math.cos(i.r || 0), s = Math.sin(i.r || 0);
  return P.map(p => [i.x + p[0] * c - p[1] * s, i.z + p[0] * s + p[1] * c]);
}
let hatT, glowT;
function hatch() { if (hatT) return hatT; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.strokeStyle = '#fff'; x.lineWidth = 15; for (const o of [-64, 0, 64]) { x.beginPath(); x.moveTo(o - 8, 72); x.lineTo(o + 72, -8); x.stroke(); } hatT = new T.CanvasTexture(c); hatT.wrapS = hatT.wrapT = T.RepeatWrapping; hatT.anisotropy = 4; return hatT; }
function glow() { if (glowT) return glowT; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 10, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.45, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return glowT = new T.CanvasTexture(c); }
function zone(i) {
  const P = outline(i), n = P.length - 1, pos = [], uv = [], s = [], fa = i.fa ?? 1, o = (i.o ?? .28) * fa;
  for (let k = 0; k < n; k++) for (const q of [[i.x, i.z], P[k], P[k + 1]]) { pos.push(q[0], 0, q[1]); uv.push(q[0] / 2.4, q[1] / 2.4); }
  const m = mesh(pos, lineMat(i.c, i.hat ? Math.min(1, o * 1.5) : o), .022, 5); m.geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); if (i.hat) m.material.map = hatch();
  dynG.add(m); strip(s, P, .22, true); dynG.add(mesh(s, lineMat(i.c, .95 * fa), .026, 6));
}
function link(k, items, prog) {
  const P = k.ids.map(id => items.find(i => i.id === id)).filter(Boolean).map(i => [i.x, i.z]); if (P.length < 2 || prog <= .01) return;
  if (k.fill && P.length > 2) { const c = [0, 1].map(j => P.reduce((a, p) => a + p[j], 0) / P.length), t = [], e = [], R = [...P, P[0]]; for (let j = 0; j < P.length; j++) t.push(c[0], 0, c[1], R[j][0], 0, R[j][1], R[j + 1][0], 0, R[j + 1][1]); strip(e, R, .32 * (k.w || 1) * (LS > 1 ? 1.25 : 1), true); dynG.add(mesh(t, lineMat(k.c, (k.o ?? .24) * prog), .03, 7), mesh(e, lineMat(k.c, .95 * prog), .034, 7)); return; }
  const o = []; strip(o, prog < 1 ? cut(P, 0, plen(P) * prog) : P, 1.5 * (k.w || 1)); dynG.add(mesh(o, lineMat(k.c, k.o ?? .88), .032, 7));
}

/* ---- hareket izi ----
   Bütün sahneler tek zaman çizgisinde örneklenir; hız, ivme, dönüş, adım evresi ve top dönüşü buradan okunur.
   Geçmiş tutulmadığı için ileri geri sarma, duraklatma ve video aynı görüntüyü verir. */
const HZ = 40, TF = 13, LOCO = { run: 1, shuf: 1, kick: 1, pass: 1, cross: 1, head: 1, trap: 1, catch: 1, claim: 1 }, BLEND = { ready: .16, squat: .1, situp: .22, dive: .06, roll: .09, jump: .1, feint: .1, lift: .14, slam: .14, lad: .12 };
const WIN = (fig, k) => !fig && k !== 'catch' && k !== 'head' ? [.16, .24] : k === 'pass' ? [.3, .38] : k === 'catch' ? [.3, .9] : k === 'head' ? [.34, .4] : [.46, .56];
let trkLast = null;
function box(A, F, f, n, h) { for (let k = 0; k < n; k++) { const m = Math.min(h, k, n - 1 - k); let s = 0; for (let q = k - m; q <= k + m; q++) s += A[q * F + f]; TMP[k] = s / (2 * m + 1); } for (let k = 0; k < n; k++) A[k * F + f] = TMP[k]; }
let TMP = new Float32Array(0);
const look = d => { d %= PI2; if (d > Math.PI) d -= PI2; if (d < -Math.PI) d += PI2; const a = Math.abs(d); return -Math.sign(d) * Math.min(a, 1.35) * (1 - sm((a - 1.7) / .9)); }; // başın topa dönüşü: arkada kalan topa bakılmaz
function track(L) { // L: [{ c, t, d }]
  const T = L[L.length - 1].t + L[L.length - 1].d, n = Math.max(2, Math.ceil(T * HZ) + 1), dt = T / (n - 1) || 1, P = {}, Bl = {}, fig = L[0].c.fig, shots = []; if (TMP.length < n) TMP = new Float32Array(n + 64);
  let q = 0; for (let k = 0; k < n; k++) {
    const t = k * dt; while (q < L.length - 1 && t >= L[q + 1].t) q++; const s = L[q], I = s.c.state(Math.min(1, (t - s.t) / s.d) * s.c.dur, true).items, b = I.find(i => i.t === 'ball');
    for (let z = 0; z < I.length; z++) { const i = I[z]; if (i.t === 'ball') { const o = Bl[i.id] ||= { A: new Float32Array(n * 3), Q: null, r: .95 * (i.s || 1) * (fig ? .62 : 1), k0: k }; o.A[k * 3] = i.x; o.A[k * 3 + 1] = i.z; o.A[k * 3 + 2] = i.y || 0; continue; } if (i.t !== 'p') continue;
      const o = P[i.id] ||= { A: new Float32Array(n * TF), iv: [], ev: [], s: i.s || 1, tm: i.tm, k0: k, dr: null }, a = k * TF; o.A[a] = i.x; o.A[a + 1] = i.z; o.A[a + 2] = i.y || 0; o.A[a + 11] = b ? Math.atan2(b.z - i.z, b.x - i.x) : 9; const r0 = s.c.A.items[z]?.r; o.A[a + 3] = i.act ? i.r ?? 0 : r0 ?? (b ? Math.atan2(b.z - i.z, b.x - i.x) : i.tm === 'b' ? Math.PI / 2 : -Math.PI / 2);
      if (i.dr) (o.dr ||= new Float32Array(n))[k] = i.ph / 6.2832 + 1; const ac = i.gk && (i.act === 'shuf' || i.act === 'ready') ? 'ready' : i.act && !LOCO[i.act] ? i.act : null, l = o.iv[o.iv.length - 1];
      if (ac && l && l.k === ac && l.n >= k - 1) { l.n = k; l.b = i; } else if (ac) o.iv.push({ k: ac, m: k, n: k, a: i, b: i }); }
  }
  for (const s of L) { const e = s.d / s.c.dur; for (const v of s.c.ev) if (v.k === 'shot') shots.push(s.t + v.t * e);
    for (const id in s.c.kicks) for (const k of s.c.kicks[id]) if (!k.thr && P[id]) { const w = WIN(fig, k.k); P[id].ev.push({ k: k.k, T: s.t + k.t * e, a: w[0] * e, b: w[1] * e }); }
    for (const id in s.c.recv) for (const r of s.c.recv[id]) if (P[id]) { const gk = s.c.A.items.find(i => i.id === id)?.gk; P[id].ev.push({ k: gk ? r.air ? 'claim' : 'catch' : 'trap', rc: 1, T: s.t + r.t1 * e, a: .3 * e, b: .44 * e, hi: !!r.air, p: r.P[r.P.length - 1] }); } }
  for (const id in P) {
    const o = P[id], A = o.A, F = TF; for (let k = 0; k < o.k0; k++) for (let f = 0; f < 12; f++) A[k * F + f] = A[o.k0 * F + f];
    let pr = A[3]; for (let k = 1; k < n; k++) { let d = (A[k * F + 3] - pr) % 6.28319; if (d > Math.PI) d -= 6.28319; if (d < -Math.PI) d += 6.28319; d = Math.max(-16 * dt, Math.min(16 * dt, d)); pr = A[k * F + 3] = pr + d; } box(A, F, 3, n, 4); box(A, F, 3, n, 3); for (let k = 0; k < n; k++) { const a = k * F; A[a + 11] = A[a + 11] === 9 ? 0 : look(A[a + 11] - A[a + 3]); } box(A, F, 11, n, 3); box(A, F, 11, n, 3);
    const dif = (f, g) => { for (let k = 0; k < n; k++) { const a = Math.max(0, k - 1), b = Math.min(n - 1, k + 1), v = (A[b * F + f] - A[a * F + f]) / ((b - a) * dt); A[k * F + g] = g > 5 && g < 8 ? Math.max(-130, Math.min(130, v)) : Math.abs(v) < 60 ? v : 0; } }; // 60: sahne arası ışınlanma sayılmaz
    dif(0, 4); dif(1, 5); box(A, F, 4, n, 2); box(A, F, 5, n, 2); dif(4, 6); dif(5, 7); box(A, F, 6, n, 3); box(A, F, 7, n, 3); box(A, F, 6, n, 2); box(A, F, 7, n, 2); box(A, F, 4, n, 4); box(A, F, 5, n, 4); box(A, F, 4, n, 3); box(A, F, 5, n, 3); for (let k = 0; k < n; k++) { const e = sm(k * dt / .16) * sm((T - k * dt) / .16); for (let f = 4; f < 8; f++) A[k * F + f] *= e; } for (let k = 0; k < n; k++) A[k * F + 12] = Math.hypot(A[k * F + 4], A[k * F + 5]) / o.s; box(A, F, 12, n, 6); box(A, F, 12, n, 5); dif(2, 8); { for (let k = 0; k < n; k++) TMP[k] = A[k * F + 8]; const V = TMP.slice(0, n); for (let k = 0; k < n; k++) A[k * F + 8] = (V[Math.min(n - 1, k + 1)] - V[Math.max(0, k - 1)]) / 2 / dt; } box(A, F, 8, n, 3); box(A, F, 8, n, 2); dif(3, 10);
    let ph = 0; const lad = o.iv.filter(v => v.k === 'lad'); for (let k = 0; k < n; k++) { const a = k * F, v = Math.hypot(A[a + 4], A[a + 5]); if (k) { const u = v / o.s, sd = v > .1 ? Math.abs(A[a + 5] * Math.cos(A[a + 3]) - A[a + 4] * Math.sin(A[a + 3])) / v : 0; { const d = Math.min(1, Math.hypot(A[a] - A[a - F], A[a + 1] - A[a + 1 - F])); ph += lad.some(l => k >= l.m && k <= l.n) ? d / 3.6 : d / o.s / Gear.stride(u, sd); } ph += Math.abs(A[a + 10]) * dt * .16 * Math.max(0, 1 - u / 2.6); if (o.dr?.[k]) { const e = o.dr[k] - 1 - ph; ph += (e - Math.round(e)) * .1; } } A[a + 9] = ph; }
    o.iv = o.iv.map(v => ({ ...v, t0: v.m ? (v.m - .5) * dt : -9, t1: v.n < n - 1 ? (v.n + .5) * dt : T })); o.iv.forEach((v, k) => { const w = o.iv[k + 1]; v.end = v.t1; if (w && w.t0 - v.t1 < .1) v.t1 = w.t0 + 2 * (BLEND[w.k] || .1); }); for (const v of o.ev) if (T - v.T > .2) v.b = Math.min(v.b, T - v.T); o.ev.sort((a, b) => a.T - b.T); if (o.iv[0]?.t0 < 0) o.iv[0].t0 = 0;
  }
  const u = new T3.Quaternion(), w = new T3.Quaternion(), ax = V(0, 0, 0); for (const id in Bl) { // top yuvarlanır; çok hızlıyken göz yormayacak hızda, havada geriye ve hafif yana döner
    const o = Bl[id], A = o.A, Q = o.Q = new Float32Array(n * 4); u.identity(); for (let k = 0; k < o.k0; k++) for (let f = 0; f < 3; f++) A[k * 3 + f] = A[o.k0 * 3 + f];
    for (let k = 0; k < n; k++) { if (k) { const a = k * 3, dx = A[a] - A[a - 3], dz = A[a + 1] - A[a - 2], d = Math.hypot(dx, dz), v = d / dt; if (d > .002 && v < 120) { const air = sm((A[a + 2] - .25) / .8), g = 25 * Math.tanh(v / o.r / 25) * (1 - 1.45 * air); ax.set(dz / d * g, 7 * air, -dx / d * g); const l = ax.length(); if (l > .01) u.premultiply(w.setFromAxisAngle(ax.multiplyScalar(1 / l), l * dt)); } } Q[k * 4] = u.x; Q[k * 4 + 1] = u.y; Q[k * 4 + 2] = u.z; Q[k * 4 + 3] = u.w; }
  }
  return { T, n, dt, P, Bl, shots };
}
const T3 = THREE, MO = { x: 0, z: 0, y: 0, r: 0, vx: 0, vz: 0, ax: 0, az: 0, ay: 0, ph: 0, om: 0, s: 1, cr: 0, lad: 0, hop: 0, hd: 0, pull: 0, px: 0, n: 0, L: Array.from({ length: 12 }, () => ({ k: '', w: 0, e: 0, u: 0, px: 0, i: null, hi: false })) }, MF = ['x', 'z', 'y', 'r', 'vx', 'vz', 'ax', 'az', 'ay', 'ph', 'om', 'hd', 'am'];
// Oyuncunun T anındaki hareketi: ortak bir nesneye yazılır, bellek ayırmaz
function motionOf(K, i, T) {
  const o = K.P[i.id]; if (!o) return null; const M = MO, A = o.A, g = Math.max(0, Math.min(K.n - 1.001, T / K.dt)), k = g | 0, f = g - k, a = k * TF; for (let q = 0; q < TF; q++) M[MF[q]] = A[a + q] + (A[a + TF + q] - A[a + q]) * f;
  M.s = i.s || 1; M.n = 0; M.lad = 0; M.hd *= sm(T / .35) * sm((K.T - T) / .35); M.pull = i.pull ? 1 : 0; M.cr = Math.max(0, Math.min(1, M.ay / 75 - .06)); M.hop = 0; for (const t of K.shots) M.hop = Math.max(M.hop, Math.exp(-(((T - t - .03) / .13) ** 2)));
  for (const v of o.iv) { const b = BLEND[v.k] || .1; if (T < v.t0 - b || T > v.t1 + b) continue; const e = (v.t0 ? sm((T - v.t0 + b) / 2 / b) : sm(T / .3)) * (v.t1 >= K.T ? v.k === 'dive' ? 1 : sm((K.T - T) / .3) : 1 - sm((T - v.t1 + b) / 2 / b)); if (e <= 0) continue; if (v.k === 'lad') { M.lad = Math.max(M.lad, e); continue; } if (M.n > 11) break; const L = M.L[M.n++]; L.k = v.k; L.e = e; L.i = i.act === v.k && T >= v.t0 && T <= v.end ? i : T < (v.t0 + v.end) / 2 ? v.a : v.b; L.w = v.k === 'jump' ? v.a.w > .5 || v.b.w > .5 ? 1 : 0 : L.i.w || 0; L.u = Math.max(0, Math.min(1, (T - v.t0) / (v.end - v.t0 || 1))); L.px = 0; }
  for (const v of o.ev) { const q = T - v.T, w = q < 0 ? .5 + q / v.a * .5 : .5 + q / v.b * .5; if (w <= 0 || w >= 1 || M.n > 11) continue; const L = M.L[M.n++]; L.k = v.k; L.i = null; L.w = w; L.hi = v.hi; L.e = sm(w / .3) * sm((1 - w) / .34); if (v.rc && v.k === 'trap') L.e *= 1 - sm((Math.hypot(M.vx, M.vz) / M.s - 3) / 4); { const h = Math.min(K.n - 1.001, v.T / K.dt), n = h | 0, m = h - n, X = A[n * TF] + (A[(n + 1) * TF] - A[n * TF]) * m, Z = A[n * TF + 1] + (A[(n + 1) * TF + 1] - A[n * TF + 1]) * m; L.px = ((M.x - X) * Math.cos(M.r) + (M.z - Z) * Math.sin(M.r)) / M.s; } }
  return M;
}
// Bağlı sahnelerin ortak izi; içerik değişmedikçe yeniden kurulmaz
function trackOf(s) { const h = s.mo?.(); if (!h) return null; const c = h[0], g = c.lk ||= { L: [{ c, t: 0, d: c.dur || 1 }] }, e = g.L.find(q => q.c === c); if (!g.K) { const key = g.L.map(q => q.d + JSON.stringify(q.c.src)).join(); g.K = trkLast && trkLast.key === key ? trkLast.K : track(g.L); trkLast = { key, K: g.K }; } g.T = e.t + Math.min(1, h[1] / (c.dur || 1)) * e.d; return g; }

/* ---- hareket efektleri: tek ağda, köşe saydamlığıyla ---- */
let FX, fxN = 0; const FXM = 6000, fxC = new Map(), fxCol = c => { let q = fxC.get(c); if (!q) { q = new T3.Color(c); if (fxC.size > 40) fxC.clear(); fxC.set(c, q); } return q; };
function fxInit() { const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(new Float32Array(FXM * 3), 3).setUsage(T3.DynamicDrawUsage)); g.setAttribute('color', new T3.BufferAttribute(new Float32Array(FXM * 4), 4).setUsage(T3.DynamicDrawUsage)); FX = new T3.Mesh(g, new T3.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T3.DoubleSide })); FX.frustumCulled = false; FX.renderOrder = 9; SC.add(FX); }
function fxV(x, y, z, c, a) { if (fxN >= FXM) return; const g = FX.geometry.attributes, p = g.position.array, q = g.color.array, k = fxN * 3, m = fxN * 4; p[k] = x; p[k + 1] = y; p[k + 2] = z; q[m] = c.r; q[m + 1] = c.g; q[m + 2] = c.b; q[m + 3] = a; fxN++; }
// Kuyruk: izin son parçası, uca doğru incelip söner. A: örnek dizisi, F: adım, y: yükseklik alanı
function tail(K, A, F, T, len, w, c, a, y0, yf) {
  const N = 14; { const f = t => Math.max(0, Math.min(K.n - 1, Math.round(t / K.dt))) * F, a = f(T), b = f(T - len); let q = 0; for (let k = b; k < a; k += F) q += Math.hypot(A[k + F] - A[k], A[k + F + 1] - A[k + 1]); if (q > .01) len *= Math.max(.25, (Math.hypot(A[a] - A[b], A[a + 1] - A[b + 1]) / q) ** 4); } let d1 = 0, px = 0, pz = 0, py = 0, ox = 0, oz = 0, pa = 0; for (let k = 0; k <= N; k++) { const u = k / N, g = Math.max(0, Math.min(K.n - 1.001, (T - len * u) / K.dt)), n = g | 0, m = g - n, i = n * F, x = A[i] + (A[i + F] - A[i]) * m, z = A[i + 1] + (A[i + F + 1] - A[i + 1]) * m, y = y0 + (yf < 0 ? 0 : A[i + yf] + (A[i + F + yf] - A[i + yf]) * m), q = k ? Math.hypot(px - x, pz - z) : 0; if (k === 1) d1 = q; const ok = q >= d1 * .35, ww = ok ? w * (1 - u) ** .8 : 0, al = ok ? a * (1 - u) ** 1.4 : 0;
    if (k) { let dx = px - x, dz = pz - z; const d = Math.hypot(dx, dz); let nx = ox, nz = oz; if (d > .004) { nx = -dz / d; nz = dx / d; } else if (k === 1) return; if (k === 1) { ox = nx; oz = nz; } const w0 = tail.w; fxV(px + ox * w0, py, pz + oz * w0, c, pa); fxV(px - ox * w0, py, pz - oz * w0, c, pa); fxV(x + nx * ww, y, z + nz * ww, c, al); fxV(px - ox * w0, py, pz - oz * w0, c, pa); fxV(x - nx * ww, y, z - nz * ww, c, al); fxV(x + nx * ww, y, z + nz * ww, c, al); ox = nx; oz = nz; if (!ok) return; }
    px = x; pz = z; py = y; pa = al; tail.w = ww; }
}
function ripple(x, z, r, w, a) { const c = fxCol('#ffffff'), n = 36; for (let k = 0; k < n; k++) { const p = k / n * PI2, q = (k + 1) / n * PI2, r2 = r + w, C = Math.cos(p), S = Math.sin(p), D = Math.cos(q), E = Math.sin(q); fxV(x + C * r, .062, z + S * r, c, 0); fxV(x + D * r, .062, z + E * r, c, 0); fxV(x + C * r2, .062, z + S * r2, c, a); fxV(x + D * r, .062, z + E * r, c, 0); fxV(x + D * r2, .062, z + E * r2, c, a); fxV(x + C * r2, .062, z + S * r2, c, a); } }
const PI2 = Math.PI * 2;
function effects(g, items, st) {
  FX || fxInit(); fxN = 0; const fig = st.style === 'figur'; if (g) { const K = g.K, T = g.T; for (const i of items) {
    if (i.t === 'ball') { const o = K.Bl[i.id]; if (!o || (i.s ?? 1) < .1) continue; const k = Math.min(K.n - 2, T / K.dt | 0), v = Math.hypot(o.A[k * 3 + 3] - o.A[k * 3], o.A[k * 3 + 4] - o.A[k * 3 + 1]) / K.dt, h = sm((v - 17) / 26); if (h > .01 && v < 120) tail(K, o.A, 3, T, .1 + .05 * h, o.r * .66, fxCol('#ffffff'), .1 + .28 * h, o.r, 2); }
    else if (i.t === 'p') { const o = K.P[i.id]; if (!o) continue; const s = i.s || 1; for (const e of o.ev) if (e.rc) { const u = (T - e.T) / Math.min(.42, K.T - e.T); if (K.T - e.T < .16) continue; if (u > 0 && u < 1) { const q = 1 - (1 - u) ** 2, c = fig ? .7 : 1; ripple(fig ? e.p[0] : i.x, fig ? e.p[1] : i.z, (fig ? .45 : 1.85) * s + q * 1.25 * c * s, (.34 - .2 * q) * s, .55 * (1 - u) ** 1.5); } }
      if (!fig) { const k = Math.min(K.n - 2, T / K.dt | 0) * TF, v = Math.hypot(o.A[k + 4], o.A[k + 5]), h = sm((v - 6.5) / 6); if (h > .01) tail(K, o.A, TF, T, .16 + .16 * h, 1.05 * s, fxCol(vestOf(i, st) || colorOf(i, st)), .42 * h, .055, -1); } } } }
  FX.geometry.setDrawRange(0, fxN); FX.visible = fxN > 0; if (fxN) { const a = FX.geometry.attributes; a.position.updateRange.count = fxN * 3; a.color.updateRange.count = fxN * 4; a.position.needsUpdate = a.color.needsUpdate = true; }
}
// Gol: file topun değdiği yerden şişer, dalga kenarlara sönerek yayılır
function bulge(g, amp, hit, tq) {
  let L = g.userData.net; if (!L) { if (!amp) return; const o = g.children.find(q => q.isLineSegments); if (!o) return; const a = o.geometry.attributes.position.array, P = []; for (let k = 0; k < a.length; k += 6) { const n = Math.max(1, Math.round(Math.hypot(a[k + 3] - a[k], a[k + 4] - a[k + 1], a[k + 5] - a[k + 2]) / .32)); for (let q = 0; q < n; q++) for (const e of [q / n, (q + 1) / n]) for (let f = 0; f < 3; f++) P.push(a[k + f] + (a[k + 3 + f] - a[k + f]) * e); } o.geometry = new T3.BufferGeometry(); o.geometry.setAttribute('position', new T3.BufferAttribute(new Float32Array(P), 3)); o.frustumCulled = false; L = g.userData.net = { o, P, on: false }; }
  if (!amp && !L.on) return; L.on = !!amp; const A = L.o.geometry.attributes.position, p = A.array, P = L.P, sg = Math.cos(g.rotation.y), hx = hit ? (hit[0] - g.position.x) * sg : 0, hy = hit ? Math.max(.6, hit[1]) : 1; if (!amp) p.set(P); else for (let k = 0; k < P.length; k += 3) { const x = P[k], y = P[k + 1], z = P[k + 2], e = Math.min(1, -z / .9) * Math.min(1, y / .5), d2 = (x - hx) ** 2 + (y - hy) ** 2, w = e * (amp * 2.8 * Math.exp(-d2 / 1.5) + .16 * Math.exp(-tq * 3.4) * Math.sin(Math.sqrt(d2) * 3.2 - tq * 15) * Math.min(1, tq * 5)); p[k] = x; p[k + 1] = y + w * .18; p[k + 2] = z - w; } A.needsUpdate = true;
}

/* ---- nesneler ---- */
// Ayaktaki top, bakış açısı ne olursa olsun oyuncunun arkasında kaybolmaz: diskte kenara, figürde ayağın dışına kayar
function atFoot(b, items, fig) {
  if ((b.y || 0) > 1.6) return b; let p = null, m = 1; for (const q of items) if (q.t === 'p' && (q.s ?? 1) > .3) { const g = gap(q, b, fig), u = (Math.hypot(b.x - q.x, b.z - q.z) - g) / (g * 1.5); if (u < m) { m = u; p = q; } } if (!p) return b;
  const w = 1 - sm(m), y = (cam.yaw + (cam.land ? 90 : 0)) * Math.PI / 180, dx = b.x - p.x, dz = b.z - p.z, d = Math.hypot(dx, dz) || 1, up = dx * Math.sin(y) - dz * Math.cos(y), R2 = dx * Math.cos(y) + dz * Math.sin(y), t = Math.min(1, cam.tilt / 25);
  if (!fig) { const k = up * (1 / Math.max(.42, Math.cos(cam.tilt * Math.PI / 180)) - 1) * w; return { ...b, x: b.x + Math.sin(y) * k, z: b.z - Math.cos(y) * k, y: (b.y || 0) + Math.max(0, discY() * (p.s || 1) - .95 * (b.s || 1)) * w }; }
  const k = Math.max(0, up / d) * (1 - Math.min(1, (R2 / d) ** 2)) * (.72 * (p.s || 1) + .42 * (b.s || 1)) * w * t; return { ...b, x: b.x + Math.cos(y) * k, z: b.z + Math.sin(y) * k };
}
function sync(items, st, time, g) {
  const seen = new Set(), fig = st.style === 'figur';
  for (let i of items) {
    if (i.t === 'zone' || i.t === 'text') continue; const M = i.t === 'p' ? g ? motionOf(g.K, i, g.T) : i.mo || null : null; if (i.t === 'ball') i = atFoot(i, items, fig); seen.add(i.id);
    const c = colorOf(i, st), v = i.t === 'p' ? vestOf(i, st) : '', kt = i.t === 'p' && st.style !== 'figur' ? kitOf(i, st) : [], hd = fig && i.t === 'p' ? ((i.n || 0) * 5 + (i.tm === 'b' ? 2 : 0)) % 6 : 0, key = i.t === 'p' ? 'p' + st.style + c + v + kt + hd : i.t === 'ball' ? 'ball' : 'g' + i.k + (i.c || ''); let m = meshes.get(i.id);
    if (!m || m.key !== key) { if (m) itemG.remove(m.o); m = { key, o: i.t === 'p' ? (st.style === 'figur' ? Gear.figure(c, st.teams[i.tm]?.c === '#161a1d' ? '#3a4045' : '#20262b', v, hd) : Gear.orb(c, v, ...kt)) : i.t === 'ball' ? Gear.ball() : Gear.make(i.k, i.c) }; itemG.add(m.o); meshes.set(i.id, m); }
    let s = (i.s || 1) * (fig && i.t === 'ball' ? .62 : 1); const pp = pops.get(i.id); if (pp != null) { const u = (performance.now() - pp) / 320; if (u >= 1) pops.delete(i.id); else if (u < 0) s = .001; else s *= 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2; }
    const sc = i.sc || [1, 1, 1]; m.o.scale.set(s * sc[0], s * sc[1], s * sc[2]); m.o.position.set(i.x, i.y || 0, i.z);
    if (i.t === 'ball') { const b = m.o.children[0], o = g?.K.Bl[i.id]; if (o) { const q = Math.max(0, Math.min(g.K.n - 1.001, g.T / g.K.dt)), k = q | 0; b.quaternion.fromArray(o.Q, k * 4).slerp(QT.fromArray(o.Q, k * 4 + 4), q - k); } else if (time != null && m.x != null) { const dx = i.x - m.x, dz = i.z - m.z, d = Math.hypot(dx, dz); if (d > .001 && d < 12) b.quaternion.premultiply(QT.setFromAxisAngle(VT.set(dz / d, 0, -dx / d), d / (.95 * s))); } m.x = i.x; m.z = i.z; }
    else if (i.t === 'p' && !fig) coin(m, i, M, s, c, v);
    else {
      const bl = i.t === 'p' && (M || i.r == null) && items.find(b => b.t === 'ball'), to = bl ? Math.atan2(bl.z - i.z, bl.x - i.x) : 0, r = M ? M.r : bl ? to : i.r ?? (i.t === 'p' ? (i.tm === 'b' ? Math.PI / 2 : -Math.PI / 2) : 0); m.o.rotation.order = 'YXZ'; m.o.rotation.set(i.rx || 0, -r, i.rz || 0);
      if (i.t === 'p') { if (M && bl && !g) M.hd = look(to - r); Gear.pose(m.j ||= Gear.joints(m.o), M); if (fig) { m.na = numA(i, m.o.rotation.y, s, m.na); Gear.num(m.j, st.nums && i.n && !m.na ? st.roster?.[i.tm]?.[i.n]?.no || i.n : '', v || c); } }
    }
    if (i.lk) { const a = V(i.x, 1 * s, i.z), b = V(i.lk[0], 1.55 * i.lk[2] + i.lk[3], i.lk[1]), d = b.clone().sub(a), L = d.length(); if (L > .2) for (const o of [-.16, .16]) { const m2 = new T.Mesh(new T.CylinderGeometry(.09, .09, L, 8), new T.MeshBasicMaterial({ color: c })); m2.position.copy(a).addScaledVector(d, .5).add(V(-d.z / L * o * 2, 0, d.x / L * o * 2)); m2.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); m2.castShadow = true; dynG.add(m2); } }
    if (i.hl) { const g = new T.Mesh(new T.PlaneGeometry(9.5 * s, 9.5 * s).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: glow(), color: i.hl, transparent: true, opacity: .8 * (i.fa ?? 1), depthWrite: false })); g.position.set(i.x, .04, i.z); g.renderOrder = 8; if (dark(i.hl)) { dynG.add(g); continue; } const o = []; strip(o, arc(i.x, i.z, 1.95 * s, 0, Math.PI * 2, 40), .24, true); dynG.add(g, mesh(o, lineMat(i.hl, i.fa ?? 1), .06, 10)); }
  }
  for (const [id, m] of meshes) if (!seen.has(id)) { itemG.remove(m.o); meshes.delete(id); }
  if (fig) Gear.trim(() => new Set([...meshes.values()].map(m => m.o.userData.k)));
}
// Figürde numara giysinin üstündedir; yandan veya çok küçük kalınca yerini üst yazıya bırakır (0 baskı, 1 üst yazı)
const numA = (i, r, k, was) => { if (/situp|roll|dive/.test(i.act)) return 0; const p = CAM.position, dx = p.x - i.x, dy = p.y - (i.y || 0) - 2.4 * k, dz = p.z - i.z, d = Math.hypot(dx, dy, dz), f = Math.abs(Math.cos(r) * dx - Math.sin(r) * dz) / d; const q = Math.min((f - .38) / .16, (unit(i.x, i.z) * k * .62 * Math.sqrt(1 - (dy / d) ** 2) - 6) / 3); return q > (was === 0 ? .3 : .55) ? 0 : 1; };
const QT = new T.Quaternion(), VT = V(0, 0, 0), VX = V(0, 0, 0), VY = V(0, 0, 0), VZ = V(0, 0, 0), MT = new T.Matrix4(); let rimG;
// Yuvarlak oyuncu: ivmeye doğru madeni para gibi yatar, hızda yol yönünde hafif uzar, inişte yayılır. Durunca düz disktir.
function coin(m, i, M, s, c, v) {
  const o = m.o, d = o.children[0]; o.rotation.set(0, 0, 0); o.scale.setScalar(s); d.matrixAutoUpdate = false; let a = 1, b = 0, e = 1, k = 0, t = 0; QT.copy(CAM.quaternion);
  if (M) {
    let lx = M.ax / s, lz = M.az / s, ds = 0; for (let n = 0; n < M.n; n++) { const L = M.L[n]; if (L.k === 'feint') { const q = -(L.i?.lt || 0) * (L.i?.sd || 1) * L.e * 60; lx += Math.sin(M.r) * q; lz -= Math.cos(M.r) * q; } else if (/squat|lift|slam|situp/.test(L.k)) ds += .12 * L.w * L.e; else if (L.k === 'dive') ds -= .06 * L.w * L.e; }
    { const h = Math.hypot(M.vx, M.vz) || 1, f = 13 * sm((h / s - 3) / 9) / h; lx += M.vx * f; lz += M.vz * f; } const l = Math.hypot(lx, lz); k = .8 * Math.tanh(l / 42); if (k > .004) QT.premultiply(QU.setFromAxisAngle(VT.set(lz / l, 0, -lx / l), k));
    const u = Math.hypot(M.vx, M.vz) / s, q = .085 * sm((u - 2) / 11), z = 1 + .07 * M.cr - ds; if (q > .001) { VX.set(1, 0, 0).applyQuaternion(QT); VY.set(0, 1, 0).applyQuaternion(QT); const X = VX.x * M.vx + VX.z * M.vz, Y = VY.x * M.vx + VY.z * M.vz, h = X * X + Y * Y || 1; a = 1 - q * .55 + 1.55 * q * X * X / h; e = 1 - q * .55 + 1.55 * q * Y * Y / h; b = 1.55 * q * X * Y / h; } a *= z; b *= z; e *= z;
  }
  t = Math.min(1, k / .14); d.material.color.setScalar(1 - .2 * k); VT.set(1, 0, 0).applyQuaternion(QT); VZ.set(0, 1, 0).applyQuaternion(QT); VX.copy(VT).multiplyScalar(a).addScaledVector(VZ, b); VY.copy(VZ).multiplyScalar(e).addScaledVector(VT, b); VZ.set(0, 0, 1).applyQuaternion(QT); d.matrix.makeBasis(VX, VY, VZ).setPosition(0, m.dy = DR * Math.hypot(VX.y, VY.y) + .2 + (t > .04 ? .6 * t * Math.abs(VZ.y) * sm(k * 3) : 0), 0); d.matrixWorldNeedsUpdate = true;
  let r = m.rim; if (t > .04 && !r) { rimG ||= new T.CylinderGeometry(DR, DR * .96, 1, 48, 1, true).rotateX(Math.PI / 2).translate(0, 0, -.5); r = m.rim = new T.Mesh(rimG, new T.MeshBasicMaterial({ color: new T.Color(v || c).multiplyScalar(.42), side: T.DoubleSide })); r.matrixAutoUpdate = false; o.add(r); } // kalınlık yalnız yatınca görünür
  if (r) { r.visible = t > .04; if (r.visible) { r.matrix.copy(d.matrix).multiply(MT.makeScale(1, 1, .6 * t)); r.matrixWorldNeedsUpdate = true; } }
}
const QU = new T.Quaternion();
const discY = () => { const d = CAM.getWorldDirection(V(0, 0, 0)); return DR * Math.sqrt(Math.max(0, 1 - d.y * d.y)) + .2; };
// Çubuklu, yarım gibi desenler yalnız takım formasında; kaleci ve kendi rengi olan oyuncu düz
const kit2 = t => t.c2 || (dark(t.c) ? '#ffffff' : '#2450d8'), kitOf = (i, st) => { const t = st.teams[i.tm]; return i.c || i.gk || !t.pt || t.pt === 'duz' ? [] : [kit2(t), t.pt]; };
const vestOf = (i, st) => i.v ?? (i.gk ? '' : st.teams[i.tm]?.v || '');
const colorOf = (i, st) => i.t === 'p' ? i.c || (i.gk ? st.teams[i.tm].g : st.teams[i.tm].c) : i.t === 'g' ? i.c || Gear.list[i.k][1] : i.c;
const dark = c => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * 299 + (n >> 8 & 255) * 587 + (n & 255) * 114) / 1000 < 150; };

/* ---- üst yazılar ---- */
function over(s, st) {
  const x = ctx; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  const pop = [...s.items].sort((a, b) => px(a.x, 0, a.z)[1] - px(b.x, 0, b.z)[1]);
  for (const i of pop) {
    const u = unit(i.x, i.z), k = i.s || 1;
    if (i.t === 'p') {
      if (k < .3 || pops.get(i.id) > performance.now()) continue; const fig = st.style === 'figur', c = vestOf(i, st) || colorOf(i, st);
      if (fig && st.nums && i.n && meshes.get(i.id)?.na) { const hp = meshes.get(i.id).j.hip, t = VT.set(0, .84, 0).applyMatrix4(hp.matrixWorld), q = CAM.position, cx = q.x - i.x, cz = q.z - i.z, cd = .6 * k / Math.hypot(cx, q.y, cz), p = px(t.x + cx * cd, t.y, t.z + cz * cd), z = u * 1.15 * k; x.font = `700 ${z}px ${FONT}`; x.lineWidth = z * .22; x.strokeStyle = dark(c) ? 'rgba(0,0,0,.6)' : 'rgba(255,255,255,.85)'; x.fillStyle = dark(c) ? '#fff' : '#14181a'; x.strokeText(st.roster?.[i.tm]?.[i.n]?.no || i.n, ...p); x.fillText(st.roster?.[i.tm]?.[i.n]?.no || i.n, ...p); }
      const ro = st.roster?.[i.tm]?.[i.n], nm = st.names && ro?.name; if (!fig) { const q = px(i.x, (meshes.get(i.id)?.dy ?? discY()) * k + (i.y || 0), i.z), r = u * DR * k; if (st.nums && i.n) { const z = r * 1.02, v = vestOf(i, st), w = !v && kitOf(i, st).length || dark(c); x.font = `800 ${z}px ${FONT}`; x.lineWidth = z * .2; x.strokeStyle = w ? 'rgba(0,0,0,.55)' : 'rgba(255,255,255,.6)'; x.fillStyle = w ? '#fff' : '#14181a'; const y = q[1] + r * (v ? .2 : .05); x.strokeText(ro?.no || i.n, q[0], y); x.fillText(ro?.no || i.n, q[0], y); } if (nm) { const z = Math.max(10.5, u * 1.75); pill(nm, q[0], q[1] + r + z * .85, z); } } else if (nm) { const p = px(i.x, 0, i.z), z = Math.max(10, u * 1.6); tag(nm, p[0], p[1] + u * 1.35 * k + z * .75, z, '#ffffff'); }
    } else if (i.t === 'g' && i.k === 'numcap') { const p = px(i.x, .14, i.z), z = u * 1.5 * k; x.save(); x.translate(...p); x.scale(1, Math.max(.45, Math.cos(cam.tilt * Math.PI / 180))); x.font = `700 ${z}px ${FONT}`; x.fillStyle = dark(i.c || '#ffffff') ? '#fff' : '#14181a'; x.fillText(i.n || 1, 0, 0); x.restore(); }
    else if (i.t === 'text') { x.globalAlpha = i.fa ?? 1; tag(i.tx || 'Yazı', ...px(i.x, 0, i.z), u * 2 * k, i.c || '#ffffff', i.plain); x.globalAlpha = 1; }
  }
  for (const l of s.lines) {
    const P = path(l), L = plen(P);
    if (l.k === 'ruler') { const p = at(P, L / 2), q = px(p[0], 0, p[1]); tag((L * (FIELDS[st.field.type] || FIELDS.tam).m).toFixed(1).replace('.', ',') + ' m', q[0], q[1], Math.max(11, unit(...p) * 1.7), '#7fe3ff'); continue; }
  }
}
function pill(t, X, Y, z) { const x = ctx; x.font = `600 ${z}px ${FONT}`; const w = x.measureText(t).width + z * .95, h = z * 1.36; x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.roundRect(X - w / 2, Y - h / 2 + 1.5, w, h, h / 2); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(X - w / 2, Y - h / 2, w, h, h / 2); x.fill(); x.fillStyle = '#14181a'; x.fillText(t, X, Y + z * .05); }
function tag(t, X, Y, z, c, plain) {
  const x = ctx; x.font = `800 ${z}px ${FONT}`; const w = x.measureText(t).width + z * .5;
  if (plain) { x.lineWidth = z * .2; x.strokeStyle = dark(c) ? '#fff' : '#0c2219'; x.strokeText(t, X, Y); x.fillStyle = c; x.fillText(t, X, Y); return; }
  x.fillStyle = c; x.fillRect(X - w / 2, Y - z * .62, w, z * 1.24); x.fillStyle = dark(c) ? '#fff' : '#11161a'; x.fillText(t, X, Y + z * .04);
}

/* ---- malzeme kullanımı ----
   m: hop üstünden atla, top üstüne çık, ring içine sıçra, lad seri adım, mat takla, weave etrafından dolan
   st: oyuncu yanında duruyorsa yapılan istasyon hareketi */
const USE = {
  cone: { m: 'weave', c: 1.1, t: 'Koşu yolundaysa oyuncu etrafından dolanır.' }, pole: { m: 'weave', c: .5, t: 'Oyuncu slalom yapar, direk sallanır.' }, polebase: { m: 'weave', c: .7, t: 'Oyuncu slalom yapar, direk sallanır.' }, dummy: { m: 'weave', c: 1, t: 'Oyuncu çalımla geçer, manken sallanır.' },
  stick: { m: 'hop', h: .9, t: 'Oyuncu üstünden sıçrar.' }, hurdleLow: { m: 'hop', h: 1.5, t: 'Oyuncu engelin üstünden atlar.' }, hurdleHigh: { m: 'hop', h: 3.1, t: 'Oyuncu yüksek atlayış yapar.' },
  ring: { m: 'ring', st: 'ring', slow: 1.35, t: 'Oyuncu çemberden çembere sıçrar.' }, ladder: { m: 'lad', slow: 1.7, t: 'Oyuncu basamaklarda seri adım atar.' },
  box: { m: 'top', h: 2.06, st: 'box', slow: 1.25, t: 'Oyuncu kutuya sıçrar. Yanında durursa art arda atlar.' }, bosu: { m: 'top', h: 1.2, st: 'stand', slow: 1.4, t: 'Oyuncu üstüne çıkıp dengede çömelir.' }, balance: { m: 'top', h: .6, st: 'stand', slow: 1.4, t: 'Oyuncu üstünde denge kurar, tahta sallanır.' },
  mat: { m: 'mat', h: .18, st: 'mat', slow: 1.2, t: 'Oyuncu takla atar. Yanında durursa mekik çeker.' }, dumbbell: { st: 'lift', t: 'Yanında duran oyuncu ağırlık kaldırır.' }, medball: { st: 'slam', t: 'Yanında duran oyuncu topu kaldırıp yere vurur. Pas okuyla atılabilir.' },
  gate: { m: 'gate', t: 'Oyuncu kapının ortasından geçer, direkler sallanır.' }, band: { st: 'band', slow: 1.5, t: 'Oyuncu lastiği gererek koşar. Yanında durursa ileri geri çalışır.' },
  mwall: { hop: 1, t: 'Üstünden top geçerken mankenler zıplar. Koşu okuyla barajı kaydırabilirsin.' }, bag: { src: 1, t: 'Yanından çizilen her pas veya şut çantadan yeni bir top çıkarır.' }, rbnet: { wall: 1, up: 1, t: 'Buraya vurulan top havalanıp kaleciye sekerek döner.' },
  chute: { tow: 2.6, t: 'Kemerin yanından koşan oyuncu paraşütü çeker.' }, sled: { tow: 2.8, t: 'Kemerin yanından koşan oyuncu kızağı çeker.' },
  wall: { wall: 1, t: 'Buraya biten pas duvardan döner.' }, rebound: { wall: 1, t: 'Buraya biten pas fileden seker.' }, tennis: { net: 1, t: 'Üstünden geçen pas otomatik havalanır.' }, mini: { goal: 1, t: 'Şut girince file dalgalanır.' }, goal: { goal: 1, t: 'Şut girince file dalgalanır.' }
};
const local = (i, p) => { const r = i.r || 0, s = i.s || 1, e = Gear.ext(i.k), dx = p[0] - i.x, dz = p[1] - i.z; return [dx * Math.cos(r) + dz * Math.sin(r) - e.cx * s, -dx * Math.sin(r) + dz * Math.cos(r) - e.cz * s, e.x * s, e.z * s]; };
const inBox = (i, p, pad) => { const q = local(i, p); return Math.abs(q[0]) < q[2] + pad && Math.abs(q[1]) < q[3] + pad; };
const sm = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, usable = i => i.t === 'g' && i.act !== false && USE[i.k];
// Çizilen yolu malzemeye göre gerçek koşu yoluna çevirir: sapma, yükseklik, tempo
function route(l, items) {
  const P0 = path(l), s0 = cum(P0), L0 = s0[s0.length - 1], n = Math.max(2, Math.ceil(L0 / .3)), S = Array.from({ length: n + 1 }, (_, k) => at(P0, L0 * k / n, s0)), st = L0 / n, D = 4, an = [], hit = [];
  const nor = k => { const a = S[Math.max(0, k - 1)], b = S[Math.min(n, k + 1)], g = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / g, (b[0] - a[0]) / g]; };
  for (const i of items) {
    const U = usable(i); if (!U || !U.m) continue; const sc = i.s || 1; let k0 = -1, k1 = -1, bk = 0, bd = 1e9;
    for (let k = 0; k <= n; k++) { const d = Math.hypot(S[k][0] - i.x, S[k][1] - i.z); if (d < bd) { bd = d; bk = k; } if (U.m === 'weave' ? d < U.c * sc + 1.1 : inBox(i, S[k], U.m === 'hop' ? .25 : .6)) { if (k0 < 0) k0 = k; k1 = k; } }
    if (k0 < 0) continue; if (U.m === 'weave' && (bk * st < 1.6 || (n - bk) * st < 1.6)) continue; hit.push({ i, U, k0, k1, bk, sc });
  }
  hit.sort((a, b) => a.bk - b.bk); let side = 0, last = -99;
  for (const h of hit) {
    const { i, U, bk, sc } = h, p = S[bk], N = nor(bk), sd = (i.x - p[0]) * N[0] + (i.z - p[1]) * N[1];
    if (U.m === 'weave') { side = (bk - last) * st < 9 && side ? -side : Math.abs(sd) > .25 ? -Math.sign(sd) : 1; last = bk; const o = sd + side * (U.c * sc + 1.5); an.push({ a: bk * st, o: [N[0] * o, N[1] * o] }); }
    else if (U.m === 'ring' || U.m === 'top' || U.m === 'gate') an.push({ a: bk * st, o: [i.x - p[0], i.z - p[1]] });
    else if (U.m === 'lad' && Math.abs(Math.cos(Math.atan2(-N[0], N[1]) - (i.r || 0))) > .8) for (const k of [h.k0, h.k1]) { const q = local(i, S[k]), r = i.r || 0; an.push({ a: k * st, o: [q[1] * Math.sin(r), -q[1] * Math.cos(r)] }); }
  }
  an.sort((a, b) => a.a - b.a);
  if (an.length) for (let k = 0; k <= n; k++) {
    const a = k * st; let p = null, q = null; for (const z of an) { if (z.a <= a) p = z; else { q = z; break; } } const o = [0, 0], add = (z, w) => { o[0] += z.o[0] * w; o[1] += z.o[1] * w; };
    if (p && q && q.a - p.a < 2 * D) { const u = sm((a - p.a) / (q.a - p.a)); add(p, 1 - u); add(q, u); } else { if (p) { const e = L0 - p.a; add(p, 1 - sm((a - p.a) / (e < D && e > .5 ? e : D))); } if (q) add(q, 1 - sm((q.a - a) / Math.max(.3, Math.min(D, q.a)))); }
    S[k] = [S[k][0] + o[0], S[k][1] + o[1]];
  }
  const FE = []; if (l.k === 'drib' && l.mv !== 'yok') { // çalım noktaları
    let me = null, m0 = 6; for (const i of items) if (i.t === 'p') { const d = Math.hypot(i.x - S[0][0], i.z - S[0][1]); if (d < m0) { m0 = d; me = i; } }
    for (const i of items) if (i !== me && (i.t === 'p' ? me && !i.gk && i.tm !== me.tm && i.tm !== 'c' : i.k === 'dummy' && l.mv)) { let bk = 0, bd = 4.6; for (let k = 0; k <= n; k++) { const d = Math.hypot(S[k][0] - i.x, S[k][1] - i.z); if (d < bd) { bd = d; bk = k; } } if (bk) FE.push(Math.max(0, bk - Math.round(2.2 / st))); }
    if (l.mv && !FE.length) FE.push(Math.round(n * .5)); FE.sort((a, b) => a - b);
  }
  const s = cum(S), L = s[n], H = new Float32Array(n + 1), act = new Array(n + 1), W = new Float32Array(n + 1), cc = [0], slow = new Float32Array(n + 1).fill(1), R = [];
  for (const h of hit) {
    const { i, U, k0, k1, bk, sc } = h, a = s[k0], b = s[k1], m = (a + b) / 2, hh = (U.h || 0) * sc;
    if (U.slow) for (let k = k0; k <= k1; k++) slow[k] = U.slow;
    if (U.m === 'ring') { R.push(s[bk]); continue; }
    for (let k = 0; k <= n; k++) {
      const x = s[k];
      if (U.m === 'hop') { const w = Math.max(2.1, (b - a) / 2 + 1.5), v = 1 - ((x - m) / w) ** 2; if (v > 0) { H[k] = Math.max(H[k], hh * v); if (v > .12) { act[k] = 'jump'; W[k] = 1; } } }
      else if (U.m === 'top') { const u = sm((x - a + 1.5) / 1.5), d = sm((b + 1.5 - x) / 1.5), v = Math.min(u, d); if (v > 0) { const air = Math.sin(Math.PI * v) * .8; H[k] = Math.max(H[k], hh * v + air); if (v < .98) act[k] = 'jump'; } }
      else if (U.m === 'mat' && x >= a - .3 && x <= b + .3) { H[k] = Math.max(H[k], hh); act[k] = 'roll'; W[k] = Math.max(0, Math.min(1, (x - a) / Math.max(.5, b - a))); }
      else if (U.m === 'lad' && x >= a && x <= b) { act[k] = 'lad'; H[k] = Math.max(H[k], .12); }
    }
  }
  let lf = -9; if (L > 5) for (const k0 of FE) { const m = Math.max(2.1, Math.min(L - 2.1, s[k0])), a = m - 1.7, b = m + 1.7; if (a < lf + 1.5) continue; lf = b; for (let k = 0; k <= n; k++) if (s[k] >= a && s[k] <= b && !act[k]) { act[k] = 'feint'; W[k] = (s[k] - a) / (b - a); slow[k] = Math.max(slow[k], 2.3); } }
  if (R.length) { const c = [Math.max(0, R[0] - 2.4), ...R, Math.min(L, R[R.length - 1] + 2.4)]; for (let j = 1; j < c.length; j++) { const g = c[j] - c[j - 1]; if (g < .3 || g > 5.5) continue; for (let k = 0; k <= n; k++) { const u = (s[k] - c[j - 1]) / g; if (u > 0 && u < 1) { H[k] = Math.max(H[k], 4 * u * (1 - u) * 1.15); if (u > .15 && u < .85) act[k] = 'jump'; } } } }
  for (let k = 1; k <= n; k++) cc.push(cc[k - 1] + (s[k] - s[k - 1]) * slow[k]);
  return { P: S, s, H, act, W, cc, T: cc[n], L, hit, mv: l.mv || (Math.round(S[0][0] + S[0][1]) & 1 ? 'vucut' : 'makas') };
}
function along(q, u) { // tempo eğrisi üzerinde konum
  const c = Math.max(0, Math.min(1, u)) * q.T; let a = 0, b = q.cc.length - 1; while (b - a > 1) { const m = a + b >> 1; q.cc[m] <= c ? a = m : b = m; } const f = (c - q.cc[a]) / ((q.cc[b] - q.cc[a]) || 1), mix = (x, y) => x + (y - x) * f, k = f > .5 ? b : a;
  return { p: [mix(q.P[a][0], q.P[b][0]), mix(q.P[a][1], q.P[b][1])], d: mix(q.s[a], q.s[b]), y: mix(q.H[a], q.H[b]), act: q.act[k], w: mix(q.W[a], q.W[b]), r: Math.atan2(q.P[b][1] - q.P[a][1], q.P[b][0] - q.P[a][0]) };
}
// Uç hızları verilmiş yumuşak eğri: m0 ve m1 ortalama hızın katıdır
const her = (u, a, b) => { const v = u * u, w = v * u; return 3 * v - 2 * w + a * (w - 2 * v + u) + b * (w - v); }, pc = (q, u) => q.m ? her(u, ...q.m) : pace(u);
// Art arda gelen sahneleri bağlar: koşan oyuncu sınırda durmaz, hızını sonraki sahneye taşır
function flow(tl) {
  const lk = { L: tl }; for (const q of tl) q.c.lk = lk; // hareket izi sahneleri birlikte görür
  const len = v => Math.hypot(...v);
  for (let k = 1; k < tl.length; k++) {
    const A = tl[k - 1], B = tl[k], ka = A.c.dur / A.d, kb = B.c.dur / B.d; if (B.i !== A.i + 1) continue;
    for (const id in B.c.edge) {
      const a = A.c.edge[id]?.b, b = B.c.edge[id].a; if (!a || !b || b.fix) continue; const va = a.v.map(q => q * ka), vb = b.v.map(q => q * kb), la = len(va), lb = len(vb); if (la < .3 || lb < .3) continue;
      const c = (va[0] * vb[0] + va[1] * vb[1]) / la / lb; let V;
      if (a.fix) V = va.map(q => q * Math.min(1, 2 * lb / la) * Math.max(0, Math.min(1, 1 + c)));
      else if (a.q || b.q) { const m = Math.min((la + lb) / 2, 2 * la, 2 * lb) * Math.max(0, c), D = a.q ? va.map(q => q / la) : vb.map(q => q / lb); V = D.map(q => q * m); }
      else { V = [(va[0] + vb[0]) / 2, (va[1] + vb[1]) / 2]; const m = Math.min(1, 2 * Math.min(la, lb) / (len(V) || 1)) * Math.max(0, Math.min(1, 1 + c)); V = V.map(q => q * m); }
      const n = len(V); if (!a.fix) a.q ? (a.q.m ||= [0, 0])[1] = n / la : (A.c.bend[id] ||= [[0, 0], [0, 0]])[1] = V.map(q => q * A.d); b.q ? (b.q.m ||= [0, 0])[0] = n / lb : (B.c.bend[id] ||= [[0, 0], [0, 0]])[0] = V.map(q => q * B.d);
    }
  }
}
const pace = u => { const a = .32, k = 1 / (1 - a); return u < a ? k * u * u / (2 * a) : u > 1 - a ? 1 - k * (1 - u) ** 2 / (2 * a) : k * (u - a / 2); };
const turn = (a, b, t) => { const d = ((b - a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return a + d * t; };

/* ---- oynatma: kareyi ve sıra numaralı çizgileri zamana çevirir ---- */
const SPEED = { run: 11, drib: 9, pass: 27, shot: 40 }, ease = u => u * u * (3 - 2 * u);
// Top oyuncunun ayağına yakın durur: disk ve figür için aralık farklı
const isFig = () => !!cam.opt?.().fig, gap = (p, b, fig = isFig()) => fig ? .47 * (p?.s || 1) + .6 * (b?.s || 1) : 1.85 * (p?.s || 1) + .62 * (b?.s || 1), reach = (p, b) => 1.85 * (p?.s || 1) + .95 * (b?.s || 1) + .9;
function tuck(items, fig = isFig()) {
  if (!items.some(i => i.t === 'ball')) return items; const P = items.filter(i => i.t === 'p');
  return items.map(b => { if (b.t !== 'ball') return b; let p = null, m = 0; for (const q of P) { const d = Math.hypot(q.x - b.x, q.z - b.z) - reach(q, b); if (d < m) { m = d; p = q; } } if (!p) return b; const g = gap(p, b, fig), d = Math.hypot(p.x - b.x, p.z - b.z), a = d < .05 ? (p.tm === 'b' ? 1.57 : -1.57) : Math.atan2(b.z - p.z, b.x - p.x); return { ...b, x: p.x + Math.cos(a) * g, z: p.z + Math.sin(a) * g }; });
}
// Savunma zekası: baskı, kademe, tehlikeye göre markaj, hat düzeni, pas uçarken kayma. Ok çizilen oyuncuya dokunmaz.
const DST = { denge: { lim: 20, push: 0, two: 0, tight: 1 }, baski: { lim: 40, push: -7, two: 1, tight: .75 }, blok: { lim: 9, push: 7, two: 0, tight: .9 } };
const vD = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), vU = (x, z) => { const d = Math.hypot(x, z) || 1; return [x / d, z / d]; }, vC = (v, m) => Math.max(-m, Math.min(m, v));
// Savunanın kararı: her an kim basar, kim kademeye girer, kim kimi tutar. Oynatma ve serbest oyun aynı aklı kullanır.
function mind(P, FB, full, sep, b0, Z, live) {
  const D2 = vD, un = vU, cl = vC, T = { a: P.filter(i => i.tm === 'a'), b: P.filter(i => i.tm === 'b') }, A0 = Object.fromEntries(P.map(i => [i.id, [i.x, i.z]])), goal = tm => [0, tm === 'b' ? FB.z0 : FB.z1];
  const line = {}; for (const tm of ['a', 'b']) { const g = goal(tm)[1], L = T[tm].filter(i => !i.gk).sort((x, y) => Math.abs(x.z - g) - Math.abs(y.z - g)); line[tm] = L.length > 5 ? L.filter(i => Math.abs(i.z - L[0].z) < 8).slice(0, 5).map(i => i.id) : []; }
  let prs = null, prT = -9, mark = {}, markT = {}, soft = {}, lastT = null; const M = { goal, A0, T, get prs() { return prs; }, set style(v) { Z = v; } };
  M.step = (dm, c, loc, F, fixed, now) => {
    const Y = T[dm === 'a' ? 'b' : 'a'].filter(i => !i.gk), g = goal(dm), all = T[dm].filter(i => !i.gk), small = all.length <= 4 && !T[dm].some(i => i.gk), mid = Y.reduce((a, i) => { const q = loc(i); return [a[0] + q[0] / Y.length, a[1] + q[1] / Y.length]; }, [0, 0]), core = small ? mid : g, uG = un(core[0] - c[0], core[1] - c[1]), dG = D2(c, g), inn = small ? 0 : -Math.sign(c[0]) * Math.min(1, Math.abs(c[0]) / 12), ramp = Math.min(1, now / .8);
    // baskıcı: en yakın, topla kale arasında olan önceliklidir; oklu bir savunmacı zaten baskıdaysa ikinci kişi gitmez
    const cost = i => { const q = loc(i), back = (q[0] - c[0]) * uG[0] + (q[1] - c[1]) * uG[1]; return D2(q, c) + (back < -1 ? 3 : 0) - (prs === i.id ? 2.5 : 0); }, busy = all.some(i => fixed(i) && D2(loc(i), c) < 5), O = [...F].sort((x, y) => cost(x) - cost(y)); let pr = !busy && O[0] && cost(O[0]) < Math.max(Z.lim, dG < 26 ? 16 : 0) ? O.shift() : null; if ((pr?.id || null) !== prs) prT = now; prs = pr?.id || null; const pr2 = Z.two && pr && O[0] && cost(O[0]) < 13 ? O.shift() : null, cov = !small && O.length && all.length > 3 ? O.filter(i => D2(loc(i), c) < 16).sort((x, y) => D2(loc(x), [c[0] + uG[0] * 8, c[1] + uG[1] * 8]) - D2(loc(y), [c[0] + uG[0] * 8, c[1] + uG[1] * 8]))[0] : null;
    const tg = {}, sp = {}, zone = i => { const h = A0[i.id], z = h[1] + cl((c[1] - b0[1]) * (live ? .62 : .36), live ? 38 : 10) + (g[1] > h[1] ? 1 : -1) * (all.length > 5 ? Z.push * ramp : 0); return [h[0] + cl((c[0] - b0[0]) * .42, 11), live ? Math.max(FB.z0 + 7, Math.min(FB.z1 - 7, z)) : z]; };
    for (const i of F) { tg[i.id] = zone(i); sp[i.id] = 6.8; }
    if (small) { // dar alan: baskı dışındakiler en açık pas yolunu keser
      const R = Y.filter(i => D2(loc(i), c) > 3).sort((x, y) => D2(loc(x), mid) - D2(loc(y), mid)); F.filter(i => i !== pr && i !== pr2).forEach((i, n) => { const m = R[n]; if (!m) return; const q = loc(m), u = un(q[0] - c[0], q[1] - c[1]), h = Math.min(D2(q, c) * .55, 7), z = tg[i.id]; tg[i.id] = [(c[0] + u[0] * h) * .6 + z[0] * .4, (c[1] + u[1] * h) * .6 + z[1] * .4]; });
    } else { // markaj: kaleye en yakın rakipten başlayarak en uygun boş savunmacı
      const pool = new Set(F.filter(i => i !== pr && i !== pr2 && i !== cov)), nw = {}, tight = new Set(), held = all.filter(fixed).map(loc);
      for (const m of [...Y].sort((x, y) => D2(loc(x), g) - D2(loc(y), g))) { const q = loc(m), dg = D2(q, g); if (D2(q, c) < 3 || held.some(h => D2(h, q) < 3.4)) continue; const hot = dg < 34, lim = hot ? 15 : full ? 9 : 6.5; let w = null, bd = lim; for (const i of pool) { const z = tg[i.id], d = Math.min(D2(z, q), D2(loc(i), q) + 1) - (mark[i.id] === m.id ? (now - markT[i.id] < 1 ? 6 : 3.5) : 0); if (d < bd) { bd = d; w = i; } } if (!w) continue; pool.delete(w); nw[w.id] = m.id; if (mark[w.id] !== m.id) markT[w.id] = now; if (hot) tight.add(w.id);
        const a = un(g[0] - q[0], g[1] - q[1]), e = un(c[0] - q[0], c[1] - q[1]), off = Math.max(sep * .85, (dg < 20 ? 2 : dg < 36 ? 2.6 : 4) * Z.tight), h = hot ? .96 : .7, z = tg[w.id]; tg[w.id] = [z[0] + (q[0] + a[0] * off + e[0] * off * .5 - z[0]) * h, z[1] + (q[1] + a[1] * off + e[1] * off * .5 - z[1]) * h]; sp[w.id] = hot ? 9.8 : 8.2; } mark = nw;
      if (cov && !tight.has(cov.id)) { const z = tg[cov.id], q = [c[0] + uG[0] * (sep + 5) + inn * 2, c[1] + uG[1] * (sep + 5)]; tg[cov.id] = [z[0] * .3 + q[0] * .7, z[1] * .3 + q[1] * .7]; sp[cov.id] = 8.6; }
      const BL = line[dm].filter(id => tg[id] && id !== prs && id !== pr2?.id); if (BL.length > 1) { const m = BL.reduce((a, id) => a + tg[id][1], 0) / BL.length, h = dG > 26 ? .65 : .25; for (const id of BL) if (!tight.has(id)) tg[id][1] += (m - tg[id][1]) * h; }
    }
    if (pr) { const q = [c[0] + uG[0] * (sep + .3) + inn * .9, c[1] + uG[1] * (sep + .3)], h0 = A0[pr.id], w = Math.hypot(q[0] - h0[0], q[1] - h0[1]), mx = live ? 99 : full ? 17 : 10, h = w > mx ? mx / w : 1; tg[pr.id] = [h0[0] + (q[0] - h0[0]) * h, h0[1] + (q[1] - h0[1]) * h]; sp[pr.id] = 10.9; }
    if (pr2) { tg[pr2.id] = [c[0] - uG[1] * (sep + 1) * (loc(pr2)[0] < c[0] ? -1 : 1) * Math.sign(-uG[1] || 1), c[1] + uG[1] * 1.5]; sp[pr2.id] = 10; }
    const el = lastT == null ? 0 : Math.max(0, now - lastT), k = 1 - Math.exp(-el / .05); lastT = now;
    for (const i of F) { const q = tg[i.id], o = soft[i.id]; if (o && i.id !== prs) tg[i.id] = [o[0] + (q[0] - o[0]) * k, o[1] + (q[1] - o[1]) * k]; soft[i.id] = tg[i.id]; }
    return { tg, sp };
  }; return M;
}
// Topsuz hücum: ceza sahasını doldur, çizgide bekle, boş pas açısı bul. at0 oyuncunun yeri, cap ne kadar uzaklaşabileceği.
function roam(P, FB, full, b0) {
  const A0 = Object.fromEntries(P.map(i => [i.id, [i.x, i.z]])), mem = {}; let box = {};
  return (tm, c, hold, loc, F, now, cap, up = 0) => {
    const dir = tm === 'a' ? -1 : 1, gz = dir < 0 ? FB.z0 : FB.z1, O = P.filter(i => i.tm !== tm && i.tm !== 'c').map(loc), M = P.filter(i => i.tm === tm && !i.gk), tg = {}, sp = {}, off = O.length > 5 && full ? O.map(o => o[1] * dir).sort((a, b) => b - a)[1] : 1e9, lim = Math.max(off, c[1] * dir, 0) - .7, adv = [...F].sort((x, y) => A0[y.id][1] * dir - A0[x.id][1] * dir), dG = Math.abs(gz - c[1]), sx = Math.sign(c[0]) || 1, used = {};
    // top kanatta ve kaleye yakınken üç koşu: ön direk, arka direk, geri çıkarma
    if (dG < 32 && Math.abs(c[0]) > 12) { const L = adv.filter(i => cap(i) > 12 || vD(A0[i.id], [0, gz - dir * 8]) < cap(i) + 4).slice(0, 5), S = [[sx * 3.4, gz - dir * 5.5], [-sx * 5, gz - dir * 7], [sx * 1.5, gz - dir * 15]]; if (L.length > 1) for (const [k, q] of S.entries()) { let w = null, m = 26; for (const i of L) if (!used[i.id]) { const d = vD(loc(i), q) - (box[i.id] === k ? 5 : 0); if (d < m) { m = d; w = i; } } if (w) { used[w.id] = 1; box[w.id] = k; tg[w.id] = [q[0], full ? Math.min(q[1] * dir, Math.max(lim, c[1] * dir - .5)) * dir : q[1]]; sp[w.id] = 9.4; } } } else box = {};
    adv.forEach((i, n) => {
      if (used[i.id]) return; const h = A0[i.id], cur = loc(i), m = mem[i.id] ||= { t: -1, n: n * .07 }; const w = cap(i), z0 = [h[0] + vC((c[0] - b0[0]) * .22, 8), h[1] + vC((c[1] - b0[1]) * .72, 46) + dir * up * (n < 5 ? 1 : .6)];
      if (now >= m.t) { m.t = now + .45 + m.n % .2; let best = -1e9, bp = cur; const C = [z0, m.p || cur, cur]; for (let k = 0; k < 10; k++) for (const r of [3.6, 7.5]) C.push([z0[0] + Math.cos(k * .628) * r, z0[1] + Math.sin(k * .628) * r]);
        const mates = M.filter(q => q !== i).map(q => mem[q.id]?.p && F.includes(q) ? mem[q.id].p : loc(q));
        for (let q of C) { q = [Math.max(-FB.x + 1.2, Math.min(FB.x - 1.2, q[0])), Math.max(FB.z0 + 1.5, Math.min(FB.z1 - 1.5, q[1]))]; if (q[1] * dir > lim && full) q[1] = lim * dir; const u = vD(q, h); if (u > w) q = [h[0] + (q[0] - h[0]) * w / u, h[1] + (q[1] - h[1]) * w / u];
          const d = vD(q, c); let open = 8, lane = 3; for (const o of O) { open = Math.min(open, vD(o, q)); for (const e of [.25, .45, .65, .85, 1]) { const a = Math.hypot(o[0] - c[0] - (q[0] - c[0]) * e, o[1] - c[1] - (q[1] - c[1]) * e) - 1 - d * e / 17 * 6.5; if (a < lane) lane = a; } }
          let v = open + Math.max(-2, lane) * 1.35 + (q[1] - z0[1]) * dir * (up && n < 2 ? .5 : .14) - Math.max(0, 8 - d) * .9 - Math.max(0, d - 32) * .12 - vD(cur, q) * .13 - vD(z0, q) * .1; for (const o of mates) v -= Math.max(0, 9 - vD(o, q)) * .7; if (m.p && vD(q, m.p) < .5) v += 1.3; if (v > best) { best = v; bp = q; } }
        m.p = bp; }
      tg[i.id] = m.p; sp[i.id] = vD(cur, m.p) > 5 ? 8.4 : 6.2; });
    return { tg, sp };
  };
}
// Kaleci nerede durur: topla kalenin ortası arasında, uzak topta önde, yakında açıyı daraltarak
function keepAt(c, g) { const u = vU(c[0] - g[0], c[1] - g[1]), d = vD(c, g), r = d < 18 ? Math.max(1.2, Math.min(3.6, d * .3)) : 2.6 + Math.min(8, (d - 18) * .16); return [g[0] + vC(u[0] * Math.min(r, 4.2), 3), g[1] + u[1] * Math.max(1, r)]; }
function defend(A, state, dur, segs, G, fig, fld, ev, style, atk, back, v0) {
  const ball = A.items.find(i => i.t === 'ball' && segs[i.id]); if (!ball) return {}; const f = FIELDS[fld?.type] || FIELDS.tam, FB = bounds(f), full = f.l > 60, Z = DST[style] || DST.denge, P = A.items.filter(i => i.t === 'p'), T = { a: P.filter(i => i.tm === 'a'), b: P.filter(i => i.tm === 'b') }; if (!T.a.length || !T.b.length) return {};
  const free = P.filter(i => i.tm !== 'c' && !segs[i.id] && !G.some(g => USE[g.k].st && Math.hypot(g.x - i.x, g.z - i.z) < 4)); if (!free.length) return {};
  const N = Math.ceil(dur / .1), dt = dur / N, out = {}, S = {}, sep = Math.max(...P.map(i => i.s || 1)) * (fig ? 1.7 : 3.3), at0 = Object.fromEntries(state(0).items.map(i => [i.id, i])), cl = (v, m) => Math.max(-m, Math.min(m, v)), un = vU, D2 = vD;
  for (const i of free) { { const v = v0?.[i.id] || [0, 0]; S[i.id] = { x: i.x, z: i.z, vx: v[0], vz: v[1], c: 0, r: null }; } out[i.id] = [[i.x, i.z, 0, null, 0]]; }
  const tied = new Set(ev.flatMap(e => [e.by, e.to]).filter(Boolean)), rm = atk ? roam(P, FB, full, [at0[ball.id].x, at0[ball.id].z]) : null, M = mind(P, FB, full, sep, [at0[ball.id].x, at0[ball.id].z], Z);
  let poss = null, c0 = null; const b0 = [at0[ball.id].x, at0[ball.id].z];
  for (let k = 1; k <= N; k++) {
    const now = k * dt, I = Object.fromEntries(state(now).items.map(i => [i.id, i])), b = I[ball.id], B2 = [b.x, b.z], loc = i => { const q = S[i.id] || I[i.id]; return [q.x, q.z]; }; let nd = 3.8, ow = null;
    for (const i of P) { const d = D2(loc(i), B2); if (d < nd && (b.y || 0) < 2 && (!i.gk || ev.some(e => e.by === i.id))) { nd = d; ow = i; } }
    const le = ev.reduce((a, e) => e.t <= now && (!a || e.t >= a.t) ? e : a, null), loose = le?.k === 'shot', fly = le && !loose && now < le.t + le.d, by = le && P.find(i => i.id === le.by); if (loose || fly) ow = null;
    if (ow && ow.tm !== 'c' && !(S[ow.id] && poss && ow.tm !== poss)) poss = ow.tm; if ((fly || loose) && by && by.tm !== 'c') poss = by.tm; if (!poss) continue;
    // savunan, topun gideceği yeri vuruştan kısa süre sonra okur
    const aim = fly && now > le.t + .2 ? le.e : B2; c0 = c0 ? [c0[0] + (aim[0] - c0[0]) * .45, c0[1] + (aim[1] - c0[1]) * .45] : aim; const c = c0, dm = poss === 'a' ? 'b' : 'a', g = M.goal(dm), Df = free.filter(i => i.tm !== poss), { tg, sp } = M.step(dm, c, loc, Df.filter(i => !i.gk), i => !!segs[i.id], now);
    let D = Df; if (rm && !loose) { const U = free.filter(i => i.tm === poss && !i.gk && !tied.has(i.id)), en = back ? Math.sin(Math.PI * Math.min(1, now / dur)) * 1.15 : Math.min(1, now / 1.2), Q = rm(poss, c, ow?.id, loc, U, now, () => (back ? 3.6 : 8) * Math.min(1, en) + .01); for (const i of U) { tg[i.id] = Q.tg[i.id]; sp[i.id] = Q.sp[i.id] * .82; if (back && tg[i.id]) { const h = [i.x, i.z], q = tg[i.id], f = Math.min(1, en); tg[i.id] = [h[0] + (q[0] - h[0]) * f, h[1] + (q[1] - h[1]) * f]; } } D = [...Df, ...U]; }
    const near = fly ? [B2, le.e] : null;
    for (const i of D) {
      const q = S[i.id]; let [tx, tz] = tg[i.id] || [i.x, i.z];
      if (i.gk) { const n = keepAt(c, g), m = Math.min(1, now / .9), w = D2(n, [i.x, i.z]), h = w > 5 ? 5 / w : 1; tx = i.x + (n[0] - i.x) * h * m; tz = i.z + (n[1] - i.z) * h * m; }
      else if (near && i.tm === dm) { const [p0, p1] = near, L = D2(p0, p1) || 1, u = [(p1[0] - p0[0]) / L, (p1[1] - p0[1]) / L], h = (q.x - p0[0]) * u[0] + (q.z - p0[1]) * u[1], v = (q.x - p0[0]) * -u[1] + (q.z - p0[1]) * u[0]; if (h > 0 && h < L - 2 && Math.abs(v) < 1.9) { const e = (v < 0 ? -1 : 1) * 2.1 - v; tx = q.x - u[1] * e; tz = q.z + u[0] * e; sp[i.id] = 9; } } // çizilen pas engellenmez, bir adım geç kalınır
      if (loose || Math.hypot(tx - q.x, tz - q.z) < .4) { tx = q.x; tz = q.z; }
      const mx = i.gk ? 5 : sp[i.id]; let wx = (tx - q.x) * 2.3, wz = (tz - q.z) * 2.3; const w = Math.hypot(wx, wz); if (w > mx) { wx *= mx / w; wz *= mx / w; } { let ax = (wx - q.vx) * .6, az = (wz - q.vz) * .6; const a = Math.hypot(ax, az), am = (i.gk ? 1.6 : i.id === M.prs ? 3.5 : 1.7) * Math.min(1, .35 + now * 1.3); if (a > am) { ax *= am / a; az *= am / a; } q.vx += ax; q.vz += az; } // ivme sınırlı: oyuncu önce yavaşlar, sonra döner
      let nx = q.x + q.vx * dt, nz = q.z + q.vz * dt;
      for (const o of P) if (o.id !== i.id) { const r = S[o.id] || I[o.id], dx = nx - r.x, dz = nz - r.z, d = Math.hypot(dx, dz) || .01, was = Math.hypot(i.x - at0[o.id].x, i.z - at0[o.id].z), min = Math.min(i.gk ? 2 : sep, was); if (d < min) { const h = q.vx * dx / d + q.vz * dz / d; if (h < 0) { q.vx -= dx / d * h; q.vz -= dz / d * h; } nx += dx / d * (min - d) * .5; nz += dz / d * (min - d) * .5; } }
      { const w = Math.hypot(nx - q.x, nz - q.z), m = 11 * dt; if (w > m) { nx = q.x + (nx - q.x) * m / w; nz = q.z + (nz - q.z) * m / w; } }
      nx = Math.max(-FB.x + .5, Math.min(FB.x - .5, nx)); nz = Math.max(FB.z0 + .5, Math.min(FB.z1 - .5, nz)); const sx = nx - q.x, sz = nz - q.z, v = Math.hypot(sx, sz) / dt, want = v > 5.2 ? Math.atan2(sz, sx) : Math.atan2(b.z - nz, b.x - nx); q.r = q.r == null ? want : turn(q.r, want, .35); q.c += v * dt; q.x = nx; q.z = nz; q.v = v;
    }
    for (const i of free) { const q = S[i.id]; out[i.id][k] = [q.x, q.z, q.c, q.r, q.v || 0]; if (!D.includes(i)) q.v = 0; }
  }
  for (const i of free) { const t = out[i.id]; for (let k = 1; k <= N; k++) t[k] ||= t[k - 1]; if (t[N][2] < .4) delete out[i.id]; } out.dt = dt; return out;
}
function compile(A, B, fld, op) {
  const B0 = [A.items, A.lines, B && B.items], O = { ...cam.opt?.(), ...op }, fig = !!O.fig, spawn = {}, bend = {}, edge = {}, marks = [], ev = [], own = {}, bands = {}, react = {}, res = {}, stat = {}; let users = {}, ns = 0, dur = 0; A = { ...A, items: [...tuck(A.items, fig)] }; if (B) B = { ...B, items: tuck(B.items, fig) };
  const pos = {}, endR = {}, segs = {}, L = [], kicks = {}, recv = {}, last = {}, fx = [], push = (id, s) => (segs[id] ||= []).push(s); const pos0 = {}; A.items.forEach(i => { pos[i.id] = pos0[i.id] = [i.x, i.z]; });
  const pl = A.items.filter(i => i.t === 'p'), bl = A.items.filter(i => i.t === 'ball'), G = A.items.filter(usable), med = G.filter(i => i.k === 'medball'), used = new Set(), idle = [], f = FIELDS[fld?.type] || FIELDS.tam, FB = bounds(f);
  const close = (set, p, r) => { let b, m = r; for (const i of set) { const d = Math.hypot(pos[i.id][0] - p[0], pos[i.id][1] - p[1]); if (d < m) { m = d; b = i; } } return b; };
  const mv = A.lines.filter(l => SPEED[l.k]), steps = [...new Set(mv.map(l => l.n || 0))].sort((a, b) => a - b); let t = 0;
  const fresh = p => { const b = close(G.filter(i => USE[i.k].src), p, 4.8); if (!b || close(bl, p, 3.4)) return null; const v = { id: 'yb' + bl.length + b.id, t: 'ball', x: b.x, z: b.z, s: 1 }; A.items.push(v); bl.push(v); pos[v.id] = [b.x, b.z]; spawn[v.id] = t; fx.push({ id: b.id, k: 'hit', t }); return v; };
  for (const s of steps) {
    marks.push(t); const g = mv.filter(l => (l.n || 0) === s).map(l => { const P = path(l), run = l.k === 'run' || l.k === 'drib'; return { l, P, run, who: run ? close(pl, P[0], 5) || close(G.filter(i => i.k === 'mwall'), P[0], 4.5) : null, ball: l.k === 'run' ? null : fresh(P[0]) || close(bl, P[0], 6) || (run ? null : close(med, P[0], 4.5)), by: run ? null : close(pl, P[0], 5) }; }), arr = {}, carry = {}; let end = 0;
    for (const o of g.sort((a, b) => b.run - a.run)) {
      const { l, who, ball } = o, id = who?.id || ball?.id; let P = o.P;
      if (o.run) {
        const join = who && Math.hypot(pos[id][0] - P[0][0], pos[id][1] - P[0][1]) > .05, q = route(join ? { ...l, cp: null, pts: [pos[id], ...P] } : l, A.items), bn = who && G.find(i => USE[i.k].st === 'band' && !used.has(i.id) && Math.hypot(pos[i.id][0] - pos[id][0], pos[i.id][1] - pos[id][1]) < 4.2), d = Math.max(.5, q.T / SPEED[l.k]) * (bn ? 1.5 : 1), t1 = t + d; if (bn) { used.add(bn.id); (bands[bn.id] = { id: who.id, t: t }); } L.push({ l, t0: t, t1, rp: q.P, q }); end = Math.max(end, d); if (l.k === 'drib' && !ball) idle.push(l.id); if (!id) continue; own[l.id] = [id]; if (who) arr[who.id] = d; if (l.k === 'drib' && ball) carry[ball.id] = d;
        push(id, { q, t0: t, t1, k: l.k }); const e = q.P[q.P.length - 1], a = along(q, .995).r; endR[id] = a;
        for (const h of q.hit) if (h.U.m === 'weave' || h.U.m === 'top' || h.U.m === 'gate') { let u = 0; while (u < 1 && along(q, pace(u)).d < q.s[h.bk] - 1) u += .02; fx.push({ id: h.i.id, k: h.U.m === 'gate' ? 'weave' : h.U.m, t: t + u * d, a: along(q, pace(u)).r }); }
        const tw = G.find(i => USE[i.k].tow && !used.has(i.id) && Math.hypot(pos[i.id][0] + Math.cos(i.r || 0) * USE[i.k].tow * (i.s || 1) - pos[id][0], pos[i.id][1] + Math.sin(i.r || 0) * USE[i.k].tow * (i.s || 1) - pos[id][1]) < 3.4);
        if (tw) { const T = USE[tw.k].tow * (tw.s || 1); used.add(tw.id); push(tw.id, { tow: id, q, T, t0: t, t1, k: tw.k }); endR[tw.id] = a; pos[tw.id] = [e[0] - Math.cos(a) * T, e[1] - Math.sin(a) * T]; }
        pos[id] = e; if (l.k === 'drib' && ball) { const D = gap(who, ball, fig); push(ball.id, { foll: id, D, from: pos[ball.id], h0: q.P[0], t0: t, t1 }); pos[ball.id] = [e[0] + Math.cos(a) * D, e[1] + Math.sin(a) * D]; }
        continue;
      }
      let d = Math.max(.45, plen(P) / SPEED[l.k]), e = P[P.length - 1]; const w = G.find(i => USE[i.k].wall && inBox(i, e, 1.7)), rc = l.k === 'pass' && !w && close(pl.filter(q => q !== o.by), e, 3.2), lp = ball && last[ball.id], hd = !!(lp?.air && lp.to === o.by?.id && lp.to && t - .15 - lp.t1 < .12 && (l.k === 'shot' || l.air)), long = l.air || l.k === 'shot' || plen(P) > 24, lead = !ball || hd || !o.by || carry[ball.id] ? 0 : !fig ? .16 : long ? .46 : .3, t0 = hd ? lp.t1 : t + Math.max(ball && carry[ball.id] || 0, rc && arr[rc.id] ? arr[rc.id] - d : 0, lead); if (!ball) idle.push(l.id); L.push({ l, t0, t1: t0 + d }); const pre = P[P.length - 2], inn = Math.atan2(e[1] - pre[1], e[0] - pre[0]); 
      own[l.id] = [o.by?.id, rc?.id].filter(Boolean); ev.push({ t: t0, id: l.id, by: o.by?.id, to: rc?.id, k: l.k, w: !!w, e, d });
      for (const m of G) if (USE[m.k].hop) for (let u = 0; u <= 1; u += .04) { const q = at(P, plen(P) * u); if (inBox(m, q, 1.2)) { fx.push({ id: m.id, k: 'hop', t: t0 + d * u - .22 }); break; } }
      if (id) {
        if (o.by) (kicks[o.by.id] ||= []).push({ t: t0, a: Math.atan2(P[Math.min(3, P.length - 1)][1] - P[0][1], P[Math.min(3, P.length - 1)][0] - P[0][0]), thr: ball.t === 'g', k: hd ? 'head' : l.k === 'shot' ? 'kick' : l.air ? 'cross' : long ? 'cross' : 'pass' }); if (ball.t === 'g') used.add(id);
        let air = l.air ? height(P) : ball.t === 'g' ? height(P) * .8 : 0; if (G.some(i => USE[i.k].net && Array.from({ length: 30 }, (_, k) => at(P, plen(P) * k / 29)).some(q => inBox(i, q, .3)))) air = Math.max(air, 3.6);
        
        if (w) e = [e[0] - Math.cos(inn) * .9, e[1] - Math.sin(inn) * .9]; else if (rc) { const c = pos[rc.id], a = Math.atan2(pre[1] - c[1], pre[0] - c[0]); const D = ball.t === 'ball' ? gap(rc, ball, fig) : 2.3; e = [c[0] + Math.cos(a) * D, c[1] + Math.sin(a) * D]; }
        { const by = o.by, c = by && pos[by.id], a = Math.atan2(P[Math.min(3, P.length - 1)][1] - P[0][1], P[Math.min(3, P.length - 1)][0] - P[0][0]), fr = by && ball.t === 'ball' && Math.hypot(c[0] - P[0][0], c[1] - P[0][1]) < reach(by, ball) + .4 ? [c[0] + Math.cos(a) * gap(by, ball, fig), c[1] + Math.sin(a) * gap(by, ball, fig)] : null; let R = P.slice(1, -1); if (fr) R = R.filter(q => Math.hypot(q[0] - c[0], q[1] - c[1]) > gap(by, ball, fig) + .4); if (spawn[id] === t && fr) pos[id] = fr; if (fr && lead && !spawn[id]) { const a0 = Math.atan2(pos[id][1] - c[1], pos[id][0] - c[0]), da = turn(0, a - a0, 1), G2 = gap(by, ball, fig); if (Math.abs(da) > .12) { push(id, { P: Array.from({ length: 9 }, (_, k) => [c[0] + Math.cos(a0 + da * k / 8) * G2, c[1] + Math.sin(a0 + da * k / 8) * G2]), t0: Math.max(t, t0 - lead), t1: t0 - .08, k: 'set' }); pos[id] = fr; } } P = [pos[id], ...(fr && Math.hypot(fr[0] - pos[id][0], fr[1] - pos[id][1]) > .3 ? [fr] : []), ...R, e]; } const goalIn = l.k === 'shot' && !rc && !w, hy = 2.6 * (rc?.s || 1), sg = { P, t0, t1: t0 + d, k: l.k, air, y0: hd ? lp.y : 0, y1: goalIn ? (air ? 1.5 : .7) : 0, dr: goalIn, rc: !!rc, hy: rc && air && ball.t === 'ball' ? hy : 0 }; push(id, sg); pos[id] = e; if (hd) lp.sg.y1 = lp.y; last[id] = { air: air && l.air, to: rc?.id, t1: t0 + d, y: sg.hy || hy, sg };
        if (rc && ball.t === 'ball') { (recv[rc.id] ||= []).push(sg); } if (hd && recv[o.by.id]) recv[o.by.id] = recv[o.by.id].filter(q => q !== lp.sg);
        if (w) {
          fx.push({ id: w.id, k: 'hit', t: t0 + d }); const n = [-Math.sin(w.r || 0), Math.cos(w.r || 0)], v = [Math.cos(inn), Math.sin(inn)], dt = v[0] * n[0] + v[1] * n[1], ra = Math.atan2(v[1] - 2 * dt * n[1], v[0] - 2 * dt * n[0]); let to = null, bs = .6;
          for (const q of pl) { const c = pos[q.id], D = Math.hypot(c[0] - e[0], c[1] - e[1]), g2 = Math.abs(turn(0, Math.atan2(c[1] - e[1], c[0] - e[0]) - ra, 1)); if (D < 32 && g2 < bs) { bs = g2; to = q; } } to ||= o.by; let z = [e[0] + Math.cos(ra) * 9, e[1] + Math.sin(ra) * 9];
          if (to) { const c = pos[to.id], a = Math.atan2(e[1] - c[1], e[0] - c[0]); const D = gap(to, ball, fig); z = [c[0] + Math.cos(a) * D, c[1] + Math.sin(a) * D]; } const d2 = Math.max(.4, Math.hypot(z[0] - e[0], z[1] - e[1]) / 21); push(id, { P: [e, z], t0: t0 + d, t1: t0 + d + d2, k: 'pass', air: USE[w.k].up ? 2.6 : 0 }); if (USE[w.k].up && to?.gk && !segs[to.id]) push(to.id, { dive: Math.sign(z[0] - pos[to.id][0]) || 1, dx: 0, t0: t0 + d + d2 * .4, t1: t0 + d + d2 }); pos[id] = z; d += d2;
        }
        const gl = G.find(i => USE[i.k].goal && inBox(i, e, 1.2)); if (gl) fx.push({ id: gl.id, k: 'net', t: t0 + d }); else if (l.k === 'shot' && fld?.type !== 'bos' && Math.abs(e[0]) < 4.4) for (const z of [0, 1]) if (Math.abs(e[1] - (z ? FB.z1 : FB.z0)) < 3 && (!z || f.l > 60)) fx.push({ field: z, k: 'net', t: t0 + d, x: e[0], y: air ? 1.5 : .7 });
        if (l.k === 'shot') { const kp = pl.find(i => i.gk && Math.hypot(pos[i.id][0] - e[0], pos[i.id][1] - e[1]) < 9); if (kp && kp !== o.by) {
          const g = [0, f.l > 60 && pos[kp.id][1] > 0 ? FB.z1 : FB.z0], n = keepAt(P[0], g), k0 = pos[kp.id], w0 = Math.hypot(n[0] - k0[0], n[1] - k0[1]), clear = (x, z) => pl.every(q => q === kp || Math.hypot(pos[q.id][0] - x, pos[q.id][1] - z) > 2.1), h0 = [1, .7, .4, 0].map(q => q * Math.min(1, Math.min(3, Math.max(.3, t0 - .05 - t) * 5.5) / (w0 || 1))).find(q => !q || clear(k0[0] + (n[0] - k0[0]) * q, k0[1] + (n[1] - k0[1]) * q)), still = segs[kp.id] || fld?.type === 'bos' || Math.abs(k0[0]) > 6; // vuruştan önce açıyı kapatır
          if (!still && w0 > .3) { const q = [k0[0] + (n[0] - k0[0]) * h0, k0[1] + (n[1] - k0[1]) * h0]; push(kp.id, { gs: 1, a: k0, b: q, t0: t, t1: Math.max(t + .3, t0 - .05), lk: P[0] }); pos[kp.id] = q; }
          const w = e[0] - pos[kp.id][0], sv = Math.abs(e[1] - g[1]) > .9 && Math.hypot(w, e[1] - pos[kp.id][1]) < 4.2, dx = [1, .8, .6, .4, .2, 0].map(q => q * (sv ? Math.sign(w) * Math.max(0, Math.abs(w) - 1.5 * (kp.s || 1)) : Math.sign(w) * Math.min(2.4, Math.abs(w) * .62))).find(q => !q || clear(pos[kp.id][0] + q, pos[kp.id][1])) || 0, hi = air ? 1 : 0;
          if (Math.abs(w) > (sv ? 1.3 : .6)) { push(kp.id, { dive: Math.sign(w), dx, hi, t0: t0 + d * .3, t1: t0 + d + .12 }); pos[kp.id] = [pos[kp.id][0] + dx, pos[kp.id][1]]; end = Math.max(end, d + t0 - t + .5); } else if (sv) (kicks[kp.id] ||= []).push({ t: t0 + d, a: Math.atan2(P[0][1] - pos[kp.id][1], P[0][0] - pos[kp.id][0]), k: 'catch' }); } }
      }
      end = Math.max(end, d + t0 - t);
    }
    t += end + (fig ? .15 : .04);
  }
  dur = t; if (O.react !== false && t > 0) { Object.assign(react, defend(A, q => state(q, true), t, segs, G, fig, fld, ev, O.dst, O.atk, !!B, O.v0)); for (const k in react) if (k !== 'dt') { const e = react[k][react[k].length - 1]; pos[k] = [e[0], e[1]]; } }
  let far = 0;
  if (B) A.items.forEach(i => { const b = B.items.find(q => q.id === i.id); if (b) { const d = [b.x - pos[i.id][0], b.z - pos[i.id][1]]; if (Math.hypot(...d) > .02) { res[i.id] = d; far = Math.max(far, Math.hypot(...d)); } } });
  // istasyonlar: yerinde duran oyuncu en yakın alete geçer
  for (const p of pl) { if (react[p.id] || segs[p.id] || res[p.id] || kicks[p.id]) continue; let b = null, m = 1e9; for (const i of G) { if (!USE[i.k].st || used.has(i.id) || segs[i.id] || res[i.id]) continue; const d = Math.hypot(i.x - p.x, i.z - p.z), e = Gear.ext(i.k); if (d < Math.max(e.x, e.z) * (i.s || 1) + 1.9 && d < m) { m = d; b = i; } } if (b) { stat[p.id] = b; used.add(b.id); } }
  ns = Object.keys(stat).length; dur = Math.max(t, far > .05 ? Math.min(2.6, Math.max(.75, far / 17)) : 0, B ? .5 : 0, ns ? 5.4 : 0); users = Object.fromEntries(Object.entries(stat).map(([p, g]) => [g.id, p]));
  // sahne sınırındaki hızlar
  for (const i of A.items) { const id = i.id, g = segs[id], d = res[id], R = react[id]; if (R) { const a = R[R.length - 2], b = R[R.length - 1], x = d ? 0 : 1; edge[id] = { a: { fix: 1, v: [0, 0] }, b: { fix: 1, v: [(b[0] - a[0]) / react.dt * x, (b[1] - a[1]) / react.dt * x] } }; } else if (g) { const f = g[0], l = g[g.length - 1], e = {}, dir = (q, k) => { const r = along(q, k).r, v = q.L / (g.find(s => s.q === q).t1 - g.find(s => s.q === q).t0); return [Math.cos(r) * v, Math.sin(r) * v]; }; if (i.t !== 'p' || d && Math.hypot(...d) > 1.5) continue; if (f.q && f.t0 < .02 && !kicks[id]?.some(k => k.t < .3)) e.a = { q: f.q, v: dir(f.q, .02) }; if (l.q && dur - l.t1 < .2) e.b = { q: l.q, v: dir(l.q, .98) }; edge[id] = e; } else if (d && !stat[id]) { const v = [d[0] / dur, d[1] / dur]; edge[id] = { a: { v }, b: { v } }; } }
  function state(tt, lite) {
    tt = Math.max(0, tt); const out = {}, e = dur ? ease(Math.min(1, tt / dur)) : 1, net = [0, 0], damp = q => tt > q.t ? Math.exp(-(tt - q.t) * 3.2) : 0;
    for (const q of fx) if (q.field != null) net[q.field] = damp(q) * Math.sin(Math.min(1, (tt - q.t) * 6) * 1.6) * .5;
    for (const pass of [0, 1, 2]) for (const i of A.items) {
      if ((i.t === 'p' ? 0 : i.t === 'ball' ? 2 : 1) !== pass) continue; const o = { ...i }, b = B?.items.find(q => q.id === i.id); let p = [i.x, i.z]; if (spawn[i.id] > tt - .001) o.s = .001;
      const R = react[i.id]; if (R) { const u = Math.min(R.length - 1.001, tt / react.dt), k = Math.floor(u), a = R[k], c = R[k + 1], m = u - k, v = (c[2] - a[2]) / react.dt; p = [a[0] + (c[0] - a[0]) * m, a[1] + (c[1] - a[1]) * m]; if (c[3] != null && tt < dur) o.r = a[3] == null ? c[3] : turn(a[3], c[3], m); if (v > .7 && tt < dur) { o.act = v > 5.2 ? 'run' : 'shuf'; o.ph = (a[2] + (c[2] - a[2]) * m) * (v > 5.2 ? 1.45 : 2.3); } }
      for (const s of segs[i.id] || []) {
        if (tt < s.t0) break; const u = Math.min(1, (tt - s.t0) / (s.t1 - s.t0)), live = u < 1;
        if (s.foll) { // her iki adımda bir dokunuş: top açılır, oyuncu yetişir, ayak değişir
          const h = out[s.foll], q = Math.min(1, u * 5), ph = (h.ph || 0) / Math.PI / 2, f = ph - Math.floor(ph), run = live && h.act !== 'feint', ot = run ? Math.sin(Math.PI * Math.pow(f, .7)) * .8 * Math.min(1, u * 6, (1 - u) * 6) : 0, sd = run ? Math.cos(Math.PI * ph) * .24 * (h.s || 1) * Math.min(1, (1 - u) * 6) : 0;
          let r = h.r0, D = s.D + ot, lat = sd; if (h.act === 'feint') { const w = h.w; if (h.mv === 'ruleta') r = h.r0 + (h.sd || 1) * Math.PI * 2 * sm(w); else lat = -(h.lt || 0) * (h.sd || 1) * (h.s || 1) * (h.mv === 'vucut' ? .9 : .5); }
          const g = [h.bx + Math.cos(r) * D - Math.sin(r) * lat, h.bz + Math.sin(r) * D + Math.cos(r) * lat]; { const w = [s.from[0] - s.h0[0] + h.bx, s.from[1] - s.h0[1] + h.bz]; p = [w[0] + (g[0] - w[0]) * q, w[1] + (g[1] - w[1]) * q]; } o.y = 0; continue; }
        if (s.tow) { const z = along(s.q, pc(s.q, u)), k = Math.min(1, z.d / 2.5), bk = z.d > s.T ? at(s.q.P, z.d - s.T, s.q.s) : [s.q.P[0][0] - Math.cos(s.q.r0 ??= along(s.q, .01).r) * (s.T - z.d), s.q.P[0][1] - Math.sin(s.q.r0) * (s.T - z.d)], a = Math.atan2(z.p[1] - bk[1], z.p[0] - bk[0]), g = [z.p[0] - Math.cos(a) * s.T, z.p[1] - Math.sin(a) * s.T]; p = [i.x + (g[0] - i.x) * k, i.z + (g[1] - i.z) * k]; o.r = turn(i.r || 0, a, k); if (live && s.k === 'chute') { o.y = .25 * k; o.sc = [1, 1 + .1 * Math.sin(tt * 17) * k, 1 + .1 * Math.cos(tt * 14) * k]; } continue; }
        if (s.gs) { const k = sm(u), v = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]); p = [s.a[0] + (s.b[0] - s.a[0]) * k, s.a[1] + (s.b[1] - s.a[1]) * k]; o.r = Math.atan2(s.lk[1] - p[1], s.lk[0] - p[0]); if (live) { o.act = 'shuf'; o.ph = v * k * 2.6; } continue; }
        if (s.dive) { o.hi = s.hi; const k = sm(u), bk = Math.max(0, Math.min(1, (tt - s.t1 - .7) / .6)); p = [p[0] + s.dx * k, p[1]]; if (bk < 1) { o.act = 'dive'; o.w = k * (1 - bk); o.bk = bk; o.dv = s.dive; { const up = f.l <= 60 || i.z < 0; o.r = up ? Math.PI / 2 : -Math.PI / 2; o.ds = up ? -1 : 1; } o.y = live ? Math.sin(Math.PI * u) * .7 : 0; } continue; }
        if (s.q && i.t === 'g') { p = along(s.q, pc(s.q, u)).p; continue; }
        if (s.q) { const z = along(s.q, pc(s.q, u)), slow = s.q.hit.length && z.act === 'lad' ? 5.2 : 1.45; p = z.p; o.y = z.y; { const m = at(s.q.P, z.d - .6, s.q.s), h = at(s.q.P, z.d + .6, s.q.s); o.r0 = o.r = Math.atan2(h[1] - m[1], h[0] - m[0]); } if (live) { o.act = z.act || 'run'; o.ph = z.d * slow; o.w = z.act === 'jump' && z.w ? 1 : z.w; o.dr = s.k === 'drib'; if (o.act === 'feint') { o.mv = s.q.mv; o.sd = Math.round(s.q.P[0][0]) & 1 ? 1 : -1; } } else if (z.y > .3) o.act = 'squat'; continue; }
        if (s.k === 'set') { p = at(s.P, plen(s.P) * sm(u)); o.y = 0; continue; } const len = plen(s.P), v = s.k === 'pass' || s.k === 'shot' ? (s.air ? u : 1 - Math.pow(1 - u, 1.5)) : ease(u); p = at(s.P, len * v); o.y = (s.air ? Math.sin(Math.PI * u) * s.air : 0) + (s.y0 || 0) * (1 - u) + (s.y1 || 0) * u; if (!live) { const q = tt - s.t1; if (s.dr) o.y = Math.max(0, s.y1 * (1 - (q / .34) ** 2)); else if (s.air && !s.y1) { const k = q / .5; o.y = k < 1 ? .75 * Math.abs(Math.sin(k * Math.PI * 2)) * (1 - k) : 0; } } else if (i.t === 'ball') { const q = len * v; o.tr = [at(s.P, Math.max(0, q - (s.k === 'shot' ? 5 : 3))), p, o.y]; } if (i.t === 'g' && i.k === 'medball' && u < 1) o.rz = -u * 9;
      }
      const go = o.act === 'run' || o.act === 'jump' || o.act === 'lad' || o.act === 'dive' || o.act === 'feint', ps = i.s || 1;
      if (o.act === 'feint' && o.mv) { const w = o.w, n = [-Math.sin(o.r0), Math.cos(o.r0)], sd = o.sd || 1; if (o.mv === 'ruleta') { o.r = o.r0 + sd * Math.PI * 2 * sm(w); o.ph = w * 7; } else { const v = o.mv === 'makas' ? Math.sin(w * Math.PI * 3) * .42 * Math.sin(Math.PI * w) : Math.sin(w * Math.PI * 2) * .7 * (w < .5 ? .75 : 1); o.lt = v; p = [p[0] + n[0] * v * ps * sd, p[1] + n[1] * v * ps * sd]; } }
      for (const q of fig && recv[i.id] || []) { const w = (tt - q.t1 + .3) / .72; if (w > 0 && w < 1 && !go) { const B2 = q.P[q.P.length - 1], A2 = q.P[Math.max(0, q.P.length - 2)]; o.act = i.gk ? (q.air ? 'claim' : 'catch') : 'trap'; o.w = w; o.hi = !!q.air; o.r = Math.atan2(A2[1] - B2[1], A2[0] - B2[0]); const g = -Math.sin(Math.PI * w) * .22 * ps; p = [p[0] + Math.cos(o.r) * g, p[1] + Math.sin(o.r) * g]; } }
      for (const k of kicks[i.id] || []) { // hazırlık, temas, devam hareketi
        const [pre, post] = WIN(fig, k.k), q = tt - k.t, w = q < 0 ? .5 + q / pre * .5 : .5 + q / post * .5; if (w <= 0 || w >= 1 || (go && q < -.12)) continue; o.r = k.a;
        if (k.thr) { o.act = 'slam'; o.w = w < .35 ? w / .35 : 1 - (w - .35) / .65; continue; } o.act = k.k; o.w = w; if (k.k === 'catch') continue; if (k.k === 'head') { o.y = (o.y || 0) + Math.sin(Math.PI * Math.min(1, w * 1.02)) * 1.15 * ps; continue; }
        const m = !fig ? .3 : k.k === 'pass' ? .3 : k.k === 'cross' ? .75 : .9, g = (w < .5 ? -Math.sin(Math.PI * w * 2) * m : Math.sin(Math.PI * (w - .5) * 2) * m * .55) * ps; if (!go) p = [p[0] + Math.cos(k.a) * g, p[1] + Math.sin(k.a) * g];
      }
      if (i.gk && !o.act && dur && tt < dur && bl.length) { const b = bl.reduce((m, q) => pos0[q.id] ? Math.min(m, Math.hypot(pos0[q.id][0] - i.x, pos0[q.id][1] - i.z)) : m, 99); if (b < 38) { o.act = 'ready'; o.ph = tt * 5; } }
      const g = stat[i.id]; // istasyon
      if (g) {
        const en = Math.max(0, Math.min(1, tt / .5, (dur - tt) / .5)), n = sm(en), c = (tt - .5), kd = USE[g.k].st, gs = g.s || 1, a = Math.atan2(g.z - i.z, g.x - i.x) || 0, cy = q => (1 - Math.cos(c / q * 2 * Math.PI)) / 2; o.r = a;
        const to = (x, z) => { p = [i.x + (x - i.x) * n, i.z + (z - i.z) * n]; };
        if (en <= 0) { } else if (kd === 'lift' || kd === 'slam') { const D = kd === 'lift' ? 1.7 : 2; to(g.x - Math.cos(a) * D, g.z - Math.sin(a) * D); if (en === 1) { o.act = kd; o.w = kd === 'lift' ? cy(1.5) : Math.pow(cy(1.6), .6); } }
        else if (kd === 'stand') { to(g.x, g.z); o.y = USE[g.k].h * gs * n + Math.sin(Math.PI * n) * .9; o.act = n < .98 ? 'jump' : 'squat'; o.w = cy(2.1) * .9; }
        else if (kd === 'mat') { to(g.x, g.z); o.y = .18 * gs * n; o.r = turn(g.r || 0, Math.PI, 0); if (n > .98) { o.act = 'situp'; o.w = cy(1.5); } else o.act = 'run', o.ph = tt * 12; }
        else if (kd === 'band') { const q = 2.4, k = c > 0 ? cy(q) : 0, D = 2.2 + 3.6 * k; to(g.x - Math.cos(a) * D, g.z - Math.sin(a) * D); o.r = a + Math.PI; o.act = 'run'; o.ph = tt * 7; o.pull = 1; }
        else { const q = 1.5, ph = Math.max(0, c) % q / q, on = kd === 'box', D = on ? Gear.ext('box').x * gs + 1.7 : 0, far0 = [g.x - Math.cos(a) * D, g.z - Math.sin(a) * D], k = on ? (ph < .28 ? sm(ph / .28) : ph < .6 ? 1 : ph < .88 ? 1 - sm((ph - .6) / .28) : 0) : 0; to(far0[0] + (g.x - far0[0]) * k, far0[1] + (g.z - far0[1]) * k);
          if (en === 1) { if (on) { const air = k > 0 && k < 1; o.y = USE.box.h * gs * k + (air ? Math.sin(Math.PI * k) * 1.1 : 0); o.act = air ? 'jump' : 'squat'; o.w = air ? 0 : .35; } else { const h = c / .55 % 1; o.y = 4 * h * (1 - h) * 1.1; o.act = o.y > .15 ? 'jump' : 'squat'; o.w = .3; } } }
      }
      if (i.k === 'band') { const q = bands[i.id] && tt >= bands[i.id].t ? out[bands[i.id].id] : out[users[i.id]]; if (q) o.lk = [q.bx, q.bz, q.s || 1, q.y || 0]; }
      const by = users[i.id] && out[users[i.id]]; // aletin tepkisi
      if (by) { const kd = USE[i.k].st, fwd = [Math.cos(by.r), Math.sin(by.r)]; if (by.act === 'lift' || by.act === 'slam') { const rch = by.act === 'lift' ? 1 : .55 + .5 * Math.sin(Math.min(1, by.w) * Math.PI), k = Math.min(1, (tt - .5) * 4, (dur - .5 - tt) * 4); p = [i.x + (by.bx + fwd[0] * rch - i.x) * k, i.z + (by.bz + fwd[1] * rch - i.z) * k]; o.y = k * (by.act === 'lift' ? 1.05 + 1.25 * by.w : 3.2 * by.w); if (by.act === 'lift') o.r = by.r + Math.PI / 2; } else if (kd === 'stand' && by.act === 'squat') { o.rz = Math.sin(tt * 5) * .09; o.rx = Math.cos(tt * 4) * .07; } }
      for (const q of fx) if (q.id === i.id) { const m = damp(q), w = (tt - q.t) * 13; if (!m) continue; if (q.k === 'weave') { if (i.k !== 'cone') { const lr = q.a - (o.r || 0), A = (i.k === 'dummy' ? .2 : .32) * m * Math.sin(w); o.rz = -A * Math.cos(lr); o.rx = A * Math.sin(lr); } } else if (q.k === 'top') { if (i.k !== 'box') { o.rz = .13 * m * Math.sin(w); o.rx = .08 * m * Math.cos(w); } } else if (q.k === 'hop') { const u = (tt - q.t) / .55; if (u > 0 && u < 1) o.y = 4 * u * (1 - u) * 1.5; } else if (q.k === 'hit') o.rx = .12 * m * Math.sin(w * 1.5); else o.sc = [1, 1 - .06 * m * Math.sin(w * .5), 1 + .5 * m * Math.sin(Math.min(1, (tt - q.t) * 6) * 1.6)]; }
      o.bx = p[0]; o.bz = p[1]; const d = res[i.id]; { const m = bend[i.id], u = dur ? Math.min(1, tt / dur) : 1, f = k => m ? her(u, 0, 0) * d[k] + m[0][k] * (u - 1) * (u - 1) * u + m[1][k] * u * u * (u - 1) : d[k] * e; o.x = p[0] + (d ? f(0) : 0); o.z = p[1] + (d ? f(1) : 0); }
      if (d && i.t === 'p' && !o.act && e > .02 && e < .98 && Math.hypot(...d) > .5) { o.act = 'run'; o.ph = Math.hypot(...d) * e * 1.45; o.r = Math.atan2(d[1], d[0]); }
      if (b) for (const k of ['w', 'h', 's', 'o']) if (typeof i[k] === 'number' && typeof b[k] === 'number' && (i.t !== 'p' || k === 's')) o[k] = i[k] + (b[k] - i[k]) * e; if (b && i.t !== 'p' && !segs[i.id] && i.r != null && b.r != null && i.r !== b.r) o.r = turn(i.r, b.r, e);
      out[i.id] = o;
    }
    if (lite) return { items: A.items.map(i => out[i.id]) }; const lines = A.lines.map(l => { const q = L.find(z => z.l === l); return q ? { ...l, rp: q.rp, prog: Math.max(0, Math.min(1, (tt - q.t0 + Math.min(.12, q.t0)) / .25)), done: (u => q.q ? along(q.q, pc(q.q, u)).d / (q.q.L || 1) : l.air ? u : 1 - Math.pow(1 - u, 1.5))(Math.max(0, Math.min(1, (tt - q.t0) / (q.t1 - q.t0)))), fade: 1 } : l; });
    const links = [...A.links.map(k => ({ ...k, prog: B && !B.links.some(q => q.id === k.id) ? 1 - Math.min(1, tt / dur * 3) : 1 })), ...(B ? B.links.filter(k => !A.links.some(q => q.id === k.id)).map(k => ({ ...k, prog: Math.max(0, tt / dur * 1.5 - .5) })) : [])];
    return { items: A.items.map(i => out[i.id]), lines, links, net, hit: hits.map(q => q && tt > q.t ? [q.x, q.y, tt - q.t] : null), time: tt, mo: () => [api, tt] };
  }
  const hits = [0, 1].map(z => fx.find(q => q.field === z)), api = { dur, state, A, src: [B0, O, fld?.type], fig, kicks, recv, idle, marks, ev, own, moves: t > 0 || ns > 0, end: pos, endR, edge, bend }; return api;
}

/* ---- çizim ---- */
function resize(w, h, dpr) { W = Math.max(1, w); H = Math.max(1, h); R.setPixelRatio(dpr); R.setSize(W, H, false); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
function render(s, st, ui) {
  if (s.time == null) s = { ...s, items: tuck(s.items, st.style === 'figur') };
  if (!cam.hold) { const e = bounds(FIELDS[st.field.type] || FIELDS.tam).x + 1; MX = st.frames?.some(f => f.items.some(i => i.t === 'p' && i.n > 11 && Math.abs(i.x) > e)) ? 5.4 : st.field.theme ? 2.4 : 1.1; } field(st.field); place(st.field); clear(dynG); stands.forEach(q => { const y = (cam.yaw + (cam.land ? 90 : 0)) * Math.PI / 180; q.visible = !(cam.tilt > 20 && q.userData.d[0] * -Math.sin(y) + q.userData.d[1] * Math.cos(y) > .6); });
  if (s.dom) control(s.items, st, s.vel);
  s.items.forEach(i => i.t === 'zone' && zone(i)); (s.links || []).forEach(k => link(k, s.items, k.prog ?? 1));
  (s.trails || []).forEach(t => { const o = []; dashed(o, t.P, .3, .35, .6); dynG.add(mesh(o, lineMat(t.c, .8), .045, 8)); });
  LS = (FIELDS[st.field.type] || FIELDS.tam).l > 60 ? 1.3 : 1; AK = st.arr === 'kalin' ? 1.7 : 1;
  const live = s.time != null, nn = [...new Set(s.lines.map(l => l.n).filter(n => n != null))].sort((a, b) => a - b); s.lines.forEach(l => {
    if (!SPEED[l.k] || (l.n == null && !live)) return drawLine(l, s.items, l.prog ?? 1); // oynarken yalnız kalan yol, dururken sıradaki öne çıkar
    if (live && l.done != null) { if (st.arr === 'gizle' || l.done > .985) return; return l.done > .01 && !l.air ? drawLine({ ...l, fade: .72, cl: [l.done, 1] }, s.items) : drawLine({ ...l, fade: .72 * (l.air ? 1 - l.done * .7 : 1) }, s.items, l.prog ?? 1); }
    drawLine({ ...l, fade: (l.fade ?? 1) * (cam.sel === l.id ? 1.2 : [1, .72, .54][Math.min(2, Math.max(0, nn.indexOf(l.n)))]) }, s.items, l.prog ?? 1); }); const g = s.time != null ? trackOf(s) : null; if (!g) for (const i of s.items) if (i.tr && !(i.tr[2] > 1.2)) { const [A, Z] = i.tr, L = Math.hypot(Z[0] - A[0], Z[1] - A[1]); if (L < .4) continue; const n = [-(Z[1] - A[1]) / L * .42 * (i.s || 1), (Z[0] - A[0]) / L * .42 * (i.s || 1)]; dynG.add(mesh([A[0], 0, A[1], Z[0] + n[0], 0, Z[1] + n[1], Z[0] - n[0], 0, Z[1] - n[1]], lineMat('#ffffff', .2), .06, 9)); } sync(s.items, st, s.time, g); effects(g, s.items, st); for (const z of [0, 1]) { const g = fieldG.getObjectByName('net' + z); if (g) bulge(g, s.net?.[z] || 0, s.hit?.[z], s.hit?.[z]?.[2] || 0); } R.render(SC, CAM);
  ctx.clearRect(0, 0, W, H); if (st.field.theme === 'gece') { const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .5, W / 2, H / 2, Math.hypot(W, H) * .56); g.addColorStop(0, '#02081200'); g.addColorStop(1, '#0208126e'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); } over(s, st); const rows = []; if (s.hud?.length) rows.push(s.hud); if (s.dom && domS.a + domS.b) rows.push([`${st.teams.a.n} %${domS.a}`, `${st.teams.b.n} %${domS.b}`]);
  rows.forEach((hd, n) => { const z = Math.max(11, Math.min(W, H) * .034), col = { açık: '#4dff9a', riskli: '#ffd93b', kapalı: '#ff9c93' }; ctx.font = `700 ${z}px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; const g = z * .9, w = hd.reduce((a, t) => a + ctx.measureText(t).width + g, g), y = 4 + n * z * 2.05; let X = (W - w) / 2; ctx.fillStyle = '#10261cd9'; ctx.beginPath(); ctx.roundRect(X, y, w, z * 1.8, z * .9); ctx.fill(); X += g; for (const t of hd) { ctx.fillStyle = col[t.split(' ')[1]] || '#fff'; ctx.fillText(t, X, y + z * .95); X += ctx.measureText(t).width + g; } }); ui?.(ctx);
}
pops.set = () => pops; // oyuncu ve malzeme yerleşirken animasyon yok
window.Scene3 = { trackOf, motionOf, flow, mind, roam, keepAt, DST, SPEED, sm, sky, turf, tuck, gap, reach, atFoot, discY, domS, near, USE, route, pops, inBox, init, resize, render, compile, cam, px, unit, floor, path, plen, at, cut, outline, height, FIELDS, GRASS, KIND, bounds, colorOf, vestOf, kitOf, kit2, dark, FONT, gl: () => R.domElement, over: () => cv, size: () => [W, H] };
})();
