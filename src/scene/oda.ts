/** Şeyma'nın ofisi. Jaluzili pencerenin ardında Mersin sahili; içeride masa, beyaz tahta, dolap ve kapı. */
import { kiyi, mix, rnd, geceOrani } from './kiyi';
import { oturan, ayakta, bosSandalye, SEYMA, PATRON } from './karakterler';
import type { Durum } from './senaryo';

type Dik = { x: number; y: number; w: number; h: number };

/** Sahnenin üstündeki arayüz: başlığın sağ ve alt ucu, alttaki şeridin üstü, soldaki simge sütununun sağı */
export interface Engel { sag: number; alt: number; taban: number; sol: number }

/** Ekran boyutuna göre odadaki her şeyin yeri. u: karakter ölçeği. */
export interface Yer {
  W: number; H: number; u: number; mobil: boolean;
  zemin: number; masaUst: number;
  pen: Dik; kapi: Dik; tahta: Dik | null; dolap: Dik | null; mon: Dik; mon2: Dik | null;
  saat: [number, number] | null; bitki: [number, number] | null;
  /** Projeksiyon perdesi ve dolabın üstündeki projektör */
  perde: Dik | null; projektor: [number, number] | null;
  sx: number; masaX0: number; masaX1: number;
  kupa: [number, number]; lamba: [number, number] | null;
  kapiOrta: number; patronDur: number;
}

const sinir = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function yerlesim(W: number, H: number, e: Engel): Yer {
  /* mobil: dik telefon; yatay: yan çevrilmiş telefon; dik: tablet */
  const mobil = W <= 640, yatay = !mobil && H <= 520, dik = !mobil && !yatay && H > W * 1.15;
  const u = mobil ? sinir(Math.min(W / 570, (e.taban - e.alt - 60) / 250), .42, .7) : yatay ? sinir(H / 680, .4, .6) : dik ? sinir(Math.min(W / 900, H / 1100), .62, 1) : sinir(Math.min(W / 1440, H / 900), .62, 1.2);
  const zemin = mobil || yatay ? e.taban : H - 92, masaUst = zemin - 115 * u;
  const yatayKapi = e.sol + 16;
  const sx = mobil ? W * .5 : yatay ? Math.max(W * .56, yatayKapi + 112 * u + 170 * u) : dik ? W * .62 : W * .58;
  const masaX1 = Math.min(W - (mobil ? 4 : 14), sx + 520 * u);
  const mon = { x: sx + 118 * u, y: masaUst - 122 * u, w: 150 * u, h: 96 * u };
  const genisMasa = masaX1 - sx >= 510 * u;
  const mon2 = genisMasa ? { x: mon.x + mon.w + 16 * u, y: masaUst - 104 * u, w: 92 * u, h: 64 * u } : null;
  let pen: Dik, kapi: Dik, tahta: Dik | null = null, dolap: Dik | null = null, saat: [number, number] | null = null, patronDur: number;
  let perde: Dik | null = null, projektor: [number, number] | null = null;
  if (mobil) {
    /* pencere başlığın altında, monitörün üstünde; sol duvarda tahta ve saat */
    const w = Math.min(W * .46, 230), ust = e.alt + 14, alt = mon.y - 14;
    const h = Math.max(60, Math.min(w * .72, alt - ust));
    pen = { x: W - w - 12, y: ust + Math.max(0, (alt - ust - h) / 2), w, h };
    kapi = { x: 6, y: zemin - 240 * u, w: 110 * u, h: 240 * u };
    const tw = 250 * u, th = 160 * u;
    if (pen.x - 22 >= tw && kapi.y - 70 * u - ust >= th) {
      tahta = { x: 10, y: ust + 6, w: tw, h: th };
      if (kapi.y - 60 * u > tahta.y + th + 30 * u) saat = [kapi.x + kapi.w / 2, kapi.y - 34 * u];
    }
    patronDur = Math.max(kapi.x + kapi.w + 20 * u, sx - 96 * u);
  } else if (yatay) {
    /* yan telefon: kapı simgelerin yanında başlığın altında, pencere sağ üstte */
    kapi = { x: yatayKapi, y: zemin - 250 * u, w: 112 * u, h: 250 * u };
    const x0 = Math.max(e.sag + 20, sx - 30 * u), w = Math.max(160, Math.min(W * .96 - x0, 420 * u));
    pen = { x: Math.min(x0, W * .97 - w), y: 12, w, h: Math.max(70, Math.min(w * .62, mon.y - 26)) };
    patronDur = Math.max(kapi.x + kapi.w + 20 * u, sx - 120 * u);
  } else {
    const yanda = W * .96 - (e.sag + 28) >= 270;
    const x0 = yanda ? Math.max(W * .6, e.sag + 28) : W * .6;
    const w = Math.max(240, Math.min(W * .34, W * .96 - x0, 560 * u));
    const y0 = yanda ? Math.max(H * .07, 36) : e.alt + 20;
    const tavan = yanda ? mon.y - 50 * u : masaUst - 70 * u;
    pen = { x: Math.min(x0, W * .96 - w), y: y0, w, h: Math.max(120, Math.min(w * .66, tavan - y0)) };
    if (dik) pen.y = Math.max(e.alt + 40, Math.min(tavan - pen.h, H * .45));
    const tx = Math.max(150, W * .1, H <= 780 ? 230 : 0);
    tahta = { x: tx, y: Math.max(H * .42, e.alt + 36), w: 250 * u, h: 160 * u };
    dolap = { x: tx + 20 * u, y: zemin - 104 * u, w: 120 * u, h: 104 * u };
    if (tahta.y + tahta.h > dolap.y - 60 * u) tahta.y = Math.max(e.alt + 20, dolap.y - 60 * u - tahta.h);
    /* tablette tahta kapının üstünde kalır, kapı yalnızca dolaba göre yerleşir */
    const solSinir = dik ? dolap.x + dolap.w : tahta.x + tahta.w;
    kapi = { x: Math.max(W * .28, solSinir + (dik ? 40 : 46) * u), y: zemin - 250 * u, w: 112 * u, h: 250 * u };
    if (kapi.x + kapi.w > sx - 150 * u) kapi.x = Math.max(solSinir + 10 * u, sx - 150 * u - kapi.w);
    if (dik) tahta.y = Math.min(tahta.y, kapi.y - 96 * u - tahta.h);
    saat = [kapi.x + kapi.w / 2, kapi.y - 54 * u];
    patronDur = Math.max(kapi.x + kapi.w + 30 * u, sx - 150 * u);
    /* perde: tahta ile Şeyma arasında, kapının üstünde */
    const p0 = tahta.x + tahta.w + 26 * u, p1 = sx - 64 * u, alt = kapi.y + 24 * u;
    let pw = Math.min(300 * u, p1 - p0), ph = pw * .58, py = alt - ph;
    if (py < e.alt + 12) { py = e.alt + 12; ph = alt - py; pw = Math.min(pw, ph / .58); }
    if (pw >= 120 * u && ph >= 60 * u) { perde = { x: (p0 + p1) / 2 - pw / 2, y: py, w: pw, h: ph }; projektor = [dolap.x + 98 * u, dolap.y]; }
  }
  const kupa: [number, number] = [(mon2 ? mon2.x + mon2.w : mon.x + mon.w) + 24 * u, masaUst];
  const bitki: [number, number] | null = !mobil && !yatay && W - masaX1 > 70 * u ? [masaX1 + 40 * u, zemin] : null;
  return {
    W, H, u, mobil, zemin, masaUst, pen, kapi, tahta, dolap, mon, mon2, saat, bitki, perde, projektor, sx,
    masaX0: sx + 28 * u, masaX1, kupa, lamba: genisMasa ? [masaX1 - 18 * u, masaUst] : null,
    kapiOrta: kapi.x + kapi.w / 2, patronDur,
  };
}

