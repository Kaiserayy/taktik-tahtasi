/* Maç Analizi: pozisyon kurma, oynatma, kayıt. Saha düz ve kuş bakışı, oyuncular yuvarlak. */
{
const M = Motor, $ = i => document.getElementById(i), kopya = o => JSON.parse(JSON.stringify(o));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const depo = {
  al(k) { try { return JSON.parse(localStorage.getItem('mac-' + k)); } catch { return null; } },
  koy(k, v) { try { localStorage.setItem('mac-' + k, JSON.stringify(v)); return true; } catch { return false; } },
  sil(k) { try { localStorage.removeItem('mac-' + k); } catch { } }
};
const FONT = '"Barlow Semi Condensed","Arial Narrow",system-ui,sans-serif', BOY = 1.3, R = 1.85 * BOY, UX = 34, UZ = 52.5;
const uzak = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), sinir = (v, a, b) => Math.max(a, Math.min(b, v)), oteki = t => t === 'a' ? 'b' : 'a';
const yon = t => t === 'a' ? -1 : 1; // a takımı -z kalesine, b takımı +z kalesine hücum eder
const koyuMu = c => { const n = parseInt(c.slice(1), 16); return ((n >> 16) * 299 + (n >> 8 & 255) * 587 + (n & 255) * 114) / 1000 < 150; };

/* ---------- dizilişler ve hazır başlangıçlar ---------- */
const DIZILIS = ['4-3-3', '4-4-2', '4-2-3-1', '4-1-4-1', '4-5-1', '3-5-2', '3-4-3', '5-3-2', '5-4-1'];
// ilk, son: savunma ve hücum hattının kendi kalesine uzaklığı (saha boyunun oranı)
function dizi(tm, form, ilk = .15, son = .455, kay = 0) {
  const d = -yon(tm), Z = u => d * (UZ - u * 105), W = [[1, 0, Z(.045)]], S = form.split('-').map(Number); let n = 2;
  S.forEach((c, r) => { const u = ilk + (son - ilk) * r / (S.length - 1); for (let k = 0; k < c; k++) { const v = c === 1 ? 0 : (k / (c - 1) - .5) * (c === 2 ? .34 : c === 3 ? .56 : .78); W.push([n++, -v * 68 * d + kay, Z(u + (c > 3 && (k === 0 || k === c - 1) ? .02 : 0))]); } });
  return W;
}
// Duran toplar a takımı kullanıyormuş gibi yazılır; b için saha döndürülür
const HAZIR = {
  basla: ['Başlama', (h, s, F) => ({ h: dizi('a', F[h]).map(q => q[0] === 10 ? [10, 1, 1.5] : q), s: dizi('b', F[s]).map(q => Math.hypot(q[1], q[2]) < 11 ? [q[0], q[1], -11.5] : q), t: 10 })],
  hucum: ['Set hücumu', (h, s, F) => ({ h: dizi('a', F[h], .4, .8), s: dizi('b', F[s], .13, .38), t: 6 })],
  kontra: ['Kontra atak', (h, s, F) => ({ h: dizi('a', F[h], .17, .5), s: dizi('b', F[s], .34, .74), t: 8 })],
  korner: ['Korner', () => ({ h: [[1, 0, 34], [2, 14, -14], [3, -12, -12], [4, -5, -39], [5, 0, -36], [6, 6, -29], [7, 33.4, -51.6], [8, -10, -33], [9, 5, -39.5], [10, 10, -42], [11, 26, -44]], s: [[1, 0, -50.8], [2, 4.6, -50.6], [3, -7, -47], [4, -2, -46], [5, 3, -46], [6, 8, -47], [7, 1, -31], [8, -4, -41.8], [9, 0, -8], [10, 14, -40], [11, 22, -42]], t: 7 })],
  frikik: ['Serbest vuruş', () => ({ h: [[1, 0, 34], [2, 16, -12], [3, -16, -14], [4, 8, -35], [5, 12.5, -34], [6, 0, -16], [7, 20, -30], [8, -3.5, -25], [9, 4, -35.5], [10, -7, -28], [11, -20, -32]], s: [[1, 2, -51], [2, -9, -37.5], [3, 16, -37], [4, 5.5, -39.6], [5, 10.5, -38.6], [6, -5.4, -37.9], [7, 21, -35], [8, -1.8, -37.9], [9, 0, -8], [10, 1.8, -37.5], [11, -18, -36]], t: 10 })],
  penalti: ['Penaltı', () => ({ h: [[1, 0, 40], [2, 18, -14], [3, -18, -14], [4, 6, -8], [5, -6, -8], [6, 0, -28], [7, 12, -33.5], [8, -5, -32], [9, 0, -40.5], [10, 6, -32], [11, -12, -33.5]], s: [[1, 0, -51.8], [2, 15, -32.5], [3, -15, -32.5], [4, -8.5, -32.5], [5, 9, -32.5], [6, 3, -31], [7, 20, -28], [8, -2, -28], [9, 0, -4], [10, 6, -24], [11, -20, -28]], t: 9 })]
};
function kur(m, ad, hucum = 'a') {
  const sv = oteki(hucum), q = HAZIR[ad][1](hucum, sv, m.form), k = hucum === 'a' ? 1 : -1; m.hazir = ad; m.hucum = hucum;
  const eski = id => m.p.find(i => i.id === id)?.ad || '';
  m.p = [[hucum, q.h], [sv, q.s]].flatMap(([tm, L]) => L.map(([n, x, z]) => ({ id: tm + n, tm, n, ad: eski(tm + n), x: sinir(x * k, -UX, UX), z: z * k })));
  m.top = hucum + q.t; m.ev = [];
}

/* ---------- veri ---------- */
const yeniId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
function bosMac(kay) {
  const m = { v: 1, id: yeniId(), ad: 'Yeni pozisyon', lig: '', skor: [0, 0], dk: 1, a: { n: 'Beyaz takım', k: 'BEY', c: '#f4f6f5', g: '#ffd93b' }, b: { n: 'Kırmızı takım', k: 'KIR', c: '#d02f34', g: '#1f5a3d' }, form: { a: '4-3-3', b: '4-4-2' }, p: [], ev: [], kamera: 'tam', isim: 'oyunda', ok: true, tekrar: true, stil: 'denge', bicim: '9:16' };
  if (kay) for (const k of ['a', 'b', 'form', 'lig', 'p', 'skor', 'kamera', 'isim', 'ok', 'tekrar', 'stil', 'bicim']) m[k] = kopya(kay[k]);
  kur(m, 'hucum'); return m;
}
function ornek() {
  const m = bosMac(); m.id = 'ornek'; m.ad = 'Örnek: Kanattan gelen gol'; m.dk = 63; m.skor = [1, 1]; m.lig = 'Örnek maç';
  Object.assign(m.a, { n: 'Kuzey SK', k: 'KUZ' }); Object.assign(m.b, { n: 'Liman FK', k: 'LİM' });
  const P = { a6: ['Emre', 9, -8], a8: ['Kerem', 1, -20], a9: ['Deniz', 2, -31], a7: ['Arda', 22, -26], a2: ['Ozan', 29, -6], a11: ['Mert', -21, -27], a10: ['Can', -8, -29] };
  for (const [id, [ad, x, z]] of Object.entries(P)) Object.assign(m.p.find(i => i.id === id), { ad, x, z });
  m.top = 'a6'; m.ev = [
    { id: 'e1', k: 'pas', to: 'a7', not: 'Top sağa açılır, rakip savunma o tarafa kayar.' },
    { id: 'e2', k: 'kos', by: 'a2', p: [30, -37] }, { id: 'e3', k: 'pas', to: 'a2', p: [30, -37], not: 'Sağ kanatta boşluk oluştu. 2 numara oraya koşar.' },
    { id: 'e4', k: 'kos', by: 'a9', p: [3, -44] }, { id: 'e5', k: 'hava', to: 'a11', p: [-6, -43.5], not: '9 numaranın koşusu savunmayı çeker, 11 numara arka direğe gelir.' }, { id: 'e6', k: 'sut', son: 'sol' }];
  return m;
}
let m, C = null, plan = null, sekme = 'atak', arac = null, kosan = null, sec = null, adim = null, gecmis = [], gelecek = [], bak = { z: 1, x: 0, y: 0 }, kirli = true;
const idx = () => depo.al('liste') || [], bul = id => m.p.find(i => i.id === id), kisa = i => i ? i.ad || i.n + ' numara' : '';
function yaz() { if (!depo.koy('p-' + m.id, m) && !yaz.u) { yaz.u = 1; sor('Bu tarayıcı kayda izin vermiyor. Pozisyon, sayfa kapanınca silinir.', [['Tamam']]); } depo.koy('liste', [{ id: m.id, ad: m.ad }, ...idx().filter(q => q.id !== m.id)]); depo.koy('son', m.id); }
function degisti(ciz = true) { const s = JSON.stringify(m); if (gecmis.at(-1) !== s) { gecmis.push(s); if (gecmis.length > 80) gecmis.shift(); gelecek = []; } C = plan = null; yaz(); ciz ? arayuz() : ust(); }
function ac(d) { m = d; gecmis = [JSON.stringify(m)]; gelecek = []; C = plan = null; sec = adim = arac = kosan = null; bak = { z: 1, x: 0, y: 0 }; yaz(); arayuz(); }
function geriAl(A, B) { if (A === gecmis ? A.length < 2 : !A.length) return; if (A === gecmis) { B.push(A.pop()); m = JSON.parse(A.at(-1)); } else { const s = A.pop(); B.push(s); m = JSON.parse(s); } C = plan = null; sec = adim = arac = kosan = null; yaz(); arayuz(); }

