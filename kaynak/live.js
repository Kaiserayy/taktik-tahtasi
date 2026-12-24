/* Serbest oyun: top sende, savunma ve kaleci canlı cevap verir */
(() => {
const S = Scene3, D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), DT = .05, PASS = 17, LOB = 19, U = (x, z) => { const d = Math.hypot(x, z) || 1; return [x / d, z / d]; };
const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k, HOLD = { denge: 2.1, baski: 1.5, blok: 2.6 };
function start(items, type, o = {}) {
  const f = S.FIELDS[type] || S.FIELDS.tam, FB = S.bounds(f), full = f.l > 60, fig = !!o.fig, P = items.filter(i => i.t === 'p').map(i => ({ ...i, vx: 0, vz: 0, ph: 0, v: 0, r: i.tm === 'b' ? Math.PI / 2 : -Math.PI / 2 })), bi = { ...items.find(i => i.t === 'ball') }, rest = items.filter(i => i.t !== 'p' && i.t !== 'ball');
  let sd = o.seed || (Date.now() % 1e9) + 1; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, gz = FB.z0, goal = [0, gz], me = id => P.find(i => i.id === id), loc = i => [i.x, i.z], sep = Math.max(...P.map(i => i.s || 1)) * (fig ? 1.7 : 3.1), A = P.filter(i => i.tm === 'a'), E = P.filter(i => i.tm === 'b');
  const G = { t: 0, over: null, late: 0, hold: null, fly: null, near: 0, msg: '', style: o.style in S.DST ? o.style : 'denge', P, ball: bi };
  G.hold = (A.filter(i => !i.gk).sort((a, b) => D(loc(a), [bi.x, bi.z]) - D(loc(b), [bi.x, bi.z]))[0] || A[0]).id; const b0 = loc(me(G.hold)), M = S.mind(P, FB, full, sep, b0, S.DST[G.style], true), R = S.roam(P, FB, full, b0); let drive = null, press = 0, c0 = b0, acc = 0, T = 0, mk = null; const log = [], nm = i => o.name?.(i) || i.n;
  const snap = () => [...rest, ...P.map(({ id, x, z }) => ({ ...items.find(q => q.id === id), x, z })), { ...items.find(q => q.id === bi.id), x: bi.x, z: bi.z }].map(q => ({ ...q })), carry = h => { const g = S.gap(h, bi, fig), run = h.v > 1 ? Math.abs(Math.sin(h.ph / 2)) * .7 : 0; bi.x = h.x + Math.cos(h.r) * (g + run); bi.z = h.z + Math.sin(h.r) * (g + run); bi.y = 0; };
  const act = (i, k, d, q) => { i.an = { k, t: G.t, d, ...q }; }, end = (k, msg, sub) => { if (G.over) return; G.over = { k, msg, sub }; G.late = 0; log.push({ s: snap(), l: null, n: msg + (sub ? '. ' + sub : '') }); };
  const flush = () => { const h = me(G.hold); if (mk && h && D(mk.p, loc(h)) > 1.4) log.push({ s: mk.s, l: { k: 'drib', pts: [mk.p, loc(h)] }, n: `${nm(h)} topla ilerler.` }); }; mk = { s: snap(), p: loc(me(G.hold)) }; h0(); function h0() { const h = me(G.hold); h.r = Math.atan2(goal[1] - h.z, goal[0] - h.x); carry(h); mk = { s: snap(), p: loc(h) }; }
  const offs = i => { const L = E.map(q => -q.z).sort((a, b) => b - a)[1]; return full && E.length > 5 && -i.z > Math.max(L, -bi.z, 0) + .4; };
  // pas yolu kapalıysa top havalanır
  const blocked = (a, b) => { const L = D(a, b); for (let s = 1.6; s < L - 2; s += 1) { const q = [a[0] + (b[0] - a[0]) * s / L, a[1] + (b[1] - a[1]) * s / L]; if (E.some(e => .2 + Math.max(0, D(loc(e), q) - 1) / 6.5 < s / PASS)) return true; } return false; };
  function kick(to, e, k) {
    const h = me(G.hold); flush(); const a = [bi.x, bi.z], air = k === 'shot' ? false : k === 'air' || (D(a, e) > 15 && blocked(a, e)), L = D(a, e), sp = k === 'shot' ? 30 : air ? LOB : PASS; h.r = Math.atan2(e[1] - h.z, e[0] - h.x); act(h, k === 'shot' ? 'kick' : air || L > 24 ? 'cross' : 'pass', .45, { r: h.r });
    G.fly = { a, e, L, d: Math.max(.15, L / sp), t: 0, k: k === 'shot' ? 'shot' : 'pass', air: air ? Math.min(6.5, 1.6 + L * .12) : 0, to: to?.id, by: h.id, off: to && offs(to), s: snap(), y1: 0 }; G.hold = null; drive = null; press = 0; G.near = 0; h.rest = G.t + .5; return G.fly;
  }
  const api = {
    get G() { return G; }, log, set style(v) { G.style = v; M.style = S.DST[v]; },
    pass(id) { const h = me(G.hold), i = me(id); if (G.over || !h || !i || i === h || i.tm !== 'a') return false; let e = loc(i); for (let n = 0; n < 4; n++) { const t = D([bi.x, bi.z], e) / PASS; const v = Math.hypot(i.vx, i.vz) || 1, q = Math.min(3.2, v * t * .7); e = [i.x + i.vx / v * q, i.z + i.vz / v * q]; } e = [Math.max(-FB.x + 1, Math.min(FB.x - 1, e[0])), Math.max(FB.z0 + 1, Math.min(FB.z1 - 1, e[1]))]; kick(i, e, 'pass'); return true; },
    space(e) { if (G.over || !me(G.hold)) return false; const i = A.filter(q => q.id !== G.hold && !q.gk).sort((a, b) => D(loc(a), e) - D(loc(b), e))[0]; kick(i, e, 'pass'); return true; },
    drive(e) { if (G.over || !me(G.hold)) return false; drive = [Math.max(-FB.x + .6, Math.min(FB.x - .6, e[0])), Math.max(FB.z0 + .8, Math.min(FB.z1 - .8, e[1]))]; return true; },
    shot(x) {
      const h = me(G.hold); if (G.over || !h) return false; const k = E.find(i => i.gk), d = D(loc(h), goal); if (x == null) x = (k ? (k.x > goal[0] + .15 ? -1 : k.x < goal[0] - .15 ? 1 : h.x > 0 ? -1 : 1) : 1) * 2.7; const er = (.22 + d * .034 + (press > .5 ? .5 : 0)) * (rnd() + rnd() + rnd() - 1.5) * 1.5, X = Math.max(-3.3, Math.min(3.3, x)) + er, y = Math.max(.15, .5 + rnd() * 1.3 + Math.max(0, d - 18) * .035 * (rnd() * 2 - .7)), F = kick(null, [X, gz - .2], 'shot'); F.y1 = y; F.in = Math.abs(X) < 3.55 && y < 2.4; F.d0 = d;
      if (k) { const m = (F.a[1] - k.z) / (F.a[1] - gz || 1), px = F.a[0] + (X - F.a[0]) * m, tk = F.d * Math.max(.1, m), need = Math.abs(px - k.x), can = Math.min(3.3, .8 + Math.max(0, tk - .2) * 5.4), sv = F.in && m > 0 && need < can && y < 2.5; F.kp = { px, tk, need, sv, dx: Math.sign(px - k.x) * Math.max(0, Math.min(need, can) - (sv ? 1 : .6)), from: k.x, id: k.id, hi: y > 1.2 }; } return true;
    },
    step(dt) { acc += Math.min(.12, dt); while (acc >= DT) { tick(); acc -= DT; } }, view, frames, blocked, offs
  };
  function gain(i, y) { // top oyuncuya geçti
    const F = G.fly, ok = i.tm !== 'b'; log.push({ s: F.s, l: { k: F.k, pts: [F.a, [bi.x, bi.z]], air: !!F.air }, n: F.k === 'shot' ? `${nm(me(F.by))} vurur.` : `${nm(me(F.by))}, ${ok ? nm(i) + ' numarayı' : 'arkadaşını'} ${F.air ? 'havadan ' : ''}arar.` }); G.fly = null;
    if (!ok) { G.hold = i.id; act(i, i.gk ? (y > 1.2 ? 'claim' : 'catch') : y > 1.4 ? 'head' : 'trap', .6); return end('kayip', i.gk ? 'Kaleci topu aldı' : 'Top rakipte', i.gk ? 'Pas kaleciye fazla yakındı.' : F.air ? `${nm(i)} havada kazandı.` : `${nm(i)} araya girdi.`); }
    if (F.off && i.id === F.to) { G.hold = i.id; return end('ofsayt', 'Ofsayt', `Pas çıkarken ${nm(i)} savunmanın arkasındaydı.`); }
    G.hold = i.id; press = 0; i.r = Math.atan2(bi.z - i.z, bi.x - i.x); act(i, 'trap', .5, { hi: y > 1 }); mk = { s: snap(), p: loc(i) }; G.n = (G.n || 0) + 1;
  }
  function move(i, x, z, mx, face) {
    let wx = (x - i.x) * 2.6, wz = (z - i.z) * 2.6; const w = Math.hypot(wx, wz); if (w < .8) wx = wz = 0; else if (w > mx) { wx *= mx / w; wz *= mx / w; } const e = Math.min(1, DT * 5.5); i.vx += (wx - i.vx) * e; i.vz += (wz - i.vz) * e; let nx = i.x + i.vx * DT, nz = i.z + i.vz * DT;
    for (const o of P) if (o !== i) { const min = i.gk || o.gk ? 1.6 : (o.tm === i.tm ? sep : sep * .8), dx = nx - o.x, dz = nz - o.z, d = Math.hypot(dx, dz) || .01; if (d < min && i.id !== G.hold) { const q = Math.min(.12, (min - d) * .5); nx += dx / d * q; nz += dz / d * q; } }
    nx = Math.max(-FB.x + .5, Math.min(FB.x - .5, nx)); nz = Math.max(FB.z0 + .4, Math.min(FB.z1 - .4, nz)); const v = Math.hypot(nx - i.x, nz - i.z) / DT; i.v += (v - i.v) * .4; const want = i.v > 5 || !face ? (v > .6 ? Math.atan2(nz - i.z, nx - i.x) : i.r) : Math.atan2(face[1] - nz, face[0] - nx); { const r0 = i.r; i.r = turn(i.r, want, .22); i.om = (i.r - r0) / DT; const z = i.s || 1, sd = v > .1 ? Math.abs((nz - i.z) * Math.cos(i.r) - (nx - i.x) * Math.sin(i.r)) / v / DT : 0, ax = (i.vx - (i.ux || 0)) / DT, az = (i.vz - (i.uz || 0)) / DT; i.ux = i.vx; i.uz = i.vz; i.ax = (i.ax || 0) * .75 + ax * .25; i.az = (i.az || 0) * .75 + az * .25; i.sp = (i.sp || 0) + v * DT / z / Gear.stride(v / z, sd) + Math.abs(i.om) * DT * .16 * Math.max(0, 1 - v / 2.6); } i.ph += v * DT * (i.v > 5 || !face ? 1.45 : 2.3); i.x = nx; i.z = nz; i.st = v > .5 ? (i.v > 5 || !face ? 'run' : 'shuf') : null;
  }
  function tick() {
    G.t += DT; if (G.over) { G.late += DT; for (const i of P) { i.v *= .8; if (i.v < .5) i.st = null; } if (G.fly) glide(); else if (me(G.hold) && G.over.k !== 'gol') { const h = me(G.hold); carry(h); if (h.gk) bi.y = 1.5 * (h.s || 1) * (fig ? 1 : .2); } return; }
    const h = me(G.hold), F = G.fly, B = [bi.x, bi.z];
    if (h) { // topu süren
      if (drive && D(drive, loc(h)) < .7) drive = null; if (drive) move(h, drive[0], drive[1], 7.4); else { move(h, h.x, h.z, 1, goal); h.st = null; } carry(h);
      const nr = E.filter(i => !i.gk).sort((a, b) => D(loc(a), loc(h)) - D(loc(b), loc(h)))[0], d = nr ? D(loc(nr), loc(h)) : 99; press = Math.max(0, press + (d < sep + .9 ? DT * (drive ? .8 : 1) : -DT * 1.6)); G.near = Math.min(1, press / HOLD[G.style]);
      if (press > HOLD[G.style]) { flush(); G.hold = nr.id; nr.r = Math.atan2(h.z - nr.z, h.x - nr.x); act(nr, 'pass', .5, { r: nr.r }); return end('kayip', 'Top kaybedildi', `${nm(nr)} baskıda topu kaptı. Topu daha çabuk çıkar.`); }
      const gk = E.find(i => i.gk); if (gk && D(loc(gk), loc(h)) < 1.7) { flush(); G.hold = gk.id; act(gk, 'spread', .7); return end('kurtaris', 'Kaleci ayağından aldı', 'Biraz daha erken vur ya da yana kaç.'); }
    }
    const aim = F && F.t > .2 ? F.e : [bi.x, bi.z]; c0 = [c0[0] + (aim[0] - c0[0]) * .25, c0[1] + (aim[1] - c0[1]) * .25]; const c = c0, dfs = E.filter(i => !i.gk), shot = F?.k === 'shot', left = F ? F.d - F.t : 0;
    const Q = M.step('b', c, loc, dfs, () => false, 9 + G.t), W = R('a', c, G.hold, loc, A.filter(i => !i.gk && i.id !== G.hold && !(F && i.id === F.to)), G.t, () => 70, Math.min(22, 4 + G.t * 1.3)), cut = {};
    if (F && !shot && F.t > .15) for (const i of E) { // araya girme: topun yolunda ilk yetişebildiği nokta
      if (i.gk && D(F.e, goal) > 15) continue; for (let s = F.t; s <= F.d - .04; s += .06) { const u = Math.min(1, s / F.d); if (F.air && (u < .93 || (!i.gk && me(F.to) && D(loc(i), F.e) + 1.3 > D(loc(me(F.to)), F.e)))) continue; const q = [F.a[0] + (F.e[0] - F.a[0]) * u, F.a[1] + (F.e[1] - F.a[1]) * u]; if ((D(loc(i), q) - .9) / (i.gk ? 7 : 6.3) < s - F.t) { if (!i.gk || D(q, goal) < 9) cut[i.id] = q; break; } } }
    for (const i of dfs) { const t = cut[i.id] || Q.tg[i.id] || loc(i); if (shot) { move(i, i.x, i.z, 2, B); continue; } const near = D(loc(i), B), jock = !cut[i.id] && i.id === M.prs && near < sep + 2.6; move(i, t[0], t[1], cut[i.id] ? 7.4 : jock ? 5.4 : Math.min(8.8, Q.sp[i.id] * .84), B); }
    for (const i of A) { if (i.id === G.hold) continue; if (i.gk) { const own = [0, FB.z1]; const t = full ? S.keepAt(c, own) : loc(i); move(i, t[0], t[1], 4, B); continue; } if (i.rest > G.t) { move(i, i.x, i.z, 1, B); continue; } if (F && i.id === F.to) { move(i, F.e[0], F.e[1], 9, B); continue; } if (shot) { move(i, i.x, i.z, 2, B); continue; } const t = W.tg[i.id] || loc(i); move(i, t[0], t[1], (W.sp[i.id] || 6) * .9, B); }
    const gk = E.find(i => i.gk); if (gk) {
      if (shot && F.kp) { const K = F.kp, u = S.sm((F.t - .14) / Math.max(.12, K.tk - .1)); if (F.t > .14) { gk.x = K.from + K.dx * u; if (!gk.an || gk.an.k === 'ready') act(gk, K.need < 1 ? 'catch' : 'dive', K.need < 1 ? .9 : Math.max(.3, K.tk - .1), { dv: Math.sign(K.px - K.from) || 1, hi: K.hi, stay: K.need >= 1 }); } gk.st = null; }
      else { let t = cut[gk.id], sp = 7; if (!t) { t = S.keepAt(c, goal); sp = 4.6; if (h && D(loc(h), goal) < 17 && !dfs.some(i => { const u = U(h.x - goal[0], h.z - goal[1]), q = (i.x - goal[0]) * u[0] + (i.z - goal[1]) * u[1], v = Math.abs(-(i.x - goal[0]) * u[1] + (i.z - goal[1]) * u[0]); return q > 0 && q < D(loc(h), goal) && v < 2.2; })) { const u = U(h.x - goal[0], h.z - goal[1]), r = Math.max(2, D(loc(h), goal) - 3.4); t = [goal[0] + u[0] * Math.min(r, 8), goal[1] + u[1] * Math.min(r, 8)]; sp = 6.6; G.rush = true; } else G.rush = false; } move(gk, t[0], t[1], sp, B); }
    }
    if (F) glide();
  }
  function glide() {
    const F = G.fly; F.t += DT; const u = Math.min(1, F.t / F.d), was = [bi.x, bi.z]; bi.x = F.a[0] + (F.e[0] - F.a[0]) * u; bi.z = F.a[1] + (F.e[1] - F.a[1]) * u; bi.y = F.air ? Math.sin(Math.PI * u) * F.air : F.y1 * u; bi.v = D(was, [bi.x, bi.z]) / DT; if (G.over) { if (u >= 1) { if (F.y1) F.y1 *= .8; } return; }
    const by = me(F.by);
    if (F.k === 'shot') {
      const bl = F.t > .06 && E.find(i => !i.gk && D(loc(i), [bi.x, bi.z]) < .75 && bi.y < 1.9); if (bl) { log.push({ s: F.s, l: { k: 'shot', pts: [F.a, [bi.x, bi.z]] }, n: `${nm(by)} vurur.` }); G.fly = null; act(bl, 'trap', .5); bi.y = 0; return end('blok', 'Şut savunmadan döndü', `${nm(bl)} önünü kapattı.`); }
      const K = F.kp; if (K?.sv && F.t >= K.tk) { const k = me(K.id); log.push({ s: F.s, l: { k: 'shot', pts: [F.a, [bi.x, bi.z]] }, n: `${nm(by)} vurur.` }); G.fly = null; if (K.need < 1) G.hold = k.id; else { G.hold = null; bi.y = 0; bi.x += Math.sign(K.px - K.from) * 1.2; } return end('kurtaris', K.need < 1 ? 'Kaleci tuttu' : 'Kaleci uzanıp çeldi', F.d0 > 22 ? 'Uzaktan vurdun, kaleci topu görecek zaman buldu.' : 'Köşe kaleciye yakın kaldı.'); }
      if (u >= 1) { log.push({ s: F.s, l: { k: 'shot', pts: [F.a, F.e] }, n: `${nm(by)} vurur.` }); if (F.in) { G.net = G.t; end('gol', 'Gol!', `${nm(by)} bitirdi.`); } else end('aut', 'Dışarı', F.y1 > 2.4 ? 'Top üstten gitti.' : 'Top yandan gitti.'); } return;
    }
    if (F.t < .12) return; const y = bi.y, hot = E.filter(i => D(loc(i), [bi.x, bi.z]) < (i.gk ? 1.5 : 1) && y < (i.gk ? 2.9 : 2.1)); if (hot.length && (!F.air || u > .8)) { const i = hot[0], r = me(F.to); if (!(r && u > .8 && !i.gk && D(loc(r), [bi.x, bi.z]) < D(loc(i), [bi.x, bi.z]) + (F.air ? 1.5 : .6))) return gain(i, y); }
    const r = me(F.to); if (r && y < 2.4 && (u > .55 || D(F.a, [bi.x, bi.z]) > 5) && D(loc(r), [bi.x, bi.z]) < S.gap(r, bi, fig) + .75) return gain(r, y);
    if (u >= 1) { const n = P.filter(i => i.id !== F.by || F.t > F.d + 1).sort((a, b) => D(loc(a), [bi.x, bi.z]) - D(loc(b), [bi.x, bi.z]))[0]; if (n && D(loc(n), [bi.x, bi.z]) < (n.tm === 'b' ? 1.7 : S.gap(n, bi, fig) + .8)) return gain(n, 0); if (!n || F.t > F.d + 6) return end('aut', 'Top boşta kaldı', ''); }
  }
  function view() {
    const its = P.map(i => { const { vx, vz, v, st, an, rest: _, ax, az, ux, uz, om, sp, ...o } = i; if (o.v === undefined && items.find(q => q.id === i.id)?.v) o.v = items.find(q => q.id === i.id).v; const n = an && (G.t - an.t) / an.d; if (an && n < 1) { o.act = an.k; o.w = an.k === 'pass' || an.k === 'kick' || an.k === 'cross' ? .42 + n * .58 : n; if (an.r != null) o.r = an.r; } else if (an?.stay && n < 5) { o.act = 'dive'; o.w = 1; o.bk = 0; } else { i.an = null; o.act = st || (i.gk && i.tm === 'b' ? 'ready' : undefined); } if (o.act === 'ready') o.ph = G.t * 5; if (o.act === 'dive') { o.dv = an.dv; o.hi = an.hi; o.ds = -1; o.r = Math.PI / 2; o.bk = Math.max(0, n - 4); o.w = Math.min(1, n) * (1 - o.bk); o.y = n < 1 ? Math.sin(Math.PI * n) * .7 : 0; } if (o.act === 'trap') o.hi = an.hi; if (an?.k === 'head' && n < 1) o.y = Math.sin(Math.PI * n) * 1.1; if (i.gk && G.rush && !o.act?.match(/dive|catch|claim|spread/) && D([bi.x, bi.z], loc(i)) < 5) { o.act = 'spread'; o.w = .8; } { const L = [], k = o.act, w = o.w || 0; if (i.gk) L.push({ k: 'ready', w: 0, e: 1, px: 0, i: o }); if (k && !/run|shuf|ready/.test(k)) L.push({ k, w, px: 0, i: o, hi: o.hi, e: k === 'dive' ? S.sm(n / .12) : k === 'spread' ? 1 : S.sm(n / .16) * S.sm((1 - w) / .34) }); const l = st ? 1 : .0; o.mo = { x: i.x, z: i.z, r: o.r, vx: (vx || 0) * l, vz: (vz || 0) * l, ax: (ax || 0) * l, az: (az || 0) * l, ay: 0, ph: sp || 0, om: st ? om || 0 : 0, s: i.s || 1, cr: 0, lad: 0, hop: G.fly?.k === 'shot' ? 1 : 0, hd: 0, pull: 0, n: L.length, L }; } o.hl = i.id === G.hold && !G.over ? (G.near > .55 ? '#ff8d5a' : '#ffffff') : null; return o; });
    const b = { ...bi }; delete b.v; if (G.fly && !G.over) b.tr = G.fly.air ? null : [[bi.x - (G.fly.e[0] - G.fly.a[0]) / G.fly.L * Math.min(3, G.fly.t * 17), bi.z - (G.fly.e[1] - G.fly.a[1]) / G.fly.L * Math.min(3, G.fly.t * 17)], [bi.x, bi.z], b.y || 0]; if (!b.tr) delete b.tr;
    return { items: [...rest, ...its, b], lines: [], links: [], time: G.t, T: G.t, hit: [G.net != null && G.fly ? [bi.x, Math.min(2, G.fly.y1 || 1), G.t - G.net] : G.net != null ? [bi.x, 1, G.t - G.net] : null, null], net: [G.net != null ? Math.exp(-(G.t - G.net) * 3) * Math.sin(Math.min(1, (G.t - G.net) * 6) * 1.6) * .5 : 0, 0] };
  }
  function frames() { const L = log.slice(-14); return L.map((q, n) => ({ items: q.s.map(i => ({ ...i, hl: null, y: undefined })), lines: q.l ? [{ id: 'l' + (9000 + n), n: 1, ...q.l }] : [], links: [], dm: 1, note: q.n })); }
  return api;
}
window.Live = { start };
})();
