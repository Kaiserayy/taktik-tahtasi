window.PLANS = [];
PLANS.push({ key: 'ant_isinma', cat: 'Antrenman', name: 'Dinamik ısınma parkuru', yas: 8, konu: 'Isınma', note: '10-12 dakika: dört kulvar, sekiz oyuncu. Her kulvardan 4 geçiş yap, tempoyu her turda biraz artır. Koçluk noktası: ayak ucunda, dik gövdeyle ve kolları kullanarak hareket et.', fn: ({ P, G, L, N, p }) => {
  p.field.type = 'yarim'; p.style = 'figur'; const X = [-21, -7, 7, 21];
  G('ladder', -21, -23, { r: Math.PI / 2 });
  for (let i = 0; i < 4; i++) G('hurdleLow', -7, -15 - i * 5);
  for (let i = 0; i < 5; i++) G('ring', 7 + (i % 2 ? 1.2 : -1.2), -15 - i * 3.6);
  for (let i = 0; i < 4; i++) G('gate', 21 + (i % 2 ? 1.5 : -1.5), -14 - i * 5.5, { r: Math.PI / 2 });
  const A = X.map((x, i) => P('a', i + 2, x, -8)), B = X.map((x, i) => P('a', i + 6, x, -3));
  const git = (o, i, z) => L('run', 1, [o, ...(i === 3 ? [[19.5, -14], [22.5, -19.5], [19.5, -25], [22.5, -30.5]] : []), [X[i], z]]);
  const don = (T, z, ust) => { T.slice(0, 3).forEach((o, i) => L('run', 1, [o, [X[i] + 7, ust + 4], [X[i] + 7, z - 8], [X[i + 1], z]])); L('run', 1, [T[3], [29, ust + 4], [29, z - 5], [28, z]]); };
  N('İlk grup birlikte çıkar: merdiven, alçak engel, çember ve çeviklik kapısı.'); A.forEach((o, i) => git(o, i, -41));
  N('İlk grup kulvarı boşaltınca ikinci grup aynı parkura girer.'); B.forEach((o, i) => git(o, i, -36));
  N('İlk grup aradaki boşluktan hafif koşuyla döner ve bir sağdaki kulvara geçer. En sağdaki başa gelir.'); don(A, -8, -40); L('run', 2, [A[3], [25, -4], [-17, -4], [-21, -8]]);
  N('İkinci grup da aynı yoldan döner, herkesin kulvarı değişmiş olur.'); don(B, -3, -36); L('run', 2, [B[3], [24, -.5], [-17, -.5], [-21, -3]]);
  N('Yeni kulvarda tempo artar: ilk grup yarışır, çizgiyi ilk geçen kazanır.'); [A[3], A[0], A[1], A[2]].forEach((o, i) => git(o, i, -43));
} });
PLANS.push({ key: 'ant_slalom_sut', cat: 'Antrenman', name: 'Çift kulvar slalom ve şut', yas: 9, konu: 'Dripling', note: '15 dakika: her oyuncu her kulvardan 5 tekrar yapar. Toplar iki çantadan gelir, şuttan sonra dış taraftan dön. Koçluk noktası: direğe yaklaşırken küçük dokun, son direkten sonra başını kaldırıp kaleye bak.', fn: ({ P, B, G, L, N, p }) => {
  p.field.type = 'yarim'; p.style = 'figur'; P('c', 1, 0, -50.5, { gk: true });
  for (let i = 0; i < 4; i++) { G('polebase', 15, -14 - i * 4.5); G('cone', -15, -14 - i * 4.5); }
  G('bag', 17.8, -6.4); G('bag', -17.8, -6.4);
  const a = P('a', 7, 15, -8), b = P('a', 11, -15, -8), c = P('a', 8, 15, -3), d = P('a', 10, -15, -3); B(13.6, -9.2); B(-13.6, -9.2);
  N('7 numara direklerin arasından sürer, çıkışta içeri döner ve vurur. 8 öne çıkar.');
  L('drib', 1, [a, [15, -30], [9, -36]]); L('shot', 2, [a, [-2.6, -53]]); L('run', 2, [c, [15, -8]]);
  N('Sıra sol kulvarda: 11 hunilerden geçip vurur. 7 dış taraftan sıraya döner.');
  L('drib', 1, [b, [-15, -30], [-9, -36]]); L('run', 1, [a, [24, -31], [24, -9], [15, -3]]); L('shot', 2, [b, [2.6, -53]]); L('run', 2, [d, [-15, -8]]);
  N('Yarış: 8 ve 10 çantadan top alıp aynı anda çıkar. İlk vuran takımına puan getirir.'); B(17.8, -6.4); B(-17.8, -6.4);
  L('run', 1, [b, [-24, -31], [-24, -9], [-15, -3]]); L('drib', 1, [c, [15, -30], [9, -36]]); L('drib', 1, [d, [-15, -30], [-10, -34]]); L('shot', 2, [c, [-2.4, -53]]); L('shot', 3, [d, [2.6, -53]]);
  N('Kulvar değişimi: 8 sola, 10 sağa geçer. 7 ve 11 yeni topla başlangıca gelir.'); const D = P('b', 4, 21, -45); B(17.8, -6.4); B(-17.8, -6.4);
  L('run', 1, [c, [0, -42], [-22, -36], [-24, -10], [-15, -3]]); L('run', 1, [d, [0, -31], [18, -32.5], [24, -26], [24, -9], [15, -3]]); L('run', 1, [a, [15, -8]]); L('run', 1, [b, [-15, -8]]);
  N('Zor sürüm: 7 slalomdan çıkarken savunmacı karşısına gelir.');
  L('drib', 1, [a, [15, -31]]); L('run', 1, [D, [11, -37]]);
  N('Savunmacı dışarıyı kapatır, 7 içeri çalım atar ve uzak köşeye vurur.');
  L('drib', 1, [a, [8, -32], [3, -37]]); L('run', 1, [D, [9, -36.5]]); L('shot', 2, [a, [-2.6, -53]]);
} });
PLANS.push({ key: 'ant_engel_bitiris', cat: 'Antrenman', name: 'Engel, sprint ve bitiriş', yas: 12, konu: 'Bitiricilik', note: '15 dakika: 6 tekrar, tekrarlar arasında 60-90 saniye dinlen. Kanattaki oyuncu topları çantadan alır, 5 atakta bir değişir. Koçluk noktası: son engelden yumuşak in, ilk üç adımı kısa ve güçlü at.', fn: ({ P, B, G, L, N, p }) => {
  p.field.type = 'yarim'; p.style = 'figur'; P('c', 1, 0, -50.5, { gk: true });
  for (let i = 0; i < 3; i++) G('hurdleLow', 4, -12.5 - i * 5);
  for (let i = 0; i < 4; i++) G('ring', -14 + (i % 2 ? 1.2 : -1.2), -12 - i * 3.6);
  G('bag', 25.6, -28.4);
  const a = P('a', 9, 4, -7), b = P('a', 11, -14, -7), w = P('a', 7, 23, -30), c = P('a', 10, 4, -2.5), d = P('a', 8, -14, -2.5); B(21.8, -31.3);
  N('9 alçak engellerden, 11 çemberlerden geçer. Arkadakiler başlangıca gelir.');
  L('run', 1, [a, [4, -28]]); L('run', 1, [b, [-14, -28]]); L('run', 2, [c, [4, -7]]); L('run', 2, [d, [-14, -7]]);
  N('İkisi birden sprint atar. 7 topu 9 numaranın koşusuna yuvarlar, 9 tek dokunuşla vurur.');
  L('run', 1, [a, [6, -39]]); L('run', 1, [b, [-9, -41]]); L('pass', 1, [w, a]); L('shot', 2, [a, [-2.6, -53]]);
  N('İkinci top hemen gelir: 7 çantadan alıp arka direğe ortalar, 11 tamamlar.'); B(25.6, -28.4);
  L('drib', 1, [w, [25, -38]]); L('run', 2, [b, [-5, -45]]); L('pass', 2, [w, b], { air: true }); L('shot', 3, [b, [2.6, -53]]);
  N('9 ve 11 dışarıdan yürüyerek döner. Bu sırada 10 ve 8 engellere girer.');
  L('run', 1, [a, [13, -33], [13, -8], [4, -2.5]]); L('run', 1, [b, [-23, -34], [-23, -9], [-14, -2.5]]); L('run', 1, [c, [4, -28]]); L('run', 1, [d, [-14, -28]]); L('run', 1, [w, [23, -30]]);
  N('Yeni çözüm: 10 ön direğe koşup yer açar. 7 geriye çıkarır, 8 ceza yayından vurur.'); B(25.6, -28.4);
  L('run', 1, [c, [6, -45]]); L('run', 1, [d, [-1, -35]]); L('pass', 1, [w, d]); L('shot', 2, [d, [-2.7, -53]]);
} });
PLANS.push({ key: 'ant_duvar_pasi', cat: 'Antrenman', name: 'Duvar pası ve şut', yas: 10, konu: 'Pas', note: '15 dakika: her taraftan 6 tekrar, sonra kulvar değiştir. Duvarın yoksa kenara bir arkadaş koy. Koçluk noktası: pası verir vermez hızlan, pas ile koşu tek hareket gibi olsun.', fn: ({ P, B, G, L, N, p }) => {
  p.field.type = 'yarim'; p.style = 'figur'; P('c', 1, 0, -50.5, { gk: true });
  G('wall', -20, -25, { r: Math.PI / 2 }); G('wall', 20, -25, { r: Math.PI / 2 }); G('dummy', -8.4, -25); G('dummy', 8.4, -25); G('bag', -5.6, -14.2); G('bag', 5.6, -14.2);
  const a = P('a', 8, -8, -16), b = P('a', 10, 8, -16), c = P('a', 6, -8, -9), d = P('a', 7, 8, -9); B(-9.6, -17.2); B(9.6, -17.2);
  N('8 topu duvara verir, mankenin öbür yanından koşar, dönen topu alıp vurur.');
  L('run', 1, [a, [-8, -34]]); L('pass', 1, [[-8, -16], [-20, -25]]); L('shot', 2, [a, [2.6, -53]]);
  N('Sağ kulvar aynısını yapar. 8 dışarıdan sıraya döner, 6 başlangıca gelir.');
  L('run', 1, [a, [-26, -33], [-27, -12], [-13, -6]]); L('run', 1, [c, [-8, -16]]); L('run', 1, [b, [8, -34]]); L('pass', 1, [[8, -16], [20, -25]]); L('shot', 2, [b, [-2.6, -53]]);
  N('Bu kez duvar bir arkadaş: 10 topa yaklaşır, 6 çantadan aldığı topu ona verir.'); B(-5.6, -14.2);
  L('run', 1, [b, [1, -29]]); L('pass', 2, [c, b]); L('run', 2, [d, [8, -16]]);
  N('6 mankenin arkasına kaçar. 10 tek dokunuşla önüne bırakır, 6 bitirir.');
  L('run', 1, [c, [-9, -38]]); L('pass', 1, [b, c]); L('shot', 2, [c, [2.6, -53]]);
  N('Savunmacı eklenir: 7 yine duvarı kullanır, savunmacı dış yolu kapatır. 7 içeri keser ve vurur.'); const D = P('b', 4, 14, -42); B(5.6, -14.2);
  L('run', 1, [b, [-5, -19]]); L('run', 1, [d, [8, -31]]); L('pass', 1, [[8, -16], [20, -25]]); L('run', 1, [D, [11.5, -37]]); L('drib', 2, [d, [2, -36]]); L('shot', 3, [d, [-2.6, -53]]);
  N('Kulvar değişimi: 6 sağa, 7 sola geçer. 8 ve 10 yeni tekrar için başlangıçta.');
  L('run', 1, [c, [4, -43], [26, -34], [27, -12], [8, -7]]); L('run', 1, [d, [-14, -36], [-27, -30], [-27, -10], [-8, -7]]); L('run', 1, [a, [-8, -16]]); L('run', 1, [b, [0, -18], [8, -16]]);
} });
PLANS.push({ key: 'ant_uclu_pas', cat: 'Antrenman', name: 'Üçüncü adam ve bitiriş', yas: 12, konu: 'Pas', note: '15-20 dakika: 8 tekrar, her ataktan sonra herkes bir sonraki role geçer. Önce mankenle, sonra savunmacıyla oyna. Koçluk noktası: üçüncü adam koşusuna top geri bırakılırken başla, pası bekleme.', fn: ({ P, B, G, L, N, p }) => {
  p.field.type = 'yarim'; p.style = 'figur'; P('c', 1, 0, -50.5, { gk: true }); G('dummy', -1, -35); G('dummy', 14, -34); G('bag', -13.6, -4);
  const a = P('a', 6, -11, -9), b = P('a', 9, 1, -25), c = P('a', 8, 14, -11), d = P('a', 10, -11, -3); B(-9.6, -10.6);
  N('6 topu 9 numaraya oynar. 9 yüzü dönük gelen 8 numaraya bırakır, 6 koşuya başlar.');
  L('pass', 1, [a, b]); L('run', 2, [c, [10, -19]]); L('pass', 2, [b, c]); L('run', 2, [a, [-15, -25]]);
  N('Üçüncü adam 6: 8 topu mankenlerin arkasına atar, 6 yetişip vurur.');
  L('run', 1, [a, [-9, -40]]); L('pass', 1, [c, a]); L('run', 1, [b, [6, -42]]); L('shot', 2, [a, [2.6, -53]]);
  N('Roller döner: 6 forvete, 9 orta sahaya, 8 sıraya. 10 çantadan yeni top alır.'); B(-13.6, -4);
  L('run', 1, [a, [-7, -31], [1, -25]]); L('run', 1, [b, [21, -38], [21, -18], [14, -11]]); L('run', 1, [c, [4, -12], [-5, -4]]); L('drib', 1, [d, [-11, -9]]);
  N('Savunmacı üçüncü adamı takip eder. Pas düzeni aynı: 10, 6 ve 9.'); const D = P('b', 4, -12, -32);
  L('pass', 1, [d, a]); L('run', 2, [b, [10, -19]]); L('pass', 2, [a, b]); L('run', 2, [d, [-16, -25]]); L('run', 2, [D, [-15, -30]]);
  N('10 kapalı, orta boş: 6 kendi etrafında döner, 9 topu ona atar ve 6 bitirir.');
  L('run', 1, [a, [6, -40]]); L('pass', 1, [b, a]); L('run', 1, [d, [-13, -39]]); L('run', 1, [D, [-9, -40]]); L('shot', 2, [a, [-2.6, -53]]);
} });
PLANS.push({ key: 'ant_rondo', cat: 'Antrenman', name: 'Top saklama 4v2', yas: 8, konu: 'Top saklama', note: '4 x 3 dakika, aralarda 1 dakika dinlen. Alanı 10x10 metre kur (çizim büyütülmüştür), usta gruplarda 8x8. İki savunmacının arasından geçen pas 2 puan. Koçluk noktası: top gelmeden etrafına bak, vücudunu açık tut.', fn: ({ P, B, G, L, Z, N, set, del, p }) => {
  p.field.type = 'yarim'; p.style = 'figur'; Z('rect', 0, -26, 24, 24, '#ffffff', { o: .14 }); const S = '#ffe600';
  for (const x of [-12, 12]) for (const z of [-38, -14]) G('cap', x, z);
  G('bag', 21, -17); P('c', 1, 19, -19);
  const a = P('a', 2, 0, -38), b = P('a', 3, 12, -26), c = P('a', 4, 0, -14), d = P('a', 5, -12, -26), x = P('b', 6, -5, -25, { v: S }), y = P('b', 7, 5, -27, { v: S }); const t = B(-10.6, -27.4);
  N('5 topu 2 numaraya oynar. Yakın savunmacı basar, diğeri arkasını kapatır.', { dm: 1.6 });
  L('pass', 1, [d, a]); L('run', 1, [x, [-2.5, -33]]); L('run', 1, [y, [3, -28]]);
  N('Baskı gelmeden çevir: 2, 3 numaraya; 3 de 4 numaraya oynar. Savunma kayar.', { dm: 1.6 });
  L('pass', 1, [a, b]); L('run', 1, [y, [7.5, -26]]); L('run', 1, [x, [0, -28]]); L('pass', 2, [b, c]); L('run', 2, [y, [4, -18.5]]); L('run', 2, [x, [-4, -23]]); L('run', 1, [a, [-2, -38.6]]);
  N('Savunmacıların arası açıldı: 4 dik pasla 2 numarayı bulur. Bu pas 2 puan.', { dm: 1.6 });
  L('pass', 1, [c, a]); L('run', 1, [y, [4.5, -29]]); L('run', 1, [x, [-3, -31]]);
  N('Top kaybı: 2 pası geç verir, 7 yolu okuyup topu kapar.', { dm: 1.6 });
  L('run', 1, [x, [-2.5, -34]]); L('run', 1, [y, [6.5, -32]]); L('pass', 1, [a, [6.5, -32]]); L('drib', 2, [y, [9, -20]]);
  N('Rol değişimi: topu kaybeden 2 yeleği giyip ortaya geçer, 7 dışarı çıkar. Antrenör yeni top verir.', { dm: 1.6 });
  del(t); set(y, { tm: 'a', v: undefined }); set(a, { tm: 'b', v: S }); B(21, -17);
  L('run', 1, [y, [4, -33], [0, -38]]); L('run', 1, [a, [-3, -31], [2, -25]]); L('run', 1, [x, [-5, -27]]); L('run', 1, [b, [12, -26]]); L('run', 1, [c, [0, -14]]); L('run', 1, [d, [-12, -26]]); L('pass', 2, [[19, -19], b]);
  N('Oyun durmadan sürer: 3, 7 ve 5 topu dolaştırır, yeni savunma ikilisi basar.', { dm: 1.6 });
  L('pass', 1, [b, y]); L('run', 1, [a, [3, -32]]); L('run', 1, [x, [-3, -29]]); L('pass', 2, [y, d]); L('run', 2, [x, [-7.5, -27]]); L('run', 2, [a, [-2, -29]]);
} });
PLANS.push({ key: 'ant_hizli_hucum', cat: 'Antrenman', name: 'Hızlı hücum 3v2', yas: 12, konu: 'Geçiş', note: '15-20 dakika: 8-10 atak, her atak en çok 8 saniye. Ataktan sonra ikinci dalga başlar, savunma topu kazanırsa mini kaleye oynar. Koçluk noktası: savunmacıyı üstüne çek, pası ancak o sana gelince ver.', fn: ({ P, B, G, L, N, del, p }) => {
  p.field.type = 'yarim'; p.style = 'figur'; const k = P('b', 1, 0, -50.5, { gk: true }), D = P('b', 4, -4, -31), E = P('b', 5, 5, -29), F = P('b', 6, 26, -4);
  G('bag', -9, -3); G('mini', 17, -1.5, { r: Math.PI / 2 }); G('mini', -22, -1.5, { r: Math.PI / 2 });
  const a = P('a', 10, 0, -7), b = P('a', 7, 20, -11), c = P('a', 11, -20, -11), d = P('a', 8, -5, -3); const t = B(0, -9);
  N('10 ortadan sürer, 7 ve 11 geniş koşar. İki savunmacı dar kalıp geri çekilir.', { dm: 1.4 });
  L('drib', 1, [a, [0, -22]]); L('run', 1, [b, [21, -28]]); L('run', 1, [c, [-20, -27]]); L('run', 1, [D, [-3.5, -35]]); L('run', 1, [E, [4, -33]]);
  N('10 savunmayı üstüne çeker ve 7 numarayı kaçırır. 5 kenara çıkar, 4 ortayı korur.', { dm: 1.4 });
  L('run', 1, [b, [20, -38]]); L('pass', 1, [a, b]); L('run', 1, [E, [14, -39]]); L('run', 1, [D, [1, -42]]); L('run', 1, [c, [-15, -36]]);
  N('Arka direk boş: 7 yerden sert çevirir, 11 topla buluşup tamamlar.', { dm: 1.4 });
  L('run', 1, [c, [-7, -45]]); L('pass', 1, [b, c], { cp: [8, -38] }); L('run', 1, [a, [1, -34]]); L('shot', 2, [c, [2.5, -53]]);
  N('İkinci dalga: 8 çantadan yeni topla çıkar. Savunma hemen toparlanır, 6 geriye koşar.', { dm: 1.4 }); del(t); B(-6.4, -3.8);
  L('drib', 1, [d, [-7, -24]]); L('run', 1, [D, [-3, -37.5]]); L('run', 1, [E, [6, -38]]); L('run', 1, [F, [15, -22]]); L('run', 1, [a, [7, -31]]);
  N('8 topu 10 numaraya verir. 10 vurur ama kaleci topu tutar.', { dm: 1.4 });
  L('pass', 1, [d, a]); L('run', 1, [E, [8.5, -36.5]]); L('shot', 2, [a, k]);
  N('Savunmanın cevabı: kaleci 5 numarayı, o da 6 numarayı bulur. 6 mini kaleye atar.', { dm: 1.4 });
  L('run', 1, [E, [17, -36]]); L('pass', 1, [k, E]); L('run', 2, [F, [20, -15]]); L('pass', 2, [E, F]); L('run', 2, [a, [14, -27]]); L('run', 2, [d, [9, -14]]); L('shot', 3, [F, [17, -1.8]]);
} });
PLANS.push({ key: 'ant_kuvvet', cat: 'Antrenman', name: 'Kuvvet istasyonları', yas: 14, konu: 'Kondisyon', note: '20 dakika: 30 saniye çalış, 30 saniye dinlen, 2-3 tur. Sırayla kutu, mat, dambıl, bosu, sağlık topu, denge tahtası, kızak ve engel. Gençlerde hafif ağırlık seç. Koçluk noktası: dizler ayak uçlarıyla aynı yöne baksın.', fn: ({ P, B, G, L, N, p }) => {
  p.field.type = 'yarim'; p.style = 'figur';
  const S = [['box', -25, -39], ['mat', -12, -39], ['dumbbell', 1, -39], ['bosu', 1, -20], ['medball', -12, -20], ['balance', -25, -20]].map(([k, x, z], i) => { G(k, x, z); G('numcap', x - 4, z - 4, { n: i + 1 }); return [x, z + 3.2]; });
  const A = S.map(([x, z], i) => P('a', i + 2, x, z));
  G('sled', 15, -10, { r: -Math.PI / 2 }); G('numcap', 11.5, -10, { n: 7 }); const s = P('a', 8, 15, -12.8);
  for (let i = 0; i < 4; i++) G('hurdleLow', 25, -16 - i * 5.5); G('numcap', 21.5, -10, { n: 8 }); const h = P('a', 9, 25, -10); G('bag', 32, -36); const C = P('c', 1, 30, -38);
  const yol = i => i === 2 ? [[7, -30], [7, -20]] : i === 5 ? [[-31, -20], [-31, -32]] : [];
  N('30 saniye çalış: altı istasyon aynı anda döner, 8 kızağı çeker, 9 engelleri aşar.');
  L('run', 1, [s, [15, -36]]); L('run', 1, [h, [25, -38]]);
  N('Düdük çalar, dinlenirken yer değiştir: herkes saat yönünde bir sonraki istasyona geçer.');
  A.forEach((o, i) => L('run', 1, [o, ...yol(i), S[(i + 1) % 6]]));
  N('Yeni istasyonda ikinci set başlar. 8 kızağı geri getirir, 9 kenardan yürüyerek döner.');
  L('run', 1, [s, [15, -10]]); L('run', 1, [h, [30, -31], [30, -14], [25, -10]]);
  N('Kulvar da değişir: 9 dambıla, 3 engellere geçer. 8 kızakla ikinci setini çeker.');
  L('run', 1, [s, [15, -36]]); L('run', 1, [h, [19, -5], [7, -10], [7, -31], S[2]]); L('run', 1, [A[1], [9, -41], [20, -40], [20, -16], [25, -10]]);
  N('Kuvvetten topa: 3 engelleri aşar, antrenörün pasını alır ve kaleye vurur.'); B(31.5, -36);
  L('run', 1, [A[1], [25, -36], [19, -42]]); L('pass', 1, [C, A[1]]); L('shot', 2, [A[1], [2, -53]]);
} });
{
const V = Math.PI / 2;
// rakipsiz çalışmada kendiliğinden savunma tepkisi kapalı: gol sonrası bekleyenler yerinden oynamaz
const sakin = (N, p, dm = 1) => { p.react = false; return s => N(s, { react: false, dm }); };
// kaleci yerine döner ve yüzü oyuna bakar
const yerine = (L, k, x = 0, n = 1) => L('run', n, [k, [x, -51.7], [x, -50.2]]);
// oyuncunun ayağına yeni top
const ayak = (B, at, o, dx = .8, dz = -1.4) => { const q = at(o); return B(q[0] + dx, q[1] + dz); };
// gelen topu istenen kişiye yansıtan file açısı
const yansit = (n, a, b) => { const u = q => { const d = Math.hypot(q[0] - n[0], q[1] - n[1]); return [(q[0] - n[0]) / d, (q[1] - n[1]) / d]; }, p = u(a), q = u(b); return Math.atan2(-(p[0] + q[0]), p[1] + q[1]); };

PLANS.push({ key: 'rondo', cat: 'Antrenman', name: 'Çift alan rondo', yas: 11, konu: 'Top saklama', note: 'Üç ayrı karede 3 dış oyuncu ve içteki joker, 2 savunmacıya karşı top saklar. 4 x 2 dakika, topu kaptıran içeri girer. Koçluk noktası: içteki joker top gelmeden önce omzunun üstünden baksın.', fn: ({ P, B, G, L, Z, N: N0, p }) => {
  p.field.type = 'yarim'; p.style = 'figur'; const N = sakin(N0, p, 1.6);
  const R = [[-18, -38], [18, -38], [0, -14]].map(([x, z], i) => {
    Z('rect', x, z, 17, 17, '#ffffff', { o: .1 }); Z('rect', x, z, 8, 8, '#ffe94a', { o: .25 });
    for (const s of [-1, 1]) for (const t of [-1, 1]) G('cap', x + s * 8.5, z + t * 8.5);
    const g = { x, z, l: P('a', 2 + i * 3, x - 8, z + 2), t: P('a', 3 + i * 3, x + 1, z - 8), r: P('a', 4 + i * 3, x + 8, z + 2), c: P('c', i + 1, x + .5, z + 3, { v: '#ffe600' }), d: P('b', 2 + i * 2, x - 3.5, z - 1), e: P('b', 3 + i * 2, x + 3.5, z - 2) };
    B(x + 6.4, z + 1.4); return g;
  });
  const her = f => R.forEach(f);
  N('Dış oyuncular topu çevirir, en yakın savunmacı pasın peşinden baskıya çıkar.');
  her(g => { L('pass', 1, [g.r, g.l]); L('pass', 2, [g.l, g.t]); L('run', 2, [g.d, [g.x - 1.5, g.z - 5]]); });
  N('Savunma yukarı çekilince top iç alandaki jokere girer, joker tek dokunuşla öbür kenarı bulur.');
  her(g => { L('pass', 1, [g.t, g.c]); L('pass', 2, [g.c, g.r]); L('run', 2, [g.e, [g.x + 4.6, g.z]]); });
  N('Acele edilen yatay pasta savunmacı yola girer ve topu kapar.');
  her(g => { L('run', 1, [g.d, [g.x - 2.5, g.z - .5]]); L('pass', 1, [g.r, g.d]); });
  N('Rol değişimi: topu kapan dışarı çıkar, hatayı yapan içeri girip savunmacı olur.');
  her(g => { L('drib', 1, [g.d, [g.x - 1, g.z + 7.5]]); L('run', 1, [g.r, [g.x + 3.5, g.z - 4]]); });
  N('Yeni dış oyuncu topu kenara açar, oyun hiç durmadan sürer.');
  her(g => { L('pass', 1, [g.d, g.l]); L('pass', 2, [g.l, g.t]); });
} });

PLANS.push({ key: 'kare', cat: 'Antrenman', name: 'Pas karesi', yas: 9, konu: 'Pas', note: '24 metrelik karede 5 oyuncu, 3 x 4 dakika. Önce pas ver ve takip et, sonra ver-kaç, sonra ters yön. Koçluk noktası: topu açık vücutla, kaleye uzak ayağınla al ve pasın hemen ardından hareketlen.', fn: ({ P, B, G, L, N, p }) => {
  p.field.type = 'yarim'; p.style = 'figur';
  for (const x of [-15, 15]) for (const z of [-41, -9]) G('cone', x, z);
  const a = P('a', 2, -12, -13), b = P('a', 3, -12, -37), c = P('a', 4, 12, -37), d = P('a', 5, 12, -13), e = P('a', 6, -17, -13); B(-11.4, -14.6);
  N('Pas ver ve takip et: her oyuncu pas attığı köşeye koşar.');
  L('pass', 1, [a, b]); L('run', 1, [a, [-15, -35]]); L('pass', 2, [b, c]); L('run', 2, [b, [9.5, -39.5]]);
  N('Top turu tamamlar, bekleyen oyuncu boşalan köşeye çıkıp son pası karşılar.');
  L('run', 1, [e, [-12, -13]]); L('pass', 1, [c, d]); L('run', 1, [c, [14.5, -16]]); L('pass', 2, [d, e]); L('run', 2, [d, [-17, -11]]);
  N('Ver-kaç: 6 numara köşeye oynar, içeri koşar, topu geri alıp çapraza açar.');
  L('pass', 1, [e, a]); L('run', 2, [e, [-4, -24]]); L('pass', 2, [a, e]); L('pass', 3, [e, b]);
  N('Aynı ver-kaç karşı köşede: 3 numara duvar pasıyla içeri girip topu başlangıca yollar.');
  L('pass', 1, [b, c]); L('run', 2, [b, [4, -28]]); L('pass', 2, [c, b]); L('pass', 3, [b, d]); L('run', 3, [e, [-12, -13]]);
  N('Koç ters diye seslenir: top bu kez öbür yöne döner, pas veren yine takip eder.');
  L('pass', 1, [d, e]); L('pass', 2, [e, c]); L('run', 2, [e, [11.5, -12]]); L('pass', 3, [c, b]); L('run', 3, [c, [7, -29]]);
} });

PLANS.push({ key: 'slalom', cat: 'Antrenman', name: 'Kapıdan geç ve vur', yas: 9, konu: 'Dripling', note: 'İki kulvarda üçer kapı, ortada top çantasıyla koç. Her oyuncu 6 tekrar, 15 dakika. Koçluk noktası: kapıya yaklaşırken küçük dokun, son kapıdan çıkınca başını kaldır ve köşeyi seç.', fn: ({ P, B, G, L, N: N0, del, p }) => {
  p.field.type = 'yarim'; p.style = 'figur'; const N = sakin(N0, p);
  const Y = s => [[13 * s, -13], [18 * s, -20], [12 * s, -27]];
  for (const s of [1, -1]) { const q = [[15 * s, -6], ...Y(s), [7 * s, -34]]; for (let i = 1; i < 4; i++) G('gate', ...q[i], { r: Math.atan2(q[i + 1][1] - q[i - 1][1], q[i + 1][0] - q[i - 1][0]) }); }
  const k = P('b', 1, 0, -50.2, { gk: true }), c = P('c', 1, 0, -20), a = P('a', 9, 15, -6), b = P('a', 11, -15, -6), d = P('a', 7, 20, -3), e = P('a', 10, -20, -3); G('bag', 0, -16.5); const t1 = B(14.6, -7.7), t2 = B(-14.6, -7.7);
  N('9 numara topu üç kapının içinden sürer ve çıkışta uzak köşeye vurur.');
  L('drib', 1, [a, ...Y(1), [7, -34]]); L('shot', 2, [a, [-2.8, -53]]);
  N('11 topu koça verir, kapılardan topsuz geçer, son kapıda topu alıp ilk dokunuşta vurur.');
  yerine(L, k); L('pass', 1, [b, c]); L('run', 2, [b, ...Y(-1), [-7, -34]]); L('pass', 2, [c, b]); L('shot', 3, [b, [2.8, -53]]);
  N('Yarış: 7 ve 10 aynı anda çıkar, ilk top 7 numaraya. Kaleci hemen ikinci şuta döner.');
  del(t1, t2); yerine(L, k); L('run', 1, [a, [23, -32], [25, -10]]); L('run', 1, [b, [-23, -32], [-25, -10]]);
  L('run', 2, [d, [15, -6], ...Y(1), [6, -32]]); L('run', 2, [e, [-15, -6], ...Y(-1), [-6, -32]]); L('pass', 2, [c, d]); L('shot', 3, [d, [2.7, -53]]); L('pass', 3, [[-.5, -19], e]); L('shot', 4, [e, [-2.7, -53]]);
  N('Vuranlar dışarıdan sıraya döner ve kulvar değiştirir, bekleyenler başlangıca geçer.');
  yerine(L, k); L('run', 1, [d, [28, -30], [20, -3]]); L('run', 1, [e, [-28, -30], [-20, -3]]); L('run', 1, [a, [15, -6]]); L('run', 1, [b, [-15, -6]]);
} });

PLANS.push({ key: 'bitirme', cat: 'Antrenman', name: 'Kenar ortası ve bitiriş', yas: 12, konu: 'Bitiricilik', note: 'Mankenler savunmacı yerine durur. Sağdan havadan orta, soldan yerden geri çıkarma. Her kanattan 8 tekrar, 20 dakika. Koçluk noktası: koşuya orta yapan başını kaldırınca başla, ön ve arka direği aynı anda doldur.', fn: ({ P, B, G, L, N: N0, del, at, p }) => {
  p.field.type = 'yarim'; p.style = 'figur'; const N = sakin(N0, p);
  const k = P('b', 1, 0, -50.2, { gk: true }), a7 = P('a', 7, 27, -18), a8 = P('a', 8, 9, -13), a9 = P('a', 9, 1, -22), a11 = P('a', 11, -14, -22), a10 = P('a', 10, -7, -9), a3 = P('a', 3, -27, -18);
  G('dummy', 27, -29); G('dummy', -27, -29); G('dummy', 5, -41); G('dummy', -5, -41); G('bag', -4, -6); const t = B(10.4, -14);
  N('8 topu kanada açar, 7 mankeni çalımlayıp çizgiye iner. Forvetler ceza sahasına yaklaşır.');
  L('pass', 1, [a8, a7]); L('drib', 2, [a7, [28.5, -43]]); L('run', 2, [a9, [1, -33]]); L('run', 2, [a11, [-11, -33]]);
  N('9 ön direğe koşup boşluk açar, 11 arka direkte ortayı kafayla tamamlar.');
  L('run', 1, [a9, [4.5, -46.5]]); L('run', 1, [a11, [-4, -45.5]]); L('pass', 1, [a7, a11], { air: true }); L('shot', 2, [a11, [2.6, -53]]);
  N('Hemen ikinci top: 10 çantadan sola oynar, 3 çizgiye iner. 9 ve 11 yeniden yer alır.');
  del(t); yerine(L, k); L('pass', 1, [a10, a3]); L('run', 1, [a9, [9.5, -39]]); L('run', 1, [a11, [-10, -34]]); L('drib', 2, [a3, [-28, -44]]); L('run', 2, [a8, [6, -28]]);
  N('Forvetler kaleye koşup savunmayı çeker, 3 topu geriye çıkarır, 8 gelişine vurur.');
  ayak(B, at, a3); L('run', 1, [a11, [-4.5, -47]]); L('run', 1, [a9, [5, -46.5]]); L('run', 1, [a8, [0, -36.5]]); L('pass', 1, [a3, a8]); L('shot', 2, [a8, [-2.8, -53]]);
  N('Herkes yerine döner, 9 ile 11 görev değiştirir. 10 çantadan 7 numaraya yeni topu yollar.');
  yerine(L, k); L('run', 1, [a7, [31, -30], [27, -18]]); L('run', 1, [a3, [-31, -30], [-27, -18]]); L('run', 1, [a9, [13, -34], [1, -22]]); L('run', 1, [a11, [-12, -36], [-14, -22]]); L('run', 1, [a8, [9, -13]]); L('pass', 2, [a10, a7]);
} });

PLANS.push({ key: 'parkur', cat: 'Antrenman', name: 'Kuvvet ve çeviklik parkuru', yas: 14, konu: 'Kondisyon', note: 'Altta dört çeviklik kulvarı, üstte dört kuvvet istasyonu, sağda kızak ve paraşüt. 30 saniye çalış, 30 saniye dinlen, 3 tur. Koçluk noktası: her inişte diz ayak ucunun hizasında kalsın, yumuşak in.', fn: ({ P, G, L, N, p }) => {
  p.field.type = 'yarim'; p.style = 'figur'; p.field.pattern = 'kare';
  const X = [-27, -15, -4, 8];
  G('ladder', X[0], -21, { r: V }); for (let i = 0; i < 4; i++) G('hurdleLow', X[1], -13 - i * 5, { r: V }); for (let i = 0; i < 6; i++) G('ring', X[2] + (i % 2 ? 1.1 : -1.1), -12 - i * 3.1); for (let i = 0; i < 3; i++) G('box', X[3], -13 - i * 7, { r: V });
  G('medball', X[0], -47); G('bosu', X[1], -47); G('dumbbell', X[2], -47); G('mat', X[3], -47);
  G('sled', 19, -9, { r: -V }); G('chute', 28, -9, { r: -V });
  const A = X.map((x, i) => P('a', i + 2, x, -6)), S = X.map((x, i) => P('a', i + 6, x, -44.8)), s = P('a', 10, 19, -12), t = P('a', 11, 28, -12);
  N('Alt grup merdiven, engel, çember ve kutudan geçer. Üst grup kuvvet istasyonunda çalışır.');
  A.forEach((a, i) => L('run', 1, [a, [X[i], -36]]));
  N('Alt grup nefes alırken 10 kızağı, 11 paraşütü çeker. İlk adımlar kısa ve güçlü.');
  L('run', 1, [s, [19, -40]]); L('run', 1, [t, [28, -40]]);
  N('Gruplar değişir: üsttekiler aralardan aşağı iner, alttakiler istasyonlara çıkar.');
  S.forEach((a, i) => L('run', 1, [a, [X[i] + 5, -40], [X[i] + 5, -12], [X[i], -6]])); A.forEach((a, i) => L('run', 2, [a, [X[i], -44.8]]));
  N('İkinci grup kulvarlara çıkar, birinci grup kuvvet çalışır. Tempo aynı kalır.');
  S.forEach((a, i) => L('run', 1, [a, [X[i], -36]]));
} });

PLANS.push({ key: 'yen_refleks', cat: 'Antrenman', name: 'Sektirmeli kaleci refleksi', yas: 11, konu: 'Kaleci', note: 'Koç topu açılı fileye vurur, kaleci yönü ancak sekince görür. 6 kurtarışlık seriler, kaleci değişerek 4 tur. Koçluk noktası: top fileye değdiği an ayakların yerde, eller önde ve dizler bükük olsun.', fn: ({ P, B, G, L, N: N0, p }) => {
  p.field.type = 'yarim'; p.style = 'figur'; const N = sakin(N0, p);
  const C = [0, -32], K = [0, -50.2], nR = [10, -42], nL = [-10, -42];
  const k = P('b', 1, ...K, { gk: true }), k2 = P('b', 12, 15, -48, { gk: true, v: '#ffe600' }), c = P('c', 1, ...C), a = P('a', 9, 13, -33), b = P('a', 10, -13, -33);
  G('rbnet', ...nR, { r: yansit(nR, C, K) }); G('rbnet', ...nL, { r: yansit(nL, C, K) }); G('bag', 0, -28); G('bag', 16, -30); G('bag', -16, -30); G('cone', -5.5, -49); G('cone', 5.5, -49); B(.4, -33.7);
  N('Isınma: kaleci yan adımla direğe kayar, topu tutar, koça geri atar ve öbür direğe geçer.');
  L('run', 1, [k, [-2.6, -51], [-2.6, -50]]); L('pass', 1, [c, k]); L('pass', 2, [k, c]); L('run', 3, [k, [0, -51], [2.6, -50]]); L('pass', 3, [c, k]); L('run', 4, [k, [1.3, -51.4], K]);
  N('Koç sağdaki fileye vurur, top havalanıp seker. Kaleci uçar, topu koça geri yollar.');
  L('pass', 1, [k, c]); L('pass', 2, [c, nR]); L('pass', 3, [k, c]);
  N('Bu kez sol file. Kaleci kalkar kalkmaz 9 çantadan ikinci topu vurur: çifte kurtarış.');
  L('pass', 1, [c, nL]); L('shot', 2, [a, [2.3, -49.2]]);
  N('Kaleciler yer değiştirir: 1 topu koça atıp çıkar, 12 kaleye girer.');
  L('pass', 1, [k, c]); L('run', 2, [k, [7, -46], [15, -44]]); L('run', 2, [k2, [8, -51.5], [2, -51.6], K]);
  N('12 numara sağ fileden sekeni çıkarır, ardından 10 numaranın uzak köşe şutuna uçar.');
  L('pass', 1, [c, nR]); L('shot', 2, [b, [-2.9, -53]]);
} });

PLANS.push({ key: 'yen_lastik', cat: 'Antrenman', name: 'Lastikle patla, sprint, şut', yas: 14, konu: 'Kondisyon', note: 'Lastik bele takılır, 8 metre dirençli koşudan sonra bırakılır ve sprint şutla biter. Kişi başı 6 tekrar, aralarda tam dinlenme. Koçluk noktası: gövde önde, kısa ve güçlü adımla it, lastik çıkınca adımı uzat.', fn: ({ P, G, L, N: N0, p }) => {
  p.field.type = 'yarim'; p.style = 'figur'; const N = sakin(N0, p);
  const k = P('b', 1, 0, -50.2, { gk: true }), a = P('a', 9, 9, -9), b = P('a', 11, -9, -9), d = P('a', 7, 18, -6), e = P('a', 8, -18, -6), c = P('c', 1, 0, -23);
  G('band', 9, -5.5); G('band', -9, -5.5); G('gate', 9, -24, { r: -V }); G('gate', -9, -24, { r: -V }); G('bag', 0, -19);
  const cek = (o, s) => L('run', 1, [o, [9 * s, -17]]);
  N('9 ve 11 belindeki lastiği gererek 8 metre iter. Lastik geri çeker, adımlar kısa ve güçlü.');
  cek(a, 1); cek(b, -1);
  N('Lastik çıkar, sprint başlar! Kapıdan geçen ilk topu 9, ikinciyi 11 kaleye vurur.');
  L('run', 1, [a, [9, -24], [6, -34]]); L('run', 1, [b, [-9, -24], [-6, -34]]); L('pass', 1, [c, a]); L('shot', 2, [a, [-2.7, -53]]); L('pass', 2, [c, b]); L('shot', 3, [b, [2.7, -53]]);
  N('Vuranlar kenardan yürüyerek döner ve dinlenir, 7 ile 8 lastiği takar.');
  yerine(L, k); L('run', 1, [d, [9, -9]]); L('run', 1, [e, [-9, -9]]); L('run', 1, [a, [20, -30], [18, -6]]); L('run', 1, [b, [-20, -30], [-18, -6]]);
  N('Yeni ikili düdükle birlikte iter. Koç lastiği bırakacağı anı söylemez.');
  cek(d, 1); cek(e, -1);
  N('Tek top, iki sprinter: 7 topa önce yetişip vurur, 8 geriden kovalar.');
  L('run', 1, [d, [9, -24], [3.5, -35]]); L('run', 1, [e, [-9, -24], [-2, -33]]); L('pass', 1, [c, d]); L('shot', 2, [d, [2.8, -53]]); L('run', 2, [e, [-1.5, -41]]);
} });

PLANS.push({ key: 'yen_baraj', cat: 'Antrenman', name: 'Hareketli barajla frikik', yas: 13, konu: 'Duran top', note: 'Tekerlekli baraj topa 9 metre uzağa çekilir, mankenler vuruşta sıçrar. Her vurucu iki taraftan 6 top. Koçluk noktası: destek ayağı topun yanında, topun altına ve yanına vur, vuruşu öne doğru bitir.', fn: ({ P, B, G, L, N: N0, del, set, p }) => {
  p.field.type = 'yarim'; p.style = 'figur'; const N = sakin(N0, p);
  const k = P('b', 1, 0, -50.2, { gk: true }), a10 = P('a', 10, -11, -23), a8 = P('a', 8, -4, -23), a7 = P('a', 7, 14, -24), a9 = P('a', 9, 11, -37);
  const w = G('mwall', -18, -38, { r: V }); G('bag', -11.5, -29.5); G('bag', 14, -30); const t = B(-7, -29);
  N('Baraj topa 9 metre uzağa kayar, kaleci açık kalan köşeyi tutar.');
  L('run', 1, [[-18, -38], [-4.6, -38]]); L('run', 1, [k, [1.5, -51.4], [1.6, -50.2]]);
  N('10 barajın üstünden yakın köşeye kıvırır. Mankenler sıçrar, top arkalarına düşer.');
  set(w, { r: V }); L('run', 1, [a10, [-7.6, -27.4]]); L('shot', 2, [[-7, -29], [-2.9, -53]], { air: true });
  N('8 çantadan yeni topu uzak köşeye yollar, kaleci çeler, 9 dönen topu tamamlar.');
  del(t); yerine(L, k); L('run', 1, [a10, [-15, -24]]); L('run', 1, [a8, [-6.4, -27.4]]); L('shot', 2, [[-7, -29], [2.6, -49.2]], { air: true }); L('run', 2, [a9, [4.6, -47]]); L('shot', 3, [a9, [-1.8, -53]]);
  N('Baraj sağ tarafa kayar. Vurucular yeni top noktasının çevresine geçer.');
  yerine(L, k, -1); L('run', 1, [[-4.6, -38], [5.5, -38]]); L('run', 1, [a10, [-6, -19], [7, -25]]); L('run', 1, [a8, [-1.5, -28]]); L('run', 1, [a9, [14, -41]]);
  N('7 topun üstünden atlar, 10 yana dokunur, 8 barajın yanından yerden vurur.');
  set(w, { r: V }); B(8.5, -29); L('run', 1, [a7, [9.5, -30.6], [2.5, -33.5]]); L('run', 2, [a10, [8.6, -27.6]]); L('pass', 3, [a10, a8]); L('shot', 4, [a8, [-2.9, -53]]);
} });

PLANS.push({ key: 'yen_baski', cat: 'Antrenman', name: '6\'ya 4 baskı ve geri kazanma', yas: 13, konu: 'Baskı', note: 'Kaleci ve 4 oyuncu çıkış yapar, 6 oyuncu önde basar. Top kazanılınca 8 saniyede şut, çıkan takım küçük kaleye atar. 5 x 3 dakika. Koçluk noktası: ilk koşu kavisli olsun, gölgenle pas yolunu kapat.', fn: ({ P, B, G, L, Z, N, p }) => {
  p.field.type = 'yarim'; p.style = 'figur';
  const k = P('b', 1, 0, -50, { gk: true }), b4 = P('b', 4, -8, -43), b5 = P('b', 5, 9, -43), b2 = P('b', 2, -24, -35), b6 = P('b', 6, 1, -31);
  const a9 = P('a', 9, 1, -38), a11 = P('a', 11, -14, -33), a7 = P('a', 7, 15, -34), a10 = P('a', 10, 6, -26), a8 = P('a', 8, -5, -23), a3 = P('a', 3, -20, -17);
  G('mini', 17, -2.5, { r: Math.PI }); G('mini', -17, -2.5, { r: Math.PI }); B(0, -48.4);
  N('Kaleci sola açar. 9 kavisli koşuyla iki stoperin arasını keser, 10 oyun kurucuyu kapatır.');
  L('pass', 1, [k, b4]); L('run', 1, [a9, [1.5, -43], [-4.5, -43.5]]); L('run', 1, [a10, [3, -29.5]]);
  N('Tuzak kapanır: top kenara gidince 11 basar, 3 öne çıkar, 8 içerideki pas yolunu tutar.');
  L('pass', 1, [b4, b2]); L('run', 1, [a11, [-20.8, -36.5]]); L('run', 1, [a3, [-23, -29.5]]); L('run', 1, [a8, [-11, -27]]);
  N('Sıkışan 2 içeri oynamak ister, 8 pası okur, araya girer ve topu kazanır.');
  L('run', 1, [b6, [-4, -31.5]]); L('run', 1, [a8, [-12, -33]]); L('pass', 1, [b2, a8]);
  N('Top kazanıldı, hemen ileri! 10 araya kaçıp 7 numarayı görür. 4 ve 5 kaleye yetişmeye çalışır.');
  L('run', 1, [a10, [2, -38]]); L('pass', 1, [a8, a10]); L('run', 1, [b4, [-2.5, -44]]); L('run', 2, [b5, [4.5, -42]]); L('run', 2, [a7, [9.5, -45]]); L('pass', 2, [a10, a7]); L('shot', 3, [a7, [-2.6, -53]]);
  N('Çıkışın cevabı: kaleci yeni topu hızlı oynar, 5 ve 6 boşluktan çıkar, 10 geri kovalar.');
  B(1.2, -48.6); L('run', 1, [b5, [17, -38]]); L('pass', 1, [k, b5]); L('run', 2, [b6, [8, -23]]); L('pass', 2, [b5, b6]); L('run', 2, [a10, [4, -27]]); L('drib', 3, [b6, [15, -12]]); L('run', 3, [a10, [9.5, -14]]); L('shot', 4, [b6, [17, -2.8]]);
} });

PLANS.push({ key: 'yen_kanat', cat: 'Antrenman', name: 'Kanat düellosu ve orta', yas: 12, konu: 'Dripling', note: 'Kanat koridorunda bire bir, ortada 2 forvet ve 2 stoper. Taraf değiştirerek 20 dakika, savunmacı topu kaparsa 1 puan alır. Koçluk noktası: savunmacının ağırlığı bir ayağa binince öbür tarafa patla.', fn: ({ P, B, G, L, Z, N: N0, del, at, p }) => {
  p.field.type = 'yarim'; p.style = 'figur'; const N = sakin(N0, p);
  Z('rect', 26, -31, 14, 30, '#ffe94a', { o: .16 }); Z('rect', -26, -31, 14, 30, '#7fe3ff', { o: .16 });
  const k = P('b', 1, 0, -50.2, { gk: true }), b3 = P('b', 3, 25, -34), b2 = P('b', 2, -25, -34), b4 = P('b', 4, 4, -37), b5 = P('b', 5, -7, -37);
  const a7 = P('a', 7, 26, -20), a11 = P('a', 11, -26, -20), a9 = P('a', 9, 4, -25), a10 = P('a', 10, -9, -25), a6 = P('a', 6, 2, -11); G('bag', 0, -7.5); const t = B(3.2, -12.3);
  N('6 topu sağ kanada açar. Savunmacı 3 hızla yaklaşır, son metrede yavaşlayıp yan durur.');
  L('pass', 1, [a6, a7]); L('run', 1, [b3, [25, -26.5]]);
  N('7 içeri girer gibi yapar, savunmacı yanılınca dıştan patlar. Forvetler sahaya koşar.');
  L('drib', 1, [a7, [22.3, -23.5], [28.5, -28], [29.5, -43]]); L('run', 1, [b3, [22.5, -27.5], [24, -40]]); L('run', 1, [a9, [7, -34]]); L('run', 1, [a10, [-10, -33]]); L('run', 1, [b4, [5.5, -40]]); L('run', 1, [b5, [-5, -41]]);
  N('9 ön direğe koşup 4 numarayı sürükler, 10 arka direkte boş kalır ve kafayla vurur.');
  L('run', 1, [a9, [6, -46]]); L('run', 1, [b4, [3.2, -46]]); L('run', 1, [a10, [-4.5, -45]]); L('pass', 1, [a7, a10], { air: true }); L('run', 1, [b5, [-1, -42.5]]); L('shot', 2, [a10, [2.5, -53]]);
  N('Sıra solda: 2 numara bu kez dış yolu kapatır, topu ayaktan alır ve stopere çıkarır.');
  del(t); L('run', 1, [b5, [-9, -38]]); L('run', 1, [b4, [4, -39]]);
  L('pass', 1, [a6, a11]); L('run', 1, [b2, [-26, -27]]); L('drib', 2, [a11, [-28.5, -26]]); L('run', 2, [b2, [-28.5, -28.8]]); L('pass', 3, [b2, b5]); L('run', 3, [a10, [-13, -35]]); yerine(L, k);
  N('İkinci deneme: 11 dışa bakıp içeri keser, savunmacı geç kalır, şut uzak köşeye gider.');
  L('run', 1, [a11, [-26, -20]]); L('pass', 1, [a6, a11]); L('run', 1, [b2, [-26.5, -27.5]]); L('drib', 2, [a11, [-28, -23.5], [-21, -28], [-13, -33]]); L('run', 2, [b2, [-29, -27.5], [-18.5, -33.5]]); L('run', 2, [a10, [-9.5, -43]]); L('shot', 3, [a11, [2.9, -53]]);
} });
}
// Rakibe karşı planlar: a yukarı hücum eder, b rakip.
(()=>{
const T=(P,t,l)=>{const o={};l.forEach(([n,x,z,e])=>{o[n]=P(t,n,x,z,{...(n===1?{gk:true}:{}),...(e||{})})});return o};
const H={hl:'#0c1713'},ZR='#ff5a4f',W='#ffffff';
const tam=(f,c)=>{const L=c.L;c.p.field.type='tam';c.p.style='top';f({...c,
 run:(n,i,x,z,o)=>L('run',n,[i,[x,z]],o),pas:(n,i,j,o)=>L('pass',n,[i,j],o),sut:(n,i,x,o)=>L('shot',n,[i,[x,-53]],o),sur:(n,i,x,z)=>L('drib',n,[i,[x,z]]),
 uc:(l,o=.24)=>c.K(l,W,{fill:true,o})})};
const add=(key,name,konu,note,f)=>PLANS.push({key:'rak_'+key,cat:'Rakibe karşı',name,yas:14,konu,note,fn:c=>tam(f,c)});

add('442','4-4-2 bloğa orta üstünlüğü','Hücum','Rakibin iki merkez orta sahası, üç kişilik orta sahamıza karşı eksik kalır. Topu bir kenara taşıyıp geri çevir, sonra 8 ile rakip 8 numarayı öne çek. 10 numara pası yarım dönük beklesin. 11\'e 11 yarım tempoda 6 tekrar, sonra gerçek hızda oyna.',({P,B,Z,N,set,del,run,pas,sut,uc})=>{
 const z=Z('rect',2,-21.5,26,9,ZR,{o:.2});
 const b=T(P,'b',[[1,0,-48],[2,-16,-29],[4,-5,-31],[5,6,-31],[3,17,-29],[7,-17,-13],[6,-6,-14],[8,6,-13.5],[11,18,-13],[9,-6,2],[10,4,2]]);
 const a=T(P,'a',[[1,0,45],[3,-28,0],[4,-10,18],[5,10,17],[2,28,2],[6,0,-6],[8,13,-5],[10,4,-21,H],[11,-27,-22],[9,-1,-26.5],[7,27,-22]]);
 B(8.2,17);uc([a[6],a[8],a[10]]);
 N('Rakip iki dar hat kurar. Ortada 6, 8 ve 10, iki rakibe karşı üç kişidir. Top önce sola gider.');
 run(1,b[9],-8,10);pas(1,a[5],a[4]);run(2,b[7],-24,-4);run(2,b[6],-12,-12);pas(2,a[4],a[3]);
 N('Blok sola kaydı. 3 topu geri verir, 4 hızla 5\'e çevirir. Rakip yeniden sağa koşmak zorunda.');
 pas(1,a[3],a[4]);run(2,b[7],-17,-12);run(2,b[6],-5,-13);run(2,b[10],6,8);pas(2,a[4],a[5]);
 N('5 topu 8\'e oynar. Rakip 8 öne çıkınca arkasında boşluk açılır, 8 topu 6\'ya bırakır.');
 pas(1,a[5],a[8]);run(2,b[8],10.5,-8);run(2,a[10],6,-20.5);pas(2,a[8],a[6]);
 N('6 iki hat arasındaki 10\'u bulur. Rakip 5 ona çıkar, 7 tam o boşluğa içeri koşar.');
 pas(1,a[6],a[10]);run(2,b[5],6.5,-25);run(2,a[9],-6,-36);run(2,a[7],13,-40);pas(2,a[10],a[7]);
 N('7 çaprazdan uzak köşeye vurur. 9 seken topa girer, 10 ve 8 ceza sahası önünü tutar.');
 del(z);run(1,b[3],10,-37);run(1,a[9],-3,-43.5);run(1,a[10],4,-32);run(1,a[8],12,-28);sut(1,a[7],-2.4);
});

add('433','4-3-3 baskısından çıkış','Baskı','Rakibin kanat oyuncusu stoperimize basınca arkasındaki bekimiz boş kalır. Doğrudan pas kapalıysa 6 üzerinden üçgen kur ve tek dokunuşla 2\'yi bul. Kaleci baskıyı üzerine çekmeden pas vermesin. Kale vuruşundan başlat, 8 tekrar yap.',({P,B,Z,N,set,del,unlink,run,pas,sut,sur,uc})=>{
 const b=T(P,'b',[[1,0,-44],[2,-21,3],[4,-6,-5],[5,6,-5],[3,20,2],[8,-9,18],[6,0,13],[10,9,17],[7,-19,31],[9,-1,35],[11,18,31]]);
 const a=T(P,'a',[[1,0,48],[3,-29,27],[4,-12,42],[5,11,42],[2,29,22],[6,2,24,H],[8,13,9],[10,-12,9],[11,-28,0],[9,0,-1],[7,28,-1]]);
 B(-1.8,47);
 N('Rakip üç forvetle önde basar. 7 içeri kapanıp 4\'e çıkar, 3\'ün pas yolunu keser. Top kaleciye döner.');
 pas(1,a[1],a[4]);run(2,b[7],-16,38);run(2,b[9],-4,41);pas(2,a[4],a[1]);
 N('Kaleci sabırla bekler, sonra 5\'i bulur. Rakip 11 stopere basınca arkasında 2 boş kalır.');
 const z=Z('rect',27,22,12,20,ZR,{o:.22});
 run(1,b[11],15,38);run(1,b[10],8,20);pas(1,a[1],a[5]);
 N('5, 6 ve 2 üçgeni kurar. 6 topu almaya iner, tek dokunuşla boştaki 2\'ye açar.');
 uc([a[5],a[6],a[2]]);
 run(1,a[6],2.5,30);pas(1,a[5],a[6]);run(2,b[10],6.5,26);pas(2,a[6],a[2]);
 N('Rakip 3 mecburen 2\'ye çıkar. Açık artık onun arkasında, 7 oraya koşar ve pası koşuda alır.');
 del(z);Z('rect',24,-20,18,30,ZR,{o:.22});
 run(1,b[3],24.5,15);run(1,a[8],15,-2);run(2,a[7],22,-24);run(2,a[9],3,-20);run(2,b[5],12,-20);pas(2,a[2],a[7]);
 N('7 içeri sürer ve rakip 5\'i üstüne çeker. 9 öne girer, son pası alıp bitirir. 11 arka direktedir.');
 unlink();run(1,a[9],1,-38);run(1,a[11],-9,-37);run(1,b[5],11,-39);sur(1,a[7],18,-37);pas(2,a[7],a[9]);sut(3,a[9],-2.4);
});

add('532','5-3-2 bloğa kanat değiştir','Hücum','Üçlü orta saha topun olduğu tarafa kayar, uzak kanatta 3 numaramız boş kalır. Topu sağda en az üç pas tut, sonra en çok iki pasta sola çevir. 3 çizgiye basarak beklesin, erken içeri girmesin. 8 tekrardan sonra öbür kanattan oyna.',({P,B,Z,N,del,unlink,run,pas,sut,uc,K})=>{
 const b=T(P,'b',[[1,0,-49],[2,-19,-34],[4,-9,-37],[5,0,-38],[6,9,-37],[3,19,-34],[8,-8,-24],[10,1,-25],[7,10,-24],[9,-3,-12],[11,7,-12]]);
 const a=T(P,'a',[[1,0,42],[3,-30,-20,H],[4,-10,8],[5,10,8],[2,30,-16],[6,-2,-4],[8,15,-9],[10,-6,-30],[11,-14,-29],[9,6,-32],[7,23,-28]]);
 B(12.8,-9);
 N('Rakip beşli hat ve üçlü orta saha ile ortayı kapatır. Top sağa gidince üçlü birlikte kayar.');
 K([b[8],b[10],b[7]],ZR,{w:.3});
 run(1,b[7],22,-19);run(1,b[10],12,-22);run(1,b[8],3,-23);pas(1,a[8],a[2]);run(2,b[3],24,-32);pas(2,a[2],a[7]);
 N('Üç orta saha da sağda sıkıştı. Uzak kanat boş kaldı, top 8 üzerinden hemen 6\'ya döner.');
 const z=Z('rect',-26,-19,14,24,ZR,{o:.24});
 run(1,b[7],24,-21);run(1,b[11],9,-14);run(1,a[6],-4,-2);pas(1,a[7],a[8]);run(2,b[9],-5,-9);pas(2,a[8],a[6]);
 N('6 uzun pasla 3\'ü bulur. Orta saha yetişemez, kanat beki 2 yerinden çıkmak zorunda kalır.');
 unlink();
 run(1,b[8],-9,-23);run(1,b[10],1,-24);pas(1,a[6],a[3],{air:true});run(2,b[2],-24.5,-23);run(2,a[11],-17,-33);
 N('Açık bölge bekin arkasına kaydı. 3, 11 ve 10 üçgen olur, 11 derine koşup topu alır.');
 del(z);Z('rect',-20,-42,16,17,ZR,{o:.24});uc([a[3],a[11],a[10]]);
 run(1,a[11],-19,-45);run(1,b[4],-14,-42);run(1,a[9],3,-42);run(1,b[5],0,-43);pas(1,a[3],a[11]);
 N('11 topu geriye çıkarır. 10 penaltı noktasının soluna gelip vurur, 9 stoperi kale önünde tutar.');
 run(1,a[10],-7,-36);run(1,a[8],8,-28);pas(1,a[11],a[10]);sut(2,a[10],2.4);
});

add('352','3-5-2: kanat bekinin arkası','Hücum','Rakibin kanat beki öne çıkınca arkasında geniş alan kalır ve üç stoper kenara yetişemez. 2 numara baskıyı üzerine çeker, 8 tek dokunuşla koridora oynar. 7 koşuya 2 pası verirken başlasın. Sağdan 6, soldan 6 tekrar yap.',({P,B,Z,N,del,unlink,run,pas,sut,sur,uc})=>{
 const b=T(P,'b',[[1,0,-47],[4,-11,-24],[5,0,-26],[6,11,-24],[2,-26,-3],[3,25,-4],[8,-9,-4],[16,0,-8],[10,9,-4],[9,-6,13],[11,6,13]]);
 const a=T(P,'a',[[1,0,46],[3,-28,14],[4,-10,24],[5,10,24],[2,29,14],[6,0,6],[8,16,7,H],[10,-14,4],[11,-24,-14],[9,3,-20],[7,24,-13]]);
 B(-8.2,24.4);
 N('Rakip üç stoper ve beş orta sahayla durur. Top sağa gelince kanat beki 3, 2\'nin üstüne çıkar.');
 run(1,b[11],9,18);pas(1,a[4],a[5]);run(2,b[3],28,9.5);run(2,b[10],13,0);pas(2,a[5],a[2]);
 N('Bekin arkası boşaldı. 7 geri gelir gibi yapıp stoperi çeker, 2 topu içerideki 8\'e verir.');
 Z('rect',26,-21,14,32,ZR,{o:.24});uc([a[2],a[8],a[7]]);
 run(1,a[7],23,-8);run(1,b[6],18,-17);pas(1,a[2],a[8]);
 N('7 birden dönüp boş koridora koşar. 8 tek dokunuşla önüne atar, stoper 6 geç kalır.');
 run(1,a[7],26,-34);run(1,b[6],20,-31);run(1,a[9],6,-34);run(1,b[5],3,-38);pas(1,a[8],a[7]);
 N('9 ön direğe koşup stoperi götürür. 10 arkasından boş gelir, pası alıp ilk vuruşta bitirir.');
 unlink();run(1,b[6],21,-39);run(1,a[10],-3,-20);run(1,a[11],-12,-34);
 run(2,a[9],6.5,-45);run(2,b[5],3,-46);run(2,a[10],1,-37.5);pas(2,a[7],a[10]);sut(3,a[10],-2.5);
});

add('4231','4-2-3-1: 10\'u kapat, kontra','Geçiş','Rakip oyunu 10 numarası üzerinden kurar, bekleri de öne çıkar. 6, 8 ve 10 onu üçgenin içinde tutar, 9 geri pas yolunu keser. Topu kazanınca ilk pas ileri gitsin, en çok üç pasta bitir. 4 dakikalık 4 bölüm oyna.',({P,B,Z,N,del,unlink,run,pas,sut,sur,uc})=>{
 const b=T(P,'b',[[1,0,-46],[2,-26,-12],[4,-9,-28],[5,9,-28],[3,26,-12],[6,-7,-16],[8,7,-16],[7,-23,8],[10,-1,2.5],[11,23,8],[9,0,20]]);
 const a=T(P,'a',[[1,0,46],[3,-22,23],[4,-6,26],[5,6,26],[2,22,23],[6,0,10,H],[8,8,1],[10,-9,1],[11,-19,-5],[9,0,-22],[7,19,-5]]);
 B(-7,-27);uc([a[6],a[8],a[10]],.3);
 N('Rakip 10 numarasını arar, biz onu üçgenin içine alırız. 9 topu yana yönlendirir, 6\'ya pas kapalı.');
 run(1,a[9],3,-24);pas(1,b[4],b[5]);run(2,b[3],28,-3);run(2,a[8],8,-1);pas(2,b[5],b[8]);
 N('Üçgen daralır, 9 geri pası keser. 8 içeri oynamaya zorlanır, 6 araya girip topu kapar.');
 const z=Z('ell',1,1,15,13,ZR,{o:.22});
 run(1,a[8],9,-6);run(1,a[9],4,-23);run(1,a[10],-6,0);run(1,b[10],-1,5.5);
 run(2,a[6],2.5,1);pas(2,b[8],a[6]);
 N('Rakip bek öne çıktığı için arkası bomboş. 7 hemen koşar, 6 ilk pası onun önüne atar.');
 del(z);Z('rect',24,-26,16,28,ZR,{o:.24});
 run(1,a[7],23,-29);run(1,b[3],24,-16);run(1,b[8],3.5,-6);run(1,a[9],-2,-29);pas(1,a[6],a[7]);
 N('Rakip 5 topa çıkar, ortada tek stoper kalır. 9 onun önüne girip pası alır ve bitirir.');
 unlink();run(1,b[5],19,-35);run(1,a[9],3,-39);run(1,b[4],-3,-37.5);run(1,a[11],-14,-34);run(1,a[10],-5,-20);pas(1,a[7],a[9]);sut(2,a[9],2.6);
});

add('yuksek','Yüksek savunmanın arkası','Hücum','Rakip savunma orta çizgiye yakın durur, kaleciyle arasında büyük boşluk kalır. Düz uzun top kesilir, önce 9 ile bir stoperi öne çek. 7 koşuya pas çıkarken başlasın, ofsayta düşmesin. Top kaybında 5 saniye baskı kuralı koy.',({P,B,Z,N,del,unlink,run,pas,sut,sur,uc})=>{
 const z=Z('rect',0,-25,56,24,ZR,{o:.16});
 const b=T(P,'b',[[1,0,-43],[2,-18,-9],[4,-6,-10],[5,6,-10],[3,18,-9],[7,-19,3],[6,-7,3],[8,7,3],[11,19,3],[9,-5,14],[10,5,14]]);
 const a=T(P,'a',[[1,0,46],[3,-27,16],[4,-10,26],[5,10,26],[2,27,16],[6,-1,8,H],[8,13,10],[10,-13,9],[11,-26,-5],[9,1,-5],[7,26,-5]]);
 B(-8.2,26.3);
 N('Rakip hattı orta çizgide, arkası boş. 5 acele edip uzun oynarsa stoper 5 topu kafayla keser.');
 run(1,b[10],7,20);pas(1,a[4],a[5]);run(2,b[5],4,-14);pas(2,a[5],b[5],{air:true});
 N('Top kaybında ilk tepki: 9 ve 8 hemen basar. Stoper aceleyle uzaklaştırır, 6 seken topu alır.');
 run(1,a[9],3.5,-9.5);run(1,a[8],9,3);run(2,a[6],-1,9);run(2,b[5],5,-12.5);pas(2,b[5],a[6]);
 N('Bu kez 9 geri gelir ve stoper 5\'i peşinden çeker. Pas yapıp topu 6\'ya bırakır, hat kırılır.');
 run(1,a[9],3,0);run(1,b[5],3.5,-3.5);run(1,a[8],15,9);run(1,b[8],13,4);pas(1,a[6],a[9]);run(1,b[6],-9,0);run(2,a[6],-4,8);pas(2,a[9],a[6]);
 N('6\'nın yüzü kaleye dönük. Pas çıkarken 7 stoperin bıraktığı boşluğa çapraz koşar.');
 run(1,a[7],9,-32);run(1,b[3],15,-25);run(1,b[4],1,-24);run(1,a[11],-16,-24);pas(1,a[6],a[7],{air:true});
 N('7 kaleciyle baş başa kalır. Bir dokunuşla açısını açar, uzak köşeye bırakır. 11 yanında destek.');
 del(z);
 run(1,b[1],2,-47);run(1,a[11],-7,-37);sur(1,a[7],6,-39);sut(2,a[7],-2.6);
});

add('adam','Adam adama: üçüncü adam','Baskı','Rakip herkesi birebir tutar, arkada yedek savunmacı kalmaz. Baskı altındaki 9 topu ilk dokunuşta 8\'e bırakır, 8 de 7\'yi kaçırır. 8 koşusuna pas 9\'a yaklaşırken başlasın, erken gidip markajcısını getirmesin. 6 tekrar, sonra serbest oyun.',({P,B,Z,N,del,unlink,run,pas,sut,sur,uc})=>{
 const b=T(P,'b',[[1,0,-46],[10,-8.5,26.5],[9,14,27],[11,24.5,16.5],[7,-24.5,16.5],[8,-1.5,14],[6,17,9],[16,-11,4],[3,26,-9],[2,-25,-9.5],[4,0,-8]]);
 const a=T(P,'a',[[1,0,47],[3,-26,20],[4,-10,30],[5,11,31],[2,26,20],[6,-1,18],[8,15,12,H],[10,-12,8],[11,-26,-6],[9,1,-4.5],[7,26,-5.5]]);
 B(-8.2,30.4);
 N('Rakip herkesi birebir tutar, boşta kimse yok. 6 yana kaçınca markajcısı da gider, orta açılır.');
 pas(1,a[4],a[5]);run(2,a[6],-9,17);run(2,b[8],-8.5,13);run(2,a[2],29,14);run(2,b[11],28,10.5);run(2,b[9],14.5,28.5);
 N('5, açılan yoldan 9\'un ayağına oynar. Stoper 4 sırtına yapışır, arkasında kimse kalmaz.');
 const z=Z('rect',6,-26,36,28,ZR,{o:.2});
 run(1,a[9],1,1);run(1,b[4],.8,-2.6);run(1,b[9],13,28);pas(1,a[5],a[9]);
 N('9 dönmeden bırakır. Üçüncü adam 8, markajcısının önüne geçip topu yüzü dönük alır.');
 uc([a[5],a[9],a[8]]);
 run(1,a[8],9,5);run(1,b[6],13.5,8);pas(1,a[9],a[8]);
 N('9 sola koşup stoperi götürür. 7 içeri kesilir, 8 boş alana ara pası verir.');
 run(1,b[6],13,4);run(1,a[9],-8,-16);run(1,b[4],-4,-17);run(1,a[7],10,-32);run(1,b[3],15.5,-28);pas(1,a[8],a[7]);
 N('Yedek savunmacı yok, 7 kaleciyle karşı karşıya. Uzak köşeye vurur, 9 seken topa gider.');
 del(z);unlink();
 run(1,a[9],-5,-36);run(1,b[4],-1,-37);run(1,b[3],12,-39);sur(1,a[7],7,-39);sut(2,a[7],-2.6);
});

// Hazır çalışmalar
const haz=(key,name,konu,note,f)=>PLANS.push({key,cat:'Hazır çalışmalar',name,yas:12,konu,note,fn:c=>tam(f,c)});
haz('kanat','Kanat üçgeni','Hücum','6, 2 ve 7 sağ kanatta üçgen kurar. 2 geri gelerek rakip beki çeker, 7 bekin arkasında topu alır. 2 geriye tam hızla gelsin, yoksa bek yerinden çıkmaz. Sağdan 8 tekrar yap, sonra aynısını solda 3 ve 11 ile oyna.',({P,B,Z,N,p,del,unlink,run,pas,sut,sur,uc})=>{
 p.field.lanes=true;p.nums=true;
 const b=T(P,'b',[[1,0,-47],[2,-20,-27],[4,-7,-30],[5,7,-29],[3,25,-24],[7,-24,-10],[6,-8,-12],[8,8,-11],[11,20,-4],[9,-9,8],[10,3,9]]);
 const a=T(P,'a',[[1,0,45],[4,-17,16],[5,0,23],[6,17,15],[8,-8,-4],[10,9,-5],[3,-31,-13],[11,-18,-21],[9,0,-24],[7,17,-20,{hl:'#ffe94a'}],[2,31,-17]]);
 B(1.8,22.6);
 N('Top 6\'ya gelir. 2 önden geriye koşar, rakip bek 3 peşinden çıkar ve arkasını boş bırakır.');
 pas(1,a[5],a[6]);run(2,a[2],30,0);run(2,b[3],25,-4);run(2,b[11],22,3);pas(2,a[6],a[2]);
 N('6, 2 ve 7 üçgeni tamam. 7 açılan boşluğa kayar, 2 tek dokunuşla çizgi boyunca oynar.');
 uc([a[6],a[2],a[7]]);const z=Z('rect',24,-28,14,22,'#ff5a4f',{o:.24});
 run(1,a[7],23,-25);run(1,b[5],16,-31);run(1,b[3],22,-15);pas(1,a[2],a[7]);
 N('7 ceza sahasına sürer, stoper 5 ona çıkar. 9 ön direğe, 11 arka direğe koşup hattı geriye iter.');
 del(z);
 sur(1,a[7],20,-40);run(1,b[5],15,-41);run(1,a[9],4.5,-45);run(1,b[4],5,-42);run(1,a[11],-9,-42);
 N('Herkes kaleye çekilince ceza yayı boşalır. 7 geriye çıkarır, 10 gelişine vurur.');
 unlink();Z('ell',5,-35,11,7,'#ff5a4f',{o:.24});
 run(1,a[10],5,-34);run(1,b[8],7,-26);pas(1,a[7],a[10]);sut(2,a[10],-2.6);
});

haz('hat','Üçlü savunma, beşli hat','Hücum','Top bizdeyken 3-2-5 dururuz: üç stoper, iki orta saha, beş kişilik hücum hattı. Top kaybında 2 ve 11 geri koşar, savunma beşe çıkar. Oyuncular arasındaki mesafe eşit kalsın. Beşer dakikalık 3 bölüm oyna.',({P,B,Z,N,p,del,unlink,run,pas,sut,uc,K})=>{
 p.field.thirds=true;p.teams.a={n:'Beyaz takım',c:'#f4f6f5',g:'#ffd93b'};
 const b=T(P,'b',[[1,0,-48],[2,-17,-30],[4,-6,-31],[5,6,-31],[3,17,-30],[7,-18,-15],[6,-6,-15],[8,6,-15],[11,18,-15],[9,-5,-2],[10,5,-2]]);
 const a=T(P,'a',[[1,0,42],[4,-16,9],[5,0,13],[6,16,9],[3,-7,-8],[8,7,-8,H],[11,-31,-24],[10,-12,-23],[9,0,-26],[7,12,-23],[2,31,-24]]);
 B(-14.2,8.6);
 const hat=()=>K([a[11],a[10],a[9],a[7],a[2]],'#13201a'),uclu=()=>K([a[4],a[5],a[6]],'#13201a');uclu();hat();
 N('Üç stoper geride, beş oyuncu önde. Rakibin dörtlü savunması beş kişiyi aynı anda tutamaz.');
 run(1,b[9],-2,6);pas(1,a[4],a[5]);run(2,b[10],10,4);pas(2,a[5],a[6]);
 N('Top sağ çizgideki 2\'ye açılır. Rakip dörtlü sağa kayar, sol çizgide 11 tamamen boş kalır.');
 const z=Z('rect',-26,-25,14,22,'#ff5a4f',{o:.24});
 run(1,b[3],26,-26);run(1,b[5],13,-30);run(1,b[4],3,-31);run(1,b[2],-9,-30);run(1,b[11],20.5,-11);pas(1,a[6],a[2]);
 N('Top 8 üzerinden sola döner, 11 rahat alır. İçeri keser ama rakip 4 ortayı kesip topu kazanır.');
 pas(1,a[2],a[8]);pas(2,a[8],a[11],{air:true});run(3,a[9],2,-38);run(3,b[4],-3,-38);pas(3,a[11],b[4],{air:true});
 N('Top kaybı: 10 topa basıp çıkışı yavaşlatır. Bu sırada 2 ve 11 çizgi boyunca tam hızla geri koşar.');
 del(z);unlink();
 run(1,a[10],-5,-33);run(1,a[4],-15,10);run(1,b[6],-3,-21);pas(1,b[4],b[6]);run(1,a[11],-30,7);run(1,a[2],30,7);
 N('Beşli hat kuruldu, arkada boşluk kalmadı. Rakip 9\'a oynar, 5 önüne çıkıp topu keser.');
 K([a[11],a[4],a[5],a[6],a[2]],'#13201a');
 run(1,b[10],8,2);run(1,a[5],-2,8);run(1,a[8],3,-10);pas(1,b[6],a[5]);
});
})();
(() => {
  const Y = '#ffe600', cat = 'Duran toplar', konu = 'Duran top';
  // takımı kurar, numaraya göre oyuncu nesnelerini verir
  const team = (P, tm, l) => Object.fromEntries(l.map(([n, x, z, o]) => [n, P(tm, n, x, z, o || {})]));
  const H = { hl: Y }, GK = { gk: true };
  const add = (key, name, yas, note, fn, type = 'yarim', style = 'top') => PLANS.push({ key, cat, konu, name, yas, note, fn: c => {
    c.p.field.type = type; c.p.style = style;
    c.runs = (n, l) => l.forEach(([o, x, z, cp]) => c.L('run', n, [o, [x, z]], cp ? { cp } : undefined)); // toplu koşu
    c.near = (o, dx, dz) => { const e = c.at(o); return c.B(e[0] + dx, e[1] + dz); }; // oyuncunun yanına yeni top
    fn(c); const dm = type === 'tam' ? 1.2 : 1.75; c.p.frames.forEach(f => { f.dm = dm; f.da = 1; }); } }); // duran top hızlı gelişir, izlenebilsin diye yavaşlat

  add('dur_on_direk', 'Ön direk aşırtma korner', 13,
    '7 ön direğe sert ve bel üstü orta açar, 9 başıyla arkaya aşırtır, 4 arka direkte tamamlar. İki kanattan 6 tekrar yapın. Koçluk noktası: 9, topa vurulurken koşuya başlar; 4 bir an bekler.',
    ({ P, B, L, Z, N, del, runs, near }) => {
      const z = Z('ell', 7, -47.5, 5, 4, Y, { o: .22 }), t = B(33.3, -51.8);
      const a = team(P, 'a', [[7, 35, -50.4], [9, 9.5, -39.5, H], [5, 1.5, -36], [4, -5, -38, H], [8, 0, -29.5], [6, 13, -29.5], [2, 8, -13], [3, -9, -13]]);
      const b = team(P, 'b', [[1, 0, -51, GK], [2, 4, -50], [4, 2, -46.3], [5, -2, -45.2], [3, -9, -46], [6, 6, -41.5], [8, -2.4, -41.2], [7, 5.5, -33], [11, 23, -46], [9, 0, -9]]);
      N('9 ile 4 kaleden uzaklaşıp adamlarını dışarı çeker, ön ve arka direk boşalır.');
      runs(1, [[a[9], 14, -35], [a[4], -9, -33.5], [b[6], 10.5, -38], [b[8], -5.5, -37]]);
      N('7 ön direğe keser. 9 adamının önüne geçer, 5 kalecinin önüne koşar.');
      runs(1, [[a[9], 7, -47.5], [a[5], 1.2, -42.5], [b[6], 9.4, -44.6]]); L('pass', 1, [a[7], a[9]], { air: true });
      N('9 topu başıyla arkaya aşırtır, 4 arka direkte kafayla tamamlar.');
      runs(1, [[a[4], -4.7, -49, [-9, -43]], [b[8], -6.4, -44.6], [b[2], 5.2, -49]]); L('pass', 1, [a[9], a[4]], { air: true }); L('shot', 2, [a[4], [-1.5, -53]]);
      N('Savunma topu uzaklaştırırsa: 8 dönen topa tek vurur, 2 ile 3 kontraya karşı öne çıkar.');
      del(t, z); near(b[4], .6, 1.7);
      runs(1, [[a[8], 2, -31.5], [a[2], 5, -16], [a[3], -5, -16]]); L('pass', 1, [b[4], a[8]], { air: true }); L('shot', 2, [a[8], [2.8, -53]], { air: true });
    });

  add('dur_arka_direk', 'Arka direk korner', 13,
    '11 kaleciyi aşan yüksek orta açar, 5 geniş yay çizip arka direkte kafa vurur. 6 tekrardan sonra kanat değiştirin. Koçluk noktası: önce 9 ile 4 koşar, 5 top havalanınca hızlanır ve herkes dönen topu kovalar.',
    ({ P, B, L, Z, N, del, runs }) => {
      const z = Z('ell', 8, -46.5, 6, 4.5, Y, { o: .22 }); B(-33.3, -51.8);
      const a = team(P, 'a', [[11, -35, -50.4], [9, -5, -37.5, H], [4, 1, -37], [5, 9, -37, H], [10, -12, -33], [8, 4, -29], [2, 9, -13], [3, -8, -13]]);
      const b = team(P, 'b', [[1, 0, -51, GK], [2, -4, -50.4], [4, -3.6, -45.6], [5, .8, -46.8], [3, 4.4, -45], [6, -10, -41], [8, 6, -40.3], [7, -1, -32.5], [11, -23, -46], [9, 0, -9]]);
      N('10 kısa korner ister gibi gelir ve 6 numarayı çeker. 5 geri açılıp gözden kaybolur.');
      runs(1, [[a[10], -25, -40.5], [b[6], -20.5, -41.5], [a[5], 13, -33.5], [b[8], 9.5, -37]]);
      N('9 ön direğe, 4 ortaya koşar. Sonra 11 kaleciyi aşan ortayı 5 numaraya gönderir.');
      runs(1, [[a[9], -8, -46.5], [b[4], -5.4, -46.8], [a[4], 0, -42]]);
      runs(2, [[a[5], 8.6, -46.5, [15.5, -42]], [b[8], 9.6, -42.8]]); L('pass', 2, [a[11], a[5]], { air: true, cp: [-12, -55] });
      N('5 kafayı ters köşeye vurur, kaleci uzanıp çeler. 10 ceza yayına döner.'); del(z);
      L('shot', 1, [a[5], [-2.2, -48.9]], { air: true }); runs(1, [[a[10], -13, -34.5], [b[6], -13, -39], [b[2], -4.8, -50.4]]);
      N('9 savunmacıdan önce dönen topa yetişir ve boş köşeye bırakır.');
      runs(1, [[a[9], -3.4, -47.9, [-6.5, -44]], [a[8], 3, -33]]); L('shot', 2, [a[9], [2.7, -53]]);
    });

  add('dur_kisa_korner', 'Kısa korner, yaya geri pas', 12,
    '7 topu kısa oynar, 10 başını kaldırıp yaya gelen 8 numarayı bulur. 9 ile 4 kaleye koşup yayı boşaltır. 6 ile 8 tekrar yapın. Koçluk noktası: 8, 10 numara topu kontrol edince koşar ve yerden vurur.',
    ({ P, B, L, Z, N, del, runs, near }) => {
      const z = Z('ell', 4, -33.5, 7, 4.5, Y, { o: .22 }), t = B(33.3, -51.8);
      const a = team(P, 'a', [[7, 35, -50.4], [10, 18, -39, H], [9, 8, -37.5], [4, -2, -37.5], [8, -5, -26.5, H], [6, 16, -26.5], [2, 9, -12], [3, -9, -12]]);
      const b = team(P, 'b', [[1, 0, -51, GK], [4, 6, -45.8], [5, 0, -46.3], [3, -7.8, -45.5], [6, 12, -42], [8, -.4, -41.5], [7, -2.5, -33], [10, 16.5, -33], [11, 20.5, -46.5], [9, 0, -8]]);
      N('10 topa yaklaşıp kısa korneri alır. 7 içeri koşar ve 11 numarayı kendine bağlar.');
      runs(1, [[a[10], 27, -44.5], [b[10], 21.5, -37]]); L('pass', 1, [a[7], a[10]]);
      runs(2, [[a[7], 23.5, -50.3], [b[11], 20.6, -48.8]]);
      N('9 ile 4 kaleye koşup savunmayı geri iter. 8 boşalan yaya gelir ve pası alır.');
      runs(1, [[a[9], 9, -48.6], [a[4], -4, -48.5], [b[8], -4, -44.8], [b[7], -2.5, -38.5]]);
      runs(2, [[a[8], 4, -33.5]]); L('pass', 2, [a[10], a[8]]);
      N('8 gelen topa tek vuruşla yerden vurur. 7 numaralı savunmacı bloka geç kalır.');
      runs(1, [[b[7], .2, -36.5]]); L('shot', 1, [a[8], [2.8, -53]]);
      N('Şut bloktan dönerse: 2 uzun topun önüne geçer, keser ve 6 ile atağı yeniden kurar.');
      del(t, z); near(b[7], .8, 1.6);
      runs(1, [[a[2], 2.5, -17], [b[9], 4.5, -13], [a[3], -3, -11]]); L('pass', 1, [b[7], a[2]], { air: true });
      runs(2, [[a[6], 15, -23]]); L('pass', 2, [a[2], a[6]]);
    });

  add('dur_perdeleme', 'Perdelemeli penaltı noktası', 14,
    '5 ile 6 yan yana durup perde kurar, 4 arkalarından dolanıp penaltı noktasında boş kalır. 6 tekrar yapın, sonra rolleri değiştirin. Koçluk noktası: perdeciler yerinde durur ve rakibi itmez, yoksa faul olur.',
    ({ P, B, L, K, Z, N, del, unlink, runs, near }) => {
      const z = Z('ell', -1, -41.5, 5.5, 4, Y, { o: .22 }), t = B(-33.3, -51.8);
      const a = team(P, 'a', [[11, -35, -50.4], [9, -5.5, -38.5], [10, 1.5, -41.5], [5, 2, -34.5], [6, 8, -35], [4, 13, -34, H], [8, -8, -30], [2, 9, -13], [3, -8, -13]]);
      const b = team(P, 'b', [[1, 0, -51, GK], [4, -4.6, -46.3], [5, 1, -46.8], [3, 7.8, -46.5], [6, -9.5, -41.5], [8, 5, -42.8], [10, 13, -38], [7, -4, -33.5], [11, -23, -46], [9, 0, -9]]);
      N('5 ile 6 yan yana gelip perdeyi kurar. 4 perdenin arkasına saklanır.');
      runs(1, [[a[5], 4.2, -37.3], [a[6], 7, -39.2], [a[4], 9.8, -33.5], [b[10], 11.6, -37.2]]); K([a[5], a[6]], Y, { w: .35 });
      N('9 ile 10 kaleye koşup alanı açar. 4 perdeden dolanır, onu izleyen 10 perdeye takılır.');
      runs(1, [[a[9], -8.5, -47.5], [b[4], -5.8, -47.8], [a[10], 4.6, -49.4]]);
      runs(2, [[a[4], -1, -41.5, [2, -30.5]], [b[10], 8.2, -36]]); L('pass', 2, [a[11], a[4]], { air: true });
      N('4 penaltı noktasında bomboş yükselir ve kafayı köşeye vurur.'); unlink();
      runs(1, [[b[6], -7.6, -44.6], [b[8], 2.2, -44]]); L('shot', 1, [a[4], [-2.7, -53]], { air: true });
      N('Kaleci topu tutup hızlı başlatırsa: 8 kanadı kapatır, 2 ile 3 geri çekilir, 11 geri dönmek zorunda kalır.');
      del(t, z); near(b[1], -1.2, 1.6);
      runs(1, [[b[11], -25, -34], [a[8], -20.5, -29.5], [a[3], -4, -6.5], [a[2], 5, -7]]); L('pass', 1, [b[1], b[11]], { air: true });
      runs(2, [[b[6], -15, -41], [a[11], -26, -39.5]]); L('pass', 2, [b[11], b[6]]);
    });

  add('dur_frikik_yerden', 'Frikik, baraj yanından pas', 14,
    '10 vuracakmış gibi topun üstünden geçer, 8 topu barajın yanından yerden oynar, 7 savunmanın arkasında bitirir. 8 tekrar yapın. Koçluk noktası: 7, pas ayaktan çıkmadan savunma çizgisini geçmez, yoksa ofsayt olur.',
    ({ P, B, L, K, Z, N, del, unlink, runs }) => {
      const z = Z('ell', 10.5, -43.5, 5, 4.5, Y, { o: .22 }); B(5, -28);
      const a = team(P, 'a', [[8, 3, -29, H], [10, 2.5, -20.5], [7, 12, -35.5, H], [9, -7.8, -36.2], [11, -17, -31.5], [4, -4, -27], [6, -4, -16], [2, 14, -17], [3, -13, -14]]);
      const b = team(P, 'b', [[1, -.8, -51, GK], [2, 6.2, -37.3], [6, 3.7, -37.4], [8, 1.2, -37.2], [10, -1.3, -36.8], [3, 15.5, -38], [4, -4.6, -38], [5, -11.3, -38], [7, -16.5, -36.5], [11, 15, -29], [9, 2, -9]]);
      K([b[2], b[6], b[8], b[10]], '#ffffff', { w: .3 });
      N('10 şut atacakmış gibi koşup topun üstünden geçer. Baraj bekler, 11 onu izler.');
      runs(1, [[a[10], 10.5, -30.5, [6, -26]], [b[11], 13.6, -31.6]]);
      N('8 barajın yanından yerden pas atar, 7 tam o anda savunmanın arkasına sarkar.');
      runs(1, [[a[7], 10.5, -43.5], [b[3], 14.2, -42.5]]); L('pass', 1, [a[8], a[7]]);
      N('7 uzak köşeye vurur, kaleci çeler. 9 şutla birlikte kaleye koşar.'); del(z); unlink();
      L('shot', 1, [a[7], [-2.4, -48.9]]); runs(1, [[a[9], -6.5, -44.5], [b[5], -9.5, -43]]);
      N('9 dönen topu boş köşeye bırakır. 4 yayda, 6 arkada denge için bekler.');
      runs(1, [[a[9], -3.6, -47.8], [a[4], -8, -33], [a[6], 0, -21], [b[4], -5, -44]]); L('shot', 2, [a[9], [2.6, -53]]);
    });

  add('dur_yan_frikik', 'Yan frikik, arka direğe orta', 13,
    '10 barajın üstünden arka direğe keser, 5 kafayla kale önüne indirir, 4 tamamlar. İki kanattan 6 tekrar yapın. Koçluk noktası: herkes top ayaktan çıkınca koşar, erken çıkan ofsaytta kalır.',
    ({ P, B, L, K, Z, N, del, unlink, runs, near }) => {
      const z = Z('ell', 8, -47.5, 6, 4.5, Y, { o: .22 }), t = B(-17, -28.5);
      const a = team(P, 'a', [[10, -18.8, -27, H], [11, -11, -26.5], [9, -2.2, -35.7], [4, 2.5, -35.7, H], [5, 10, -35.6, H], [6, 8, -26.5], [8, -1, -28], [2, 11, -14], [3, -9, -13]]);
      const b = team(P, 'b', [[1, .5, -50.8, GK], [7, -16, -38.4], [8, -13.7, -37.2], [10, -11.4, -36], [2, -5, -38.4], [4, .1, -38.6], [5, 4.8, -38.6], [6, 9, -38.6], [3, 14.5, -38], [11, -5, -32], [9, 0, -9]]);
      K([b[7], b[8], b[10]], '#ffffff', { w: .3 });
      N('11 topun önünden geçip kanada açılır, 7 onu izlerken barajdan kopar. 5 dışa çekilir.');
      runs(1, [[a[11], -24.5, -34, [-16, -32]], [b[7], -20.6, -37], [a[5], 12.8, -34.8]]);
      N('10 arka direğe keser. 9 ön direğe koşup 2 numarayı çeker, 5 arka direğe girer.');
      runs(1, [[a[9], -3.6, -46], [b[2], -6, -43.8], [a[5], 8, -47.5, [14, -42.5]], [b[6], 9.8, -44]]); L('pass', 1, [a[10], a[5]], { air: true });
      N('5 topu kafayla geriye indirir, 4 kale önünde tek vuruşla bitirir.'); unlink();
      runs(1, [[a[4], 1.6, -45.4], [b[5], 4.8, -43.5]]); L('pass', 1, [a[5], a[4]], { air: true }); L('shot', 2, [a[4], [-2.5, -53]]);
      N('Savunma uzaklaştırırsa: 8 ikinci topu alır, kanatta boş kalan 11 numaraya açar.');
      del(t, z); near(b[5], .4, 1.8);
      runs(1, [[a[8], 1.5, -30.5], [a[2], 8, -18], [a[3], -7, -17]]); L('pass', 1, [b[5], a[8]], { air: true });
      runs(2, [[a[11], -23, -38]]); L('pass', 2, [a[8], a[11]]);
    });

  add('dur_uclu_tac', 'Ofansif taç, üçlü değişim', 12,
    '7 kısaya gelir, 10 içeri kayar, 9 boşalan çizgi arkasında tacı alır. 8 tekrar yapın, sonra diğer kanada geçin. Koçluk noktası: 9, savunmacılar 7 ile 10 numaraya bakınca çıkar. Tacı atanın iki ayağı yerde olmalı.',
    ({ P, B, L, Z, N, del, runs, near }) => {
      const z = Z('rect', 28, -42, 9, 9, Y, { o: .2 }), t = B(33.8, -30);
      const a = team(P, 'a', [[2, 35.2, -28.8], [7, 30, -40, H], [9, 19.5, -36.5, H], [10, 25.5, -24, H], [11, -9, -36], [8, 7, -29], [6, 14, -19], [4, 7, -10], [3, -9, -14]]);
      const b = team(P, 'b', [[1, .5, -51, GK], [3, 30.5, -44.5], [4, 15.5, -39.5], [6, 20.5, -27], [5, 9.5, -41], [2, -4, -45.5], [8, 9.5, -33.5], [7, 30.5, -22.5], [10, 1, -27], [11, -10, -27], [9, 0, -8]]);
      N('7 topa doğru gelir, 10 içeri kayar. İkisi de savunmacısını peşinden götürür.');
      runs(1, [[a[7], 27.5, -30], [b[3], 27.5, -34], [a[10], 20.5, -31.5], [b[6], 17.6, -29.5]]);
      N('9 boşalan çizgi arkasına koşar, 2 tacı koşu yoluna atar. 4 geç kalır.');
      runs(1, [[a[9], 28, -42], [b[4], 24.2, -42.4]]); L('pass', 1, [a[2], a[9]], { air: true });
      N('9 içeri koşan 10 numaraya verir, 10 kale önüne çevirir, 11 tamamlar.'); del(z);
      runs(1, [[a[10], 17.5, -46.5], [b[5], 12.5, -42.5], [b[4], 21.5, -44.5], [b[6], 18, -40]]); L('pass', 1, [a[9], a[10]]);
      runs(2, [[a[11], 1, -45.2], [b[2], -2.4, -46.6]]); L('pass', 2, [a[10], a[11]]); L('shot', 3, [a[11], [2.7, -53]]);
      N('Pas kesilirse: 10 ile 8 hemen basar, 6 öne çıkıp savunmanın çıkış pasını yakalar.');
      del(t); near(b[5], 0, 1.8);
      runs(1, [[a[10], 14.8, -44.8], [a[8], 9.2, -37.8], [b[10], 9, -24.5]]);
      runs(2, [[a[6], 12.5, -27.5]]); L('pass', 2, [b[5], a[6]]);
    });

  add('dur_uzun_tac', 'Uzun taç ve aşırtma', 14,
    '3 tacı ön direğe uzun ve düz atar, 5 arkaya aşırtır, 9 kale önünde vurur, 10 dönen topu bekler. 6 ile 8 tekrar yapın. Koçluk noktası: 5 topla aynı anda varır. Taçtan ofsayt olmaz, aşırtmadan sonra olur.',
    ({ P, B, L, Z, N, del, runs }) => {
      const z = Z('ell', -8.5, -46, 5.5, 4.5, Y, { o: .22 }); B(-33.8, -42);
      const a = team(P, 'a', [[3, -35.2, -41], [5, -9, -37.5, H], [9, 4.5, -37.3, H], [4, -3.6, -38.4], [7, 12, -39], [11, -21, -34], [10, -3, -26.5], [8, 9, -28], [2, 5, -13]]);
      const b = team(P, 'b', [[1, .5, -51, GK], [2, -3.5, -49.8], [4, -4.8, -43.8], [5, -.3, -43], [3, 7, -46], [6, -9, -41.5], [8, 3.6, -41.2], [10, 11.5, -43], [7, -24, -39], [11, .5, -32], [9, 0, -9]]);
      N('11 kısa taç ister, 7 ona yönelir. 5 geri çıkıp ön direkteki boşluğu büyütür.');
      runs(1, [[a[11], -27.5, -35.5], [b[7], -27, -39.3], [a[5], -14, -35], [b[6], -11.6, -38.6]]);
      N('3 uzun tacı ön direğe atar, 5 savunmacının önünden topa yetişir.');
      runs(1, [[a[5], -8.5, -46.5, [-16, -42]], [b[6], -11, -43.6]]); L('pass', 1, [a[3], a[5]], { air: true });
      N('5 arkaya aşırtır. 9 yakından vurur ama kaleci topu gövdesiyle durdurur.'); del(z);
      runs(1, [[a[9], 3.4, -47.2, [8.5, -42]], [a[10], -4, -30]]); L('pass', 1, [a[5], a[9]], { air: true }); L('shot', 2, [a[9], [1, -49.3]]);
      N('Kaleci topu yumruklar. Yayda bekleyen 10, kalabalığın üstünden köşeye vurur.');
      runs(1, [[a[10], -5, -33.5], [a[8], 6, -31], [b[2], -5.4, -48.6], [a[4], 1.5, -37]]); L('pass', 1, [b[1], a[10]], { air: true }); L('shot', 2, [a[10], [-2.8, -53]], { air: true });
    });

  add('korner', 'Korner', 11,
    '7 orta açar, 9 ile 5 yanlara koşup 4 numaraya yer açar. İki kanattan 6 tekrar yapın. Koçluk noktası: koşular ortayla aynı anda başlar ve ceza sahası dışında her zaman ikinci top için oyuncu kalır.',
    ({ P, B, L, N, del, runs, near }) => {
      const t = B(33.3, -51.8);
      const a = team(P, 'a', [[7, 35, -50.4], [4, -4, -38.5, H], [5, 0, -36.5], [9, 4, -38.5], [10, 11, -40], [8, -10, -31.5], [6, 5, -29], [2, 14, -14], [3, -12, -13]]);
      const b = team(P, 'b', [[1, 0, -50.8, GK], [2, 4, -50.2], [3, -7, -47.5], [4, -1.5, -47], [5, 3.2, -46.2], [6, 8, -46.5], [8, -3.5, -42], [10, 4, -42.3], [7, 0, -33], [11, 23, -46], [9, 0, -8]]);
      N('10 kısa korner ister ve 6 numarayı dışarı çeker. 4 geri çıkıp koşu mesafesi alır.');
      runs(1, [[a[10], 21, -40.5], [b[6], 17, -43.5], [a[4], -6.5, -34.5], [b[8], -5, -38.5]]);
      N('9 öne, 5 arkaya koşar. 4 ortadaki boşluğa girip kafayı köşeye vurur.');
      runs(1, [[a[9], 8, -45], [a[5], -9, -42.8], [b[10], 6.4, -41.8], [a[4], -.8, -43]]); L('pass', 1, [a[7], a[4]], { air: true }); L('shot', 2, [a[4], [-2.8, -53]], { air: true });
      N('Savunma uzaklaştırırsa: 6 ikinci topu alıp 10 numaraya açar, 2 ile 3 orta sahayı kapatır.');
      del(t); near(b[5], .4, 1.8);
      runs(1, [[a[6], 6, -31.5], [a[2], 8, -17], [a[3], -7, -16]]); L('pass', 1, [b[5], a[6]], { air: true });
      runs(2, [[a[10], 24, -37]]); L('pass', 2, [a[6], a[10]]);
    });

  add('frikik', 'Serbest vuruş', 12,
    '8 topun üstünden geçip barajı şaşırtır, 10 barajın üstünden vurur. 9 ile 4 dönen topu kovalar. Her oyuncu 5 vuruş yapsın. Koçluk noktası: destek ayağı topun yanında, vuruştan sonra herkes kaleye koşar.',
    ({ P, B, L, K, N, unlink, runs }) => {
      B(-7, -29);
      const a = team(P, 'a', [[10, -10, -24.5, H], [8, -4, -25], [9, 4, -36.3, H], [4, 8.5, -36], [5, 13, -34.5], [7, 21, -30], [6, 0, -18], [2, 16, -12], [3, -16, -14]]);
      const b = team(P, 'b', [[1, 1.6, -51, GK], [2, -8, -38.3], [6, -5.5, -38.6], [8, -3, -38.6], [10, -.5, -38.3], [4, 4.5, -39.3], [5, 9.5, -39], [3, 14.5, -38], [7, 20.5, -34], [11, -16, -32], [9, 0, -9]]);
      K([b[2], b[6], b[8], b[10]], '#ffffff', { w: .3 });
      N('8 vuracakmış gibi koşup topun üstünden geçer, 11 numarayı peşinden sürükler.');
      runs(1, [[a[8], -14.5, -32.5, [-7, -29]], [b[11], -17, -35.6]]);
      N('10 topu barajın üstünden köşeye gönderir. Kaleci uçar ve topu çeler.');
      runs(1, [[a[10], -8, -27.4]]); L('shot', 2, [a[10], [-1.6, -48.9]], { air: true }); runs(2, [[a[9], 2.5, -44], [b[4], 5.4, -43.4], [a[4], 9, -42]]);
      N('9 dönen topa ilk varan olur ve boş köşeye bırakır. 6 ile 5 arkada dengeyi korur.'); unlink();
      runs(1, [[a[9], -.3, -47.3], [a[6], 0, -27], [a[5], 9, -34], [b[6], -5, -44]]); L('shot', 2, [a[9], [2.7, -53]]);
    });

  add('penalti', 'Penaltı', 10,
    'Herkes ceza sahası ve yay dışında, topun gerisinde bekler. Her oyuncu 5 penaltı kullansın. Koçluk noktası: köşeni önceden seç ve değiştirme. Dönen topa vuran oyuncu ancak kaleci dokunduysa yeniden oynayabilir.',
    ({ P, B, L, N, runs }) => {
      B(0, -41.5);
      const k = P('b', 1, 0, -52, GK), a = team(P, 'a', [[9, 1, -39.6], [10, -9.5, -33.5], [7, 9.5, -33.5], [8, -1, -24]]);
      const b = team(P, 'b', [[4, -6, -31.8], [5, 6, -31.8], [6, 13.5, -33.5]]);
      N('9 topu diker ve geri geri açılır. Kaleci çizgide kayarak onu şaşırtmaya çalışır.');
      runs(1, [[a[9], 3, -33.8], [a[8], -1.8, -29.5], [k, 1, -52]]); runs(2, [[k, .2, -52]]);
      N('9 köşeye vurur, kaleci doğru yöne uçup çeler. Vuruşla birlikte herkes içeri girer.');
      runs(1, [[a[9], .9, -39.6]]); L('shot', 2, [a[9], [-3.4, -46.9]]); runs(2, [[a[10], -7.5, -42], [a[7], 7.5, -42], [b[4], -4.2, -38.5], [b[5], 5, -38.5]]);
      N('10 dönen topa savunmacıdan önce yetişir ve boş köşeye bırakır. 7 diğer tarafı kapatır.');
      runs(1, [[a[10], -3.8, -47.4], [a[7], 5.5, -46.5], [b[4], -5.6, -44]]); L('shot', 2, [a[10], [2.7, -53]]);
    }, 'yarim', 'figur');

  add('basla', 'Başlama vuruşu', 12,
    'Top önce geriye oynanır, rakip forvetler öne çekilir, sonra sağ kanattan çıkılır. 11 kişiyle, baskıyı yavaştan hızlıya artırarak 6 tekrar yapın. Koçluk noktası: 10, pas gelmeden önce omzunun üstünden arkasına bakar.',
    ({ P, B, L, N, runs }) => {
      B(0, 0);
      const a = team(P, 'a', [[1, 0, 46, GK], [2, 24, 22], [4, 9, 28], [5, -9, 28], [3, -24, 22], [6, 0, 15], [8, -11, 10], [10, 1.2, 1.8, H], [7, 26, 3, H], [9, -5, 3.5], [11, -26, 3]]);
      const b = team(P, 'b', [[1, 0, -46, GK], [2, -23, -26], [4, -8, -29], [5, 8, -29], [3, 23, -26], [7, -24, -12], [6, -8, -16], [8, 8, -16], [11, 24, -12], [9, -5, -9.8], [10, 5, -9.6]]);
      N('10 topu geriye oynar, 6 stopere çevirir. Rakibin iki forveti baskıya çıkar.');
      runs(1, [[a[9], 0, -20], [b[9], -3, 6], [b[10], 6, 7]]); L('pass', 1, [a[10], a[6]]);
      runs(2, [[a[2], 29, 12], [a[7], 30, -10], [b[10], 8, 18]]); L('pass', 2, [a[6], a[4]]);
      N('4 kanattaki 2 numarayı bulur. 10 araya girip topu alır ve 7 numarayı arkaya kaçırır.');
      L('pass', 1, [a[4], a[2]]); runs(1, [[a[10], 17, -1], [b[11], 26.5, 4.5]]);
      L('pass', 2, [a[2], a[10]]);
      runs(3, [[a[7], 29, -30], [a[11], -18, -20], [b[8], 13, -6]]); L('pass', 3, [a[10], a[7]]);
      N('7 çizgiye iner ve ortalar. 9 ön direğe koşar, arka direkteki 11 tamamlar.');
      L('drib', 1, [a[7], [26, -43]]); runs(1, [[a[9], 4, -42], [a[11], -8, -38], [b[3], 21, -42], [b[5], 6.6, -44.5]]);
      runs(2, [[a[11], -5, -45], [a[10], 8, -32]]); L('pass', 2, [a[7], a[11]], { air: true }); L('shot', 3, [a[11], [2.4, -53]]);
    }, 'tam');
})();