/* ---------- olaylardan hareket ---------- */
// Top her zaman son sahibindedir. Koşular, ardından gelen top hareketiyle aynı anda başlar.
function derle() {
  if (C) return C;
  const pos = {}, L = [], adimlar = []; m.p.forEach(i => { pos[i.id] = [i.x, i.z]; });
  const top0 = bul(m.top), t0 = top0 || m.p[0]; let sahip = t0?.id || null, n = 0, bekle = [], gol = null, sut = null;
  const cizgi = (k, a, b, ek) => { const id = 'l' + L.length; L.push({ id, k, n, pts: [a, b], ...ek }); return id; };
  const kosular = () => { const S = []; for (const q of bekle) { S.push(cizgi('run', pos[q.by], q.p)); pos[q.by] = q.p; } bekle = []; return S; };
  const bosalt = () => { if (!bekle.length) return; n++; const e = bekle.map(q => q.e); kosular(); adimlar.push({ n, ev: e, sahip }); };
  for (const e of m.ev) {
    if (gol) break;
    if (e.k === 'kos') { if (!bul(e.by) || e.by === sahip) continue; if (bekle.some(q => q.by === e.by)) bosalt(); if (uzak(pos[e.by], e.p) > .3) bekle.push({ by: e.by, p: e.p, e: e.id }); continue; }
    if (!sahip) continue; const by = sahip, a = bul(by), ev = [...bekle.map(q => q.e), e.id];
    if ((e.k === 'pas' || e.k === 'hava') && (!bul(e.to) || e.to === by)) continue;
    if (bekle.some(q => q.by === by)) bosalt();
    if (e.k === 'pas' || e.k === 'hava') {
      if (e.p) { bekle = bekle.filter(q => q.by !== e.to); if (uzak(pos[e.to], e.p) > .3) bekle.push({ by: e.to, p: e.p, e: e.id }); }
      n++; const c = pos[by]; kosular(); const l = cizgi('pass', c, pos[e.to], { air: e.k === 'hava' }); adimlar.push({ n, ev, sahip: by, to: e.to, l }); sahip = e.to;
    } else if (e.k === 'sur') { n++; const c = pos[by]; kosular(); cizgi('drib', c, e.p, { mv: 'yok' }); pos[by] = e.p; adimlar.push({ n, ev, sahip: by }); }
    else if (e.k === 'sut') {
      n++; kosular(); const y = yon(a.tm), G = y * UZ, sx = pos[by][0] < 0 ? -1 : 1, son = e.son, x = { sol: -2.7, sag: 2.7, orta: .4 * sx, kurtaris: -1.9 * sx, dis: -5.6 * sx }[son];
      const l = cizgi('shot', pos[by], [x, son === 'kurtaris' ? G - y * 1.7 : son === 'dis' ? G + y * 3 : G + y * 1.3]); sut = { l, tm: a.tm, y }; adimlar.push({ n, ev, sahip: by, l });
      if (son === 'kurtaris') sahip = m.p.find(i => i.tm !== a.tm && i.n === 1)?.id || null; else { sahip = null; if (son !== 'dis') gol = { l, by, tm: a.tm, asist: adimlar.at(-2)?.to === by && bul(adimlar.at(-2).sahip).tm === a.tm ? adimlar.at(-2).sahip : null, y }; }
    }
  }
  bosalt();
  if (gol) { // gol sevinci: golcü köşeye koşar, yakın arkadaşları peşinden gider
    n++; const s = pos[gol.by], sx = s[0] < 0 ? -1 : 1, H = [sx * 25, gol.y * 45], K = m.p.filter(i => i.tm === gol.tm && i.id !== gol.by && i.n !== 1).sort((a, b) => uzak(pos[a.id], H) - uzak(pos[b.id], H)).slice(0, 3);
    cizgi('run', s, H, { gizli: 1 }); K.forEach((i, k) => cizgi('run', pos[i.id], [H[0] + [-sx * 5, 1, -sx * 4][k], H[1] - gol.y * [1, 6, 5.5][k]], { gizli: 1 }));
  }
  const items = m.p.map(i => ({ id: i.id, t: 'p', tm: i.tm, n: i.n, gk: i.n === 1, x: i.x, z: i.z, s: BOY })); if (t0) { const y = yon(t0.tm); items.push({ id: 'top', t: 'ball', s: BOY * .8, x: t0.x, z: t0.z + y * 2.9 }); }
  const c = M.compile({ items, lines: L, links: [] }, null, { type: 'tam' }, { fig: false, react: m.stil !== 'yok', dst: m.stil, atk: m.stil !== 'yok' });
  adimlar.forEach(a => { a.t = c.marks[a.n - 1]; const v = c.ev.find(q => q.id === a.l); if (v) { a.te = v.t; a.ts = v.t + v.d; } });
  const G = gol && c.ev.find(q => q.id === gol.l), Sv = sut && c.ev.find(q => q.id === sut.l);
  return C = { c, L, adimlar, sahip, gol: gol && { ...gol, t: G.t + G.d }, sut: sut && { ...sut, t: Sv.t, son: Sv.t + Sv.d }, dur: c.dur, bas: { items, lines: [] } };
}
const an = t => { const d = derle(); return d.L.length ? d.c.state(Math.min(t, d.dur)) : { items: d.bas.items, lines: [] }; };

