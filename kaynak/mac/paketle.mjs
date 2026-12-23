// Kaynakları tek dosyada birleştirir: node kaynak/mac/paketle.mjs  ->  mac/index.html ve mac/sw.js
import { readFileSync as oku, writeFileSync as yaz } from 'node:fs';
import { createHash } from 'node:crypto';
const k = f => oku(new URL(f, import.meta.url), 'utf8'), font = (k('../../index.html').match(/@font-face\{[^}]+\}/g) || []).join('\n');
if (!font) throw new Error('Yazı tipi kök index.html içinde bulunamadı');
let h = k('index.html').replace('<!--FONT-->', () => `<style>${font}</style>`).replace('<link rel="stylesheet" href="style.css">', () => `<style>\n${k('style.css')}</style>`);
for (const f of ['motor.js', 'app.js']) h = h.replace(`<script src="${f}"></script>`, () => `<script>\n${k(f)}</script>`);
yaz(new URL('../../mac/index.html', import.meta.url), h);
yaz(new URL('../../mac/sw.js', import.meta.url), k('sw.js').replace('SURUM', createHash('sha1').update(h).digest('hex').slice(0, 10)));
console.log('mac/index.html', Math.round(h.length / 1024) + ' KB');
