/* Malzeme modelleri. Her model tek geometride birleşir (köşe renkli), ağlar ayrı çizgidir. */
(() => {
const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z);
class Build {
  constructor() { this.p = []; this.n = []; this.c = []; this.lines = []; }
  add(geo, color, m) {
    let g = geo.index ? geo.toNonIndexed() : geo;
    if (m) { g = g.clone(); g.applyMatrix4(m); }
    const c = new T.Color(color), P = g.attributes.position.array, N = g.attributes.normal.array;
    for (let i = 0; i < P.length; i++) { this.p.push(P[i]); this.n.push(N[i]); }
    for (let i = 0; i < P.length / 3; i++) this.c.push(c.r, c.g, c.b);
    return this;
  }
  at(geo, color, x, y, z, rx = 0, ry = 0, rz = 0, s = [1, 1, 1]) {
    return this.add(geo, color, new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), V(...s)));
  }
  rod(a, b, r, color, seg = 8) {
    const A = V(...a), B = V(...b), d = B.clone().sub(A), L = d.length();
    const q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize());
    return this.add(new T.CylinderGeometry(r, r, L, seg), color, new T.Matrix4().compose(A.add(B).multiplyScalar(.5), q, V(1, 1, 1)));
  }
  path(pts, r, color) { // eklemleri küreyle yuvarlatılmış boru
    pts.forEach((p, i) => { if (i) this.rod(pts[i - 1], p, r, color); this.at(new T.SphereGeometry(r, 8, 6), color, ...p); });
    return this;
  }
  net(a, b, c, d, nu, nv) { // dört köşe arasında ağ
    const L = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
    for (let i = 0; i <= nu; i++) this.lines.push(...L(a, b, i / nu), ...L(d, c, i / nu));
    for (let i = 0; i <= nv; i++) this.lines.push(...L(a, d, i / nv), ...L(b, c, i / nv));
    return this;
  }
  done(shine = 45, netColor = '#ffffff', netOp = .55) {
    const o = new T.Group(), g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
    const m = new T.Mesh(g, new T.MeshPhongMaterial({ vertexColors: true, shininess: shine, specular: 0x3a3a3a, side: T.DoubleSide }));
    m.castShadow = true; o.add(m);
    if (this.lines.length) {
      const lg = new T.BufferGeometry();
      lg.setAttribute('position', new T.Float32BufferAttribute(this.lines, 3));
      o.add(new T.LineSegments(lg, new T.LineBasicMaterial({ color: netColor, transparent: true, opacity: netOp })));
    }
    return o;
  }
}
const cyl = (a, b, h, s = 32) => new T.CylinderGeometry(a, b, h, s), box = (x, y, z) => new T.BoxGeometry(x, y, z);
const sph = (r, a = 32, b = 20) => new T.SphereGeometry(r, a, b);
const lathe = pts => new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), 40);
const DARK = '#2b2f33', STEEL = '#c3cbd1';

function goal(w, h, dTop, dBot, r, color, nu, nv) {
  const b = new Build(), x = w / 2;
  b.path([[-x, 0, 0], [-x, h, 0], [x, h, 0], [x, 0, 0]], r, color);
  for (const s of [-x, x]) b.path([[s, h, 0], [s, h, -dTop], [s, 0, -dBot], [s, 0, 0]], r * .7, color);
  b.path([[-x, 0, -dBot], [x, 0, -dBot]], r * .7, color).path([[-x, h, -dTop], [x, h, -dTop]], r * .5, color);
  b.net([-x, h, -dTop], [x, h, -dTop], [x, 0, -dBot], [-x, 0, -dBot], nu, nv);
  b.net([-x, h, 0], [x, h, 0], [x, h, -dTop], [-x, h, -dTop], nu, 3);
  for (const s of [-x, x]) b.net([s, h, 0], [s, h, -dTop], [s, 0, -dBot], [s, 0, 0], 5, nv);
  return b.done(60);
}

