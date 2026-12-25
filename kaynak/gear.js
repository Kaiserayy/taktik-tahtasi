/* Malzeme modelleri. Her model tek geometride birleşir (köşe renkli), ağlar ayrı çizgidir. */
(() => {
const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z);
class Build {
  constructor() { this.p = []; this.n = []; this.i = []; this.c = []; this.lines = []; }
  add(geo, color, m) {
    let g = geo; const o = this.p.length / 3, X = geo.index?.array, nx = X ? X.length : geo.attributes.position.count; for (let i = 0; i < nx; i++) this.i.push(o + (X ? X[i] : i)); // ortak köşe: ekran kartı aynı köşeyi bir kez işler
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
    g.setIndex(this.i); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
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
  if (v) { // yelek: ince askı, derin yaka ve kol oyuğu; formanın yakası ve omuzları görünür
    const ed = lum(v) > 150 ? '#14181a' : '#ffffff', q = new Path2D('M64 18L95 8C97 78 159 78 161 8L192 18C184 76 190 102 216 118C210 152 212 188 220 214C188 226 158 219 128 224C98 219 68 226 36 214C44 188 46 152 40 118C66 102 72 76 64 18Z');
    x.lineWidth = 9; x.strokeStyle = lum(c) > 150 ? '#00000038' : '#ffffff50'; x.beginPath(); x.ellipse(128, 8, 27, 24, 0, 0, 7); x.stroke();
    x.save(); x.shadowColor = '#000b'; x.shadowBlur = 14; x.shadowOffsetY = 6; x.fillStyle = v; x.fill(q); x.restore(); x.save(); x.clip(q); x.fillStyle = lum(v) > 60 ? '#00000024' : '#ffffff26'; for (let r = 0; r < 19; r++) for (let k = 0; k < 22; k++) { x.beginPath(); x.arc(k * 12 + r % 2 * 6, 8 + r * 12, 2.3, 0, 7); x.fill(); }
    x.lineCap = 'round'; x.lineWidth = 9; x.strokeStyle = '#0000001f'; for (const [m, n, p] of [[70, 172, 60], [104, 196, 99], [156, 192, 160], [188, 168, 197]]) { x.beginPath(); x.moveTo(m, n); x.quadraticCurveTo(m, 200, p, 226); x.stroke(); } x.restore(); x.lineWidth = 10; x.lineJoin = 'round'; x.strokeStyle = ed; x.stroke(q);
  }
  x.restore(); x.lineWidth = 9; x.strokeStyle = '#0000006b'; x.beginPath(); x.arc(128, 128, 122.5, 0, 7); x.stroke(); g = x.createLinearGradient(0, 10, 0, 246); g.addColorStop(0, '#ffffffa0'); g.addColorStop(.5, '#ffffff10'); g.addColorStop(1, '#00000050'); x.lineWidth = 7; x.strokeStyle = g; x.beginPath(); x.arc(128, 128, 114, 0, 7); x.stroke(); return cv;
}
/* Yelek: gövdeden biraz geniş, kolsuz ayrı kumaş. Yüzey (açı, yükseklik) ile tanımlı; açı 0 göğüs, π sırt.
   Etek hareketleri morph hedefidir: 0-1 öne kalkan sol/sağ uyluk, 2-3 arkaya açılan uyluk, 4-5 etek dalgası, 6 arka eteğin havalanması, 7 yana salınım. */
const stp = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, PI = Math.PI;
const shell = (y, g) => { // gövde kesiti [x, z] yarıçapı: altta forma gibi daralır, üstte omuz kubbesi
  if (y <= 1.44) { const r = .5 + .13 * (y - .25) / 1.2; return [r * .7 + g, r * 1.18 + g]; } const k = Math.sqrt(Math.max(0, 1 - ((y - 1.44) / (.24 + g)) ** 2)); return [(.441 + g) * k, (.743 + g) * k]; };
const fold = (a, y) => { const k = stp((1 - y) / .95), s = Math.sin(a) ** 2, c = Math.cos(a); return k * (.032 * Math.cos(7 * a + .6) + .02 * Math.cos(11 * a + 2 + y * 3)) + .011 * s * stp((y - .35) / .3) * stp((1.25 - y) / .3) * Math.cos(y * 17 + c * 5) + .008 * (1 - s) * stp((.75 - y) / .3) * Math.cos(y * 15 - a * 3); };
const clothAt = (a, y, o = 0) => { const [rx, rz] = shell(y, .042 + .115 * stp((.8 - y) / .75)), d = fold(a, y) + o; return [Math.cos(a) * (rx + d), y, Math.sin(a) * (rz + d)]; };
const hemY = a => .02 + .1 * Math.sin(a) ** 8 + .014 * Math.cos(5 * a + 1), topY = z => 1.44 + .282 * Math.sqrt(1 - (z / .785) ** 2);
const CLOTH = [...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([s, f]) => (x, y, z) => { const k = stp((.85 - y) / .8) * Math.exp(-(((z - s * .34) / (f > 0 ? .36 : .46)) ** 2)) * stp(x * f / .22); return [(f > 0 ? .17 : -.13) * k, .25 * k, 0]; }),
  ...[Math.cos, Math.sin].map(q => (x, y, z, a) => { const k = .06 * stp((.8 - y) / .8) * q(5 * a); return [Math.cos(a) * k, k * .35, Math.sin(a) * k]; }),
  (x, y, z, a) => { const k = stp((.95 - y) / .95) * stp(-Math.cos(a) * 1.3); return [-.2 * k, .07 * k, 0]; }, (x, y) => [0, 0, .06 * stp((.9 - y) / .9)]];
function cloth(P, A, I) { // köşeler P, açıları A: normal ve morph hedefleriyle paylaşılan geometri
  const g = new T.BufferGeometry(), nor = p => { const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.setIndex(I); q.computeVertexNormals(); return q.attributes.normal; }, N = nor(P);
  g.setIndex(I); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', N); g.morphTargetsRelative = true; g.morphAttributes.position = []; g.morphAttributes.normal = [];
  for (const f of CLOTH) { const d = A.flatMap((a, i) => f(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], a)), n = nor(P.map((v, i) => v + d[i])); for (let i = 0; i < n.array.length; i++) n.array[i] -= N.array[i]; g.morphAttributes.position.push(new T.Float32BufferAttribute(d, 3)); g.morphAttributes.normal.push(n); }
  return g;
}
let vestG, vestT;
function vestGeo(v) {
  if (!vestG) {
    const P = [], A = [], U = [], C = [], I = [], M = new Map(), NC = 9, NR = 20, put = (p, a, u, c) => { P.push(...p); A.push(a); U.push(...u); C.push(c); return A.length - 1; };
    const ang = (z, y) => Math.asin(Math.min(1, z / shell(y, .042)[1])), neckZ = .31, strapZ = .475, pit = .72;
    // Çeyrek parça sınırları: iç kenar göğüs ortası + yaka, dış kenar yan dikiş + kol oyuğu
    const inner = (v, b) => { const nb = b ? 1.47 : 1.2, h = hemY(b ? PI : 0); if (v < .6) return [0, h + (nb - h) * v / .6]; const q = (v - .6) / .4 * PI / 2, y = nb + (topY(neckZ) - nb) * (1 - Math.cos(q)); return [v === 1 ? PI / 2 : ang(neckZ * Math.sin(q), y), y]; };
    const outer = v => { const h = hemY(PI / 2); if (v < .42) return [PI / 2, h + (pit - h) * v / .42]; const q = (v - .42) / .58, y = pit + (topY(strapZ) - pit) * q ** 1.5, r = shell(pit, .042)[1]; return [v === 1 || !q ? PI / 2 : ang(strapZ - .03 * Math.sin(PI * q) + (r - strapZ) * (1 - q) ** 2.4, y), y]; };
    for (const b of [0, 1]) for (const s of [-1, 1]) {
      const a0 = t => b ? PI - s * t : s * t, id = [];
      for (let r = 0; r <= NR; r++) for (let c = 0; c <= NC; c++) {
        const v = r / NR, i = inner(v, b), o = outer(v), u = c / NC, t = i[0] + (o[0] - i[0]) * u; let y = i[1] + (o[1] - i[1]) * u; const a = a0(t); if (v < .42) y += (hemY(a) - hemY(a0(0)) * (1 - u) - hemY(PI / 2) * u) * (1 - v / .42);
        const p = clothAt(a, y), k = p.map(q => Math.round(q * 2e3)).join(); if (!M.has(k)) M.set(k, put(p, a, [t * .7, y], Math.max(.66, Math.min(1, .95 + fold(a, y) * 7)))); id.push(M.get(k));
      }
      for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) { const q = r * (NC + 1) + c, [e, f, g, h] = [id[q], id[q + 1], id[q + NC + 1], id[q + NC + 2]], T3 = s * (b ? -1 : 1) > 0 ? [e, g, f, f, g, h] : [e, f, g, f, h, g]; I.push(...T3); }
    }
    // Biye: yaka, iki kol oyuğu ve etek boyunca ince boru
    const tube = (L, r) => { const n = L.length, K = 5, s0 = A.length; L.forEach(([a, y], i) => { const p = V(...clothAt(a, y)), q = V(...clothAt(...L[(i + 1) % n])).sub(V(...clothAt(...L[(i + n - 1) % n]))).normalize(), o = V(p.x / .5, y > 1.4 ? (y - 1.4) * 7 : 0, p.z / 1.2).cross(q).normalize(), w = q.clone().cross(o).normalize(); for (let k = 0; k < K; k++) { const h = k / K * PI * 2; put(p.clone().addScaledVector(o, Math.cos(h) * r * 1.5).addScaledVector(w, Math.sin(h) * r).toArray(), a, [0, 0], 2); } }); for (let i = 0; i < n; i++) for (let k = 0; k < K; k++) { const j = (i + 1) % n, l = (k + 1) % K, q = [s0 + i * K + k, s0 + i * K + l, s0 + j * K + k, s0 + j * K + l]; I.push(q[0], q[1], q[2], q[1], q[3], q[2]); } };
    const span = (n, f) => Array.from({ length: n }, (_, i) => f(i / n)), N = 9, nk = (b, s, u) => { const [t, y] = inner(.6 + .4 * u, b); return [b ? PI - s * t : s * t, y]; }, am = (b, s, u) => { const [t, y] = outer(.42 + .58 * u); return [b ? PI - s * t : s * t, y]; };
    tube(span(54, u => [u * PI * 2, hemY(u * PI * 2)]), .021);
    tube([...span(N, u => nk(0, 1, u)), ...span(N, u => nk(1, 1, 1 - u)), ...span(N, u => nk(1, -1, u)), ...span(N, u => nk(0, -1, 1 - u))], .021);
    for (const s of [-1, 1]) tube([...span(N + 3, u => am(0, s, u)), ...span(N + 3, u => am(1, s, 1 - u))], .019);
    vestG = cloth(P, A, I); vestG.setAttribute('uv', new T.Float32BufferAttribute(U.map(q => q * 17), 2)); vestG.shade = C;
  }
  const g = new T.BufferGeometry(), c = new T.Color(v), e = new T.Color(lum(v) > 150 ? '#1b2023' : '#ffffff'); g.setIndex(vestG.index); for (const k in vestG.attributes) g.setAttribute(k, vestG.attributes[k]); g.morphAttributes = vestG.morphAttributes; g.morphTargetsRelative = true;
  g.setAttribute('color', new T.Float32BufferAttribute(vestG.shade.flatMap(k => k > 1 ? [e.r, e.g, e.b] : [c.r * k, c.g * k, c.b * k]), 3)); return g;
}
function meshTex() { // file kumaş: şaşırtmalı ince delikler
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#0000008c'; for (const [a, b] of [[16, 16], [48, 48]]) { x.beginPath(); x.ellipse(a, b, 9, 11, 0, 0, 7); x.fill(); }
  const t = new T.CanvasTexture(cv); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
const vestMesh = v => { const m = new T.Mesh(vestGeo(v), cache.vestMat ||= new T.MeshPhongMaterial({ vertexColors: true, map: vestT ||= meshTex(), shininess: 8, specular: 0x1c1c1c, side: T.DoubleSide })); m.name = 'vest'; return m; };
// Göğüs ve sırt numarası: giysinin yüzeyini izleyen iki yama
function numGeo(v) {
  const P = [], A = [], U = [], I = [], X = 10, Y = 8, y0 = v ? .47 : .56, y1 = v ? 1.13 : 1.24;
  for (const b of [0, PI]) { const s = A.length; for (let r = 0; r <= Y; r++) for (let c = 0; c <= X; c++) { const u = c / X, a = b + .6 - 1.2 * u, y = y0 + (y1 - y0) * r / Y, S = shell(y, .016); P.push(...(v ? clothAt(a, y, .014) : [Math.cos(a) * S[0], y, Math.sin(a) * S[1]])); A.push(a); U.push(u, r / Y); } for (let r = 0; r < Y; r++) for (let c = 0; c < X; c++) { const q = s + r * (X + 1) + c; I.push(q, q + 1, q + X + 1, q + 1, q + X + 2, q + X + 1); } }
  const g = cloth(P, A, I); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); return g;
}
const nums = new Map(); let fontN = 0; document.fonts?.addEventListener?.('loadingdone', () => fontN++);
function numMat(t, d) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.font = '800 150px "Barlow Semi Condensed","Arial Narrow",system-ui,sans-serif'; const m = x.measureText(t), h = m.actualBoundingBoxAscent, k = Math.min(1, 116 / m.width);
  x.translate(64, 64); x.scale(k, 114 / h); x.fillStyle = d ? '#ffffff' : '#14181a'; x.fillText(t, 0, h / 2); const q = new T.CanvasTexture(cv); q.colorSpace = T.SRGBColorSpace; q.anisotropy = 8;
  return new T.MeshPhongMaterial({ map: q, transparent: true, depthWrite: false, shininess: 8, specular: 0x111111, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
}
// Kumaş yalnız eklem açılarından sürülür: koşuda bacaklarla dalgalanır, duruşta kımıldamaz
function drape(j) {
  if (!j.vest) return; const m = j.vest.morphTargetInfluences, l = j.hip.rotation.z, L = j.legL.rotation.z - l, R = j.legR.rotation.z - l, up = e => Math.max(0, Math.min(1.8, (e - .55) / .85)), d = (L - R) / 1.7, k = (j.kneeL.rotation.z - j.kneeR.rotation.z) / 1.05, w = Math.min(1, d * d + k * k);
  m[0] = up(L); m[1] = up(R); m[2] = up(-L); m[3] = up(-R); m[4] = 2 * d * k; m[5] = (k * k - d * d) * w; m[6] = w * (.55 + .45 * d * k) * (1 - .5 * Math.max(m[2], m[3])); m[7] = d;
}
const BOOT = '#23282c', LOOK = [['#d9a67c', '#2a1c14', 0], ['#e6b98f', '#6b4425', 1], ['#8a5a3c', '#17110e', 2], ['#d9a67c', '#1c1512', 3], ['#edc7a2', '#c79a4e', 0], ['#a87350', '#1a1310', 4]];
const HAIR = [ // kısa, yana taralı, kıvırcık, uzunca, kazıtılmış
  (b, h) => b.at(sph(.48, 22, 11), h, -.04, 2.25, 0, 0, 0, .35, [1, .9, 1]),
  (b, h) => b.at(sph(.48, 22, 11), h, -.05, 2.24, 0, 0, 0, .35, [1, .9, 1]).at(sph(.27, 16, 10), h, .2, 2.53, .07, .25, 0, -.25, [1.15, .55, 1.35]),
  (b, h) => { b.at(sph(.5, 22, 11), h, -.06, 2.29, 0, 0, 0, .3, [1, .95, 1.02]); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .43 * Math.sqrt((i + .5) / 16); b.at(sph(.13, 7, 5), h, -.06 + Math.cos(a) * r, 2.3 + Math.sqrt(.23 - r * r), Math.sin(a) * r); } },
  (b, h) => b.at(sph(.49, 22, 11), h, -.06, 2.25, 0, 0, 0, .35, [1, .92, 1.02]).at(sph(.36, 18, 12), h, -.22, 1.98, 0, 0, 0, 0, [.72, .85, 1.1]),
  (b, h) => b.at(sph(.465, 22, 11), h, 0, 2.2, 0, 0, 0, .35, [1, .95, 1])];
