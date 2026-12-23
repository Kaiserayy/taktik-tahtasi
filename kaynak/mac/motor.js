/* Hareket motoru: pas, koşu, şut ve savunma tepkisini zamana çevirir. Çizim içermez.
   kaynak/scene.js dosyasındaki oynatma mantığından ayrılmıştır. Koordinat: x sağa, z aşağı, birim 1 m. */
(() => {
const cam = {}, Gear = { ext: () => ({ x: 1, z: 1, cx: 0, cz: 0 }) };
const FIELDS = {
  tam: { n: 'Tam saha', w: 68, l: 105, m: 1 }, yarim: { n: 'Yarı saha', w: 68, l: 52.5, m: 1 }, ucte: { n: 'Son bölge', w: 68, l: 36, m: 1 },
  kucuk: { n: '7v7 sahası', w: 66, l: 95, m: .68 }, futsal: { n: 'Futsal', w: 50, l: 100, m: .4 }, bos: { n: 'Boş zemin', w: 68, l: 105, m: 1 }
};
const bounds = f => ({ x: f.w / 2, z0: -(f.l === 105 || f.l === 95 || f.l === 100 ? f.l / 2 : 52.5), get z1() { return this.z0 + f.l; } });
const cum = P => { const s = [0]; for (let i = 1; i < P.length; i++) s.push(s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return s; };
const plen = P => cum(P).pop();
function at(P, d, s = cum(P)) {
  const L = s[s.length - 1]; d = Math.max(0, Math.min(L, d));
  for (let i = 1; i < P.length; i++) if (s[i] >= d) { const k = (d - s[i - 1]) / ((s[i] - s[i - 1]) || 1); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k]; }
  return P[P.length - 1];
}
function cut(P, a, b) { const s = cum(P), o = [at(P, a, s)]; P.forEach((p, i) => { if (s[i] > a + .01 && s[i] < b - .01) o.push(p); }); o.push(at(P, b, s)); return o; }
function path(l) {
  const P = l.pts; if (P.length > 2 || !l.cp) return P; const [a, b] = P, c = l.cp;
  return Array.from({ length: 25 }, (_, i) => { const t = i / 24, u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; });
}
const height = P => Math.min(11, plen(P) * .24);
function near(items, p, r) { let b = null, m = r; for (const i of items) if (i.t === 'p' || i.t === 'ball') { const d = Math.hypot(i.x - p[0], i.z - p[1]); if (d < m) { m = d; b = i; } } return b; }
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
      if (U.m === 'hop') { const w = Math.max(2.1, (b - a) / 2 + 1.5), v = 1 - ((x - m) / w) ** 2; if (v > 0) { H[k] = Math.max(H[k], hh * v); if (v > .12) act[k] = 'jump'; } }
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
const pace = u => { const a = .14, k = 1 / (1 - a); return u < a ? k * u * u / (2 * a) : u > 1 - a ? 1 - k * (1 - u) ** 2 / (2 * a) : k * (u - a / 2); };
const turn = (a, b, t) => { const d = ((b - a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; return a + d * t; };

/* ---- oynatma: kareyi ve sıra numaralı çizgileri zamana çevirir ---- */
const SPEED = { run: 11, drib: 9, pass: 27, shot: 40 }, ease = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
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
  let prs = null, mark = {}; const M = { goal, A0, T, get prs() { return prs; }, set style(v) { Z = v; } };
  M.step = (dm, c, loc, F, fixed, now) => {
    const Y = T[dm === 'a' ? 'b' : 'a'].filter(i => !i.gk), g = goal(dm), all = T[dm].filter(i => !i.gk), small = all.length <= 4 && !T[dm].some(i => i.gk), mid = Y.reduce((a, i) => { const q = loc(i); return [a[0] + q[0] / Y.length, a[1] + q[1] / Y.length]; }, [0, 0]), core = small ? mid : g, uG = un(core[0] - c[0], core[1] - c[1]), dG = D2(c, g), inn = small ? 0 : -Math.sign(c[0]) * Math.min(1, Math.abs(c[0]) / 12), ramp = Math.min(1, now / .8);
    // baskıcı: en yakın, topla kale arasında olan önceliklidir; oklu bir savunmacı zaten baskıdaysa ikinci kişi gitmez
    const cost = i => { const q = loc(i), back = (q[0] - c[0]) * uG[0] + (q[1] - c[1]) * uG[1]; return D2(q, c) + (back < -1 ? 3 : 0) - (prs === i.id ? 2.5 : 0); }, busy = all.some(i => fixed(i) && D2(loc(i), c) < 5), O = [...F].sort((x, y) => cost(x) - cost(y)); let pr = !busy && O[0] && cost(O[0]) < Math.max(Z.lim, dG < 26 ? 16 : 0) ? O.shift() : null; prs = pr?.id || null; const pr2 = Z.two && pr && O[0] && cost(O[0]) < 13 ? O.shift() : null, cov = !small && O.length && all.length > 3 ? O.filter(i => D2(loc(i), c) < 16).sort((x, y) => D2(loc(x), [c[0] + uG[0] * 8, c[1] + uG[1] * 8]) - D2(loc(y), [c[0] + uG[0] * 8, c[1] + uG[1] * 8]))[0] : null;
    const tg = {}, sp = {}, zone = i => { const h = A0[i.id], z = h[1] + cl((c[1] - b0[1]) * (live ? .62 : .36), live ? 38 : 10) + (g[1] > h[1] ? 1 : -1) * (all.length > 5 ? Z.push * ramp : 0); return [h[0] + cl((c[0] - b0[0]) * .42, 11), live ? Math.max(FB.z0 + 7, Math.min(FB.z1 - 7, z)) : z]; };
    for (const i of F) { tg[i.id] = zone(i); sp[i.id] = 6.8; }
    if (small) { // dar alan: baskı dışındakiler en açık pas yolunu keser
      const R = Y.filter(i => D2(loc(i), c) > 3).sort((x, y) => D2(loc(x), mid) - D2(loc(y), mid)); F.filter(i => i !== pr && i !== pr2).forEach((i, n) => { const m = R[n]; if (!m) return; const q = loc(m), u = un(q[0] - c[0], q[1] - c[1]), h = Math.min(D2(q, c) * .55, 7), z = tg[i.id]; tg[i.id] = [(c[0] + u[0] * h) * .6 + z[0] * .4, (c[1] + u[1] * h) * .6 + z[1] * .4]; });
    } else { // markaj: kaleye en yakın rakipten başlayarak en uygun boş savunmacı
      const pool = new Set(F.filter(i => i !== pr && i !== pr2 && i !== cov)), nw = {}, held = all.filter(fixed).map(loc);
      for (const m of [...Y].sort((x, y) => D2(loc(x), g) - D2(loc(y), g))) { const q = loc(m), dg = D2(q, g); if (D2(q, c) < 3 || held.some(h => D2(h, q) < 3.4)) continue; const lim = dg < 24 ? 11 : full ? 8 : 6.5; let w = null, bd = lim; for (const i of pool) { const z = tg[i.id], d = Math.min(D2(z, q), D2(loc(i), q) + 1) - (mark[i.id] === m.id ? 2.5 : 0); if (d < bd) { bd = d; w = i; } } if (!w) continue; pool.delete(w); nw[w.id] = m.id;
        const a = un(g[0] - q[0], g[1] - q[1]), e = un(c[0] - q[0], c[1] - q[1]), off = Math.max(sep * .85, (dg < 20 ? 2 : dg < 36 ? 3 : 4.4) * Z.tight), h = dg < 26 ? .9 : .62, z = tg[w.id]; tg[w.id] = [z[0] + (q[0] + a[0] * off + e[0] * off * .5 - z[0]) * h, z[1] + (q[1] + a[1] * off + e[1] * off * .5 - z[1]) * h]; sp[w.id] = dg < 26 ? 9.6 : 8.2; } mark = nw;
      if (cov) { const z = tg[cov.id], q = [c[0] + uG[0] * (sep + 5) + inn * 2, c[1] + uG[1] * (sep + 5)]; tg[cov.id] = [z[0] * .3 + q[0] * .7, z[1] * .3 + q[1] * .7]; sp[cov.id] = 8.6; }
      const BL = line[dm].filter(id => tg[id] && id !== prs && id !== pr2?.id); if (BL.length > 1) { const m = BL.reduce((a, id) => a + tg[id][1], 0) / BL.length, h = dG > 26 ? .65 : .25; for (const id of BL) tg[id][1] += (m - tg[id][1]) * h; }
    }
    if (pr) { const q = [c[0] + uG[0] * (sep + .3) + inn * .9, c[1] + uG[1] * (sep + .3)], h0 = A0[pr.id], w = Math.hypot(q[0] - h0[0], q[1] - h0[1]), mx = live ? 99 : full ? 17 : 10, h = w > mx ? mx / w : 1; tg[pr.id] = [h0[0] + (q[0] - h0[0]) * h, h0[1] + (q[1] - h0[1]) * h]; sp[pr.id] = 10.4; }
    if (pr2) { tg[pr2.id] = [c[0] - uG[1] * (sep + 1) * (loc(pr2)[0] < c[0] ? -1 : 1) * Math.sign(-uG[1] || 1), c[1] + uG[1] * 1.5]; sp[pr2.id] = 10; }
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
function defend(A, state, dur, segs, G, fig, fld, ev, style, atk, back) {
  const ball = A.items.find(i => i.t === 'ball' && segs[i.id]); if (!ball) return {}; const f = FIELDS[fld?.type] || FIELDS.tam, FB = bounds(f), full = f.l > 60, Z = DST[style] || DST.denge, P = A.items.filter(i => i.t === 'p'), T = { a: P.filter(i => i.tm === 'a'), b: P.filter(i => i.tm === 'b') }; if (!T.a.length || !T.b.length) return {};
  const free = P.filter(i => i.tm !== 'c' && !segs[i.id] && !G.some(g => USE[g.k].st && Math.hypot(g.x - i.x, g.z - i.z) < 4)); if (!free.length) return {};
  const dt = .1, N = Math.ceil(dur / dt), out = {}, S = {}, sep = Math.max(...P.map(i => i.s || 1)) * (fig ? 1.7 : 3.3), at0 = Object.fromEntries(state(0).items.map(i => [i.id, i])), cl = (v, m) => Math.max(-m, Math.min(m, v)), un = vU, D2 = vD;
  for (const i of free) { S[i.id] = { x: i.x, z: i.z, vx: 0, vz: 0, c: 0, r: null }; out[i.id] = [[i.x, i.z, 0, null, 0]]; }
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
      const mx = i.gk ? 5 : sp[i.id]; let wx = (tx - q.x) * 2.3, wz = (tz - q.z) * 2.3; const w = Math.hypot(wx, wz); if (w > mx) { wx *= mx / w; wz *= mx / w; } const e = Math.min(1, dt * 5.5); q.vx += (wx - q.vx) * e; q.vz += (wz - q.vz) * e; let nx = q.x + q.vx * dt, nz = q.z + q.vz * dt;
      for (const o of P) if (o.id !== i.id) { const r = S[o.id] || I[o.id], dx = nx - r.x, dz = nz - r.z, d = Math.hypot(dx, dz) || .01, was = Math.hypot(i.x - at0[o.id].x, i.z - at0[o.id].z), min = Math.min(i.gk ? 2 : sep, was); if (d < min) { nx += dx / d * (min - d) * .8; nz += dz / d * (min - d) * .8; } }
      { const w = Math.hypot(nx - q.x, nz - q.z), m = 11 * dt; if (w > m) { nx = q.x + (nx - q.x) * m / w; nz = q.z + (nz - q.z) * m / w; } }
      nx = Math.max(-FB.x + .5, Math.min(FB.x - .5, nx)); nz = Math.max(FB.z0 + .5, Math.min(FB.z1 - .5, nz)); const sx = nx - q.x, sz = nz - q.z, v = Math.hypot(sx, sz) / dt, want = v > 5.2 ? Math.atan2(sz, sx) : Math.atan2(b.z - nz, b.x - nx); q.r = q.r == null ? want : turn(q.r, want, .35); q.c += v * dt; q.x = nx; q.z = nz; q.v = v;
    }
    for (const i of free) { const q = S[i.id]; out[i.id][k] = [q.x, q.z, q.c, q.r, q.v || 0]; if (!D.includes(i)) q.v = 0; }
  }
  for (const i of free) { const t = out[i.id]; for (let k = 1; k <= N; k++) t[k] ||= t[k - 1]; if (t[N][2] < .4) delete out[i.id]; } out.dt = dt; return out;
}
function compile(A, B, fld, op) {
  const O = { ...cam.opt?.(), ...op }, fig = !!O.fig, spawn = {}, marks = [], ev = [], own = {}, bands = {}, react = {}, res = {}, stat = {}; let users = {}, ns = 0, dur = 0; A = { ...A, items: [...tuck(A.items, fig)] }; if (B) B = { ...B, items: tuck(B.items, fig) };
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
        pos[id] = e; if (l.k === 'drib' && ball) { const D = gap(who, ball, fig); push(ball.id, { foll: id, D, from: pos[ball.id], t0: t, t1 }); pos[ball.id] = [e[0] + Math.cos(a) * D, e[1] + Math.sin(a) * D]; }
        continue;
      }
      let d = Math.max(.45, plen(P) / SPEED[l.k]), e = P[P.length - 1]; const w = G.find(i => USE[i.k].wall && inBox(i, e, 1.7)), rc = l.k === 'pass' && !w && close(pl.filter(q => q !== o.by), e, 3.2), lp = ball && last[ball.id], hd = !!(lp?.air && lp.to === o.by?.id && lp.to && t - .15 - lp.t1 < .12 && (l.k === 'shot' || l.air)), long = l.air || l.k === 'shot' || plen(P) > 24, lead = !ball || hd || !o.by || carry[ball.id] ? 0 : long ? .46 : .3, t0 = hd ? lp.t1 : t + Math.max(ball && carry[ball.id] || 0, rc && arr[rc.id] ? arr[rc.id] - d : 0, lead); if (!ball) idle.push(l.id); L.push({ l, t0, t1: t0 + d }); const pre = P[P.length - 2], inn = Math.atan2(e[1] - pre[1], e[0] - pre[0]); 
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
        const gl = G.find(i => USE[i.k].goal && inBox(i, e, 1.2)); if (gl) fx.push({ id: gl.id, k: 'net', t: t0 + d }); else if (l.k === 'shot' && fld?.type !== 'bos' && Math.abs(e[0]) < 4.4) for (const z of [0, 1]) if (Math.abs(e[1] - (z ? FB.z1 : FB.z0)) < 3 && (!z || f.l > 60)) fx.push({ field: z, k: 'net', t: t0 + d });
        if (l.k === 'shot') { const kp = pl.find(i => i.gk && Math.hypot(pos[i.id][0] - e[0], pos[i.id][1] - e[1]) < 9); if (kp && kp !== o.by) {
          const g = [0, f.l > 60 && pos[kp.id][1] > 0 ? FB.z1 : FB.z0], n = keepAt(P[0], g), k0 = pos[kp.id], w0 = Math.hypot(n[0] - k0[0], n[1] - k0[1]), clear = (x, z) => pl.every(q => q === kp || Math.hypot(pos[q.id][0] - x, pos[q.id][1] - z) > 2.1), h0 = [1, .7, .4, 0].map(q => q * Math.min(1, Math.min(3, Math.max(.3, t0 - .05 - t) * 5.5) / (w0 || 1))).find(q => !q || clear(k0[0] + (n[0] - k0[0]) * q, k0[1] + (n[1] - k0[1]) * q)), still = segs[kp.id] || fld?.type === 'bos' || Math.abs(k0[0]) > 6; // vuruştan önce açıyı kapatır
          if (!still && w0 > .3) { const q = [k0[0] + (n[0] - k0[0]) * h0, k0[1] + (n[1] - k0[1]) * h0]; push(kp.id, { gs: 1, a: k0, b: q, t0: t, t1: Math.max(t + .3, t0 - .05), lk: P[0] }); pos[kp.id] = q; }
          const w = e[0] - pos[kp.id][0], sv = Math.abs(e[1] - g[1]) > .9 && Math.hypot(w, e[1] - pos[kp.id][1]) < 4.2, dx = [1, .8, .6, .4, .2, 0].map(q => q * (sv ? Math.sign(w) * Math.max(0, Math.abs(w) - 1.5 * (kp.s || 1)) : Math.sign(w) * Math.min(2.4, Math.abs(w) * .62))).find(q => !q || clear(pos[kp.id][0] + q, pos[kp.id][1])) || 0, hi = air ? 1 : 0;
          if (Math.abs(w) > (sv ? 1.3 : .6)) { push(kp.id, { dive: Math.sign(w), dx, hi, t0: t0 + d * .3, t1: t0 + d + .12 }); pos[kp.id] = [pos[kp.id][0] + dx, pos[kp.id][1]]; end = Math.max(end, d + t0 - t + .5); } else if (sv) (kicks[kp.id] ||= []).push({ t: t0 + d, a: Math.atan2(P[0][1] - pos[kp.id][1], P[0][0] - pos[kp.id][0]), k: 'catch' }); } }
      }
      end = Math.max(end, d + t0 - t);
    }
    t += end + .15;
  }
  dur = t; if (O.react !== false && t > 0) { Object.assign(react, defend(A, state, t, segs, G, fig, fld, ev, O.dst, O.atk, !!B)); for (const k in react) if (k !== 'dt') { const e = react[k][react[k].length - 1]; pos[k] = [e[0], e[1]]; } }
  let far = 0;
  if (B) A.items.forEach(i => { const b = B.items.find(q => q.id === i.id); if (b) { const d = [b.x - pos[i.id][0], b.z - pos[i.id][1]]; if (Math.hypot(...d) > .02) { res[i.id] = d; far = Math.max(far, Math.hypot(...d)); } } });
  // istasyonlar: yerinde duran oyuncu en yakın alete geçer
  for (const p of pl) { if (react[p.id] || segs[p.id] || res[p.id] || kicks[p.id]) continue; let b = null, m = 1e9; for (const i of G) { if (!USE[i.k].st || used.has(i.id) || segs[i.id] || res[i.id]) continue; const d = Math.hypot(i.x - p.x, i.z - p.z), e = Gear.ext(i.k); if (d < Math.max(e.x, e.z) * (i.s || 1) + 1.9 && d < m) { m = d; b = i; } } if (b) { stat[p.id] = b; used.add(b.id); } }
  ns = Object.keys(stat).length; dur = Math.max(t, far > .05 ? Math.min(4, Math.max(.9, far / 13)) : 0, B ? .5 : 0, ns ? 5.4 : 0); users = Object.fromEntries(Object.entries(stat).map(([p, g]) => [g.id, p]));
  function state(tt) {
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
          const g = [h.bx + Math.cos(r) * D - Math.sin(r) * lat, h.bz + Math.sin(r) * D + Math.cos(r) * lat]; p = [s.from[0] + (g[0] - s.from[0]) * q, s.from[1] + (g[1] - s.from[1]) * q]; o.y = 0; continue; }
        if (s.tow) { const z = along(s.q, pace(u)), k = Math.min(1, z.d / 2.5), bk = z.d > s.T ? at(s.q.P, z.d - s.T, s.q.s) : [s.q.P[0][0] - Math.cos(s.q.r0 ??= along(s.q, .01).r) * (s.T - z.d), s.q.P[0][1] - Math.sin(s.q.r0) * (s.T - z.d)], a = Math.atan2(z.p[1] - bk[1], z.p[0] - bk[0]), g = [z.p[0] - Math.cos(a) * s.T, z.p[1] - Math.sin(a) * s.T]; p = [i.x + (g[0] - i.x) * k, i.z + (g[1] - i.z) * k]; o.r = turn(i.r || 0, a, k); if (live && s.k === 'chute') { o.y = .25 * k; o.sc = [1, 1 + .1 * Math.sin(tt * 17) * k, 1 + .1 * Math.cos(tt * 14) * k]; } continue; }
        if (s.gs) { const k = sm(u), v = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]); p = [s.a[0] + (s.b[0] - s.a[0]) * k, s.a[1] + (s.b[1] - s.a[1]) * k]; o.r = Math.atan2(s.lk[1] - p[1], s.lk[0] - p[0]); if (live) { o.act = 'shuf'; o.ph = v * k * 2.6; } continue; }
        if (s.dive) { o.hi = s.hi; const k = sm(u), bk = Math.max(0, Math.min(1, (tt - s.t1 - .7) / .6)); p = [p[0] + s.dx * k, p[1]]; if (bk < 1) { o.act = 'dive'; o.w = k * (1 - bk); o.dv = s.dive; { const up = f.l <= 60 || i.z < 0; o.r = up ? Math.PI / 2 : -Math.PI / 2; o.ds = up ? -1 : 1; } o.y = live ? Math.sin(Math.PI * u) * .7 : 0; } continue; }
        if (s.q && i.t === 'g') { p = along(s.q, pace(u)).p; continue; }
        if (s.q) { const z = along(s.q, pace(u)), slow = s.q.hit.length && z.act === 'lad' ? 5.2 : 1.45; p = z.p; o.y = z.y; { const m = at(s.q.P, z.d - .6, s.q.s), h = at(s.q.P, z.d + .6, s.q.s); o.r0 = o.r = Math.atan2(h[1] - m[1], h[0] - m[0]); } if (live) { o.act = z.act || 'run'; o.ph = z.d * slow; o.w = z.w; if (o.act === 'feint') { o.mv = s.q.mv; o.sd = Math.round(s.q.P[0][0]) & 1 ? 1 : -1; } } else if (z.y > .3) o.act = 'squat'; continue; }
        if (s.k === 'set') { p = at(s.P, plen(s.P) * sm(u)); o.y = 0; continue; } const len = plen(s.P), v = s.k === 'pass' || s.k === 'shot' ? (s.air ? u : 1 - Math.pow(1 - u, 1.5)) : ease(u); p = at(s.P, len * v); o.y = (s.air ? Math.sin(Math.PI * u) * s.air : 0) + (s.y0 || 0) * (1 - u) + (s.y1 || 0) * u; if (!live) { const q = tt - s.t1; if (s.dr) o.y = Math.max(0, s.y1 * (1 - (q / .34) ** 2)); else if (s.air && s.rc && !s.y1) { const k = q / .5; o.y = k < 1 ? .75 * Math.abs(Math.sin(k * Math.PI * 2)) * (1 - k) : 0; } } else if (i.t === 'ball') { const q = len * v; o.tr = [at(s.P, Math.max(0, q - (s.k === 'shot' ? 5 : 3))), p, o.y]; } if (i.t === 'g' && i.k === 'medball' && u < 1) o.rz = -u * 9;
      }
      const go = o.act === 'run' || o.act === 'jump' || o.act === 'lad' || o.act === 'dive' || o.act === 'feint', ps = i.s || 1;
      if (o.act === 'feint' && o.mv) { const w = o.w, n = [-Math.sin(o.r0), Math.cos(o.r0)], sd = o.sd || 1; if (o.mv === 'ruleta') { o.r = o.r0 + sd * Math.PI * 2 * sm(w); o.ph = w * 7; } else { const v = o.mv === 'makas' ? Math.sin(w * Math.PI * 3) * .42 * Math.sin(Math.PI * w) : Math.sin(w * Math.PI * 2) * .7 * (w < .5 ? .75 : 1); o.lt = v; p = [p[0] + n[0] * v * ps * sd, p[1] + n[1] * v * ps * sd]; } }
      for (const q of recv[i.id] || []) { const w = (tt - q.t1 + .3) / .72; if (w > 0 && w < 1 && !go) { const B2 = q.P[q.P.length - 1], A2 = q.P[Math.max(0, q.P.length - 2)]; o.act = i.gk ? (q.air ? 'claim' : 'catch') : 'trap'; o.w = w; o.hi = !!q.air; o.r = Math.atan2(A2[1] - B2[1], A2[0] - B2[0]); const g = -Math.sin(Math.PI * w) * .22 * ps; p = [p[0] + Math.cos(o.r) * g, p[1] + Math.sin(o.r) * g]; } }
      for (const k of kicks[i.id] || []) { // hazırlık, temas, devam hareketi
        const [pre, post] = k.k === 'pass' ? [.3, .38] : k.k === 'catch' ? [.3, .9] : k.k === 'head' ? [.34, .4] : [.46, .56], q = tt - k.t, w = q < 0 ? .5 + q / pre * .5 : .5 + q / post * .5; if (w <= 0 || w >= 1 || (go && q < -.12)) continue; o.r = k.a;
        if (k.thr) { o.act = 'slam'; o.w = w < .35 ? w / .35 : 1 - (w - .35) / .65; continue; } o.act = k.k; o.w = w; if (k.k === 'catch') continue; if (k.k === 'head') { o.y = (o.y || 0) + Math.sin(Math.PI * Math.min(1, w * 1.02)) * 1.15 * ps; continue; }
        const m = k.k === 'pass' ? .3 : k.k === 'cross' ? .75 : .9, g = (w < .5 ? -Math.sin(Math.PI * w * 2) * m : Math.sin(Math.PI * (w - .5) * 2) * m * .55) * ps; if (!go) p = [p[0] + Math.cos(k.a) * g, p[1] + Math.sin(k.a) * g];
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
      o.bx = p[0]; o.bz = p[1]; const d = res[i.id]; o.x = p[0] + (d ? d[0] * e : 0); o.z = p[1] + (d ? d[1] * e : 0);
      if (d && i.t === 'p' && !o.act && e > .02 && e < .98 && Math.hypot(...d) > .5) { o.act = 'run'; o.ph = Math.hypot(...d) * e * 1.45; o.r = Math.atan2(d[1], d[0]); }
      if (b) for (const k of ['w', 'h', 's', 'o']) if (typeof i[k] === 'number' && typeof b[k] === 'number' && (i.t !== 'p' || k === 's')) o[k] = i[k] + (b[k] - i[k]) * e; if (b && i.t !== 'p' && !segs[i.id] && i.r != null && b.r != null && i.r !== b.r) o.r = turn(i.r, b.r, e);
      out[i.id] = o;
    }
    const lines = A.lines.map(l => { const q = L.find(z => z.l === l); return q ? { ...l, rp: q.rp, prog: Math.max(0, Math.min(1, (tt - q.t0 + .12) / .25)), done: (u => q.q ? along(q.q, pace(u)).d / (q.q.L || 1) : l.air ? u : 1 - Math.pow(1 - u, 1.5))(Math.max(0, Math.min(1, (tt - q.t0) / (q.t1 - q.t0)))), fade: 1 } : l; });
    const links = [...A.links.map(k => ({ ...k, prog: B && !B.links.some(q => q.id === k.id) ? 1 - Math.min(1, tt / dur * 3) : 1 })), ...(B ? B.links.filter(k => !A.links.some(q => q.id === k.id)).map(k => ({ ...k, prog: Math.max(0, tt / dur * 1.5 - .5) })) : [])];
    return { items: A.items.map(i => out[i.id]), lines, links, net, time: tt };
  }
  return { dur, state, idle, marks, ev, own, moves: t > 0 || ns > 0, end: pos, endR };
}

window.Motor = { compile, path, plen, at, cut, sm, gap, bounds, FIELDS, cam };
})();