/* ---------- oynatma planı: canlı, donan kare, geçiş, tekrar ---------- */
function planla() {
  if (plan) return plan; const d = derle(), S = []; let T = 0; const ek = (dt, q) => { S.push({ T, d: dt, ...q }); T += dt; };
  ek(.9, { t0: 0, t1: 0 }); let t = 0; const son = d.gol ? Math.min(d.dur, d.gol.t + 2.6) : d.dur;
  for (const a of d.adimlar) {
    const e = a.ev.map(i => m.ev.find(q => q.id === i)), not = e.map(q => q.not).filter(Boolean).join(' '), of = e.some(q => q.of) && a.to && bul(a.to).tm === bul(a.sahip).tm; if (!not && !of) continue;
    const x = of ? Math.max(a.t, a.te - .02) : a.t; if (x > t) ek(x - t, { t0: t, t1: x }); t = x; ek(Math.max(2.4, 1.4 + not.length * .045), { t0: x, t1: x, donuk: a, not, of });
  }
  if (son > t) ek(son - t, { t0: t, t1: son }); ek(.9, { t0: son, t1: son });
  if (m.tekrar && d.sut) { const a = Math.max(0, d.sut.t - 2.6), b = Math.min(d.dur, d.sut.son + .5); ek(.8, { t0: son, t1: a, gecis: 1 }); ek((b - a) / .42, { t0: a, t1: b, tekrar: 1 }); ek(.8, { t0: b, t1: b, tekrar: 1 }); }
  // Kamera hedefi: topun yolu, golden sonra golcü; iki yönlü yumuşatılır
  const N = Math.ceil(d.dur / .05) + 1; let F = Array.from({ length: N }, (_, k) => { const s = an(k * .05).items, o = s.find(i => i.id === (d.gol && k * .05 > d.gol.t + .4 ? d.gol.by : 'top')) || { x: 0, z: 0 }; return [o.x, o.z]; });
  for (let r = 0; r < 3; r++) F = F.map((_, k) => { let x = 0, z = 0, n = 0; for (let j = -6; j <= 6; j++) { const q = F[sinir(k + j, 0, N - 1)]; x += q[0]; z += q[1]; n++; } return [x / n, z / n]; });
  return plan = { S, T, F };
}
const odak = t => { const F = planla().F, u = sinir(t / .05, 0, F.length - 1), k = Math.floor(u), a = F[k], b = F[Math.min(F.length - 1, k + 1)]; return [a[0] + (b[0] - a[0]) * (u - k), a[1] + (b[1] - a[1]) * (u - k)]; };
function kare(T) { // planın T anındaki görüntü
  const P = planla(), d = derle(), q = P.S.findLast(s => s.T <= T) || P.S[0], u = sinir((T - q.T) / q.d, 0, 1); let t = q.t0 + (q.t1 - q.t0) * u, tk = q.tekrar; if (q.gecis) { t = u < .5 ? q.t0 : q.t1; tk = u >= .5; }
  return { ...an(t), t, u, donuk: q.donuk, not: q.not, of: q.of, gecis: q.gecis ? u : null, tekrar: tk, gol: d.gol && (tk || t >= d.gol.t), yazi: d.gol && !tk && t > d.gol.t + .15 && (q.gecis == null || u < .5), izle: 1 };
}