const tint = c => { const q = new T.Color(c); return '#' + (lum(c) < 70 ? q.lerp(new T.Color('#ffffff'), .35) : q.multiplyScalar(lum(c) > 200 ? .5 : .42)).getHexString(); }; // yaka, manşet ve şerit için formanın tonu
/* ---- figür hareketi ----
   Duruş = hıza bağlı adım tabanı + üstüne yumuşak ağırlıkla binen eylemler. Hepsi zamanın saf işlevi, geçmiş tutulmaz.
   Eklem dizisi: 0-2 gövde yeri, 3-5 gövde dönüşü, 6-8 bel, 9-11 sol bacak, 12-14 sağ bacak, 15 16 dizler, 17 18 sol kol (açılma, sallanma), 19 20 sağ kol, 21 22 dirsekler, 23 24 baş */
const ND = 25, PB = new Float32Array(ND), PA = new Float32Array(ND), clp = (v, a, b) => v < a ? a : v > b ? b : v, sm = u => { u = clp(u, 0, 1); return u * u * (3 - 2 * u); }, PI2 = Math.PI * 2;
let LH = 1.45, LA = .7, LB = .75; // kalça yüksekliği, üst ve alt bacak
// Adım boyu (bir tam döngüde alınan yol, figür boyuna göre): hız arttıkça uzar, yan adımda kısalır
const stride = (u, side = 0) => (1.5 + 4.9 * u / (u + 7.5)) * (1 - .38 * side) * (1 + .32 * sm((u - 5) / 7)) + .34 * Math.max(0, u - 9) * sm((u - 9) / 6);
// Anahtar kareler arasında durmadan akan eğri: [zaman, değer, ...]
function kf(w, K) {
  const n = K.length; if (w <= K[0]) return K[1]; if (w >= K[n - 2]) return K[n - 1]; let i = 2; while (K[i] < w) i += 2; const h = K[i] - K[i - 2], d = (K[i + 1] - K[i - 1]) / h, u = (w - K[i - 2]) / h; let a = 0, b = 0;
  if (i > 2) { const p = (K[i - 1] - K[i - 3]) / (K[i - 2] - K[i - 4]); if (p * d > 0) a = 2 * p * d / (p + d); } if (i < n - 2) { const q = (K[i + 3] - K[i + 1]) / (K[i + 2] - K[i]); if (q * d > 0) b = 2 * q * d / (q + d); }
  const v = u * u, c = v * u; return K[i - 1] * (2 * c - 3 * v + 1) + h * a * (c - 2 * v + u) + K[i + 1] * (3 * v - 2 * c) + h * b * (c - v);
}
// Ayağı kalçaya göre istenen yere koyar, dizi büker. R: 0 sol, 1 sağ; y yerden yükseklik, z dışa açıklık
// Ayak bileği yok: kaval öne yatınca burun yere gömülmesin diye topuk kalkar
function foot(A, R, x, y, z) { leg(A, R, x, y, z); if (y < .15) { const o = R ? 12 : 9, t = A[o + 2] + A[15 + R] + A[5]; if (t < -.02) leg(A, R, x, y + Math.min(.3, -.4 * Math.sin(t)) * .8 * (1 - y / .15), z); } }
function leg(A, R, x, y, z) {
  const o = R ? 12 : 9, dz = R ? z : -z, ty = LH + A[1] - y + x * A[5] - (dz + (R ? .34 : -.34)) * A[3], h = Math.hypot(ty, dz), D0 = Math.hypot(x, h), M = LA + LB - .001, D = D0 < M * .94 ? Math.max(.4, D0) : M * (1 - .06 * Math.exp((.94 - D0 / M) / .06)), kn = Math.PI - Math.acos(clp((LA * LA + LB * LB - D * D) / (2 * LA * LB), -1, 1)), be = Math.acos(clp((LA * LA + D * D - LB * LB) / (2 * LA * D), -1, 1));
  A[o] = Math.atan2(-dz, ty); A[o + 1] = 0; A[o + 2] = Math.atan2(x, h) + be; A[15 + R] = -kn;
}
function rest(A) { A.fill(0); A[1] = -.02; A[11] = A[14] = .11; A[15] = A[16] = -.22; A[18] = A[20] = .1; A[21] = A[22] = .25; A[17] = .08; A[19] = -.08; }
const arms = (A, l, r, el, er, sp) => { A[18] = l; A[20] = r; A[21] = el; A[22] = er; A[17] = sp; A[19] = -sp; };
const legs = (A, l, kl, r, kr) => { A[11] = l; A[15] = kl; A[14] = r; A[16] = kr; };
const stand = (A, dip, wide, st = 0, x = 0) => { A[1] = -dip; foot(A, 0, x + st, 0, wide); foot(A, 1, x - st, 0, wide); };
// Adım: basan ayak yerde kalır, havadaki ayak öne taşınır; kollar ve omuz ters yönde
function step(A, m) {
  rest(A); const c = Math.cos(m.r), s = Math.sin(m.r), S1 = m.s || 1, v = Math.hypot(m.vx, m.vz), u = v / S1, k = sm(Math.min(u, m.am ?? u) / 3.6), tk = (1 - k) * Math.min(1, Math.abs(m.om) / 5), lad = m.lad || 0, cr = m.cr || 0; if (k + tk + cr < .004 && !m.ax && !m.az) return;
  const df = v > .01 ? (m.vx * c + m.vz * s) / v : 1, dl = v > .01 ? (m.vz * c - m.vx * s) / v : 0, sd = Math.abs(dl), S = stride(u, sd), run = sm((u - 2.5) / 7.5) * k * (1 - .6 * lad), jk = k * sm((1 - df) * .9) * (1 - sm((Math.abs(m.om) - .6) / 1.6)), f = Math.min(.46 - .24 * sm((u - 2.5) / 7.5), 1.32 / S), C = f * S * k * (1 - .45 * lad), p = m.ph - Math.floor(m.ph), w = Math.cos(PI2 * (p - .04)), bob = k * (.025 + .06 * run);
  A[1] = -(.02 + (.05 + .02 * run) * k + .17 * jk + .34 * cr) - bob * Math.cos(2 * PI2 * (p - f / 2));
  const af = m.ax * c + m.az * s, al = m.az * c - m.ax * s; A[5] = -clp(af / S1 / 240, 0, .06); A[3] = clp(al / S1 / 300, -.05, .05); // gövde dik kalır: dönüşte ve dururken eğilmez
  const lift = .13 * tk + k * (.16 + .44 * run * Math.max(.3, df) + .34 * lad), wide = .1 * jk + .05 * cr;
  for (let R = 0; R < 2; R++) {
    let q = p + R * .5; if (q >= 1) q -= 1; let x, y = 0; if (q < f) x = C * (.5 - q / f); else { q = (q - f) / (1 - f); const g = -C / f * (1 - f) * .45, q2 = q * q, q3 = q2 * q; x = -C / 2 + C * (3 * q2 - 2 * q3) + g * (2 * q3 - 3 * q2 + q); y = lift * Math.sin(Math.PI * Math.pow(q, .85)) * (1.18 - .5 * q); }
    leg(A, R, x * df - .06 * run, y, wide + (R ? 1 : -1) * x * dl);
  }
  { const e = sm((k + tk + cr) * 3); if (e < 1) { for (let q = 9; q < 15; q++) { const z = q === 11 || q === 14 ? .11 : 0; A[q] = z + (A[q] - z) * e; } A[15] = -.22 + (A[15] + .22) * e; A[16] = -.22 + (A[16] + .22) * e; } }
  const g = .2 + .75 * run, ar = k * (1 - .75 * jk) * (1 + .1 * lad), bw = Math.max(-.4, df); A[18] += -g * w * ar * bw + .22 * jk; A[20] += g * w * ar * bw + .22 * jk; A[21] += k * (.3 + .95 * run) - .22 * w * run + .35 * jk; A[22] += k * (.3 + .95 * run) + .22 * w * run + .35 * jk; { const sp = .04 * k + .06 * run + .5 * jk + .25 * cr; A[17] += sp; A[19] -= sp; }
  A[4] = -.1 * w * run * bw; A[7] = .34 * w * run * bw;
  A[8] = -(k * (.05 + .17 * run) * bw * (1 - .5 * lad) + .2 * jk + .3 * cr + (m.pull ? .26 * k : 0));
}
const K = { // kaleci ve vuruş eğrileri; temas anı .5
  kT: [0, 0, .2, -.35, .37, -.95, .46, -.1, .5, .42, .6, 1.3, .7, 1.45, .84, .7, 1, .05], kK: [0, -.15, .2, -.7, .38, -1.95, .45, -1.6, .5, -.45, .57, -.06, .7, -.18, .84, -.75, 1, -.15], kP: [0, 0, .36, -.34, .62, .38, .8, .2, 1, 0], kS: [0, 0, .36, .55, .64, -.5, .82, -.2, 1, 0], kL: [0, 0, .32, .2, .5, -.14, .62, -.36, .8, -.16, 1, 0], kY: [.5, 0, .68, .16, .84, 0],
  cT: [0, 0, .2, -.4, .37, -1.05, .46, -.15, .5, .4, .62, 1.2, .72, 1.25, .86, .55, 1, .05], cX: [0, 0, .37, -.42, .5, -.12, .7, .42, 1, 0], cB: [0, 0, .36, -.22, .55, -.3, .75, -.12, 1, 0],
  pT: [0, 0, .32, -.55, .5, .3, .66, .72, .82, .4, 1, .05], pK: [0, -.15, .32, -.85, .5, -.3, .7, -.22, 1, -.15], pY: [0, 0, .32, .9, .66, 1.05, 1, 0],
  aL: [0, .1, .35, 1.25, .66, -.75, .84, -.3, 1, .1], aR: [0, .1, .35, -.85, .66, .75, .84, .35, 1, .1], aS: [0, .08, .36, .95, .62, .6, 1, .08],
  hB: [0, 0, .2, -.25, .4, .46, .54, -.62, .72, -.3, 1, 0], hL: [0, .3, .4, -.5, .6, .35, 1, 0], hR: [0, .3, .4, -.68, .6, .22, 1, 0], hK: [0, -.5, .42, -1.25, .62, -.35, 1, -.15], hA: [0, .3, .3, 1.5, .55, -.35, .75, -.1, 1, .1],
  tT: [0, 0, .46, .62, .58, .4, .75, .1, 1, 0], tK: [0, -.15, .46, -.75, .6, -.6, 1, -.15], tH: [0, 0, .46, 1.25, .62, .45, 1, 0], tJ: [0, -.15, .46, -1.35, .62, -.7, 1, -.15], tS: [0, .08, .46, .72, 1, .08],
  gA: [0, .5, .46, 1.35, .62, 1.05, 1, .8], gE: [0, .7, .46, .35, .62, 1.75, 1, 1.7], gS: [0, .4, .46, -.1, .7, -.24, 1, -.25], j0: [0, 1, .4, 1.42, .75, .9, 1, .35], j1: [0, -1.5, .4, -.35, .75, -.2, 1, -.2], j2: [0, -.75, .5, .05, 1, .85], j3: [0, -.35, .35, -1.75, .8, -1.8, 1, -1.35], j4: [0, 0, .5, .85, 1, .1], j5: [0, -.6, .5, -.2, 1, .5], j6: [0, .9, .5, 1.45, 1, -.2], j7: [0, .15, .5, .5, 1, .2], j8: [0, .2, .5, .52, 1, .2], j9: [0, .25, .5, .3, 1, -.15], j10: [0, -.2, .5, 1.05, 1, .5], j11: [0, -.2, .5, -1.6, 1, -.6], j12: [0, .5, .35, 1.9, .75, 1.1, 1, .35], j13: [0, .2, .5, .6, 1, .4], j14: [0, .1, .5, .3, 1, .32], j15: [0, 0, .4, .3, .55, -.35, 1, 0],
  gQ: [0, .16, .46, .3, .75, .22, 1, .06], cA: [0, .6, .42, 3, .56, 2.85, .75, 1.5, 1, .9], cE: [0, .6, .42, .12, .56, .3, .75, 1.6, 1, 1.7]
};
function jump(A, L) { // engelde koşarak aşma, çemberde ve kutuda çift ayak
  const h = L.w > .5 ? 1 : 0, u = L.u; if (h) { legs(A, kf(u, K.j0), kf(u, K.j1), kf(u, K.j2), kf(u, K.j3)); A[12] = -kf(u, K.j4); arms(A, kf(u, K.j5), kf(u, K.j6), .8, .5, kf(u, K.j7)); A[8] = -kf(u, K.j8); A[7] = kf(u, K.j9); }
  else { const t = kf(u, K.j10), q = kf(u, K.j11); legs(A, t, q, t - .12, q + .1); const a = kf(u, K.j12); arms(A, a, a, .5, .5, kf(u, K.j13)); A[8] = -kf(u, K.j14); }
}
function act(A, L, m) {
  rest(A); const w = L.w, i = L.i || L, S = Math.sin, e = S(Math.PI * clp(w, 0, 1));
  switch (L.k) {
    case 'kick': case 'cross': case 'pass': { const c = L.k === 'cross', pa = L.k === 'pass', g = pa ? .6 : 1; A[1] = -(pa ? .08 : .13) * sm(w / .3) * sm((1 - w) / .3) + (pa ? 0 : kf(w, K.kY)); // destek ayağı topun yanına basar ve yerde kalır
      { const x = .42 - m.px, y = .3 * S(Math.PI * clp((w - .12) / .3, 0, 1)) + Math.max(0, Math.abs(x) - .72) * .35; leg(A, 0, clp(x, -.85, .85), y, .06); }
      A[14] = kf(w, pa ? K.pT : c ? K.cT : K.kT); A[16] = kf(w, pa ? K.pK : K.kK); A[13] = pa ? -kf(w, K.pY) : c ? -.35 * e : 0; A[12] = c ? kf(w, K.cX) : .2 * e; A[4] = kf(w, K.kP) * g; A[7] = kf(w, K.kS) * g; A[8] = kf(w, K.kL) * (pa ? .5 : c ? .75 : 1) - (pa ? .14 * e : 0); if (c) A[3] = kf(w, K.cB); else if (!pa) A[3] = -.1 * e;
      const q = pa ? .5 : 1; arms(A, .1 + (kf(w, K.aL) - .1) * q, .1 + (kf(w, K.aR) - .1) * q, .5, .5, kf(w, K.aS) * (c ? 1.25 : pa ? .7 : 1)); break; }
    case 'head': A[8] = kf(w, K.hB); legs(A, kf(w, K.hL), kf(w, K.hK), kf(w, K.hR), kf(w, K.hK) - .12); { const a = kf(w, K.hA); arms(A, a, a * .9, .9, .9, .15 + .5 * e); } A[24] = kf(w, K.j15); break;
    case 'trap': A[1] = -.1 * e; leg(A, 0, -.04 * e, 0, .05 * e); if (i.hi) { A[14] = kf(w, K.tH); A[16] = kf(w, K.tJ); A[8] = .13 * e; } else { A[14] = kf(w, K.tT); A[16] = kf(w, K.tK); A[13] = -.95 * e; A[8] = -.14 * e; } arms(A, .1 + .3 * e, .1 + .22 * e, .5, .5, kf(w, K.tS)); A[24] = -.3 * e; break;
    case 'catch': { stand(A, kf(w, K.gQ), .12, .06, .14); const a = kf(w, K.gA), q = kf(w, K.gE), z = kf(w, K.gS); arms(A, a, a, q, q, z); A[8] = -.28 * e; break; }
    case 'claim': { A[1] = 1.15 * e; const a = kf(w, K.cA), q = kf(w, K.cE); arms(A, a, a, q, q, .1); legs(A, 1.1 * e, -.15 - 1.5 * e, -.12 * e, -.15 - .15 * e); break; }
    case 'ready': { const h = m.hop || 0; stand(A, .2 + .13 * h, .2 + .1 * h, 0, .2); arms(A, .5, .5, .8 + .1 * h, .8 + .1 * h, .5 + .1 * h); A[8] = -.28 - .1 * h; break; } // kaleci hazır: diz bükük, eller açık
    case 'spread': stand(A, .42 * w, .16 + .5 * w); arms(A, .5, .5, .15, .15, .4 + .95 * w); A[8] = -.35 * w; break; // karşı karşıya: genişler
    case 'dive': { const d = (i.dv || 1) * (i.ds || 1), b = i.bk || 0, up = d > 0 ? 0 : 1, f = sm(w * 1.6), g = b ? S(Math.PI * b) : 0, h = i.hi ? .3 : 0, cr = b ? 0 : S(Math.PI * clp(w * 2.2, 0, 1)); // alttaki bacak iter, üstteki diz toplanır, kollar topa uzanır
      A[3] = d * (1.42 - h) * w; const z = b ? 0 : 1 - sm(w / .4); A[1] = .3 * w - .2 * z - .08 * cr - .1 * g; A[8] = -.12 * w - .5 * g + .1 * f * (1 - g) - .28 * z; A[6] = -d * .16 * S(Math.PI * w);
      const T = [.95 * f + .5 * g, -1.45 * f + .4 * (1 - g) * w - .5 * g - z], D = [-.22 * f + .2 * cr + 1.2 * g + .5 * z, -.18 - .3 * cr - 1.5 * g - .85 * z]; T[0] += .5 * z; up ? legs(A, D[0], D[1], T[0], T[1]) : legs(A, T[0], T[1], D[0], D[1]);
      const a = .5 + 2.4 * f - 1.5 * g; arms(A, a, a - .25 * f, .7 - .55 * f + .8 * g, .7 - .45 * f + .3 * g, .3 - .18 * f + .3 * g); break; }
    case 'jump': jump(A, L); break;
    case 'feint': { const p = i.ph || 0, sd = i.sd || 1; if (i.mv === 'makas') { const c = w * Math.PI * 4, q = S(c); A[1] = -.13 * e; legs(A, .1 - .7 * q * e, -.35 - .55 * Math.abs(Math.cos(c)), .1 + .7 * q * e, -.35 - .5 * Math.abs(q)); A[12] = .62 * Math.max(0, q) * e; A[9] = -.62 * Math.max(0, -q) * e; A[8] = -.3 * e; } else { const q = S(p); A[1] = -.12 * e; legs(A, .55 * q, -.4 - .55 * Math.max(0, Math.cos(p)), -.55 * q, -.4 - .55 * Math.max(0, -Math.cos(p))); A[8] = -.28; } A[3] = i.mv === 'ruleta' ? 0 : -(i.lt || 0) * sd * .42; const q = S(p); arms(A, -.5 * q, .5 * q, .9, .9, .2 + .5 * e); A[7] = -(i.lt || 0) * sd * .35; break; }
    case 'lift': stand(A, .1 * (1 - w), .08); arms(A, .15, .15, .35 + 1.9 * w, .35 + 1.9 * w, .08); break;
    case 'slam': stand(A, .27 * (1 - w), .1); A[8] = -.4 * (1 - w); { const a = .5 + 2.4 * w; arms(A, a, a, .35, .35, .08); } break;
    case 'squat': stand(A, .62 * w, .08 + .06 * w, 0, .34 * w); A[0] = -.12 * w; A[8] = -.38 * w; { const a = .3 + 1.2 * w; arms(A, a, a, .2, .2, .3 + .5 * (1 - w)); } break;
    case 'situp': A[5] = Math.PI / 2; A[0] = 1.9; A[1] = .45; A[8] = -1.35 * w; legs(A, 1, -1.75, 1, -1.75); arms(A, 2.5, 2.5, 1.6, 1.6, .08); break;
    case 'roll': { let r = -w * PI2; const R = 1.35; A[0] = R * S(r); A[1] = R - R * Math.cos(r) - .35 * e; legs(A, 1.9 * e, -.12 - 1.95 * e, 1.8 * e, -.12 - 1.9 * e); arms(A, .4 + 1.2 * e, .4 + 1.2 * e, 1.2, 1.2, .08); A[8] = -.8 * e; A[24] = -.5 * e; A[5] = r < -Math.PI ? r + PI2 : r; }
  }
}
function pose(j, m) {
  LH = j.legL.position.y; LA = -j.kneeL.position.y; LB = LH - LA; const B = PB, A = PA; if (m) step(B, m); else rest(B);
  let hw = 1; if (m) for (let n = 0; n < m.n; n++) { const L = m.L[n]; if (L.e <= .001) continue; m.px = L.px; act(A, L, m); const e = L.e, el = L.k === 'ready' ? e * (1 - sm(Math.hypot(m.vx, m.vz) / 2.2)) : e; for (let q = 0; q < ND; q++) B[q] += (A[q] - B[q]) * (q < 3 || q > 8 && q < 17 ? el : e); if (!/ready|pass|trap|lift/.test(L.k)) hw *= 1 - e * .8; }
  const R = (n, x, y, z) => j[n].rotation.set(x, y, z); j.rig.position.set(B[0], B[1], B[2]); R('rig', B[3], B[4], B[5]);
  let hy = 0; if (m && m.hd) { hy = m.hd * hw; const t = clp(hy * .28, -.35, .35); B[7] += t; B[23] += clp(hy - t, -1.15, 1.15) - (B[4] + B[7] - t) * .8; } // baş topu izler, omuz biraz eşlik eder
  R('hip', B[6], B[7], B[8]); R('legL', B[9], B[10], B[11]); R('legR', B[12], B[13], B[14]); R('kneeL', 0, 0, B[15]); R('kneeR', 0, 0, B[16]); R('armL', B[17], 0, B[18]); R('armR', B[19], 0, B[20]); R('elbL', 0, 0, B[21]); R('elbR', 0, 0, B[22]); if (j.head) R('head', 0, B[23], B[24] - (B[8] + B[5]) * .55 * hw);
  drape(j);
}
const discs = new Map(), urls = new Map(), keep = (m, k, f, n, d) => { if (!m.has(k)) { m.set(k, f()); if (m.size > n) { const q = m.keys().next().value; d?.(m.get(q)); m.delete(q); } } return m.get(k); };
let bTex; const cache = {}, ext = {};
// Renk seçerken biriken figürleri bırakır: yalnız sahada olmayanlar, ortak kumaş verisi kalır
function trim(live) {
  const K = Object.keys(cache).filter(k => k.startsWith('fig')); if (K.length < 60) return; const L = live();
  for (const k of K.slice(0, -12)) if (!L.has(k)) { cache[k].traverse(q => { const g = q.geometry; if (!g || q.name === 'num') return; if (q.name === 'vest') { g.attributes = { color: g.attributes.color }; g.index = null; g.morphAttributes = {}; } g.dispose(); }); delete cache[k]; }
}
function proto(key, fn) { return (cache[key] ||= fn()).clone(); }
window.Gear = {
  list: G,
  make: (k, c) => proto(k + c, () => G[k][2](c || G[k][1])),
  ball: () => proto('ball', () => {
    bTex ||= ballTex(); const g = new T.Group(), m = new T.Mesh(sph(.95, 40, 28), new T.MeshPhongMaterial({ map: bTex, shininess: 50, specular: 0x444444 }));
    m.castShadow = true; m.position.y = .95; g.add(m); return g; }),
  discCanvas: disc,
  bib: c => { const e = lum(c) > 150 ? '#14181a' : '#fff'; return `<svg class="bib" viewBox="0 0 64 64"><path d="M20 7 5 17l3 17 9-2h30l9 2 3-17L44 7q-12 9-24 0z" fill="#cfd8d4" stroke="#0006" stroke-width="1.5"/><path d="M18 6l7-2c1 20 13 20 14 0l7 2c-2 15 0 21 6 25-1 10-1 18 1 27-7 3-14 1-21 2-7-1-14 1-21-2 2-9 2-17 1-27 6-4 8-10 6-25z" fill="${c}" stroke="${e}" stroke-width="2.6"/><path d="M20 47q0 6-2 10M29 51q0 5-1 7M44 47q0 6 2 10" fill="none" stroke="${e}" stroke-opacity=".3" stroke-width="2"/></svg>`; }, // renk seçicideki yelek simgesi
  disc: (...k) => keep(urls, k.join(), () => disc(...k).toDataURL(), 80),
  orb(...k) {
    const t = keep(discs, k.join(), () => { const q = new T.CanvasTexture(disc(...k)); q.colorSpace = T.SRGBColorSpace; q.anisotropy = 4; return q; }, 60, q => q.dispose()), g = new T.Group(), m = new T.Mesh(this.circle ||= new T.CircleGeometry(1.85, 56), new T.MeshBasicMaterial({ map: t, side: T.DoubleSide }));
    m.castShadow = true; g.add(m); return g; },
  // Eklemli figür: +x yönüne bakar. Kalça ve omuz eksenleri pose() ile döner. hd: ten ve saç çeşidi
  figure: (c, shorts, v, hd = 0) => proto('fig' + c + shorts + (v || '') + '|' + hd, () => {
    const [skin, hair, hs] = LOOK[hd % LOOK.length], tr = tint(c), J = (n, x, y, z, b) => { const g = b ? b.done(18) : new T.Group(); g.name = n; g.position.set(x, y, z); return g; };
    const root = new T.Group(); root.userData.k = 'fig' + c + shorts + (v || '') + '|' + hd; const rig = J('rig', 0, 0, 0), hip = J('hip', 0, 1.55, 0); root.add(rig); rig.add(hip);
    const B = new Build().at(cyl(.5, .6, .5, 20), shorts, 0, 0, 0, 0, 0, 0, [.75, 1, 1.1])
      .at(cyl(.63, .5, 1.2, 24), c, 0, .85, 0, 0, 0, 0, [.7, 1, 1.18]).at(sph(.63, 24, 12), c, 0, 1.44, 0, 0, 0, 0, [.7, .38, 1.18])
      .at(new T.TorusGeometry(.2, .05, 6, 18), tr, .02, 1.665, 0, PI / 2, .12, 0, [1, 1.05, 1])
      .at(cyl(.17, .19, .3, 12), skin, .02, 1.74, 0), H = new Build().at(sph(.45, 22, 15), skin, .06, 2.16, 0);
    for (const z of [-1, 1]) H.at(sph(.095, 10, 8), skin, .04, 2.13, z * .44, 0, 0, 0, [.8, 1.15, .6]).at(sph(.045, 8, 6), '#1c1512', .47, 2.19, z * .15, 0, 0, 0, [.5, 1.2, 1]); H.at(sph(.06, 8, 6), skin, .51, 2.09, 0);
    hair && HAIR[hs](H, hair); const to = J('torso', 0, 0, 0, B), he = J('head', 0, 1.72, 0, H); he.traverse(q => q.geometry?.translate(0, -1.72, 0)); hip.add(to, he); if (v) to.add(vestMesh(v));
    const nm = new T.Mesh(cache['num' + !!v] ||= numGeo(!!v), cache.vestMat); nm.name = 'num'; nm.visible = false; to.add(nm);
    for (const [n, z] of [['L', -.34], ['R', .34]]) {
      const s = z < 0 ? -1 : 1, leg = J('leg' + n, 0, 1.45, z, new Build().rod([0, 0, 0], [0, -.42, 0], .29, shorts, 14).at(sph(.29, 14, 8), shorts, 0, 0, 0).at(cyl(.297, .3, .045, 14), c, 0, -.4, 0).at(new T.CylinderGeometry(.296, .299, .2, 6, 1, true, s > 0 ? -.32 : PI - .32, .64), c, 0, -.29, 0).rod([0, -.4, 0], [0, -.7, 0], .2, skin, 12));
      leg.add(J('knee' + n, 0, -.7, 0, new Build().at(sph(.2, 12, 8), skin, 0, 0, 0).rod([0, 0, 0], [0, -.2, 0], .18, skin, 12).at(cyl(.21, .165, .46, 14), c, 0, -.4, 0).at(cyl(.222, .222, .05, 14), tr, 0, -.2, 0).at(cyl(.219, .218, .04, 14), tr, 0, -.29, 0)
        .at(sph(.17, 12, 8), BOOT, .3, -.66, 0, 0, 0, 0, [1.12, .57, .92]).at(sph(.19, 12, 7), BOOT, 0, -.62, 0, 0, 0, 0, [1, .7, .86]).at(cyl(.186, .186, .13, 16), BOOT, 0, -.6, 0).at(cyl(.155, .155, .3, 12), BOOT, .15, -.65, 0, 0, 0, PI / 2, [.68, 1, 1]).at(cyl(.165, .16, .05, 12), '#e9eef0', .29, -.735, 0, 0, 0, 0, [1.12, 1, .9]).at(cyl(.165, .16, .05, 12), '#e9eef0', .02, -.735, 0, 0, 0, 0, [1.05, 1, .85]).at(box(.27, .05, .24), '#e9eef0', .15, -.735, 0).at(box(.16, .03, .13), '#e9eef0', .2, -.545, 0, 0, 0, -.12))); rig.add(leg);
      const arm = J('arm' + n, 0, 1.38, s * .78, new Build().at(sph(.212, 18, 12), c, 0, 0, 0).rod([0, 0, 0], [0, -.42, s * .06], .208, c, 18).rod([0, -.37, s * .053], [0, -.43, s * .061], .219, tr, 14).rod([0, -.4, s * .06], [0, -.62, s * .08], .14, skin, 10));
      arm.add(J('elb' + n, 0, -.62, s * .08, new Build().at(sph(.143, 14, 10), skin, 0, 0, 0).rod([0, 0, 0], [0, -.5, 0], .13, skin, 12).at(sph(.16, 10, 8), skin, 0, -.56, 0))); hip.add(arm);
    }
    return root; }),
  num(j, t, c) { const k = t ? t + '|' + (lum(c) < 150) + fontN : ''; if (!j.num || j.nk === k) return; j.nk = k; j.num.visible = !!k; if (k) j.num.material = keep(nums, k, () => numMat(String(t), lum(c) < 150), 120); if (j.vest) j.num.morphTargetInfluences = j.vest.morphTargetInfluences; },
  joints(o) { const j = {}; o.traverse(q => { if (q.name) j[q.name] = q; }); return j; },
  pose, stride, trim,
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
