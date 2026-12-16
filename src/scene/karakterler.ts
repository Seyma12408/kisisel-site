/** Odadaki iki kişi: Şeyma ve patronu. Yan profilden, düz renklerle çizilir.
 *  Ölçüler u=1 için pikseldir; çizerken u ile ölçeklenir. Yerel koordinatta y yukarı doğru eksidir. */

export interface Kisi {
  ten: string; sac: string; ust: string; alt: string; ayakkabi: string;
  /** Uzun saç ve topuz */
  uzunSac: boolean;
  kravat?: string;
  boy: number;
}

export const SEYMA: Kisi = { ten: '#e6b08a', sac: '#3b2418', ust: '#e9a23b', alt: '#2f4a7a', ayakkabi: '#1d2433', uzunSac: true, boy: 1 };
export const PATRON: Kisi = { ten: '#d9a27e', sac: '#4a4440', ust: '#dce9f5', alt: '#2b3446', ayakkabi: '#15181f', uzunSac: false, kravat: '#1f3b70', boy: 1.08 };

export type OturmaPozu = 'yaz' | 'dusun' | 'sevin' | 'don';

const cizgi = (c: CanvasRenderingContext2D, renk: string, kalin: number, ...n: number[]) => {
  c.strokeStyle = renk; c.lineWidth = kalin; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(n[0], n[1]); for (let i = 2; i < n.length; i += 2) c.lineTo(n[i], n[i + 1]); c.stroke();
};
const daire = (c: CanvasRenderingContext2D, renk: string, x: number, y: number, r: number) => { c.fillStyle = renk; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };

/** Baş: (x,y) merkez. yuz: 1 sağa bakar, -1 sola. */
function bas(c: CanvasRenderingContext2D, k: Kisi, x: number, y: number, yuz: number, gulumse: boolean) {
  c.save(); c.translate(x, y); c.scale(yuz, 1);
  if (k.uzunSac) { c.fillStyle = k.sac; c.fillRect(-19, -4, 12, 30); daire(c, k.sac, -19, -9, 9); }
  daire(c, k.sac, -3, -3, 17);
  daire(c, k.ten, 3, 1, 14.5);
  /* kulak, göz, kaş */
  daire(c, k.ten, -5, 2, 4);
  if (!k.uzunSac) { c.fillStyle = k.sac; c.beginPath(); c.arc(-2, -4, 16, Math.PI * 1.05, Math.PI * 1.95); c.fill(); }
  else { c.fillStyle = k.sac; c.beginPath(); c.arc(1, -5, 15, Math.PI * 1.02, Math.PI * 1.85); c.fill(); }
  daire(c, '#1d2433', 11, -1, 1.8);
  cizgi(c, '#1d2433', 1.6, 8, -6, 14, -6.5);
  if (gulumse) { c.strokeStyle = '#7a3b2a'; c.lineWidth = 1.6; c.beginPath(); c.arc(11, 6, 3.5, .2, Math.PI - .6); c.stroke(); }
  else cizgi(c, '#7a3b2a', 1.4, 9, 8, 13, 8);
  c.restore();
}

/** Ofis sandalyesi: x koltuk ortası, yerel 0 zemin */
function sandalye(c: CanvasRenderingContext2D) {
  cizgi(c, '#2b3446', 4, -26, -6, 26, -6);
  for (const x of [-24, 0, 24]) daire(c, '#14181f', x, -4, 4);
  c.fillStyle = '#3b4456'; c.fillRect(-3, -62, 6, 56);
  c.fillStyle = '#2b3446'; c.beginPath(); c.roundRect(-34, -74, 66, 11, 5); c.fill();
  c.beginPath(); c.roundRect(-48, -156, 13, 86, 6); c.fill();
  c.fillStyle = '#3b4456'; c.fillRect(-42, -80, 5, 10);
}

/** Şeyma kahveye gidince masada kalan boş sandalye */
export function bosSandalye(c: CanvasRenderingContext2D, x: number, z: number, u: number) {
  c.save(); c.translate(x, z); c.scale(u, u); sandalye(c); c.restore();
}

/** Masada oturan Şeyma. x: sandalye ortası, z: zemin y'si, masa: masa üstünün z'ye göre yüksekliği (u=1).
 *  Döndürdüğü nokta baş üstü (ekran koordinatı). */
