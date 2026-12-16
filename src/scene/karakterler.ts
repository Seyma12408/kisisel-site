/** Ofisteki iki kişi: Şeyma ve patronu. Yandan, gölgeli düz renklerle çizilir.
 *  Ölçüler u=1 için pikseldir; çizerken u ile ölçeklenir. Yerel koordinatta y yukarı doğru eksidir. */

export interface Kisi {
  ten: string; sac: string; ust: string; ic: string; alt: string; ayakkabi: string;
  /** Uzun saç */
  uzunSac: boolean;
  kravat?: string;
  gozluk?: boolean;
  /** Ceket mi (yaka çizilir) */
  ceket?: boolean;
  boy: number;
  /** Gövde genişliği: 1 ince, büyüdükçe iri yapılı */
  en: number;
}

export const SEYMA: Kisi = { ten: '#ebbd9b', sac: '#2e1d15', ust: '#d98f2b', ic: '#f4efe6', alt: '#34507e', ayakkabi: '#f0ebe3', uzunSac: true, boy: 1, en: 1 };
export const PATRON: Kisi = { ten: '#d9a582', sac: '#3a3532', ust: '#33415a', ic: '#e9eff6', alt: '#2c374d', ayakkabi: '#1a1512', uzunSac: false, kravat: '#8a2c3a', gozluk: true, ceket: true, boy: 1.08, en: 1.12 };

export type OturmaPozu = 'yaz' | 'dusun' | 'sevin' | 'don' | 'oyna' | 'gul';

type N = [number, number];
const daire = (c: CanvasRenderingContext2D, renk: string, x: number, y: number, r: number) => { c.fillStyle = renk; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };

/** İki ucu yuvarlak, incelen uzuv */
function uzuv(c: CanvasRenderingContext2D, renk: string, a: N, b: N, w1: number, w2: number) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  c.fillStyle = renk; c.beginPath();
  c.moveTo(a[0] + nx * w1 / 2, a[1] + ny * w1 / 2); c.lineTo(b[0] + nx * w2 / 2, b[1] + ny * w2 / 2);
  c.lineTo(b[0] - nx * w2 / 2, b[1] - ny * w2 / 2); c.lineTo(a[0] - nx * w1 / 2, a[1] - ny * w1 / 2); c.fill();
  c.beginPath(); c.arc(a[0], a[1], w1 / 2, 0, 7); c.arc(b[0], b[1], w2 / 2, 0, 7); c.fill();
}

/** Diz ya da dirsek: iki uç arasında, verilen yöne bükülen eklem */
function eklem(a: N, b: N, l1: number, l2: number, yon: number): N {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - .01);
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), ux = dx / (Math.hypot(dx, dy) || 1), uy = dy / (Math.hypot(dx, dy) || 1);
  return [a[0] + ux * x - uy * h * yon, a[1] + uy * x + ux * h * yon];
}

function el(c: CanvasRenderingContext2D, k: Kisi, p: N, r = 5) {
  daire(c, k.ten, p[0], p[1], r);
  c.fillStyle = 'rgba(0,0,0,.12)'; c.beginPath(); c.arc(p[0], p[1], r, .3, 2.2); c.fill();
}

function ayakkabi(c: CanvasRenderingContext2D, k: Kisi, p: N) {
  c.fillStyle = k.ayakkabi; c.beginPath();
  c.moveTo(p[0] - 6, p[1] - 6); c.quadraticCurveTo(p[0] + 4, p[1] - 9, p[0] + 15, p[1] - 3);
  c.quadraticCurveTo(p[0] + 18, p[1] + 2, p[0] + 12, p[1] + 3); c.lineTo(p[0] - 7, p[1] + 3); c.closePath(); c.fill();
  c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(p[0] - 7, p[1] + 1, 20, 2);
}