const G = {
  cone: ['Huni', '#2f6bf0', c => new Build().at(box(2, .16, 2), c, 0, .08, 0)
    .add(lathe([[.86, .16], [.78, .3], [.2, 2.25], [.13, 2.33], [0, 2.35]]), c).done()],
  cap: ['Kapak', '#ffe94a', c => new Build().add(lathe([[1.25, 0], [1.25, .08], [1.05, .26], [.62, .5], [.46, .66], [.4, .8], [.26, .87], [0, .88]]), c).done(20)],
  numcap: ['Numaralı kapak', '#ffffff', c => new Build().add(lathe([[1.25, 0], [1.25, .07], [1.18, .13], [0, .13]]), c).done(10)],
  flat: ['Düz kapak', '#ee4f4f', c => new Build().add(lathe([[1.25, 0], [1.25, .07], [1.18, .13], [0, .13]]), c).done(10)],
  stick: ['Yatay çubuk', '#e6ee4a', c => new Build().path([[-2.2, .1, 0], [2.2, .1, 0]], .1, c).done()],
  pole: ['Tabansız slalom direği', '#e6ee4a', c => new Build().path([[0, 0, 0], [0, 3.8, 0]], .1, c).done()],
  polebase: ['Tabanlı slalom direği', '#e04343', c => new Build().path([[0, .2, 0], [0, 3.8, 0]], .1, c)
    .add(lathe([[.72, 0], [.7, .12], [.5, .32], [.16, .42], [0, .42]]), c).done()],
  ladder: ['Merdiven', '#d8ea55', c => {
    const b = new Build(); for (let i = 0; i < 10; i++) b.at(box(.22, .07, 1.7), c, -4.05 + i * .9, .06, 0);
    for (const z of [-.85, .85]) b.at(box(8.4, .035, .09), '#3a4a3a', 0, .04, z); return b.done(); }],
  ring: ['Çember', '#2f73ee', c => new Build().at(new T.TorusGeometry(1.35, .11, 12, 56), c, 0, .11, 0, Math.PI / 2).done()],
  hurdleLow: ['Alçak engel', '#f59a35', c => {
    const b = new Build().at(box(3, .28, .2), c, 0, .95, 0);
    for (const x of [-1.5, 1.5]) b.at(box(.24, .85, .24), c, x, .55, 0).at(sph(.2, 14, 10), DARK, x, 1.06, 0)
      .at(new T.TorusGeometry(.6, .12, 8, 18, Math.PI), c, x, .02, 0, 0, Math.PI / 2, 0, [1, .35, 1]);
    return b.done(); }],
  hurdleHigh: ['Yüksek engel', '#e34444', c => {
    const b = new Build().at(box(3.3, .34, .16), c, 0, 2.55, 0);
    for (const x of [-1.5, 1.5]) b.rod([x, .1, 0], [x, 2.4, 0], .09, STEEL).at(box(.34, .14, 1.5), DARK, x, .07, .25);
    return b.done(); }],
  dummy: ['Antrenman mankeni', '#f3b81e', c => {
    const b = new Build(), r = .055, half = y => y > 2.9 ? .62 - (y - 2.9) * 1.1 : y > 2.4 ? .62 : .44 + (y - 1.3) * .164;
    b.at(box(1.35, .22, .7), DARK, 0, .11, 0);
    for (const s of [-1, 1]) { b.path([[s * .4, .2, 0], [s * .44, 1.3, 0], [s * .62, 2.4, 0], [s * .62, 2.9, 0], [s * .28, 3.2, 0]], r * 1.3, c); b.rod([s * .14, .2, 0], [s * .14, 3.2, 0], r, c); }
    for (let y = 1.3; y < 3.25; y += .13) b.rod([-half(y), y, 0], [half(y), y, 0], r, c, 6);
    for (const y of [.55, .95]) b.rod([-.4, y, 0], [.4, y, 0], r, c, 6);
    return b.at(new T.TorusGeometry(.36, .07, 10, 28), c, 0, 3.6, 0).done(); }],
  wall: ['Duvar', '#63cc6c', c => {
    const b = new Build().at(box(3.6, 1.9, .24), c, 0, 1.12, 0);
    for (const x of [-1.4, 1.4]) b.at(box(.3, .16, 1.2), DARK, x, .08, 0); return b.done(20); }],
  rebound: ['File', '#f0a53a', c => {
    const b = new Build(), w = 1.35, h = 2.7, t = -1; b.path([[-w, .1, .5], [-w, h, t], [w, h, t], [w, .1, .5], [-w, .1, .5]], .1, c);
    for (let i = 1; i < 9; i++) { const x = -w + 2 * w * i / 9; b.rod([x, .1, .5], [x, h, t], .025, '#f4f6f4', 5); }
    for (let i = 1; i < 9; i++) { const k = i / 9; b.rod([-w, .1 + (h - .1) * k, .5 + (t - .5) * k], [w, .1 + (h - .1) * k, .5 + (t - .5) * k], .025, '#f4f6f4', 5); }
    for (const x of [-w, w]) b.path([[x, 1.5, -.3], [x, .06, -1.6]], .06, STEEL);
    return b.done(); }],
  tennis: ['Ayak tenisi', '#e9ee6a', c => {
    const b = new Build(), w = 3.4;
    for (const x of [-w, w]) b.rod([x, 0, 0], [x, 1.7, 0], .1, STEEL).at(box(.3, .12, 1.3), DARK, x, .06, 0);
    b.at(box(w * 2, .16, .06), c, 0, 1.62, 0).net([-w, 1.6, 0], [w, 1.6, 0], [w, .45, 0], [-w, .45, 0], 26, 5);
    return b.rod([-w, .45, 0], [w, .45, 0], .03, '#f4f6f4', 5).done(45, '#ffffff', .75); }],
  gate: ['Çeviklik kapısı', '#ff8a2a', c => { const b = new Build(); for (const z of [-1.5, 1.5]) b.path([[0, .2, z], [0, 3.4, z]], .1, c).add(lathe([[.62, 0], [.6, .12], [.42, .3], [.15, .4], [0, .4]]), DARK, new T.Matrix4().makeTranslation(0, 0, z)).at(box(.06, .5, .7), '#f4f6f4', 0, 3.05, z + (z < 0 ? .38 : -.38)); return b.done(); }],
  band: ['Direnç lastiği', '#e2453f', c => new Build().add(lathe([[.9, 0], [.88, .16], [.5, .3], [.2, .36], [0, .36]]), DARK).rod([0, .2, 0], [0, 1.3, 0], .13, STEEL).at(new T.TorusGeometry(.3, .09, 8, 22), c, 0, 1.05, 0, Math.PI / 2).at(new T.TorusGeometry(.62, .07, 8, 28), c, .95, .08, .1, Math.PI / 2, 0, 0, [1.3, .8, 1]).done()],
  mwall: ['Hareketli baraj', '#2f6bf0', c => { const b = new Build().at(box(.9, .2, 8.4), DARK, 0, .42, 0); for (const z of [-3.7, 3.7]) for (const x of [-.6, .6]) b.at(cyl(.24, .24, .16, 16), '#15181a', x, .24, z, Math.PI / 2); for (const z of [-3.1, -1.05, 1.05, 3.1]) b.at(box(.34, 1.5, 1.3), '#20262b', 0, 1.2, z).at(box(.42, 1.55, 1.6), c, 0, 2.6, z).at(box(.44, .5, .55), '#f4f6f4', 0, 2.75, z).at(sph(.42, 18, 12), '#d9a67c', 0, 3.85, z).at(cyl(.16, .18, .3, 10), '#d9a67c', 0, 3.45, z); return b.done(20); }],
  bag: ['Top çantası', '#20262b', c => { const b = new Build().at(sph(1.75, 26, 14), c, 0, .62, 0, 0, 0, 0, [1.25, .5, .95]).at(new T.TorusGeometry(1.45, .12, 8, 34), '#ffe94a', 0, 1.12, 0, Math.PI / 2, 0, 0, [1.2, .85, 1]); for (const [x, y, z] of [[-.85, 1.35, -.35], [.15, 1.45, -.55], [1, 1.35, 0], [-.35, 1.5, .5], [.55, 1.4, .6]]) b.at(sph(.56, 18, 12), '#f4f6f4', x, y, z).at(sph(.2, 10, 8), DARK, x + .1, y + .42, z + .08); return b.done(30); }],
  rbnet: ['Kaleci sektirme filesi', '#39d353', c => { const b = new Build(), w = 1.5; b.path([[-w, .1, .9], [-w, 1.7, -.9], [w, 1.7, -.9], [w, .1, .9], [-w, .1, .9]], .1, c); for (let i = 1; i < 10; i++) { const x = -w + 2 * w * i / 10, k = i / 10; b.rod([x, .1, .9], [x, 1.7, -.9], .022, '#f4f6f4', 5).rod([-w, .1 + 1.6 * k, .9 - 1.8 * k], [w, .1 + 1.6 * k, .9 - 1.8 * k], .022, '#f4f6f4', 5); } for (const x of [-w, w]) b.path([[x, 1.7, -.9], [x, .06, -1.3]], .07, STEEL); return b.done(); }],
  mini: ['Minyatür kale', '#ffffff', c => goal(3.4, 2.3, .55, 1.9, .11, c, 14, 9)],
  goal: ['Antrenman kalesi', '#e8edf0', c => goal(7.32, 2.7, .8, 2.3, .1, c, 26, 9)],
  dumbbell: ['Dambıl', '#e23f45', c => {
    const b = new Build().at(cyl(.2, .2, 1.7, 16), c, 0, .55, 0, 0, 0, Math.PI / 2);
    for (const x of [-1, 1]) b.at(cyl(.55, .55, .5, 6), c, x, .55, 0, 0, 0, Math.PI / 2).at(cyl(.38, .55, .16, 6), c, x * 1.33, .55, 0, 0, 0, -x * Math.PI / 2).at(cyl(.38, .55, .16, 6), c, x * .67, .55, 0, 0, 0, x * Math.PI / 2);
    return b.done(70); }],
  bosu: ['Bosu', '#2a62e6', c => new Build().add(lathe([[0, 0], [1.4, 0], [1.5, .1], [1.5, .28], [1.4, .38]]), '#f6f8fa')
    .add(lathe([[1.36, .36], [1.32, .6], [1.12, .88], [.8, 1.07], [.4, 1.17], [0, 1.2]]), c)
    .at(new T.TorusGeometry(.62, .035, 8, 40), '#f2cf5a', 0, 1.12, 0, Math.PI / 2).done(80)],
  balance: ['Denge tahtası', '#ee4f4f', c => new Build().at(sph(.7, 24, 10), DARK, 0, .25, 0, 0, 0, 0, [1, .35, 1])
    .at(cyl(1.45, 1.38, .24, 48), '#dda864', 0, .44, 0).at(cyl(1.36, 1.36, .05, 48), c, 0, .58, 0).done(15)],
  medball: ['Sağlık topu', '#5cc4fb', c => new Build().at(sph(1.2, 40, 28), c, 0, 1.2, 0).done(35)],
  box: ['Zıplama kutusu', '#d9a870', c => new Build().at(box(2.6, 1.95, 2.6), c, 0, .975, 0).at(box(2.64, .12, 2.64), '#3a3b3e', 0, 2, 0).done(8)],
  mat: ['Mat', '#4b83e8', c => new Build().at(box(3.9, .18, 1.5), c, 0, .09, 0).done(8)],
  chute: ['Paraşüt', '#e2453f', c => {
    const b = new Build().at(new T.SphereGeometry(1.25, 28, 12, 0, Math.PI * 2, 0, 1.15), c, -1.3, 1.5, 0, 0, 0, 1.25);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; b.rod([-1.65, 1.6 + Math.sin(a) * 1.05, Math.cos(a) * 1.08], [2.2, .9, 0], .022, DARK, 5); }
    return b.at(new T.TorusGeometry(.42, .09, 8, 24), DARK, 2.6, .9, 0, Math.PI / 2).done(20); }],
  sled: ['Direnç kızağı', '#f0d233', c => {
    const b = new Build();
    for (const z of [-.6, .6]) b.path([[-3, .1, z], [-1.2, .1, z], [-.85, .4, z]], .1, '#3f474d');
    for (const x of [-2.7, -1.5]) b.rod([x, .16, -.6], [x, .16, .6], .09, '#3f474d');
    b.rod([-2.1, .1, 0], [-2.1, 1.3, 0], .09, STEEL).at(cyl(.62, .62, .2, 28), c, -2.1, .34, 0).at(cyl(.62, .62, .2, 28), DARK, -2.1, .56, 0).at(cyl(.5, .5, .18, 28), c, -2.1, .76, 0);
    return b.rod([-.85, .4, 0], [2.4, .75, 0], .05, c, 6).rod([-.85, .4, -.6], [-.85, .4, .6], .07, '#3f474d').at(new T.TorusGeometry(.42, .1, 8, 24), c, 2.8, .75, 0, Math.PI / 2).done(); }]
};

