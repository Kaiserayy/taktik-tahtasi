/* GIF kodlayıcı: medyan kesme paleti + LZW */
window.GifEnc = {
  palette(frames) { // frames: RGBA dizileri
    const H = new Map(); for (const f of frames) for (let i = 0; i < f.length; i += 4 * 7) { const k = f[i] >> 3 << 10 | f[i + 1] >> 3 << 5 | f[i + 2] >> 3; H.set(k, (H.get(k) || 0) + 1); }
    let bx = [[...H].map(([k, n]) => [k >> 10, k >> 5 & 31, k & 31, n])];
    const span = b => { let best = [0, 0]; for (let c = 0; c < 3; c++) { let a = 32, z = -1; for (const p of b) { if (p[c] < a) a = p[c]; if (p[c] > z) z = p[c]; } if (z - a > best[0]) best = [z - a, c]; } return best; };
    while (bx.length < 256) {
      let bi = -1, bs = 0, bc = 0; bx.forEach((b, i) => { if (b.length < 2) return; const [s, c] = span(b), v = s * Math.sqrt(b.reduce((a, p) => a + p[3], 0)); if (v > bs) { bs = v; bi = i; bc = c; } }); if (bi < 0) break;
      const b = bx[bi].sort((p, q) => p[bc] - q[bc]), tot = b.reduce((a, p) => a + p[3], 0); let s = 0, k = 0; while (k < b.length - 1 && s + b[k][3] <= tot / 2) s += b[k++][3]; k = Math.max(1, k); bx.splice(bi, 1, b.slice(0, k), b.slice(k));
    }
    const pal = bx.map(b => { const n = b.reduce((a, p) => a + p[3], 0); return [0, 1, 2].map(c => Math.min(255, Math.round(b.reduce((a, p) => a + p[c] * p[3], 0) / n * 8 + 4))); }); while (pal.length < 256) pal.push([0, 0, 0]); return pal;
  },
  map(f, pal, cache) { const o = new Uint8Array(f.length / 4); for (let i = 0, j = 0; i < f.length; i += 4, j++) { const k = f[i] >> 3 << 10 | f[i + 1] >> 3 << 5 | f[i + 2] >> 3; let v = cache[k]; if (v < 0) { let b = 1e9; for (let q = 0; q < 256; q++) { const p = pal[q], d = (p[0] - f[i]) ** 2 + (p[1] - f[i + 1]) ** 2 + (p[2] - f[i + 2]) ** 2; if (d < b) { b = d; v = q; } } cache[k] = v; } o[j] = v; } return o; },
  lzw(px, out) {
    let cur = 0, nb = 0, size = 9, next = 258, D = new Map(), blk = []; const flush = () => { if (blk.length) { out.push(blk.length, ...blk); blk = []; } }, byte = b => { blk.push(b); if (blk.length === 255) flush(); }, put = c => { cur |= c << nb; nb += size; while (nb >= 8) { byte(cur & 255); cur >>>= 8; nb -= 8; } };
    out.push(8); put(256); let p = px[0];
    for (let i = 1; i < px.length; i++) { const k = p << 8 | px[i], v = D.get(k); if (v !== undefined) { p = v; continue; } put(p); if (next < 4096) { D.set(k, next); if (next === 1 << size) size++; next++; } else { put(256); D = new Map(); next = 258; size = 9; } p = px[i]; }
    put(p); put(257); if (nb) byte(cur & 255); flush(); out.push(0);
  },
  async encode(W, H, frames, delay, tick) {
    const pal = this.palette(frames.filter((_, i) => i % Math.ceil(frames.length / 8) === 0)), cache = new Int16Array(32768).fill(-1), w2 = n => [n & 255, n >> 8 & 255], parts = [];
    parts.push(new Uint8Array([...'GIF89a'].map(c => c.charCodeAt(0)).concat(w2(W), w2(H), [0xF7, 0, 0], pal.flat(), [0x21, 0xFF, 11], [...'NETSCAPE2.0'].map(c => c.charCodeAt(0)), [3, 1, 0, 0, 0])));
    for (let i = 0; i < frames.length; i++) { const o = [0x21, 0xF9, 4, 0, ...w2(delay), 0, 0, 0x2C, 0, 0, 0, 0, ...w2(W), ...w2(H), 0]; this.lzw(this.map(frames[i], pal, cache), o); parts.push(new Uint8Array(o)); if (i % 4 === 0) { tick?.(i / frames.length); await new Promise(r => setTimeout(r)); } }
    parts.push(new Uint8Array([0x3B])); return new Blob(parts, { type: 'image/gif' });
  }
};