export function oturan(c: CanvasRenderingContext2D, x: number, z: number, u: number, poz: OturmaPozu, t: number, k = SEYMA): [number, number] {
  c.save(); c.translate(x, z); c.scale(u, u);
  sandalye(c);
  /* bacaklar: kalça → diz → ayak */
  cizgi(c, k.alt, 20, -10, -80, 36, -76);
  cizgi(c, k.alt, 16, 36, -76, 44, -12);
  c.fillStyle = k.ayakkabi; c.beginPath(); c.ellipse(52, -6, 13, 6, 0, 0, 7); c.fill();
  /* gövde */
  const nefes = Math.sin(t * 1.6) * 1.2;
  c.fillStyle = k.ust; c.beginPath(); c.roundRect(-26, -142 + nefes, 34, 70 - nefes, [12, 14, 6, 6]); c.fill();
  c.fillStyle = k.ten; c.fillRect(-9, -150 + nefes, 9, 10);
  /* baş */
  const yuz = poz === 'don' ? -1 : 1;
  bas(c, k, -4, -166 + nefes, yuz, poz === 'sevin');
  /* kol */
  const omuz: [number, number] = [-8, -132 + nefes];
  let dirsek: [number, number], el: [number, number];
  if (poz === 'dusun') { dirsek = [16, -104]; el = [6, -152]; }
  else if (poz === 'sevin') { dirsek = [6, -168]; el = [18, -196 + Math.sin(t * 9) * 3]; }
  else if (poz === 'don') { dirsek = [12, -100]; el = [40, -112]; }
  else { const vur = Math.sin(t * 18) * 2.5; dirsek = [20, -100]; el = [66 + Math.sin(t * 7) * 4, -120 + vur]; }
  cizgi(c, k.ust, 13, ...omuz, ...dirsek);
  cizgi(c, k.ust, 11, ...dirsek, ...el);
  daire(c, k.ten, el[0], el[1], 5.5);
  c.restore();
  return [x - 4 * u, z - 190 * u];
}

/** Ayakta duran ya da yürüyen kişi. yon: 1 sağa, -1 sola. adim: yürüme evresi (radyan), duruyorsa 0.
 *  tasi: 'kupa' ya da 'tablet'. Döndürdüğü nokta baş üstü. */
export function ayakta(c: CanvasRenderingContext2D, x: number, z: number, u: number, yon: number, adim: number, k: Kisi, tasi?: 'kupa' | 'tablet' | 'bos-kupa'): [number, number] {
  const s = u * k.boy;
  c.save(); c.translate(x, z); c.scale(s * yon, s);
  const a = Math.sin(adim) * .42, kalca: [number, number] = [0, -92];
  const ayak = (aci: number): [number, number] => [Math.sin(aci) * 86, -92 + Math.cos(aci) * 86];
  const arka = ayak(-a), on = ayak(a);
  /* arka bacak biraz koyu */
  c.globalAlpha = .85; cizgi(c, k.alt, 16, ...kalca, ...arka); c.fillStyle = k.ayakkabi; c.beginPath(); c.ellipse(arka[0] + 6, arka[1] - 3, 12, 6, 0, 0, 7); c.fill(); c.globalAlpha = 1;
  cizgi(c, k.alt, 16, ...kalca, ...on); c.fillStyle = k.ayakkabi; c.beginPath(); c.ellipse(on[0] + 6, on[1] - 3, 12, 6, 0, 0, 7); c.fill();
  const zipla = Math.abs(Math.sin(adim)) * 2;
  c.translate(0, -zipla);
  c.fillStyle = k.ust; c.beginPath(); c.roundRect(-17, -166, 34, 80, [12, 12, 6, 6]); c.fill();
  if (k.kravat) { c.fillStyle = k.kravat; c.beginPath(); c.moveTo(9, -160); c.lineTo(14, -160); c.lineTo(15, -122); c.lineTo(11, -116); c.lineTo(8, -122); c.fill(); }
  c.fillStyle = k.ten; c.fillRect(-4, -174, 9, 10);
  bas(c, k, 2, -190, 1, false);
  const omuz: [number, number] = [0, -156];
  if (tasi) {
    cizgi(c, k.ust, 12, ...omuz, 8, -124); cizgi(c, k.ust, 10, 8, -124, 28, -128); daire(c, k.ten, 30, -128, 5);
    if (tasi === 'tablet') { c.fillStyle = '#1d2433'; c.fillRect(28, -146, 6, 34); c.fillStyle = '#8fd3ff'; c.fillRect(29, -143, 3, 28); }
    else { c.fillStyle = '#fff'; c.fillRect(28, -142, 16, 18); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(45, -133, 5, -1.4, 1.4); c.stroke(); if (tasi === 'kupa') { c.fillStyle = '#6b3a1f'; c.fillRect(30, -140, 12, 3); } }
  } else {
    const el: [number, number] = [Math.sin(-a) * 50 + 2, -156 + Math.cos(a) * 58];
    cizgi(c, k.ust, 12, ...omuz, ...el); daire(c, k.ten, el[0], el[1], 5);
  }
  c.restore();
  return [x, z - 206 * s];
}