export interface OdaSonuc {
  gemi: [number, number]; dron: [number, number]; olcek: number; cam: Dik; perde: Dik | null;
  seymaBas: [number, number] | null; patronBas: [number, number] | null;
  seymaKutu: Dik | null; patronKutu: Dik | null;
}

export function odaCiz(c: CanvasRenderingContext2D, Y: Yer, d: Durum, ms: number, hour: number, font: string): OdaSonuc {
  const { W, H, u, zemin, masaUst, pen, kapi, mon } = Y, t = ms / 1000;
  const night = geceOrani(hour), mt = (a: string, b: string) => mix(a, b, night);

  /* duvar: üstte boya, altta lambri */
  const lambri = zemin - 96 * u;
  let g = c.createLinearGradient(0, 0, 0, zemin);
  g.addColorStop(0, mt('63788e', '252b47')); g.addColorStop(1, mt('70859a', '2b3150'));
  c.fillStyle = g; c.fillRect(0, 0, W, zemin);
  c.fillStyle = mt('4f6175', '1f2440'); c.fillRect(0, lambri, W, zemin - lambri);
  c.fillStyle = mt('8193a6', '353b5c'); c.fillRect(0, lambri - 4 * u, W, 5 * u);
  c.fillStyle = mt('46576a', '1b2039'); for (let x = 30 * u; x < W; x += 120 * u) c.fillRect(x, lambri + 10 * u, 2, zemin - lambri - 20 * u);
  /* tavan ışıklarının duvardaki izi */
  if (night < .8) for (let i = 0; i < 4; i++) {
    const x = W * (.18 + i * .24), r = H * .5; g = c.createRadialGradient(x, 0, 0, x, 0, r);
    g.addColorStop(0, `rgba(255,255,255,${.07 * (1 - night)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - r, 0, 2 * r, r);
  }

  /* pencere */
  const f = 10 * u, cam = { x: pen.x + f, y: pen.y + f, w: pen.w - 2 * f, h: pen.h - 2 * f };
  const ol = sinir(cam.w / 900, .42, 1);
  c.save(); c.beginPath(); c.rect(cam.x, cam.y, cam.w, cam.h); c.clip();
  c.translate(cam.x, cam.y); c.scale(ol, ol);
  const k = kiyi(c, cam.w / ol, cam.h / ol, ms, hour);
  c.restore();
  c.fillStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.moveTo(cam.x + cam.w * .1, cam.y + cam.h); c.lineTo(cam.x + cam.w * .35, cam.y); c.lineTo(cam.x + cam.w * .45, cam.y); c.lineTo(cam.x + cam.w * .2, cam.y + cam.h); c.fill();
  /* jaluzi: üst kısmı kapalı */
  const jal = cam.h * .18;
  for (let y = cam.y; y < cam.y + jal; y += 7 * u) { c.fillStyle = mt('e6e9ee', '6f7699'); c.fillRect(cam.x, y, cam.w, 5 * u); c.fillStyle = mt('c3c9d2', '585e82'); c.fillRect(cam.x, y + 4 * u, cam.w, 1.4 * u); }
  c.fillStyle = mt('d4d9e0', '62698d'); c.fillRect(cam.x - 2, cam.y + jal, cam.w + 4, 4 * u);
  c.strokeStyle = mt('b9c0ca', '555b7d'); c.lineWidth = 1.2; c.beginPath(); c.moveTo(cam.x + cam.w * .82, cam.y + jal); c.lineTo(cam.x + cam.w * .82, cam.y + jal + cam.h * .35); c.stroke();
  /* alüminyum çerçeve */
  c.fillStyle = mt('cfd5dd', '6c7396');
  c.fillRect(pen.x, pen.y, pen.w, f); c.fillRect(pen.x, pen.y + pen.h - f, pen.w, f);
  c.fillRect(pen.x, pen.y, f, pen.h); c.fillRect(pen.x + pen.w - f, pen.y, f, pen.h);
  c.fillRect(pen.x + pen.w / 2 - 3 * u, pen.y, 6 * u, pen.h);
  c.fillStyle = mt('aab2be', '575e82'); c.fillRect(pen.x - 6 * u, pen.y + pen.h - 2, pen.w + 12 * u, 8 * u);
  if (night < .9) {
    c.fillStyle = `rgba(255,236,180,${.07 * (1 - night)})`;
    c.beginPath(); c.moveTo(cam.x, pen.y + pen.h); c.lineTo(cam.x + cam.w, pen.y + pen.h); c.lineTo(cam.x + cam.w - 120 * u, zemin); c.lineTo(cam.x - 160 * u, zemin); c.fill();
  }

  /* beyaz tahta: sprint panosu */
  if (Y.tahta) tahtaCiz(c, Y.tahta, u, d, mt, font);
  /* dosya dolabı, yazıcı, kırık pervane */
  if (Y.dolap) {
    const p = Y.dolap;
    c.fillStyle = mt('9aa4b2', '3f4566'); c.fillRect(p.x, p.y, p.w, p.h);
    c.fillStyle = mt('8590a0', '363c5c'); for (let i = 0; i < 2; i++) c.fillRect(p.x + 6 * u, p.y + 8 * u + i * 48 * u, p.w - 12 * u, 42 * u);
    c.fillStyle = mt('d8dde4', '6a7194'); for (let i = 0; i < 2; i++) c.fillRect(p.x + p.w / 2 - 14 * u, p.y + 16 * u + i * 48 * u, 28 * u, 4 * u);
    const yx = p.x + 8 * u, yy = p.y;
    c.fillStyle = mt('e9ecf0', '6d7397'); c.beginPath(); c.roundRect(yx, yy - 34 * u, 70 * u, 34 * u, 4 * u); c.fill();
    c.fillStyle = mt('c8ced6', '5a6084'); c.fillRect(yx + 8 * u, yy - 24 * u, 54 * u, 5 * u);
    c.fillStyle = '#fff'; c.fillRect(yx + 14 * u, yy - 40 * u, 42 * u, 8 * u);
    c.fillStyle = d.build === 'hata' ? '#e2473f' : '#3ccf7a'; c.fillRect(yx + 58 * u, yy - 10 * u, 4 * u, 4 * u);
    const px = p.x + 46 * u, py = p.y - 37 * u;
    c.fillStyle = mt('3b4456', '1f2433'); c.beginPath(); c.arc(px, py, 3 * u, 0, 7); c.fill();
    c.beginPath(); c.ellipse(px - 15 * u, py, 15 * u, 2.6 * u, 0, 0, 7); c.fill();
    c.beginPath(); c.moveTo(px, py - 2 * u); c.lineTo(px + 9 * u, py - 3 * u); c.lineTo(px + 7 * u, py + 1 * u); c.lineTo(px, py + 2 * u); c.fill();
  }
  /* duvar saati: sahnenin saatini gösterir */
  if (Y.saat) {
    const [sx0, sy0] = Y.saat, r = 22 * u;
    c.fillStyle = mt('2b3446', '161a2e'); c.beginPath(); c.arc(sx0, sy0, r + 3 * u, 0, 7); c.fill();
    c.fillStyle = mt('f6f3ec', '9aa0c2'); c.beginPath(); c.arc(sx0, sy0, r, 0, 7); c.fill();
    c.fillStyle = '#2b3446'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.fillRect(sx0 + Math.sin(a) * r * .8 - u, sy0 - Math.cos(a) * r * .8 - u, 2 * u, 2 * u); }
    const kol = (a: number, l: number, w: number) => { c.strokeStyle = '#1d2433'; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx0, sy0); c.lineTo(sx0 + Math.sin(a) * l, sy0 - Math.cos(a) * l); c.stroke(); };
    kol((hour % 12) / 12 * Math.PI * 2, r * .5, 2.6 * u); kol((hour % 1) * Math.PI * 2, r * .75, 1.8 * u);
  }

  /* kapı kasası */
  c.fillStyle = mt('d6dbe2', '666d91'); c.fillRect(kapi.x - 7 * u, kapi.y - 7 * u, kapi.w + 14 * u, kapi.h + 7 * u);
  c.fillStyle = mt('232a3c', '10142a'); c.fillRect(kapi.x, kapi.y, kapi.w, kapi.h);
  c.fillStyle = mt('3a4256', '1a1f38'); c.fillRect(kapi.x, kapi.y + kapi.h * .8, kapi.w, kapi.h * .2);

  /* zemin: halıfleks */
  g = c.createLinearGradient(0, zemin, 0, H); g.addColorStop(0, mt('59606c', '23263a')); g.addColorStop(1, mt('474d58', '1a1c2c'));
  c.fillStyle = g; c.fillRect(0, zemin, W, H - zemin);
  c.fillStyle = mt('505763', '202336'); for (let x = 0; x < W; x += 60 * u) c.fillRect(x, zemin, 1.5, H - zemin);
  c.fillStyle = mt('3a4150', '181b2c'); c.fillRect(0, zemin - 8 * u, W, 8 * u);

  /* kapı kanadı: menteşe solda, buzlu cam şeridi ve isim levhası */
  { const o = d.kapi, lw = kapi.w * (1 - o * .82), e = o * 10 * u;
    c.fillStyle = mt('c08a58', '4a3436');
    c.beginPath(); c.moveTo(kapi.x, kapi.y); c.lineTo(kapi.x + lw, kapi.y + e); c.lineTo(kapi.x + lw, kapi.y + kapi.h - e); c.lineTo(kapi.x, kapi.y + kapi.h); c.fill();
    if (o < .6) {
      c.fillStyle = mt('d6e6f0', '5d6a8c'); c.fillRect(kapi.x + lw * .7, kapi.y + kapi.h * .1, lw * .14, kapi.h * .55);
      c.fillStyle = '#c9ced6'; c.fillRect(kapi.x + lw * .74, kapi.y + kapi.h * .52, lw * .18, 4 * u);
      c.fillStyle = mt('ffffff', 'b6bdd8'); c.fillRect(kapi.x + lw * .14, kapi.y + kapi.h * .2, lw * .48, 18 * u);
      c.fillStyle = '#2b3446'; c.font = `700 ${7 * u}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('YAZILIM', kapi.x + lw * .38, kapi.y + kapi.h * .2 + 9 * u);
    } }

  /* projeksiyon: perde, ışık hüzmesi, projektör, konsol */
  if (Y.perde && Y.projektor) perdeCiz(c, Y.perde, Y.projektor, Y.dolap!, u, d, t, mt, font);

  /* yürüyenler: kapı ile masa arasında */
  let patronBas: [number, number] | null = null, patronKutu: Dik | null = null, seymaBas: [number, number] | null = null, seymaKutu: Dik | null = null;
  if (d.patron) {
    const px = Y.kapiOrta + (Y.patronDur - Y.kapiOrta) * d.patron.p, yuruyor = d.patron.p > 0 && d.patron.p < 1 && d.patron.hareket;
    patronBas = ayakta(c, px, zemin, u, d.patron.yon, yuruyor ? t * 7 : 0, PATRON, 'tablet', d.patron.gul);
    patronKutu = { x: px - 26 * u, y: patronBas[1], w: 52 * u, h: zemin - patronBas[1] };
  }
  if (!d.seyma.oturuyor && d.seyma.gorunur) {
    const x = Y.sx + (Y.kapiOrta - Y.sx) * d.seyma.p, yuruyor = d.seyma.p > 0 && d.seyma.p < 1 && d.seyma.hareket;
    seymaBas = ayakta(c, x, zemin, u, d.seyma.yon, yuruyor ? t * 7 : 0, SEYMA, d.seyma.tasi);
    seymaKutu = { x: x - 26 * u, y: seymaBas[1], w: 52 * u, h: zemin - seymaBas[1] };
  }

  /* büyük saksı bitkisi */
  if (Y.bitki) {
    const [bx, by] = Y.bitki;
    c.fillStyle = mt('3c8a63', '1e3f45');
    for (let i = 0; i < 9; i++) { const a = -1.2 + i * .3 + Math.sin(t * .8 + i) * .02, l = (60 + rnd(i + 40) * 50) * u; c.save(); c.translate(bx, by - 50 * u); c.rotate(a); c.beginPath(); c.ellipse(0, -l / 2, 9 * u, l / 2, 0, 0, 7); c.fill(); c.restore(); }
    c.fillStyle = mt('d9d4ca', '575d7d'); c.beginPath(); c.moveTo(bx - 22 * u, by - 54 * u); c.lineTo(bx + 22 * u, by - 54 * u); c.lineTo(bx + 17 * u, by); c.lineTo(bx - 17 * u, by); c.fill();
  }

  /* masa: beyaz tabla, metal ayak, çekmece */
  const mx0 = Y.masaX0, mx1 = Y.masaX1;
  c.fillStyle = mt('9aa3b0', '3d4362'); c.fillRect(mx0 + 8 * u, masaUst, 6 * u, zemin - masaUst); c.fillRect(mx1 - 14 * u, masaUst, 6 * u, zemin - masaUst);
  if (mx1 - mx0 > 300 * u) {
    c.fillStyle = mt('cfd4dc', '4c5274'); c.fillRect(mx1 - 118 * u, masaUst + 8 * u, 96 * u, zemin - masaUst - 14 * u);
    for (let i = 0; i < 3; i++) { c.fillStyle = mt('bfc6cf', '444a6b'); c.fillRect(mx1 - 112 * u, masaUst + 15 * u + i * 30 * u, 84 * u, 25 * u); c.fillStyle = mt('8a93a0', '2f3450'); c.fillRect(mx1 - 80 * u, masaUst + 25 * u + i * 30 * u, 20 * u, 3 * u); }
  }
  c.fillStyle = mt('ece8e0', '5f6382'); c.fillRect(mx0, masaUst, mx1 - mx0, 9 * u);
  c.fillStyle = mt('d4cfc5', '4e5272'); c.fillRect(mx0, masaUst + 7 * u, mx1 - mx0, 3 * u);
  /* klavye ve fare */
  c.fillStyle = mt('2b3446', '1a1f2c'); c.beginPath(); c.roundRect(Y.sx + 36 * u, masaUst - 5 * u, 58 * u, 5 * u, 2 * u); c.fill();
  c.fillStyle = mt('7a8494', '3a4058'); for (let i = 0; i < 9; i++) c.fillRect(Y.sx + 39 * u + i * 6 * u, masaUst - 4.6 * u, 4 * u, 1.4 * u);
  c.fillStyle = mt('2b3446', '1a1f2c'); c.beginPath(); c.ellipse(Y.sx + 104 * u, masaUst - 3 * u, 6 * u, 3 * u, 0, 0, 7); c.fill();

  /* oturan Şeyma ya da boş sandalye */
  if (d.seyma.oturuyor) {
    seymaBas = oturan(c, Y.sx, zemin, u, d.poz, t);
    seymaKutu = { x: Y.sx - 50 * u, y: seymaBas[1], w: 120 * u, h: zemin - seymaBas[1] - 50 * u };
  } else bosSandalye(c, Y.sx, zemin, u);

  /* ekranlar */
  ekran(c, mon, u, d, t, font);
  if (Y.mon2) ikinciEkran(c, Y.mon2, u, d, t);

  /* kupa */
  const [kx, ky] = Y.kupa;
  if (d.seyma.oturuyor) {
    c.fillStyle = '#fff'; c.beginPath(); c.roundRect(kx - 8 * u, ky - 20 * u, 16 * u, 20 * u, 2 * u); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 3 * u; c.beginPath(); c.arc(kx + 9 * u, ky - 11 * u, 5 * u, -1.4, 1.4); c.stroke();
    c.fillStyle = '#c9603a'; c.fillRect(kx - 8 * u, ky - 14 * u, 16 * u, 5 * u);
    if (d.kahve > .3) {
      c.strokeStyle = `rgba(255,255,255,${.35 * Math.min(1, d.kahve)})`; c.lineWidth = 2 * u;
      for (const s of [-3, 3]) { c.beginPath(); c.moveTo(kx + s * u, ky - 24 * u); c.bezierCurveTo(kx + s * u + Math.sin(t * 2 + s) * 5 * u, ky - 32 * u, kx + s * u - Math.sin(t * 2 + s) * 5 * u, ky - 38 * u, kx + s * u, ky - 46 * u); c.stroke(); }
    }
  }
  /* boş kâğıt bardaklar üst üste dizilir: 3-2-1 */
  const yer = [[0, 0], [1, 0], [2, 0], [.5, 1], [1.5, 1], [1, 2]], bardakSay = Math.min(Y.mobil ? 3 : 6, d.bardak);
  for (let i = 0; i < bardakSay; i++) {
    const bx = kx + 26 * u + yer[i][0] * 13 * u, by = masaUst - yer[i][1] * 16 * u;
    c.fillStyle = '#f3ede2'; c.beginPath(); c.moveTo(bx - 6 * u, by - 16 * u); c.lineTo(bx + 6 * u, by - 16 * u); c.lineTo(bx + 4.5 * u, by); c.lineTo(bx - 4.5 * u, by); c.fill();
    c.fillStyle = '#8a5a35'; c.fillRect(bx - 5.4 * u, by - 10 * u, 10.8 * u, 4 * u);
  }
  /* masa lambası */
  if (Y.lamba) {
    const [lx, ly] = Y.lamba;
    c.fillStyle = mt('2b3446', '1f2433'); c.beginPath(); c.ellipse(lx, ly - 2 * u, 14 * u, 4 * u, 0, 0, 7); c.fill();
    c.strokeStyle = mt('2b3446', '1f2433'); c.lineWidth = 4 * u; c.lineCap = 'round'; c.beginPath(); c.moveTo(lx, ly - 4 * u); c.lineTo(lx + 6 * u, ly - 50 * u); c.lineTo(lx - 14 * u, ly - 72 * u); c.stroke();
    c.fillStyle = mt('3b4456', '2b3446'); c.beginPath(); c.moveTo(lx - 12 * u, ly - 80 * u); c.lineTo(lx - 34 * u, ly - 58 * u); c.lineTo(lx - 8 * u, ly - 54 * u); c.fill();
  }

  /* gece: oda kararır, pencere ve ışıklar parlar */
  if (night > 0) {
    c.save(); c.fillStyle = `rgba(6,10,36,${.4 * night})`;
    c.beginPath(); c.rect(0, 0, W, H); c.rect(cam.x, cam.y, cam.w, cam.h); c.fill('evenodd'); c.restore();
  }
  c.save(); c.globalCompositeOperation = 'lighter';
  if (Y.lamba && night > .25) {
    const [lx, ly] = Y.lamba, ox = lx - 24 * u, oy = ly - 56 * u, r = 260 * u;
    g = c.createRadialGradient(ox, oy, 4 * u, ox, oy, r); g.addColorStop(0, `rgba(255,190,110,${.4 * night})`); g.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = g; c.fillRect(ox - r, oy - r, 2 * r, 2 * r);
  }
  { const ox = mon.x + mon.w / 2, oy = mon.y + mon.h / 2, r = 190 * u, mr = d.build === 'hata' ? '255,90,90' : '110,170,255';
    g = c.createRadialGradient(ox, oy, 10 * u, ox, oy, r);
    g.addColorStop(0, `rgba(${mr},${.06 + .2 * night})`); g.addColorStop(1, `rgba(${mr},0)`);
    c.fillStyle = g; c.fillRect(ox - r, oy - r, 2 * r, 2 * r); }
  c.restore();

  return {
    gemi: [cam.x + k.gemi[0] * ol, cam.y + k.gemi[1] * ol], dron: [cam.x + k.dron[0] * ol, cam.y + k.dron[1] * ol], olcek: ol, cam, perde: Y.perde && d.oyun > .5 ? Y.perde : null,
    seymaBas, patronBas, seymaKutu, patronKutu,
  };
}

