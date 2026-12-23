# Taktik Tahtası

Futbol antrenörleri için 3 boyutlu taktik tahtası. Telefona uygulama gibi kurulur ve internetsiz çalışır.

**iPhone'a kurulum:** https://kaiserayy.github.io/taktik-tahtasi/ adresini Safari ile aç, Paylaş menüsünden "Ana Ekrana Ekle" seçeneğine dokun.

- Kök klasör: yayındaki uygulama (tek dosyada paketlenmiş `index.html`, simgeler, internetsiz çalışma için `sw.js`)
- `kaynak/`: düzenlenebilir kaynak dosyaları

## Maç Analizi

Ayrı bir uygulama: maçtaki bir pozisyonu kuş bakışı 2 boyutlu sahada numaralı yuvarlaklarla yeniden kurar, skor tabelası, anlatım kareleri ve ağır çekim tekrarla oynatır, video olarak kaydeder.

**Adres:** https://kaiserayy.github.io/taktik-tahtasi/mac/

- `mac/`: yayındaki uygulama
- `kaynak/mac/`: kaynak dosyaları. Değişiklikten sonra `node kaynak/mac/paketle.mjs` çalıştır.