// Futbol topu dokusu: 12 siyah beşgen, 20 beyaz altıgen, dikişler
function ballTex() {
  const p = (1 + Math.sqrt(5)) / 2, q = 1 / p, pent = [], hex = [];
  for (const a of [-1, 1]) for (const b of [-p, p]) pent.push([0, a, b], [a, b, 0], [b, 0, a]);
  for (const a of [-1, 1]) for (const b of [-1, 1]) { for (const c of [-1, 1]) hex.push([a, b, c]); hex.push([0, a * p, b * q], [a * p, b * q, 0], [a * q, 0, b * p]); }
  const nrm = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, P = pent.map(nrm), H = hex.map(nrm);
  const W = 512, h = 256, cv = document.createElement('canvas'); cv.width = W; cv.height = h;
  const x = cv.getContext('2d'), im = x.createImageData(W, h);
  for (let j = 0; j < h; j++) for (let i = 0; i < W; i++) {
    const th = (j + .5) / h * Math.PI, ph = (i + .5) / W * 2 * Math.PI, d = [-Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th)];
    let a = -1, b1 = -1, b2 = -1;
    for (const v of P) a = Math.max(a, v[0] * d[0] + v[1] * d[1] + v[2] * d[2]);
    for (const v of H) { const s = v[0] * d[0] + v[1] * d[1] + v[2] * d[2]; if (s > b1) { b2 = b1; b1 = s; } else if (s > b2) b2 = s; }
    const v = a > b1 + .012 ? 24 : (b1 - b2 < .02 || a > b1 - .012) ? 120 : 250, k = (j * W + i) * 4;
    im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255;
  }
  x.putImageData(im, 0, 0);
  const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