/** Baş: (x,y) baş merkezi. yuz: 1 sağa bakar, -1 sola. */
function bas(c: CanvasRenderingContext2D, k: Kisi, x: number, y: number, yuz: number, gulumse: boolean, t: number) {
  c.save(); c.translate(x, y); c.scale(yuz * (1 + (k.en - 1) * .25), 1);
  /* arka saç (uzun saç omza iner) */
  if (k.uzunSac) {
    c.fillStyle = k.sac; c.beginPath();
    c.moveTo(-2, -16); c.quadraticCurveTo(-17, -14, -16, 4); c.quadraticCurveTo(-18, 22, -14, 34);
    c.quadraticCurveTo(-6, 37, -1, 30); c.lineTo(-1, 8); c.closePath(); c.fill();
  }
  /* boyun */
  const bw = 10 * (1 + (k.en - 1) * .9); c.fillStyle = k.ten; c.fillRect(-bw / 2, 8, bw, 14);
  c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(-bw / 2, 8, bw, 5);
  /* yüz: kafa ve çene */
  c.fillStyle = k.ten; c.beginPath();
  c.moveTo(-11, -4); c.quadraticCurveTo(-12, -16, 0, -16); c.quadraticCurveTo(12, -16, 12.5, -4);
  c.lineTo(15.5, 2); c.lineTo(12.5, 4); c.quadraticCurveTo(13, 11, 9, 13); c.quadraticCurveTo(3, 15, -3, 12);
  c.quadraticCurveTo(-11, 8, -11, -4); c.fill();
  /* yanak */
  c.fillStyle = 'rgba(230,110,100,.22)'; c.beginPath(); c.arc(7, 5, 3.4, 0, 7); c.fill();
  /* kulak */
  if (!k.uzunSac) { c.fillStyle = k.ten; c.beginPath(); c.ellipse(-3, 0, 3, 4.4, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(0,0,0,.15)'; c.beginPath(); c.ellipse(-3, 0, 1.5, 2.6, 0, 0, 7); c.fill(); }
  /* göz: arada kırpar */
  const kirp = (t * 1.3 + x * .01) % 4 < .12;
  c.fillStyle = '#1d1a1a';
  if (kirp) c.fillRect(5.5, -1.5, 4, 1.2);
  else { c.beginPath(); c.ellipse(7.5, -1.2, 1.6, 2.1, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.fillRect(7.6, -2.4, .9, .9); }
  if (k.uzunSac && !kirp) { c.strokeStyle = '#1d1a1a'; c.lineWidth = 1; c.beginPath(); c.moveTo(9, -2.6); c.lineTo(11, -3.6); c.stroke(); }
  /* kaş */
  c.strokeStyle = k.sac; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(4.5, -6); c.quadraticCurveTo(7.5, -7.6, 10.5, -6.2); c.stroke();
  /* ağız */
  c.strokeStyle = '#8a3f32'; c.lineWidth = 1.3;
  c.beginPath(); if (gulumse) c.arc(9.4, 7.4, 2.6, .25, Math.PI - .7); else { c.moveTo(8, 8.6); c.lineTo(11.2, 8.2); } c.stroke();
  /* ön saç */
  c.fillStyle = k.sac; c.beginPath();
  if (k.uzunSac) {
    c.moveTo(-12, 2); c.quadraticCurveTo(-15, -17, 1, -18); c.quadraticCurveTo(12, -18, 13.5, -7);
    c.quadraticCurveTo(8, -12, 2, -9); c.quadraticCurveTo(-3, -6, -4, 4); c.quadraticCurveTo(-8, 6, -12, 2);
  } else {
    c.moveTo(-11.5, 1); c.quadraticCurveTo(-14, -16, 0, -17.5); c.quadraticCurveTo(11, -18, 13, -9);
    c.quadraticCurveTo(7, -11.5, 1, -10.5); c.quadraticCurveTo(-5, -9, -6.5, -3); c.lineTo(-8.5, 2); c.closePath();
  }
  c.fill();
  /* saç parlaması */
  c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 1.6; c.beginPath(); c.arc(-1, -4, 11, -2.5, -1.6); c.stroke();
  if (!k.uzunSac) { c.fillStyle = '#8d8781'; c.beginPath(); c.moveTo(-8.5, -4); c.lineTo(-6.2, -4); c.lineTo(-7, 2); c.lineTo(-8.7, 2); c.fill(); }
  /* gözlük */
  if (k.gozluk) {
    c.strokeStyle = '#1d2433'; c.lineWidth = 1.2; c.beginPath(); c.roundRect(4, -4.6, 8, 6.4, 2); c.stroke();
    c.beginPath(); c.moveTo(4, -2.5); c.lineTo(-2, -2); c.stroke();
  }
  c.restore();
}

/** Gövde: omuzdan bele. Ceketliyse yaka, kravat; değilse içlik ve hırka. */
function govde(c: CanvasRenderingContext2D, k: Kisi, x: number, y: number, egim: number) {
  c.save(); c.translate(x, y); c.rotate(egim); c.scale(k.en, 1);
  const gobek = 18 + (k.en - 1) * 16;
  const yol = () => { c.beginPath(); c.moveTo(-12, -62); c.quadraticCurveTo(-2, -70, 13, -62); c.quadraticCurveTo(gobek, -34, 13, -6); c.lineTo(12, 0); c.lineTo(-11, 0); c.quadraticCurveTo(-15, -36, -12, -62); };
  /* içlik ön şerit */
  c.fillStyle = k.ic; yol(); c.fill();
  c.save(); yol(); c.clip();
  c.fillStyle = k.ust; c.beginPath(); c.moveTo(-14, -66); c.lineTo(k.ceket ? 8 : 6, -66); c.lineTo(k.ceket ? 6 : 9, -30); c.lineTo(k.ceket ? 12 : 10, 2); c.lineTo(-14, 2); c.fill();
  if (k.ceket) { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.moveTo(8, -66); c.lineTo(3, -44); c.lineTo(6, -40); c.fill(); }
  if (k.kravat) { c.fillStyle = k.kravat; c.beginPath(); c.moveTo(10, -60); c.lineTo(14, -60); c.lineTo(15, -26); c.lineTo(12, -21); c.lineTo(10, -26); c.fill(); }
  /* sırt gölgesi */
  c.fillStyle = 'rgba(0,0,0,.13)'; c.fillRect(-16, -70, 9, 72);
  c.restore();
  c.restore();
}

/** Ofis sandalyesi: x koltuk ortası, yerel 0 zemin */
function sandalye(c: CanvasRenderingContext2D) {
  c.strokeStyle = '#2b3446'; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-28, -7); c.lineTo(28, -7); c.stroke();
  for (const x of [-26, 0, 26]) daire(c, '#14181f', x, -4, 4);
  c.fillStyle = '#5b6578'; c.fillRect(-3, -64, 6, 58);
  c.fillStyle = '#232a38'; c.beginPath(); c.roundRect(-36, -76, 70, 12, 6); c.fill();
  /* sırtlık: file */
  c.fillStyle = '#232a38'; c.beginPath(); c.roundRect(-50, -168, 15, 94, 7); c.fill();
  c.strokeStyle = '#3c4659'; c.lineWidth = 1.2;
  for (let y = -160; y < -80; y += 9) { c.beginPath(); c.moveTo(-48, y); c.lineTo(-37, y + 5); c.stroke(); }
  c.fillStyle = '#5b6578'; c.fillRect(-44, -82, 5, 10);
  /* kolçak */
  c.fillStyle = '#2b3446'; c.fillRect(-24, -110, 34, 6); c.fillRect(-20, -106, 5, 30);
}

/** Şeyma kahveye gidince masada kalan boş sandalye */
export function bosSandalye(c: CanvasRenderingContext2D, x: number, z: number, u: number) {
  c.save(); c.translate(x, z); c.scale(u, u); sandalye(c); c.restore();
}

/** Masada oturan kişi. x: sandalye ortası, z: zemin y'si. Döndürdüğü nokta baş üstü (ekran koordinatı).
 *  'oyna' pozunda sandalye sola döner, iki eliyle kumanda tutar. */
export function oturan(c: CanvasRenderingContext2D, x: number, z: number, u: number, poz: OturmaPozu, t: number, k = SEYMA): [number, number] {
  const oyna = poz === 'oyna';
  c.save(); c.translate(x, z); c.scale(oyna ? -u : u, u);
  sandalye(c);
  const nefes = Math.sin(t * 1.6) * 1, zip = oyna ? Math.abs(Math.sin(t * 5)) * 1.5 : 0;
  /* üst kol 34, ön kol 38: dirsek gövdeye yakın ve aşağıda kalır */
  const kol = (om: N, h: N, renk: string, kalin: number) => {
    const d = eklem(om, h, 34, 38, 1);
    uzuv(c, renk, om, d, kalin, kalin - 2); uzuv(c, renk, d, h, kalin - 2, kalin - 4);
    const m: N = [h[0] - (h[0] - d[0]) * .16, h[1] - (h[1] - d[1]) * .16];
    c.fillStyle = k.ic; c.beginPath(); c.arc(m[0], m[1], (kalin - 4) / 2 + .6, 0, 7); c.fill();
    el(c, k, h, 4.8);
  };
  /* arka kol */
  if (poz === 'yaz') kol([5, -140], [46 + Math.sin(t * 6 + 2) * 3, -118 + Math.sin(t * 17) * 1.5], shade(k.ust), 11);
  if (oyna) kol([5, -140 - zip], [30, -126 - zip], shade(k.ust), 11);
  /* bacaklar: kalça → diz → ayak */
  uzuv(c, k.alt, [-8, -82], [36, -80], 22, 16);
  uzuv(c, k.alt, [36, -80], [42, -14], 15, 12);
  ayakkabi(c, k, [42, -6]);
  /* gövde */
  govde(c, k, -2, -80 + nefes * .3 - zip, poz === 'dusun' ? .02 : oyna ? .14 : .1);
  /* baş */
  const kah = poz === 'gul' ? Math.abs(Math.sin(t * 12)) * -1.8 : 0;
  bas(c, k, 4, -166 + nefes - zip + kah, poz === 'don' || poz === 'gul' ? -1 : 1, poz === 'sevin' || poz === 'gul' || oyna, t);
  /* ön kol */
  const omuz: N = [0, -136 + nefes - zip];
  if (poz === 'dusun') kol(omuz, [14, -150], k.ust, 12);
  else if (poz === 'sevin') { const d: N = [20, -164]; uzuv(c, k.ust, omuz, d, 12, 10); uzuv(c, k.ust, d, [22, -196 + Math.sin(t * 9) * 3], 10, 8); el(c, k, [22, -198 + Math.sin(t * 9) * 3], 5.4); }
  else if (poz === 'don') kol(omuz, [30, -92], k.ust, 12);
  else if (poz === 'gul') kol(omuz, [16, -112 + kah], k.ust, 12);
  else if (oyna) {
    kol(omuz, [26, -124 - zip], k.ust, 12);
    /* kumanda: markasız, iki tutamaklı */
    c.save(); c.translate(30, -126 - zip); c.rotate(-.15);
    c.fillStyle = '#1d2433'; c.beginPath(); c.roundRect(-11, -5, 22, 10, 4); c.fill();
    c.beginPath(); c.ellipse(-9, 3, 5, 6, .3, 0, 7); c.ellipse(9, 3, 5, 6, -.3, 0, 7); c.fill();
    c.fillStyle = Math.sin(t * 4) > 0 ? '#5ff08a' : '#3ba0ff'; c.fillRect(-2, -4, 4, 2);
    c.restore();
  }
  else kol(omuz, [50 + Math.sin(t * 7) * 3, -119 + Math.sin(t * 18) * 1.8], k.ust, 12);
  c.restore();
  return [x + (oyna ? -4 : 4) * u, z - 186 * u];
}

/** Ayakta duran ya da yürüyen kişi. yon: 1 sağa, -1 sola. adim: yürüme evresi (radyan), duruyorsa 0.
 *  tasi: 'kupa' ya da 'tablet'. Döndürdüğü nokta baş üstü. */
export function ayakta(c: CanvasRenderingContext2D, x: number, z: number, u: number, yon: number, adim: number, k: Kisi, tasi?: 'kupa' | 'tablet' | 'bos-kupa', gul = false): [number, number] {
  const s = u * k.boy, e = k.en;
  c.save(); c.translate(x, z); c.scale(s * yon, s);
  const a = Math.sin(adim) * .38, zipla = Math.abs(Math.sin(adim)) * 2.2;
  const kalca: N = [0, -94 + zipla * .5];
  const bacak = (aci: number, koyu: boolean) => {
    const diz: N = [kalca[0] + Math.sin(aci) * 45, kalca[1] + Math.cos(aci) * 45];
    const bukul = aci < 0 ? -aci * 1.1 : .04;
    const bilek: N = [diz[0] + Math.sin(aci - bukul) * 44, diz[1] + Math.cos(aci - bukul) * 44];
    const renk = koyu ? shade(k.alt) : k.alt;
    uzuv(c, renk, kalca, diz, 17 * e, 14 * e); uzuv(c, renk, diz, bilek, 14 * e, 11 * e);
    ayakkabi(c, k, [bilek[0], Math.min(-3, bilek[1] + 3)]);
  };
  /* arka kol ve bacak */
  const omuz: N = [1, -158 + zipla];
  if (!tasi) { const h: N = [Math.sin(a) * 30 + 2, -92 + zipla - Math.abs(a) * 6]; const d = eklem(omuz, h, 34, 32, 1); uzuv(c, shade(k.ust), omuz, d, 11 * e, 9 * e); uzuv(c, shade(k.ust), d, h, 9 * e, 8 * e); el(c, k, h, 4.5 * e); }
  bacak(-a, true);
  bacak(a, false);
  c.translate(0, -zipla);
  govde(c, k, 0, -92, 0);
  const tt = performance.now() / 1000;
  bas(c, k, 2, -186 + (gul ? Math.abs(Math.sin(tt * 12)) * -1.6 : 0), 1, gul, tt);
  if (tasi) {
    const h: N = [30, -128], d: N = [6, -122];
    uzuv(c, k.ust, [1, -156], d, 12 * e, 10 * e); uzuv(c, k.ust, d, h, 10 * e, 8 * e);
    if (tasi === 'tablet') { c.fillStyle = '#1d2433'; c.beginPath(); c.roundRect(27, -150, 7, 38, 2); c.fill(); c.fillStyle = '#8fd3ff'; c.fillRect(28.5, -146, 3, 30); }
    else {
      c.fillStyle = '#fff'; c.beginPath(); c.roundRect(28, -144, 15, 18, 2); c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(44, -135, 5, -1.4, 1.4); c.stroke();
      c.fillStyle = '#c9603a'; c.fillRect(28, -139, 15, 5);
      if (tasi === 'kupa') { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(34, -148); c.quadraticCurveTo(38, -154, 34, -160); c.stroke(); }
    }
    el(c, k, h, 5 * e);
  } else {
    const h: N = [Math.sin(-a) * 30 + 4, -92 - Math.abs(a) * 6], d = eklem([1, -156], h, 34, 32, 1);
    uzuv(c, k.ust, [1, -156], d, 12 * e, 10 * e); uzuv(c, k.ust, d, h, 10 * e, 8 * e); el(c, k, h, 5 * e);
  }
  c.restore();
  return [x, z - 206 * s];
}

/** Rengi biraz koyulaştırır (arka uzuvlar için) */
function shade(hex: string) {
  const n = parseInt(hex.slice(1), 16), f = .78;
  return `rgb(${Math.round((n >> 16) * f)},${Math.round((n >> 8 & 255) * f)},${Math.round((n & 255) * f)})`;
}