/** Sprint panosu: Yapılacak, Yapılıyor, Bitti. Her düzeltilen hatada bir not Bitti'ye geçer. */
function tahtaCiz(c: CanvasRenderingContext2D, p: Dik, u: number, d: Durum, mt: (a: string, b: string) => string, font: string) {
  c.fillStyle = mt('b9c0ca', '555b7d'); c.fillRect(p.x - 5 * u, p.y - 5 * u, p.w + 10 * u, p.h + 10 * u);
  c.fillStyle = mt('fbfbf8', 'a8adc8'); c.fillRect(p.x, p.y, p.w, p.h);
  c.fillStyle = mt('b9c0ca', '555b7d'); c.fillRect(p.x + 20 * u, p.y + p.h + 5 * u, p.w - 40 * u, 5 * u);
  ['#d62839', '#1f6fb8', '#1e9e5a'].forEach((r, i) => { c.fillStyle = r; c.fillRect(p.x + 40 * u + i * 24 * u, p.y + p.h + 1 * u, 18 * u, 4 * u); });
  const kol = p.w / 3, bas = ['YAPILACAK', 'YAPILIYOR', 'BİTTİ'];
  c.font = `700 ${8 * u}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let i = 0; i < 3; i++) {
    c.fillStyle = '#2b3446'; c.fillText(bas[i], p.x + kol * i + kol / 2, p.y + 12 * u);
    if (i) { c.fillStyle = mt('c9ced6', '7c82a4'); c.fillRect(p.x + kol * i, p.y + 6 * u, 1.5 * u, p.h - 12 * u); }
  }
  c.fillStyle = mt('c9ced6', '7c82a4'); c.fillRect(p.x + 6 * u, p.y + 21 * u, p.w - 12 * u, 1.5 * u);
  /* 6 not: biten sayısı düzeltmelerle artar, hepsi bitince yeni sprint */
  const bitti = d.ezilen % 7, say = [0, 0, 0];
  for (let i = 0; i < 6; i++) {
    const s = i < bitti ? 2 : i === bitti ? 1 : 0, n = say[s]++;
    const x = p.x + kol * s + 8 * u + (n % 2) * 36 * u, y = p.y + 28 * u + Math.floor(n / 2) * 30 * u;
    if (s === 0 && y > p.y + p.h - 80 * u) continue;
    c.save(); c.translate(x + 14 * u, y + 12 * u); c.rotate((rnd(i + 7) - .5) * .12);
    c.fillStyle = ['#ffd84d', '#ff9fb2', '#9fe3a5', '#8fd3ff'][i % 4]; c.fillRect(-14 * u, -12 * u, 28 * u, 24 * u);
    c.fillStyle = 'rgba(43,52,70,.55)'; c.fillRect(-10 * u, -6 * u, 20 * u, 2 * u); c.fillRect(-10 * u, -1 * u, 14 * u, 2 * u);
    if (s === 2) { c.strokeStyle = '#1e9e5a'; c.lineWidth = 2 * u; c.beginPath(); c.moveTo(-6 * u, 6 * u); c.lineTo(-2 * u, 9 * u); c.lineTo(6 * u, 2 * u); c.stroke(); }
    c.restore();
  }
  c.fillStyle = '#d62839'; c.font = `700 ${9 * u}px ${font}`; c.textAlign = 'right';
  c.fillText('deneme #' + d.deneme, p.x + p.w - 8 * u, p.y + p.h - 10 * u);
  /* mıknatısla tutturulmuş Icaron fotoğrafı */
  const fx = p.x + 10 * u, fy = p.y + p.h - 50 * u;
  c.save(); c.translate(fx + 22 * u, fy + 22 * u); c.rotate(-.06);
  c.fillStyle = '#fff'; c.fillRect(-22 * u, -22 * u, 44 * u, 46 * u);
  c.fillStyle = '#8fc9f0'; c.fillRect(-18 * u, -18 * u, 36 * u, 30 * u);
  c.fillStyle = '#e2473f'; c.beginPath(); c.ellipse(0, -3 * u, 7 * u, 4 * u, 0, 0, 7); c.fill();
  c.strokeStyle = '#26344f'; c.lineWidth = 1.6 * u; c.beginPath(); c.moveTo(-13 * u, -6 * u); c.lineTo(13 * u, -6 * u); c.stroke();
  c.fillStyle = '#14213d'; c.font = `700 ${6 * u}px ${font}`; c.textAlign = 'center'; c.fillText('ICARON', 0, 18 * u);
  c.fillStyle = '#d62839'; c.beginPath(); c.arc(0, -22 * u, 3.5 * u, 0, 7); c.fill();
  c.restore();
}

/** Masadaki ana ekran: kod satırları kayar, altta derleme durumu */
function ekran(c: CanvasRenderingContext2D, m: Dik, u: number, d: Durum, t: number, font: string) {
  const b = 5 * u;
  c.fillStyle = '#2b3446';
  c.fillRect(m.x + m.w / 2 - 4 * u, m.y + m.h, 8 * u, 22 * u); c.fillRect(m.x + m.w / 2 - 26 * u, m.y + m.h + 22 * u, 52 * u, 4 * u);
  c.fillStyle = '#1d2433'; c.beginPath(); c.roundRect(m.x, m.y, m.w, m.h, 4 * u); c.fill();
  const ex = m.x + b, ey = m.y + b, ew = m.w - 2 * b, eh = m.h - 2 * b;
  c.fillStyle = '#0f1b2d'; c.fillRect(ex, ey, ew, eh);
  c.save(); c.beginPath(); c.rect(ex, ey, ew, eh - 11 * u); c.clip();
  const sh = 8 * u, kay = d.kod % 1, ilk = Math.floor(d.kod);
  const renkler = ['#ffd84d', '#7cc7ff', '#ff8fb1', '#9fe3a5', '#e6edf7'];
  for (let i = 0; i < Math.ceil(eh / sh) + 1; i++) {
    const L = ilk + i, y = ey + 4 * u + (i - kay) * sh, girinti = Math.floor(rnd(L * 3.1) * 4) * 6 * u;
    let x = ex + 4 * u + girinti;
    const parca = 1 + Math.floor(rnd(L * 1.7) * 4);
    for (let j = 0; j < parca && x < ex + ew - 6 * u; j++) {
      const w = (8 + rnd(L * 5 + j) * 26) * u; c.fillStyle = renkler[Math.floor(rnd(L * 9 + j) * renkler.length)];
      c.fillRect(x, y, Math.min(w, ex + ew - 4 * u - x), 3.4 * u); x += w + 4 * u;
    }
  }
  if (Math.sin(t * 6) > 0) { c.fillStyle = '#fff'; c.fillRect(ex + ew * .5, ey + eh - 22 * u, 5 * u, 6 * u); }
  c.restore();
  const ok = d.build === 'ok';
  c.fillStyle = ok ? '#1e9e5a' : '#d62839'; c.fillRect(ex, ey + eh - 11 * u, ew, 11 * u);
  c.fillStyle = '#fff'; c.font = `700 ${7.5 * u}px ${font}`; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText(ok ? '✓ derleme tamam' : '✗ 3 hata', ex + 5 * u, ey + eh - 5.5 * u);
}

/** İkinci ekran: sunucu yanıt süresi grafiği */
function ikinciEkran(c: CanvasRenderingContext2D, m: Dik, u: number, d: Durum, t: number) {
  c.fillStyle = '#2b3446'; c.fillRect(m.x + m.w / 2 - 3 * u, m.y + m.h, 6 * u, 36 * u);
  c.fillRect(m.x + m.w / 2 - 18 * u, m.y + m.h + 36 * u, 36 * u, 4 * u);
  c.fillStyle = '#1d2433'; c.beginPath(); c.roundRect(m.x, m.y, m.w, m.h, 4 * u); c.fill();
  const b = 5 * u, ex = m.x + b, ey = m.y + b, ew = m.w - 2 * b, eh = m.h - 2 * b;
  c.fillStyle = '#0f1b2d'; c.fillRect(ex, ey, ew, eh);
  c.strokeStyle = d.build === 'hata' ? '#ff8f8f' : '#7cc7ff'; c.lineWidth = 1.6 * u; c.beginPath();
  for (let i = 0; i <= 20; i++) {
    const x = ex + 4 * u + i / 20 * (ew - 8 * u), v = .5 + .3 * Math.sin(i * .9 + t * 1.5) * Math.sin(i * .37 + t * .4), y = ey + eh - 6 * u - v * (eh - 14 * u);
    if (i) c.lineTo(x, y); else c.moveTo(x, y);
  }
  c.stroke();
  c.fillStyle = '#9fe3a5'; c.fillRect(ex + 4 * u, ey + 4 * u, 18 * u, 3 * u);
}

/** Projeksiyon perdesi. Mola sırasında iner, üstünde basit bir koşu oyunu görünür. */
function perdeCiz(c: CanvasRenderingContext2D, p: Dik, pr: [number, number], dolap: Dik, u: number, d: Durum, t: number, mt: (a: string, b: string) => string, font: string) {
  /* rulo kutusu her zaman görünür */
  c.fillStyle = mt('e6e9ee', '6f7699'); c.beginPath(); c.roundRect(p.x - 8 * u, p.y - 8 * u, p.w + 16 * u, 9 * u, 4 * u); c.fill();
  const [qx, qy] = pr;
  /* konsol: dolabın yanında, markasız dik kutu */
  const kx = dolap.x + dolap.w + 8 * u;
  c.fillStyle = '#14181f'; c.beginPath(); c.roundRect(kx, dolap.y + dolap.h - 54 * u, 16 * u, 54 * u, 3 * u); c.fill();
  c.fillStyle = d.oyun > .5 ? '#3ba0ff' : '#2b3446'; c.fillRect(kx + 7 * u, dolap.y + dolap.h - 48 * u, 2 * u, 40 * u);
  /* projektör */
  c.fillStyle = mt('e9ecf0', '6d7397'); c.beginPath(); c.roundRect(qx - 12 * u, qy - 16 * u, 30 * u, 16 * u, 3 * u); c.fill();
  c.fillStyle = '#1d2433'; c.beginPath(); c.arc(qx + 12 * u, qy - 8 * u, 4.5 * u, 0, 7); c.fill();
  if (d.oyun <= 0) return;
  const h = p.h * d.oyun;
  c.fillStyle = mt('f7f7f4', 'c9cde0'); c.fillRect(p.x, p.y, p.w, h);
  c.fillStyle = mt('2b3446', '3a4058'); c.fillRect(p.x - 2 * u, p.y + h - 3 * u, p.w + 4 * u, 4 * u);
  if (d.poz !== 'oyna' || d.oyun < .98) return;
  /* ışık hüzmesi */
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(200,225,255,.07)';
  c.beginPath(); c.moveTo(qx + 12 * u, qy - 8 * u); c.lineTo(p.x, p.y); c.lineTo(p.x + p.w, p.y); c.lineTo(p.x + p.w, p.y + p.h); c.lineTo(p.x, p.y + p.h); c.closePath(); c.fill(); c.restore();
  /* oyun görüntüsü */
  const m = 6 * u, x = p.x + m, y = p.y + m, w = p.w - 2 * m, hh = p.h - 2 * m;
  c.save(); c.beginPath(); c.rect(x, y, w, hh); c.clip();
  const g = c.createLinearGradient(0, y, 0, y + hh); g.addColorStop(0, '#1b3b6f'); g.addColorStop(1, '#2f7fc1'); c.fillStyle = g; c.fillRect(x, y, w, hh);
  const yer = y + hh * .78, kay = t * 70 * u;
  c.fillStyle = '#3aa17e'; c.fillRect(x, yer, w, hh - (yer - y));
  c.fillStyle = '#2b7d60'; for (let i = -1; i < w / (24 * u) + 1; i++) c.fillRect(x + i * 24 * u - (kay % (24 * u)), yer, 12 * u, 4 * u);
  /* uzaktaki tepeler */
  c.fillStyle = '#27508a'; for (let i = -1; i < 4; i++) { const bx = x + i * w / 3 - (kay * .3) % (w / 3); c.beginPath(); c.moveTo(bx, yer); c.lineTo(bx + w / 6, yer - hh * .3); c.lineTo(bx + w / 3, yer); c.fill(); }
  /* engeller ve koşan kahraman */
  const ara = 110 * u;
  for (let i = 0; i < 4; i++) { const ox = x + w - ((kay + i * ara) % (w + 40 * u)); c.fillStyle = '#ffd84d'; c.fillRect(ox, yer - 12 * u, 10 * u, 12 * u); }
  const kahX = x + w * .22, faz = ((kay + w * .22) % ara) / ara, zip = Math.max(0, Math.sin(faz * Math.PI * 2 - .6)) * 26 * u;
  c.fillStyle = '#e2473f'; c.beginPath(); c.roundRect(kahX, yer - 16 * u - zip, 14 * u, 16 * u, 3 * u); c.fill();
  c.fillStyle = '#fff'; c.fillRect(kahX + 8 * u, yer - 13 * u - zip, 3 * u, 3 * u);
  c.fillStyle = '#fff'; c.font = `700 ${9 * u}px ${font}`; c.textAlign = 'right'; c.textBaseline = 'top';
  c.fillText('SKOR ' + Math.floor(t * 37 % 100000), x + w - 6 * u, y + 5 * u);
  c.restore();
}