/* ---------- çizim ---------- */
let W = 1, H = 1, K = 1, yatay = false, g = $('c').getContext('2d'), olc = {};
// Yatay ekranda saha döner; a takımı dikeyde yukarı, yatayda sağa hücum eder
const px = (x, z) => { const [a, b] = yatay ? [-z, x] : [x, z]; return [olc.ox + (a - olc.cx) * K, olc.oy + (b - olc.cy) * K]; };
const zemin = (X, Y) => { const a = (X - olc.ox) / K + olc.cx, b = (Y - olc.oy) / K + olc.cy; return yatay ? [b, -a] : [a, b]; };
function kadraj(v) {
  yatay = W > H * 1.1; const gx = yatay ? 114 : 76, gy = yatay ? 76 : 114, ust = v?.izle ? Math.min(W, H) * .11 : 6, h = H - ust, tam = Math.min(W / gx, h / gy);
  let z = bak.z, c = [bak.x, bak.y]; if (v?.izle) { z = 1; c = [0, 0]; const y = derle().sut?.y; if (v.tekrar || m.kamera === 'takip') { const f = odak(v.t); z = v.tekrar ? 2 : 1.75; const w = v.tekrar && y ? [f[0] * .6, f[1] * .55 + y * 42 * .45] : f; c = yatay ? [-w[1], w[0]] : w; } }
  K = tam * z; const mx = Math.max(0, gx / 2 - W / K / 2), my = Math.max(0, gy / 2 - h / K / 2); olc = { ox: W / 2, oy: ust + h / 2, cx: sinir(c[0], -mx, mx), cy: sinir(c[1], -my, my) }; if (!v?.izle) { bak.x = olc.cx; bak.y = olc.cy; }
}
const yol = P => { g.beginPath(); P.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...px(...q))); };
function saha() {
  g.fillStyle = '#46886a'; g.fillRect(0, 0, W, H); g.fillStyle = '#4c8f71';
  for (let i = 0; i < 12; i += 2) { const a = px(-UX, -UZ + i * 8.75), b = px(UX, -UZ + (i + 1) * 8.75); g.fillRect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); }
  g.strokeStyle = g.fillStyle = '#d9efe3'; g.lineWidth = Math.max(1, K * .2); g.lineJoin = 'round';
  const kutu = (x, z0, z1) => { yol([[-x, z0], [x, z0], [x, z1], [-x, z1]]); g.closePath(); g.stroke(); }, daire = (x, z, r) => { g.beginPath(); g.arc(...px(x, z), r * K, 0, 7); }, yay = (x, z, r, a, b) => { yol(Array.from({ length: 25 }, (_, i) => { const t = a + (b - a) * i / 24; return [x + r * Math.cos(t), z + r * Math.sin(t)]; })); g.stroke(); };
  kutu(UX, -UZ, UZ); yol([[-UX, 0], [UX, 0]]); g.stroke(); daire(0, 0, 9.15); g.stroke(); daire(0, 0, .4); g.fill();
  for (const y of [-1, 1]) {
    const G = y * UZ; kutu(20.16, G, G - y * 16.5); kutu(9.16, G, G - y * 5.5); daire(0, G - y * 11, .4); g.fill(); const h = Math.acos(5.5 / 9.15); yay(0, G - y * 11, 9.15, -y * Math.PI / 2 - h, -y * Math.PI / 2 + h);
    for (const s of [-1, 1]) yay(s * UX, G, 1, s < 0 ? 0 : Math.PI, s < 0 ? -y * Math.PI / 2 : Math.PI + y * Math.PI / 2);
    g.save(); g.lineWidth = Math.max(.5, K * .07); g.globalAlpha = .6; for (let i = 1; i < 8; i++) { yol([[-3.66 + i * .915, G], [-3.66 + i * .915, G + y * 2.4]]); g.stroke(); } for (let i = 1; i < 3; i++) { yol([[-3.66, G + y * i * .8], [3.66, G + y * i * .8]]); g.stroke(); } g.restore();
    g.save(); g.strokeStyle = '#fff'; g.lineWidth = Math.max(2, K * .34); yol([[-3.66, G], [-3.66, G + y * 2.4], [3.66, G + y * 2.4], [3.66, G]]); g.stroke(); g.restore();
  }
}
function ok(l, items, pr = 1, a = .9) {
  let P = l.rp || M.path(l), L = M.plen(P); const yakin = (q, ic) => items.some(i => i.t === 'p' && uzak([i.x, i.z], q) < 1.6) ? ic : 0, s = yakin(P[0], R + .5), e = l.k === 'shot' ? 0 : yakin(P.at(-1), R + .6);
  if (L < s + e + 1.5) return; P = M.cut(P, s, s + (L - e - s) * pr); L = M.plen(P); if (L < .8) return;
  const renk = { pass: '#ffffff', run: '#ffffff', drib: '#ffeb9c', shot: '#ff9d90' }[l.k], hl = Math.min(L * .6, 2.1), b = M.cut(P, 0, L - hl * .8), w = Math.max(1.6, K * .34); g.save(); g.globalAlpha = a; g.strokeStyle = g.fillStyle = renk; g.lineWidth = w; g.lineCap = l.k === 'run' ? 'butt' : 'round'; g.lineJoin = 'round';
  if (l.k === 'run') g.setLineDash([K * 1.3, K * .9]);
  if (l.k === 'drib') { const n = Math.ceil(M.plen(b) / .25), bl = M.plen(b); yol(Array.from({ length: n + 1 }, (_, i) => { const d = bl * i / n, p = M.at(b, d), q = M.at(P, Math.min(L, d + .3)), r = M.at(P, Math.max(0, d - .3)), an = Math.atan2(q[1] - r[1], q[0] - r[0]), k = Math.sin(d * 2.6) * .45 * Math.min(1, d, bl - d); return [p[0] - Math.sin(an) * k, p[1] + Math.cos(an) * k]; })); }
  else if (l.air) { const [x0, y0] = px(...b[0]), [x1, y1] = px(...b.at(-1)); g.beginPath(); g.moveTo(x0, y0); const k = .16; g.quadraticCurveTo((x0 + x1) / 2 + (y1 - y0) * k, (y0 + y1) / 2 - (x1 - x0) * k, x1, y1); }
  else yol(b);
  g.stroke(); g.setLineDash([]); const u = px(...P.at(-1)), q = l.air ? (() => { const [x0, y0] = px(...b[0]); return [(x0 + u[0]) / 2 + (u[1] - y0) * .16, (y0 + u[1]) / 2 - (u[0] - x0) * .16]; })() : px(...M.at(P, L - hl)), an = Math.atan2(u[1] - q[1], u[0] - q[0]), z = hl * K; g.beginPath(); g.moveTo(...u); for (const s of [-1, 1]) g.lineTo(u[0] - z * Math.cos(an + s * .42), u[1] - z * Math.sin(an + s * .42)); g.fill(); g.restore();
}
function yuvarlak(i, vurgu) {
  const p = bul(i.id), [x, y] = px(i.x, i.z), r = R * K, c = i.gk ? m[i.tm].g : m[i.tm].c; g.save();
  if (vurgu) { const q = g.createRadialGradient(x, y, r * .8, x, y, r * 2.3); q.addColorStop(0, '#ffe94ae0'); q.addColorStop(1, '#ffe94a00'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r * 2.3, 0, 7); g.fill(); }
  g.fillStyle = '#0a24188c'; g.beginPath(); g.arc(x - r * .16, y + r * .16, r, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  const q = g.createLinearGradient(0, y - r, 0, y + r); q.addColorStop(0, '#ffffff42'); q.addColorStop(.45, '#ffffff00'); q.addColorStop(1, '#00000040'); g.fillStyle = q; g.fill(); g.lineWidth = r * .07; g.strokeStyle = '#0000006b'; g.stroke(); g.beginPath(); g.arc(x, y, r * .88, 0, 7); g.strokeStyle = '#ffffff50'; g.stroke();
  const k = koyuMu(c); g.font = `800 ${r * 1.12}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = r * .2; g.strokeStyle = k ? '#0000008c' : '#ffffff99'; g.fillStyle = k ? '#fff' : '#14181a'; g.strokeText(p.no || p.n, x, y + r * .06); g.fillText(p.no || p.n, x, y + r * .06); g.restore();
}
function etiket(i) { const ad = bul(i.id)?.ad; if (!ad) return; const [x, y] = px(i.x, i.z), z = Math.max(11, Math.min(W, H) * .026, K * 1.5), r = R * K; g.save(); g.font = `600 ${z}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(ad).width + z * .9; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x - w / 2, y + r + z * .15, w, z * 1.3, z * .65); g.fill(); g.fillStyle = '#14181a'; g.fillText(ad, x, y + r + z * .84); g.restore(); }
function topCiz(b) { // havadaki top büyür, gölgesi ayrılır
  const h = b.y || 0, [x, y] = px(b.x, b.z), r = Math.max(4, K * 1.05) * (1 + h * .07), d = K * h * .28; g.save(); g.fillStyle = '#06200f70'; g.beginPath(); g.arc(x - K * .2 - d, y + K * .2 + d, r * .95, 0, 7); g.fill(); g.translate(x, y); g.rotate((b.x + b.z) * .5); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.lineWidth = Math.max(.8, r * .14); g.strokeStyle = '#14181a'; g.stroke(); g.clip(); g.fillStyle = '#14181a';
  const bes = (X, Y, s) => { g.beginPath(); for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; g.lineTo(X + Math.cos(a) * s, Y + Math.sin(a) * s); } g.fill(); }; bes(0, 0, r * .4); for (let i = 0; i < 5; i++) { const a = i * 1.2566 - .94; bes(Math.cos(a) * r, Math.sin(a) * r, r * .34); } g.restore();
}
function ofsayt(v) { // sondan ikinci savunmacı ile top; hangisi kaleye yakınsa çizgi oradan geçer
  const tm = bul(v.donuk.sahip).tm, y = yon(tm), D = v.items.filter(i => i.t === 'p' && i.tm !== tm).map(i => i.z * y).sort((a, b) => b - a), top = v.items.find(i => i.t === 'ball').z * y, h = v.items.find(i => i.id === v.donuk.to), z = Math.max(D[1] ?? 0, top, 0), var_ = h.z * y > z + .15;
  g.save(); g.strokeStyle = var_ ? '#ff5a4d' : '#ffe94a'; g.lineWidth = Math.max(2, K * .4); yol([[-UX, z * y], [UX, z * y]]); g.stroke(); g.restore(); return var_ ? 'Ofsayt' : 'Ofsayt değil';
}
function satirlar(t, w) { const O = []; let l = ''; for (const k of t.split(/\s+/)) { if (l && g.measureText(l + ' ' + k).width > w) { O.push(l); l = k; } else l = l ? l + ' ' + k : k; } if (l) O.push(l); return O; }
const sigdir = (t, w, z, k = 800) => { do g.font = `${k} ${z}px ${FONT}`; while (g.measureText(t).width > w && (z *= .94) > 6); };
function ustYazi(v, hukum) {
  const U = Math.min(W, H), z = U * .042, h = z * 1.75, y = U * .025, d = derle(); let x = U * .03; g.save(); g.textBaseline = 'middle'; g.textAlign = 'center';
  const hucre = (t, w, bg, c) => { g.fillStyle = bg; g.fillRect(x, y, w, h); g.fillStyle = c; sigdir(t, w * .88, z); g.fillText(t, x + w / 2, y + h / 2 + z * .05); x += w; }, renk = c => { g.fillStyle = c; g.fillRect(x, y, z * .4, h); x += z * .4; };
  const s = [...m.skor]; if (v.gol) s[d.gol.tm === 'a' ? 0 : 1]++; const sn = Math.floor(Math.min(v.t, d.gol ? d.gol.t : 1e9));
  renk(m.a.c); hucre(m.a.k, z * 2.5, '#fff', '#14231b'); hucre(`${s[0]} - ${s[1]}`, z * 2.7, '#173a2c', '#fff'); hucre(m.b.k, z * 2.5, '#fff', '#14231b'); renk(m.b.c); hucre(v.tekrar ? 'Tekrar' : `${m.dk}:${String(sn % 60).padStart(2, '0')}`, z * 2.6, '#ffe94a', '#14231b');
  if (m.lig) { g.textAlign = 'right'; g.fillStyle = '#fff'; sigdir(m.lig, W - x - U * .06, z * .85, 700); g.fillText(m.lig, W - U * .03, y + h / 2); }
  if (v.donuk) { // anlatım kutusu
    const t = [hukum, v.not].filter(Boolean).join('. ').replace(/\.\. /g, '. '), f = U * .046, w = Math.min(W * .92, U * 1.35); g.font = `600 ${f}px ${FONT}`; g.textAlign = 'left'; const L = satirlar(t, w - f * 1.6), bh = L.length * f * 1.28 + f, X = (W - w) / 2, a = Math.min(1, v.u * 8, (1 - v.u) * 10 + .001); g.globalAlpha = a;
    const he = [v.donuk.sahip, v.donuk.to].map(i => v.items.find(q => q.id === i)).filter(Boolean).map(i => px(i.x, i.z)[1]), alt = H - bh - U * .035, Y = he.some(q => q > alt - R * K) && !he.some(q => q < y + h * 1.4 + bh + R * K) ? y + h * 1.4 : alt; g.fillStyle = '#173a2cf2'; g.beginPath(); g.roundRect(X, Y, w, bh, f * .5); g.fill(); g.fillStyle = '#fff'; L.forEach((l, i) => g.fillText(l, X + f * .8, Y + f * .5 + f * 1.28 * (i + .5))); g.globalAlpha = 1;
  }
  if (v.yazi) { // gol yazısı
    const T = m[d.gol.tm], a = M.sm((v.t - d.gol.t - .15) / .35), bh = U * .15, w = Math.min(W * .92, U * 1.1), X = (W - w) / 2, Y = H - bh - U * .05, gw = w * .3; g.save(); g.beginPath(); g.rect(X, Y, w * a, bh); g.clip(); g.fillStyle = '#fff'; g.fillRect(X, Y, w, bh); g.fillStyle = T.c; g.fillRect(X, Y, gw, bh); g.strokeStyle = '#14231b30'; g.strokeRect(X, Y, gw, bh); g.fillStyle = koyuMu(T.c) ? '#fff' : '#14231b'; g.textAlign = 'center'; sigdir('GOL', gw * .8, bh * .62); g.fillText('GOL', X + gw / 2, Y + bh * .53);
    const p = bul(d.gol.by), as = d.gol.asist && bul(d.gol.asist), tx = X + gw + bh * .2, tw = w - gw - bh * .35; g.textAlign = 'left'; g.fillStyle = '#14231b'; const ad = p.ad ? `${p.ad} ${p.no || p.n}` : `${p.no || p.n} numara`; sigdir(ad, tw, bh * .4); g.fillText(ad, tx, Y + bh * .35); const alt = `${T.n}, ${m.dk}. dakika${as ? `. Asist: ${kisa(as)}` : ''}`; sigdir(alt, tw, bh * .24, 600); g.fillText(alt, tx, Y + bh * .73); g.restore();
  }
  if (v.gecis != null) { const u = v.gecis, a = u < .5 ? 0 : (u - .5) * 2, b = u < .5 ? u * 2 : 1, k = H * .3, X0 = a * (W + k) - k, X1 = b * (W + k) - k; g.fillStyle = '#ffe94a'; g.beginPath(); g.moveTo(X0, 0); g.lineTo(X1 + k, 0); g.lineTo(X1, H); g.lineTo(X0 - (a ? k : 0), H); g.fill(); if (u > .3 && u < .7) { g.fillStyle = '#14231b'; g.textAlign = 'center'; g.font = `800 ${U * .16}px ${FONT}`; g.fillText('Tekrar', W / 2, H / 2); } }
  g.restore();
}
function ciz(v) {
  kadraj(v); saha(); const d = derle(), O = new Set(d.adimlar.flatMap(a => [a.sahip, a.to]).concat(m.ev.map(e => e.by)).filter(Boolean)); let hukum = '';
  if (v.of) hukum = ofsayt(v);
  for (const l of v.lines) {
    if (l.gizli) continue; if (v.donuk && l.n === v.donuk.n) { ok({ ...l, rp: l.rp }, v.items, M.sm(v.u * 3.5), .95); continue; }
    if (v.izle) { if (m.ok && !v.donuk && l.prog > .02 && l.done < .97) ok(l, v.items, l.prog, .7 * (1 - l.done * .5)); } else ok(l, v.items, 1, v.parlak == null || l.n === v.parlak ? .95 : .3);
  }
  const V = new Set(v.donuk ? [v.donuk.sahip, v.donuk.to] : v.vurgu || []), oy = v.items.filter(i => i.t === 'p'); oy.forEach(i => yuvarlak(i, V.has(i.id))); v.items.filter(i => i.t === 'ball').forEach(topCiz);
  if (v.izle ? m.isim !== 'yok' : 1) oy.filter(i => v.izle ? m.isim === 'hepsi' || O.has(i.id) : i.id === sec || (sekme === 'atak' && O.has(i.id))).forEach(etiket); if (v.izle) ustYazi(v, hukum);
}