// Oyuncu diski: forma rengi ve deseni, kabarık kenar, istenirse üstünde yelek
const lum = c => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * 299 + (n >> 8 & 255) * 587 + (n & 255) * 114) / 1000; };
function disc(c, v, c2, pt) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d'); x.save(); x.beginPath(); x.arc(128, 128, 127, 0, 7); x.clip();
  x.fillStyle = c; x.fillRect(0, 0, 256, 256); x.fillStyle = c2 || '#ffffff';
  if (pt === 'cubuk') for (const p of [28, 110, 192]) x.fillRect(p, 0, 36, 256); else if (pt === 'yarim') x.fillRect(128, 0, 128, 256); else if (pt === 'yatay') for (const p of [28, 110, 192]) x.fillRect(0, p, 256, 36); else if (pt === 'kusak') { x.beginPath(); x.moveTo(20, 0); x.lineTo(98, 0); x.lineTo(256, 172); x.lineTo(256, 256); x.closePath(); x.fill(); }
  let g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#ffffff42'); g.addColorStop(.45, '#ffffff00'); g.addColorStop(1, '#00000040'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  if (v) { // yelek: askılar, yaka ve kol oyuğu; forma yanlarda ve altta görünür
    const ed = lum(v) > 150 ? '#14181a' : '#ffffff'; x.beginPath(); x.moveTo(72, 14); x.lineTo(102, 8); x.quadraticCurveTo(128, 92, 154, 8); x.lineTo(184, 14); x.quadraticCurveTo(176, 88, 212, 112); x.lineTo(206, 218); x.quadraticCurveTo(128, 234, 50, 218); x.lineTo(44, 112); x.quadraticCurveTo(80, 88, 72, 14); x.closePath();
    x.shadowColor = '#000a'; x.shadowBlur = 12; x.shadowOffsetY = 5; x.fillStyle = v; x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 10; x.lineJoin = 'round'; x.strokeStyle = ed; x.stroke();
  }
  x.restore(); x.lineWidth = 9; x.strokeStyle = '#0000006b'; x.beginPath(); x.arc(128, 128, 122.5, 0, 7); x.stroke(); g = x.createLinearGradient(0, 10, 0, 246); g.addColorStop(0, '#ffffffa0'); g.addColorStop(.5, '#ffffff10'); g.addColorStop(1, '#00000050'); x.lineWidth = 7; x.strokeStyle = g; x.beginPath(); x.arc(128, 128, 114, 0, 7); x.stroke(); return cv;
}
const discs = new Map(), urls = new Map(), keep = (m, k, f, n, d) => { if (!m.has(k)) { m.set(k, f()); if (m.size > n) { const q = m.keys().next().value; d?.(m.get(q)); m.delete(q); } } return m.get(k); };
let bTex; const cache = {}, ext = {};
function proto(key, fn) { return (cache[key] ||= fn()).clone(); }
window.Gear = {
  list: G,
  make: (k, c) => proto(k + c, () => G[k][2](c || G[k][1])),
  ball: () => proto('ball', () => {
    bTex ||= ballTex(); const g = new T.Group(), m = new T.Mesh(sph(.95, 40, 28), new T.MeshPhongMaterial({ map: bTex, shininess: 50, specular: 0x444444 }));
    m.castShadow = true; m.position.y = .95; g.add(m); return g; }),
  discCanvas: disc,
  disc: (...k) => keep(urls, k.join(), () => disc(...k).toDataURL(), 80),
  orb(...k) {
    const t = keep(discs, k.join(), () => { const q = new T.CanvasTexture(disc(...k)); q.colorSpace = T.SRGBColorSpace; q.anisotropy = 4; return q; }, 60, q => q.dispose()), g = new T.Group(), m = new T.Mesh(this.circle ||= new T.CircleGeometry(1.85, 56), new T.MeshBasicMaterial({ map: t, side: T.DoubleSide }));
    m.castShadow = true; g.add(m); return g; },
  // Eklemli figür: +x yönüne bakar. Kalça ve omuz eksenleri pose() ile döner.
  figure: (c, shorts, v) => proto('fig' + c + shorts + (v || ''), () => {
    const skin = '#d9a67c', J = (n, x, y, z, b) => { const g = b ? b.done(18) : new T.Group(); g.name = n; g.position.set(x, y, z); return g; };
    const root = new T.Group(), rig = J('rig', 0, 0, 0), hip = J('hip', 0, 1.55, 0); root.add(rig); rig.add(hip);
    hip.add(J('torso', 0, 0, 0, (v ? new Build().at(cyl(.69, .62, 1.12, 24), v, 0, .8, 0, 0, 0, 0, [.74, 1, 1.12]).at(sph(.69, 24, 12), v, 0, 1.35, 0, 0, 0, 0, [.74, .36, 1.12]) : new Build()).at(cyl(.5, .6, .5, 20), shorts, 0, 0, 0, 0, 0, 0, [.75, 1, 1.1])
      .at(cyl(.63, .5, 1.2, 24), c, 0, .85, 0, 0, 0, 0, [.7, 1, 1.18]).at(sph(.63, 24, 12), c, 0, 1.44, 0, 0, 0, 0, [.7, .38, 1.18])
      .at(cyl(.17, .19, .3, 12), skin, .02, 1.7, 0).at(sph(.45, 26, 18), skin, .06, 2.16, 0).at(sph(.48, 26, 14), '#2a1c14', -.04, 2.25, 0, 0, 0, .35, [1, .9, 1])));
    for (const [n, z] of [['L', -.34], ['R', .34]]) {
      const leg = J('leg' + n, 0, 1.45, z, new Build().rod([0, 0, 0], [0, -.42, 0], .29, shorts, 14).at(sph(.29, 14, 8), shorts, 0, 0, 0).rod([0, -.4, 0], [0, -.7, 0], .2, skin, 12));
      leg.add(J('knee' + n, 0, -.7, 0, new Build().at(sph(.2, 12, 8), skin, 0, 0, 0).rod([0, 0, 0], [0, -.2, 0], .18, skin, 12).rod([0, -.18, 0], [0, -.62, 0], .2, c, 12).at(box(.62, .18, .3), DARK, .14, -.66, 0))); rig.add(leg);
      const s = z < 0 ? -1 : 1, arm = J('arm' + n, 0, 1.38, s * .78, new Build().at(sph(.22, 14, 10), c, 0, 0, 0).rod([0, 0, 0], [0, -.42, s * .06], .21, c, 12).rod([0, -.4, s * .06], [0, -.62, s * .08], .14, skin, 10));
      arm.add(J('elb' + n, 0, -.62, s * .08, new Build().at(sph(.14, 10, 8), skin, 0, 0, 0).rod([0, 0, 0], [0, -.5, 0], .13, skin, 10).at(sph(.16, 10, 8), skin, 0, -.56, 0))); hip.add(arm);
    }
    return root; }),
  joints(o) { const j = {}; o.traverse(q => { if (q.name) j[q.name] = q; }); return j; },
  pose(j, i, t) { // act: run, lad, jump, kick, lift, slam, squat, situp, roll
    const S = Math.sin, a = i.act, w = i.w || 0, set = (n, z) => { j[n].rotation.z = z; }; let q = 0, lean = 0, up = 0;
    let L = 0, Rr = 0, kL = 0, kR = 0, aL = .08, aR = .08, eL = .25, eR = .25, sp = .08; j.rig.position.set(0, 0, 0); j.rig.rotation.z = 0; j.rig.rotation.x = 0; j.hip.rotation.y = 0; j.legR.rotation.y = 0; j.legL.rotation.x = 0; j.legR.rotation.x = 0; const kf = (...K) => { let v = K[0][1]; for (let n = 1; n < K.length; n++) if (w > K[n - 1][0]) { const u = Math.min(1, (w - K[n - 1][0]) / (K[n][0] - K[n - 1][0])); v = K[n - 1][1] + (K[n][1] - K[n - 1][1]) * u * u * (3 - 2 * u); } return v; };
    if (a === 'dive') { const v = Math.min(1, w * 1.5), h = i.hi ? .35 : 0; j.rig.rotation.x = i.dv * (i.ds || 1) * (1.38 - h) * w; aL = aR = 2.9 * v; eL = eR = .5 - .4 * v; L = .9 * S(Math.PI * w) + .35 * w; Rr = -.45 * w; kL = -1.5 * S(Math.PI * Math.min(1, w)) - .5 * w; kR = -.35 * w; sp = .16; lean = -.2 * (1 - w); } else
    if (a === 'ready') { q = .3; aL = aR = .55 + .05 * S(i.ph || 0); eL = eR = .75; sp = .55; lean = -.3; up = .03 * Math.abs(S(i.ph || 0)); } else // kaleci hazır: diz bükük, eller açık
    if (a === 'catch') { q = kf([0, .3], [.45, .42], [1, .1]); aL = aR = kf([0, .55], [.45, 1.35], [.7, .95], [1, .8]); eL = eR = kf([0, .7], [.45, .45], [.7, 1.9], [1, 1.7]); sp = kf([0, .5], [.45, -.12], [1, -.25]); lean = kf([0, -.3], [.5, -.25], [1, -.05]); } else // topu göğsüne alır
    if (a === 'claim') { up = 1.15 * S(Math.PI * w); aL = aR = kf([0, .6], [.4, 3], [.7, 2.6], [1, .9]); eL = eR = kf([0, .6], [.4, .12], [.75, .8], [1, 1.7]); L = kf([0, 0], [.4, 1.1], [1, 0]); kL = kf([0, -.2], [.4, -1.7], [1, -.1]); kR = -.2; sp = .1; } else // sıçrayıp havada alır
    if (a === 'spread') { q = .55 * w; aL = aR = .5; eL = eR = .15; sp = .4 + .95 * w; j.legL.rotation.x = -.55 * w; j.legR.rotation.x = .55 * w; lean = -.35 * w; } else // karşı karşıya: genişler
    if (a === 'run' || a === 'lad') { const A = a === 'run' ? .85 : .5, p = i.ph; L = A * S(p); Rr = -L; kL = -.2 - (a === 'run' ? 1.05 : 1.2) * Math.max(0, Math.cos(p)); kR = -.2 - (a === 'run' ? 1.05 : 1.2) * Math.max(0, -Math.cos(p)); if (a === 'lad') { L = Math.max(0, S(p)) * .9; Rr = Math.max(0, -S(p)) * .9; kL = -L * 1.7; kR = -Rr * 1.7; } aL = -.9 * S(p); aR = -aL; eL = eR = 1.35; lean = i.pull ? -.42 : a === 'run' ? -.2 : -.08; up = Math.abs(Math.cos(p)) * .1; }
    else if (a === 'shuf') { const p = i.ph; q = .22; L = .32 * S(p); Rr = -L; kL = -.25 * Math.max(0, Math.cos(p)); kR = -.25 * Math.max(0, -Math.cos(p)); aL = aR = .35; eL = eR = .7; sp = .75; lean = -.2; } // alçak duruş, topa dönük yan adım
    else if (a === 'jump') { L = 1.15; Rr = .85; kL = -1.7; kR = -1.5; aL = aR = 1.9; eL = eR = .5; lean = -.25; sp = .5; }
    else if (a === 'kick') { // şut: geriye açılış, vuruş, yukarı devam
      Rr = kf([0, 0], [.34, -1.25], [.52, .35], [.72, 1.65], [1, 0]); kR = kf([0, -.1], [.36, -1.75], [.5, -.15], [.75, -.25], [1, -.1]); L = kf([0, 0], [.3, .35], [.55, -.15], [.8, -.35], [1, 0]); kL = kf([0, -.1], [.45, -.45], [.7, -.1], [1, -.1]); aL = kf([0, .1], [.35, 1.5], [.7, -.9], [1, .1]); aR = kf([0, .1], [.35, -1], [.7, .8], [1, .1]); eL = eR = .5; sp = kf([0, .1], [.35, .85], [1, .1]); lean = kf([0, 0], [.34, .22], [.56, -.42], [.8, -.2], [1, 0]); up = kf([.5, 0], [.68, .3], [1, 0]); j.hip.rotation.y = kf([0, 0], [.35, .45], [.68, -.5], [1, 0]); }
    else if (a === 'pass') { // iç ayakla pas
      Rr = kf([0, 0], [.32, -.75], [.52, .3], [.7, .8], [1, 0]); kR = kf([0, -.1], [.34, -.85], [.52, -.2], [1, -.1]); j.legR.rotation.y = -kf([0, 0], [.35, .95], [.7, .8], [1, 0]); kL = kf([0, -.1], [.45, -.4], [1, -.1]); L = kf([0, 0], [.45, .15], [1, 0]); aL = kf([0, .1], [.35, .7], [.7, -.4], [1, .1]); aR = kf([0, .1], [.35, -.5], [.7, .4], [1, .1]); sp = kf([0, .1], [.4, .5], [1, .1]); lean = kf([0, 0], [.4, -.16], [1, 0]); }
    else if (a === 'cross') { // orta ve uzun pas: gövde yana yatar, bacak çapraz savrulur
      Rr = kf([0, 0], [.34, -1.4], [.52, .4], [.72, 1.5], [1, 0]); kR = kf([0, -.1], [.36, -1.6], [.52, -.1], [1, -.1]); j.legR.rotation.x = kf([0, 0], [.34, -.55], [.7, .5], [1, 0]); j.legR.rotation.y = -kf([0, 0], [.4, .5], [.75, .2], [1, 0]); j.rig.rotation.x = -kf([0, 0], [.4, .3], [.62, .22], [1, 0]); aL = kf([0, .1], [.38, 1.2], [.72, -.6], [1, .1]); aR = kf([0, .1], [.38, -.7], [.72, .6], [1, .1]); sp = kf([0, .1], [.38, 1.25], [.7, .9], [1, .1]); kL = kf([0, -.1], [.45, -.4], [1, -.1]); L = kf([0, 0], [.45, .2], [1, 0]); lean = kf([0, 0], [.35, .12], [.6, .3], [1, 0]); j.hip.rotation.y = kf([0, 0], [.36, .6], [.7, -.65], [1, 0]); }
    else if (a === 'head') { lean = kf([0, 0], [.36, .5], [.54, -.55], [1, 0]); L = kf([0, .3], [.4, -.5], [.6, .3], [1, 0]); Rr = kf([0, .3], [.4, -.65], [.6, .2], [1, 0]); kL = kR = kf([0, -.5], [.4, -1.15], [.7, -.3], [1, -.1]); aL = aR = kf([0, .4], [.36, 1.7], [.6, -.4], [1, .1]); eL = eR = .9; sp = .6; }
    else if (a === 'trap') { // ilk dokunuş
      const h = i.hi ? 1 : 0; Rr = kf([0, 0], [.4, .65 + .55 * h], [.62, .15], [1, 0]); kR = kf([0, -.1], [.4, -.7 - .5 * h], [1, -.1]); j.legR.rotation.y = -kf([0, 0], [.4, .7 * (1 - h)], [1, 0]); kL = kf([0, -.1], [.45, -.45], [1, -.1]); L = kf([0, 0], [.45, .2], [1, 0]); aL = aR = kf([0, .1], [.42, .45], [1, .1]); sp = kf([0, .1], [.42, .75], [1, .1]); lean = kf([0, 0], [.42, h ? .14 : -.18], [1, 0]); }
    else if (a === 'feint') { const p = i.ph || 0; if (i.mv === 'makas') { const c = w * Math.PI * 4, e = S(Math.PI * w); Rr = .75 * S(c) * e; kR = -.35 - .5 * Math.abs(S(c)); L = -.75 * S(c) * e; kL = -.35 - .5 * Math.abs(Math.cos(c)); j.legR.rotation.x = .75 * Math.max(0, S(c)) * e; j.legL.rotation.x = -.75 * Math.max(0, -S(c)) * e; lean = -.32; } else { L = .6 * S(p); Rr = -L; kL = -.4 - .6 * Math.max(0, Math.cos(p)); kR = -.4 - .6 * Math.max(0, -Math.cos(p)); lean = -.28; } j.rig.rotation.x = i.mv === 'ruleta' ? 0 : -(i.lt || 0) * (i.sd || 1) * .42; aL = -.5 * S(p); aR = -aL; eL = eR = .9; sp = .75; up = -.12; }
    else if (a === 'lift') { eL = eR = .35 + 1.9 * w; aL = aR = .15; q = .12 * (1 - w); }
    else if (a === 'slam') { aL = aR = .5 + 2.4 * w; eL = eR = .35; q = .35 * (1 - w); lean = -.35 * (1 - w); }
    else if (a === 'squat') { q = w; aL = aR = .3 + 1.2 * w; eL = eR = .2; lean = -.35 * w; sp = .3 + .5 * (1 - w); }
    else if (a === 'situp') { j.rig.rotation.z = Math.PI / 2; j.rig.position.set(1.9, .45, 0); lean = -1.35 * w; L = Rr = 1; kL = kR = -1.75; aL = aR = 2.5; eL = eR = 1.6; }
    else if (a === 'roll') { const r = -w * Math.PI * 2, R = 1.35; j.rig.rotation.z = r; j.rig.position.set(R * S(r), R - R * Math.cos(r) - .35 * S(w * Math.PI), 0); L = Rr = 1.9 * S(w * Math.PI); kL = kR = -2 * S(w * Math.PI); aL = aR = 1.4; lean = -.8 * S(w * Math.PI); }
    else { up = 0; aL = aR = .1; q = .06; }
    if (q) { L += q * 1.15; Rr += q * 1.15; kL -= q * 2.1; kR -= q * 2.1; up -= q * .72; if (q > .5) j.rig.position.x -= q * .35; }
    j.rig.position.y += up; j.hip.rotation.z = lean; set('legL', L); set('legR', Rr); set('kneeL', kL); set('kneeR', kR); set('armL', aL); set('armR', aR); set('elbL', eL); set('elbR', eR); j.armL.rotation.x = sp; j.armR.rotation.x = -sp;
  },
  ext(k) { return ext[k] ||= (() => { const b = new T.Box3().setFromObject(this.make(k)); return { x: (b.max.x - b.min.x) / 2, z: (b.max.z - b.min.z) / 2, cx: (b.max.x + b.min.x) / 2, cz: (b.max.z + b.min.z) / 2, y: b.max.y / 2 }; })(); },
  fieldGoal: () => proto('fg', () => goal(7.32, 2.44, 1, 2.2, .1, '#ffffff', 30, 10)),
  // Kart görselleri: ayrı küçük bir çizici, iş bitince kapanır
  thumbs(done) {
    const S = 176, r = new T.WebGLRenderer({ antialias: true, alpha: true }), out = {}; r.setSize(S, S, false);
    const sc = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, .1, 100); lights(sc);
    const all = { ball: () => this.ball() }; for (const k in G) all[k] = () => this.make(k, G[k][1]);
    for (const k in all) {
      const o = all[k](); o.rotation.y = /goal|mini|rebound|rbnet/.test(k) ? -.65 : k === 'dummy' ? 0 : /hurdle/.test(k) ? .6 : -.7; sc.add(o);
      const s = new T.Box3().setFromObject(o), c = s.getCenter(V(0, 0, 0));
      cam.position.copy(c).add(V(0, 11, 17)); cam.lookAt(c); cam.updateMatrixWorld();
      let m = 0; for (let i = 0; i < 8; i++) { const v = V(i & 1 ? s.max.x : s.min.x, i & 2 ? s.max.y : s.min.y, i & 4 ? s.max.z : s.min.z).applyMatrix4(cam.matrixWorldInverse); m = Math.max(m, Math.abs(v.x), Math.abs(v.y)); }
      m *= /flat|numcap|cap|ring|mat|stick/.test(k) ? 1.2 : 1.02; cam.left = cam.bottom = -m; cam.right = cam.top = m; cam.updateProjectionMatrix();
      r.render(sc, cam); const cv = document.createElement('canvas'); cv.width = cv.height = S; cv.getContext('2d').drawImage(r.domElement, 0, 0); out[k] = cv; sc.remove(o);
    }
    r.dispose(); r.forceContextLoss(); done(out);
  }
};
function lights(sc) {
  sc.add(new T.HemisphereLight(0xffffff, 0x8fa89a, 1.9));
  const d = new T.DirectionalLight(0xffffff, 2.1); d.position.set(-28, 62, 24); sc.add(d, d.target); return d;
}
window.Gear.lights = lights;
})();