/* ---------- kurma ekranı ---------- */
const DAHA = { pas: ['Pas', 'Pası alacak oyuncuya ya da boş alana dokun'], hava: ['Orta', 'Havadan topu alacak oyuncuya ya da boş alana dokun'], sur: ['Sür', 'Topun sürüleceği yere dokun'], kos: ['Koşu', 'Koşacak oyuncuya dokun'], sut: ['Şut', ''] };
const SON = { sol: 'Gol, sol köşe', orta: 'Gol, orta', sag: 'Gol, sağ köşe', kurtaris: 'Kaleci kurtarır', dis: 'Dışarı' };
const sonAn = () => { const d = derle(); return an(d.gol ? d.gol.t - .01 : d.dur); };
function gorunum() { // düzenlerken: Atak sekmesinde son durum, diğerlerinde başlangıç
  const d = derle(); if (sekme !== 'atak') return { items: d.bas.items, lines: [], vurgu: [sec] };
  const a = adim && d.adimlar.find(q => q.ev.includes(adim)), v = a ? an(a.ts || d.adimlar[d.adimlar.indexOf(a) + 1]?.t || d.dur) : sonAn(); return { items: v.items, lines: d.L, parlak: (a || d.adimlar.at(-1))?.n, vurgu: [kosan || (a ? a.to || a.sahip : d.sahip)] };
}
function olayEkle(e) { m.ev.push({ id: 'e' + yeniId(), ...e }); arac = kosan = null; adim = null; degisti(); }
function dokun(q) { // Atak sekmesinde sahaya dokunma
  if (!arac || adim) return; const d = derle(), v = sonAn(), P = v.items.filter(i => i.t === 'p'), en = P.map(i => [uzak([i.x, i.z], q), i]).sort((a, b) => a[0] - b[0])[0], i = en && en[0] < Math.max(R * 1.3, 20 / K) ? en[1] : null, p = [sinir(q[0], -UX, UX), sinir(q[1], -UZ, UZ)].map(k => +k.toFixed(1));
  if (arac === 'kos') { if (!kosan) { if (!i) return; if (i.id === d.sahip) return ipucu('Top bu oyuncuda. Topla ilerlemesi için Sür seçeneğini kullan.'); kosan = i.id; ipucu(`${kisa(bul(i.id))} nereye koşsun? Sahaya dokun`); kirli = true; return; } return olayEkle({ k: 'kos', by: kosan, p }); }
  if (arac === 'sur') return olayEkle({ k: 'sur', p });
  if (i) { if (i.id === d.sahip) return ipucu('Top zaten bu oyuncuda. Başka bir oyuncu seç.'); const bas = [bul(i.id).x, bul(i.id).z], w = d.L.some(l => l.k !== 'pass' && uzak(l.pts[1], [i.x, i.z]) < .5) || uzak(bas, [i.x, i.z]) < 1.2; return olayEkle({ k: arac, to: i.id, ...(w ? {} : { p: [+i.x.toFixed(1), +i.z.toFixed(1)] }) }); }
  const tm = bul(d.sahip).tm, r = P.filter(k => k.tm === tm && !k.gk && k.id !== d.sahip).sort((a, b) => uzak([a.x, a.z], p) - uzak([b.x, b.z], p))[0]; if (r) olayEkle({ k: arac, to: r.id, p });
}
const ipucu = t => { $('ipucu').textContent = t || ''; $('ipucu').classList.toggle('ust', m.hucum === 'b' && H > W); };
function olayAdi(e, sahip) { const o = id => bul(id) ? kisa(bul(id)) : '?'; return { pas: () => `Pas: ${o(sahip)}, ${o(e.to)}`, hava: () => `Orta: ${o(sahip)}, ${o(e.to)}`, sur: () => `Top sürme: ${o(sahip)}`, kos: () => `Koşu: ${o(e.by)}`, sut: () => `Şut: ${o(sahip)}. ${SON[e.son]}` }[e.k](); }
const dugme = (id, t, on, ek = '') => `<button data-a="${id}" class="${on ? 'on' : ''}" ${ek}>${t}</button>`, secim = (ad, yazi, L, v) => `<label><span>${yazi}</span><select id="s-${ad}" data-m="${ad}">${L.map(([k, t]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
const alan = (ad, yazi, v, ek = '') => `<label><span>${yazi}</span><input id="s-${ad}" data-m="${ad}" value="${esc(v)}" ${ek}></label>`, tik = (ad, yazi, v) => `<label class="tik"><input type="checkbox" id="s-${ad}" data-m="${ad}" ${v ? 'checked' : ''}><span>${yazi}</span></label>`;
const PANEL = {
  dizilis() {
    const p = sec && bul(sec), form = p ? `<div class="sira"><div class="dar" style="width:76px">${alan('no', 'Numara', p.no || p.n, 'inputmode="numeric" maxlength="2"')}</div>${alan('oad', 'İsim', p.ad, 'maxlength="18" autocomplete="off"')}</div><div class="sira">${dugme('topver', m.top === sec ? 'Top bunda' : 'Topu ver', m.top === sec)}${dugme('cikar', 'Sahadan çıkar')}${dugme('birak', 'Tamam')}</div>` : '';
    const eksik = t => Array.from({ length: 11 }, (_, i) => t + (i + 1)).filter(i => !bul(i));
    return form + `<h3>Hazır başlangıç</h3><div class="sira kay">${Object.entries(HAZIR).map(([k, q]) => dugme('h:' + k, q[0], m.hazir === k)).join('')}</div>
      <div class="sira">${secim('hucum', 'Hücum eden', [['a', m.a.n], ['b', m.b.n]], m.hucum)}</div><div class="sira">${secim('form.a', m.a.k + ' dizilişi', DIZILIS.map(f => [f, f]), m.form.a)}${secim('form.b', m.b.k + ' dizilişi', DIZILIS.map(f => [f, f]), m.form.b)}</div>
      ${['a', 'b'].filter(t => eksik(t).length).map(t => dugme('ekle:' + t, `${esc(m[t].k)} oyuncusu ekle (${11 - eksik(t).length}/11)`)).join(' ')}`;
  },
  atak() {
    const d = derle(), e = adim && m.ev.find(q => q.id === adim), sh = {}; d.adimlar.forEach(a => a.ev.forEach(i => { sh[i] = a.sahip; }));
    if (e) return `<div class="sira"><h3>${esc(olayAdi(e, sh[e.id]))}</h3>${dugme('kapat', 'Tamam', 1, 'style="flex:none"')}</div><label><span>Anlatım (yazarsan görüntü bu anda donar ve yazı çıkar)</span><textarea id="s-not" data-m="not" maxlength="160">${esc(e.not)}</textarea></label>${e.k === 'pas' || e.k === 'hava' ? tik('of', 'Pas anında ofsayt çizgisini göster', e.of) : ''}${e.k === 'sut' ? secim('son', 'Sonuç', Object.entries(SON), e.son) : ''}<div class="sira" style="margin-top:10px">${dugme('evsil', 'Bu hareketi sil')}</div>`;
    const ust = d.sahip ? arac === 'sut' ? `<div class="sira">${['sol', 'orta', 'sag'].map(k => dugme('son:' + k, SON[k])).join('')}</div><div class="sira">${dugme('son:kurtaris', SON.kurtaris)}${dugme('son:dis', SON.dis)}${dugme('vaz', 'Vazgeç')}</div>` : `<div class="sira">${Object.entries(DAHA).map(([k, q]) => dugme('ar:' + k, q[0], arac === k, 'style="padding:0 4px"')).join('')}</div>` : '<p class="bos">Atak tamamlandı. İzle düğmesine bas ya da bir hareketi seçip düzenle.</p>';
    return ust + (m.ev.length ? `<ol>${m.ev.map((q, i) => `<li>${dugme('ev:' + q.id, `${i + 1}. ${esc(sh[q.id] || q.k === 'kos' ? olayAdi(q, sh[q.id]) : 'Oynatılmıyor: önceki hareketi kontrol et')}${q.not ? `<small>${esc(q.not)}</small>` : ''}`)}</li>`).join('')}</ol>` : '<p class="bos">Top, parlayan oyuncuda. Yukarıdan ilk hareketi seç, sonra sahaya dokun.</p>');
  },
  yayin: () => `<div class="sira">${secim('kamera', 'Görüntü', [['tam', 'Tüm saha'], ['takip', 'Topu yakından takip']], m.kamera)}${secim('isim', 'İsimler', [['oyunda', 'Atağa katılanlar'], ['hepsi', 'Herkes'], ['yok', 'Gösterme']], m.isim)}</div>
    <div class="sira">${secim('stil', 'Rakip savunma', [['denge', 'Dengeli'], ['baski', 'Önde baskı'], ['blok', 'Geride blok'], ['yok', 'Yerinde dursun']], m.stil)}${secim('bicim', 'Video biçimi', Object.keys(BICIM).map(k => [k, k + BICIM[k][2]]), m.bicim)}</div>${tik('ok', 'Pas ve koşu oklarını göster', m.ok)}${tik('tekrar', 'Şutu ağır çekim tekrar göster', m.tekrar)}<div class="sira">${dugme('video', 'Video kaydet', 1)}${dugme('resim', 'Resim kaydet')}</div>`,
  mac: () => `${alan('ad', 'Pozisyonun adı', m.ad, 'maxlength="50"')}<div class="sira" style="margin-top:8px">${alan('lig', 'Maç veya lig', m.lig, 'maxlength="30"')}<div class="dar" style="width:84px">${alan('dk', 'Dakika', m.dk, 'inputmode="numeric" maxlength="3"')}</div></div>${['a', 'b'].map((t, i) => `<div class="sira">${alan(t + '.n', `${i + 1}. takım`, m[t].n, 'maxlength="22"')}<div class="dar" style="width:74px">${alan(t + '.k', 'Kısa', m[t].k, 'maxlength="4"')}</div><div class="dar" style="width:60px">${alan('skor.' + i, 'Skor', m.skor[i], 'inputmode="numeric" maxlength="2"')}</div></div><div class="sira"><label><span>Forma</span><input type="color" id="s-${t}.c" data-m="${t}.c" value="${m[t].c}"></label><label><span>Kaleci</span><input type="color" id="s-${t}.g" data-m="${t}.g" value="${m[t].g}"></label></div>`).join('')}<p class="bos">Skor, pozisyondan önceki skordur. Gol olunca tabela kendisi artar.</p>`
};
const SEKME = { dizilis: 'Diziliş', atak: 'Atak', yayin: 'Yayın', mac: 'Maç' };
function ust() { $('baslik').textContent = m.ad || 'Adsız pozisyon'; $('geri').disabled = gecmis.length < 2; $('ileri').disabled = !gelecek.length; kirli = true; }
function arayuz() {
  ust(); $('sekme').innerHTML = Object.entries(SEKME).map(([k, t]) => dugme('t:' + k, t, sekme === k, sekme === k ? 'aria-current="true"' : '')).join(''); $('ic').innerHTML = PANEL[sekme]();
  ipucu(sekme === 'dizilis' ? sec ? '' : 'Oyuncuları sürükle, isim için dokun' : sekme === 'atak' && arac && !adim ? DAHA[arac][1] : '');
}
const EYLEM = {
  t(k) { sekme = k; arac = kosan = sec = adim = null; arayuz(); $('ic').scrollTop = 0; }, h(k) { const f = () => { kur(m, k, m.hucum); sec = null; degisti(); }; m.ev.length ? sor('Hazır başlangıç oyuncuları yeniden dizer ve atak hareketlerini siler.', [['Uygula', f, 1], ['Vazgeç']]) : f(); },
  ar(k) { arac = arac === k ? null : k; kosan = null; arayuz(); }, vaz() { arac = null; arayuz(); }, son(k) { olayEkle({ k: 'sut', son: k }); }, ev(id) { adim = id; arac = null; arayuz(); }, kapat() { adim = null; arayuz(); }, evsil() { m.ev = m.ev.filter(e => e.id !== adim); adim = null; degisti(); },
  topver() { m.top = sec; degisti(); }, birak() { sec = null; arayuz(); }, cikar() { m.p = m.p.filter(i => i.id !== sec); m.ev = m.ev.filter(e => e.by !== sec && e.to !== sec); if (m.top === sec) m.top = m.p[0]?.id; sec = null; degisti(); },
  ekle(t) { for (let n = 1; n < 12; n++) if (!bul(t + n)) { const [, x, z] = dizi(t, m.form[t])[n - 1]; m.p.push({ id: t + n, tm: t, n, ad: '', x, z }); if (!bul(m.top)) m.top = t + n; sec = t + n; return degisti(); } }, video: () => video(), resim: () => resim()
};
document.body.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const [k, ...v] = b.dataset.a.split(':'); EYLEM[k]?.(v.join(':')); });
$('panel').addEventListener('input', e => { if (e.target.type !== 'color') alanYaz(e.target); });
$('panel').addEventListener('change', e => alanYaz(e.target, 1));
function alanYaz(el, bitti) {
  const k = el.dataset.m; if (!k) return; let v = el.type === 'checkbox' ? el.checked : el.value; const metin = /^(INPUT|TEXTAREA)$/.test(el.tagName) && !/checkbox|color/.test(el.type);
  if (metin && !bitti) { if (k === 'oad') { bul(sec).ad = v; kirli = true; } return; } if (!metin && !bitti) return;
  if (k === 'no') { bul(sec).no = +v > 0 && +v < 100 ? Math.floor(+v) : bul(sec).n; } else if (k === 'oad') bul(sec).ad = v.trim(); else if (['not', 'of', 'son'].includes(k)) m.ev.find(q => q.id === adim)[k] = metin ? v.trim() : v;
  else if (k === 'dk') m.dk = sinir(parseInt(v) || 1, 1, 130); else if (k.startsWith('skor.')) m.skor[+k.slice(5)] = sinir(parseInt(v) || 0, 0, 99);
  else if (k === 'hucum' || k.startsWith('form.')) { const f = () => { if (k === 'hucum') m.hucum = v; else m.form[k.slice(5)] = v; kur(m, m.hazir || 'hucum', m.hucum); sec = null; degisti(); }; return m.ev.length ? sor('Oyuncular yeniden dizilir ve atak hareketleri silinir.', [['Uygula', f, 1], ['Vazgeç', arayuz]]) : f(); }
  else if (k.includes('.')) { const [t, q] = k.split('.'); m[t][q] = q === 'k' ? v.trim().toLocaleUpperCase('tr') : v; } else m[k] = metin ? v.trim() : v;
  degisti(!metin); if (metin && el.isConnected && k !== 'not' && k !== 'oad') el.value = k === 'no' ? bul(sec).no : k.startsWith('skor.') ? m.skor[+k.slice(5)] : k.includes('.') ? m[k[0]][k.slice(2)] : m[k];
}

/* ---------- dokunma: sürükle, kaydır, iki parmakla yakınlaştır ---------- */
const parmak = new Map(); let tut = null, tasindi = false, ilk = null, cimdik = null;
const yer = e => { const r = $('c').getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
$('c').addEventListener('pointerdown', e => {
  if (izliyor) return izliyor.dur ? oyna() : dur(); document.activeElement?.blur?.(); $('c').setPointerCapture(e.pointerId); const p = yer(e); parmak.set(e.pointerId, p); if (parmak.size === 2) { if (tut && tasindi) degisti(); tut = null; const [a, b] = [...parmak.values()]; cimdik = { d: uzak(a, b), z: bak.z, o: zemin2((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) }; tasindi = true; return; } if (parmak.size > 2) return;
  ilk = p; tasindi = false; tut = null; if (sekme !== 'atak') { const q = zemin(...p), I = derle().bas.items.map(i => [uzak([i.x, i.z], q) - (i.t === 'ball' ? .4 : 0), i]).sort((a, b) => a[0] - b[0])[0]; if (I && I[0] < Math.max(R, 22 / K)) tut = { id: I[1].id, dx: I[1].x - q[0], dz: I[1].z - q[1] }; }
});
const zemin2 = (X, Y) => [(X - olc.ox) / K + olc.cx, (Y - olc.oy) / K + olc.cy];
$('c').addEventListener('pointermove', e => {
  if (!parmak.has(e.pointerId)) return; const p = yer(e), o = parmak.get(e.pointerId); parmak.set(e.pointerId, p);
  if (parmak.size === 2 && cimdik) { const [a, b] = [...parmak.values()], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, k0 = K / bak.z; bak.z = sinir(cimdik.z * uzak(a, b) / cimdik.d, 1, 4); const k = k0 * bak.z; bak.x = cimdik.o[0] - (mx - olc.ox) / k; bak.y = cimdik.o[1] - (my - olc.oy) / k; kirli = true; return; }
  if (!tasindi && uzak(p, ilk) < 7) return; tasindi = true; if (!tut) { bak.x -= (p[0] - o[0]) / K; bak.y -= (p[1] - o[1]) / K; kirli = true; return; }
  const q = zemin(...p), x = +sinir(q[0] + tut.dx, -UX, UX).toFixed(1), z = +sinir(q[1] + tut.dz, -UZ, UZ).toFixed(1), it = derle().bas.items; if (tut.id === 'top') { Object.assign(it.find(i => i.id === 'top'), { x, z }); tut.p = [x, z]; } else { const i = bul(tut.id); i.x = x; i.z = z; C = plan = null; } kirli = true;
});
const birak = e => {
  if (!parmak.delete(e.pointerId)) return; if (cimdik) { if (!parmak.size) cimdik = null; return; } if (e.type === 'pointercancel') { if (tut && tasindi) degisti(); tut = null; return; }
  if (tasindi) { if (tut?.id === 'top' && tut.p) m.top = [...m.p].sort((a, b) => uzak([a.x, a.z], tut.p) - uzak([b.x, b.z], tut.p))[0].id; if (tut) { C = null; degisti(); } } else if (sekme === 'atak') dokun(zemin(...yer(e))); else if (tut && tut.id !== 'top') { sekme = 'dizilis'; sec = tut.id; arayuz(); $('ic').scrollTop = 0; } else if (sec) { sec = null; arayuz(); } tut = null;
};
$('c').addEventListener('pointerup', birak); $('c').addEventListener('pointercancel', birak);
$('c').addEventListener('wheel', e => { if (izliyor) return; e.preventDefault(); const p = yer(e), o = zemin2(...p), k0 = K / bak.z; bak.z = sinir(bak.z * Math.exp(-e.deltaY * .002), 1, 4); bak.x = o[0] - (p[0] - olc.ox) / (k0 * bak.z); bak.y = o[1] - (p[1] - olc.oy) / (k0 * bak.z); kirli = true; }, { passive: false });

/* ---------- izleme ---------- */
let izliyor = null, kayit = null; const OY = '<svg viewBox="0 0 24 24"><path d="M7 4.500v15l13-7.500z" fill="currentColor"/></svg>', DU = '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke-width="4"/></svg>';
function izle() { if (izliyor) return kapatIzle(); if (!derle().adimlar.length) return sor('Oynatmak için önce Atak sekmesinden en az bir pas, koşu ya da şut ekle.', [['Atak sekmesine git', () => EYLEM.t('atak'), 1], ['Kapat']]); izliyor = { T: 0, dur: false, son: performance.now() }; duzen(); oyna(); }
function kapatIzle() { izliyor = null; duzen(); arayuz(); }
function duzen() { const i = !!izliyor; document.body.classList.toggle('kur', !i); $('panel').hidden = i; $('oynat').hidden = !i; $('geri').hidden = $('ileri').hidden = i; $('izle').textContent = i ? 'Düzenle' : 'İzle'; ipucu(''); boyut(); }
function oyna() { if (izliyor.T >= planla().T) izliyor.T = 0; izliyor.dur = false; izliyor.son = performance.now(); $('dur').innerHTML = DU; }
function dur() { izliyor.dur = true; $('dur').innerHTML = OY; }
$('dur').onclick = () => izliyor.dur ? oyna() : dur(); $('zaman').oninput = e => { dur(); izliyor.T = e.target.value / 1000 * planla().T; kirli = true; };
$('izle').onclick = izle; $('kaydet').onclick = () => { dur(); video(); }; $('geri').onclick = () => geriAl(gecmis, gelecek); $('ileri').onclick = () => geriAl(gelecek, gecmis);
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('perde').hidden) return kayit || kapat(); if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || !$('perde').hidden) return; if (e.key === ' ' && izliyor && e.target.tagName !== 'BUTTON') { e.preventDefault(); izliyor.dur ? oyna() : dur(); } else if (e.key === 'Escape') { if (izliyor) kapatIzle(); else { arac = kosan = sec = adim = null; arayuz(); } } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !izliyor) { e.preventDefault(); e.shiftKey ? geriAl(gelecek, gecmis) : geriAl(gecmis, gelecek); } });
function boyut() { const r = $('sahne').getBoundingClientRect(), d = Math.min(2.5, devicePixelRatio || 1), c = $('c'); W = r.width; H = r.height; c.width = Math.round(W * d); c.height = Math.round(H * d); g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); kirli = true; if (!kayit && W > 1) { kirli = false; ciz(izliyor ? kare(izliyor.T) : gorunum()); } }
function dongu(now) {
  requestAnimationFrame(dongu); if (kayit) return kayit(now);
  if (izliyor && !izliyor.dur) { izliyor.T += Math.min(.1, (now - izliyor.son) / 1000); izliyor.son = now; const T = planla().T; if (izliyor.T >= T) { izliyor.T = T; dur(); } $('zaman').value = izliyor.T / T * 1000; kirli = true; }
  if (kirli && W > 1) { kirli = false; ciz(izliyor ? kare(izliyor.T) : gorunum()); }
}

/* ---------- pencereler ---------- */
let donus = null;
function pencere(h) { if ($('perde').hidden) donus = document.activeElement; $('kutu').innerHTML = h; $('perde').hidden = false; $('kutu').querySelector('button')?.focus({ preventScroll: true }); }
function kapat() { $('perde').hidden = true; donus?.focus?.({ preventScroll: true }); }
function sor(t, L) { pencere(`<p>${esc(t)}</p><div class="sira">${L.map(([y, , a], i) => `<button data-i="${i}" class="${a ? 'ana' : ''}">${esc(y)}</button>`).join('')}</div>`); $('kutu').querySelectorAll('[data-i]').forEach(b => { b.onclick = () => { kapat(); L[b.dataset.i][1]?.(); }; }); }
$('perde').onclick = e => { if (e.target === $('perde') && !kayit && $('kutu').querySelector('ol')) kapat(); };
$('liste').onclick = () => {
  if (izliyor) kapatIzle(); pencere(`<h2>Pozisyonlar</h2><ol>${idx().map(q => `<li><button data-ac="${esc(q.id)}" class="${q.id === m.id ? 'on' : ''}">${esc(q.ad || 'Adsız pozisyon')}</button><button data-sil="${esc(q.id)}">Sil</button></li>`).join('')}</ol><div class="sira"><button id="yeni" class="ana">Yeni pozisyon</button><button id="cog">Bunu çoğalt</button><button id="kp">Kapat</button></div>`);
  $('kp').onclick = kapat; $('yeni').onclick = () => { kapat(); sekme = 'dizilis'; ac(bosMac(m)); }; $('cog').onclick = () => { kapat(); ac({ ...kopya(m), id: yeniId(), ad: m.ad + ' (kopya)' }); };
  $('kutu').querySelectorAll('[data-ac]').forEach(b => { b.onclick = () => { kapat(); const d = depo.al('p-' + b.dataset.ac); if (d) ac(d); }; });
  $('kutu').querySelectorAll('[data-sil]').forEach(b => { b.onclick = () => { const id = b.dataset.sil, ad = idx().find(q => q.id === id)?.ad; sor(`“${ad}” silinsin mi? Bu işlem geri alınamaz.`, [['Vazgeç'], ['Sil', () => { depo.sil('p-' + id); depo.koy('liste', idx().filter(q => q.id !== id)); if (id === m.id) { const n = idx().map(q => depo.al('p-' + q.id)).find(Boolean); ac(n || bosMac()); } }]]); }; });
};

/* ---------- kayıt ---------- */
const BICIM = { '9:16': [1080, 1920, ' dikey'], '4:5': [1080, 1350, ' gönderi'], '1:1': [1080, 1080, ' kare'], '16:9': [1920, 1080, ' yatay'] };
const dosya = u => (m.ad || 'pozisyon').toLocaleLowerCase('tr').replace(/[ığüşöç]/g, c => ({ ı: 'i', ğ: 'g', ü: 'u', ş: 's', ö: 'o', ç: 'c' })[c]).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.' + u;
async function teslim(b, ad) {
  try {
    if (window.claude?.use) { const d = await window.claude.use('downloads'); if (!d) return sor('Bu görünümde dosya kaydedilemiyor. Sayfayı claude.ai üzerinde açıp tekrar dene.', [['Tamam']]); return void await d.save({ filename: ad, data: b }); }
    const f = new File([b], ad, { type: b.type }); if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) return void await navigator.share({ files: [f] });
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = ad; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
  } catch (e) { if (e?.name !== 'AbortError') sor('Dosya kaydedilmedi.', [['Tekrar dene', () => teslim(b, ad), 1], ['Kapat']]); }
}
function tuval() { const [w, h] = BICIM[m.bicim], c = document.createElement('canvas'), k = Math.min(w, h) / 540; c.width = w; c.height = h; W = w / k; H = h / k; g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); return c; }
function resim() { const v = gorunum(), son = derle().adimlar.length ? { ...sonAn(), t: derle().sut?.t ?? derle().dur, izle: 1 } : { ...v, t: 0, izle: 1 }, c = tuval(); son.lines = son.lines.map(l => ({ ...l, prog: 1, done: 0 })); ciz(son); boyut(); c.toBlob(b => sor('Resim hazır.', [['Kaydet', () => teslim(b, dosya('png')), 1], ['Vazgeç']])); }
function video() {
  if (!derle().adimlar.length) return sor('Video için önce Atak sekmesinden en az bir hareket ekle.', [['Tamam']]);
  const tur = window.MediaRecorder && ['video/mp4;codecs=avc1.640028', 'video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)); if (!tur) return sor('Bu tarayıcı video kaydını desteklemiyor. Resim kaydedebilirsin.', [['Tamam']]);
  const c = tuval(), T = planla().T, P = []; let r, iptal = false; ciz(kare(0)); try { r = new MediaRecorder(c.captureStream(30), { mimeType: tur, videoBitsPerSecond: 8e6 }); } catch { boyut(); return sor('Video kaydı başlatılamadı.', [['Tamam']]); }
  const bitir = () => { kayit = null; if (r.state !== 'inactive') r.stop(); }, gizli = () => { if (document.hidden) { iptal = 'gizli'; bitir(); } }; document.addEventListener('visibilitychange', gizli);
  r.ondataavailable = e => e.data.size && P.push(e.data);
  r.onstop = () => { document.removeEventListener('visibilitychange', gizli); kapat(); boyut(); if (izliyor) izliyor.son = performance.now(); if (iptal) return iptal === 'gizli' && sor('Ekran kapandığı için kayıt durdu. Kayıt bitene kadar uygulamadan çıkma.', [['Tamam']]); const mp4 = tur.includes('mp4'); sor(mp4 ? 'Video hazır.' : 'Video hazır (WebM). Bu tarayıcı MP4 üretemiyor, bazı uygulamalar WebM açmaz.', [['Kaydet', () => teslim(new Blob(P, { type: tur.split(';')[0] }), dosya(mp4 ? 'mp4' : 'webm')), 1], ['Vazgeç']]); };
  pencere(`<p id="yuzde" role="status">Video kaydediliyor</p><p class="bos">Yaklaşık ${Math.ceil(T)} saniye sürer. Uygulamadan çıkma.</p><div class="sira"><button id="ipt">İptal</button></div>`); $('ipt').onclick = () => { iptal = true; bitir(); };
  r.start(500); const t0 = performance.now(); kayit = now => { const t = Math.max(0, (now - t0) / 1000); ciz(kare(Math.min(t, T))); $('yuzde').textContent = `Video kaydediliyor: %${Math.min(100, Math.round(t / T * 100))}`; if (t > T + .3) bitir(); };
}

/* ---------- başlangıç ---------- */
document.body.classList.add('kur'); { const s = depo.al('son'), d = s && depo.al('p-' + s); ac(d || ornek()); }
new ResizeObserver(() => { if (!kayit) boyut(); }).observe($('sahne')); boyut(); requestAnimationFrame(dongu); document.fonts?.ready.then(() => { kirli = true; }); document.fonts?.load(`800 20px "Barlow Semi Condensed"`).then(() => { kirli = true; }).catch(() => { });
if (!window.claude && location.protocol === 'https:') navigator.serviceWorker?.register('sw.js').catch(() => { });
window.MA = { get m() { return m; }, derle, planla, kare, px, zemin, boyut, git(T) { dur(); izliyor.T = T; ciz(kare(T)); }, get gorunum() { return gorunum(); } };
}
