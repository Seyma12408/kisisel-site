/** Şeyma'nın odası. Pencerenin ardında Mersin sahili, içeride masa, pano ve kapı. */
import { kiyi, mix, rnd, geceOrani } from './kiyi';
import { oturan, ayakta, bosSandalye, SEYMA, PATRON } from './karakterler';
import type { Durum } from './senaryo';

type Dik = { x: number; y: number; w: number; h: number };

/** Ekran boyutuna göre odadaki her şeyin yeri. u: karakter ölçeği. */
export interface Yer {
  W: number; H: number; u: number; mobil: boolean;
  zemin: number; masaUst: number;
  pen: Dik; kapi: Dik; pano: Dik | null; mon: Dik;
  sx: number; masaX0: number; masaX1: number;
  kupa: [number, number]; lamba: [number, number];
  kapiOrta: number; patronDur: number;
}

const sinir = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function yerlesim(W: number, H: number): Yer {
  const mobil = W <= 640;
  const dik = !mobil && H > W * 1.15;
  const u = mobil ? sinir(W / 650, .5, .7) : dik ? sinir(W / 1050, .62, 1.1) : sinir(Math.min(W / 1440, H / 900), .62, 1.25);
  const zemin = H - (mobil ? 128 : 92), masaUst = zemin - 115 * u;
  let pen: Dik, kapi: Dik, pano: Dik | null, sx: number, masaX1: number, patronDur: number;
  if (mobil) {
    sx = W * .47;
    pen = { x: W * .05, y: H * .03, w: W * .9, h: H * .27 };
    kapi = { x: 6, y: zemin - 250 * u, w: 112 * u, h: 250 * u };
    pano = null;
    masaX1 = W - 6;
    patronDur = Math.max(kapi.x + kapi.w + 26 * u, sx - 110 * u);
  } else {
    sx = W * .56;
    pano = { x: Math.max(150, W * .1), y: Math.max(H * .45, 370), w: 196 * u, h: 150 * u };
    if (pano.y + pano.h > masaUst - 10) pano.y = Math.max(H * .4, masaUst - 10 - pano.h);
    kapi = { x: Math.max(W * .25, pano.x + pano.w + 34 * u), y: zemin - 250 * u, w: 112 * u, h: 250 * u };
    const penX = Math.max(W * .42, kapi.x + kapi.w + 40 * u), penY = H * .07;
    pen = { x: penX, y: penY, w: W * .96 - penX, h: Math.max(140, Math.min(H * .56, masaUst - 70 * u) - penY) };
    if (dik) {
      /* dikey ekranda pencere masaya yakın ve fazla uzun olmasın */
      const alt = Math.min(masaUst - 70 * u, H * .74);
      pen.h = Math.min(alt - penY, pen.w * .95); pen.y = alt - pen.h;
      pano.y = Math.max(pano.y, pen.y + pen.h * .35);
    }
    masaX1 = Math.min(W - 14, sx + 520 * u);
    patronDur = Math.max(kapi.x + kapi.w + 30 * u, sx - 150 * u);
  }
  const mon = { x: sx + 118 * u, y: masaUst - 118 * u, w: 150 * u, h: 96 * u };
  return {
    W, H, u, mobil, zemin, masaUst, pen, kapi, pano, mon, sx,
    masaX0: sx + 40 * u, masaX1,
    kupa: [mon.x + mon.w + 30 * u, masaUst], lamba: [masaX1 - 46 * u, masaUst],
    kapiOrta: kapi.x + kapi.w / 2, patronDur,
  };
}

export interface OdaSonuc {
  gemi: [number, number]; dron: [number, number]; olcek: number;
  seymaBas: [number, number] | null; patronBas: [number, number] | null;
  seymaKutu: Dik | null; patronKutu: Dik | null;
}

const AYLAR = ['OCAK', 'ŞUBAT', 'MART', 'NİSAN', 'MAYIS', 'HAZİRAN', 'TEMMUZ', 'AĞUSTOS', 'EYLÜL', 'EKİM', 'KASIM', 'ARALIK'];

export function odaCiz(c: CanvasRenderingContext2D, Y: Yer, d: Durum, ms: number, hour: number, era: string, font: string): OdaSonuc {
  const { W, H, u, zemin, masaUst, pen, kapi, mon } = Y, t = ms / 1000;
  const night = geceOrani(hour), mt = (a: string, b: string) => mix(a, b, night);
  const piksel = era === '1995';

  /* duvar */
  let g = c.createLinearGradient(0, 0, 0, zemin);
  g.addColorStop(0, mt('6f8fb5', '27335f')); g.addColorStop(1, mt('7d9bbf', '2f3c6a'));
  c.fillStyle = g; c.fillRect(0, 0, W, zemin);
  c.fillStyle = mt('ffffff', 'aab4ff'); c.globalAlpha = .045;
  for (let x = 0; x < W; x += 46 * u) c.fillRect(x, 0, 18 * u, zemin);
  c.globalAlpha = 1;

  /* pencere ve manzara */
  const f = 12 * u, cam = { x: pen.x + f, y: pen.y + f, w: pen.w - 2 * f, h: pen.h - 2 * f };
  const ol = sinir(cam.w / 1000, .5, 1);
  c.save(); c.beginPath(); c.rect(cam.x, cam.y, cam.w, cam.h); c.clip();
  c.translate(cam.x, cam.y); c.scale(ol, ol);
  const k = kiyi(c, cam.w / ol, cam.h / ol, ms, hour, piksel);
  c.restore();
  const cerceve = mt('f4efe6', '8d93b8');
  c.fillStyle = cerceve;
  c.fillRect(pen.x, pen.y, pen.w, f); c.fillRect(pen.x, pen.y + pen.h - f, pen.w, f);
  c.fillRect(pen.x, pen.y, f, pen.h); c.fillRect(pen.x + pen.w - f, pen.y, f, pen.h);
  c.fillRect(pen.x + pen.w / 2 - 4 * u, pen.y, 8 * u, pen.h);
  c.fillStyle = mt('e4dccd', '7a80a6'); c.fillRect(pen.x - 14 * u, pen.y + pen.h - 2, pen.w + 28 * u, 12 * u);
  /* pervazdaki saksı */
  { const px = pen.x + pen.w - 60 * u, py = pen.y + pen.h - 2;
    c.fillStyle = mt('3aa17e', '1f4a52');
    for (const [a, l] of [[-.5, 30], [-.15, 38], [.25, 34], [.6, 26]]) { c.save(); c.translate(px, py - 22 * u); c.rotate(a); c.beginPath(); c.ellipse(0, -l * u / 2, 6 * u, l * u / 2, 0, 0, 7); c.fill(); c.restore(); }
    c.fillStyle = mt('c9603a', '5a2f3a'); c.beginPath(); c.moveTo(px - 15 * u, py - 24 * u); c.lineTo(px + 15 * u, py - 24 * u); c.lineTo(px + 11 * u, py); c.lineTo(px - 11 * u, py); c.fill(); }
  /* perdeler */
  c.fillStyle = mt('5b6b7f', '2a2f48'); c.fillRect(pen.x - 40 * u, pen.y - 16 * u, pen.w + 80 * u, 5 * u);
  for (const [x0, yon] of [[pen.x - 34 * u, 1], [pen.x + pen.w + 34 * u, -1]] as [number, number][]) {
    const pw = 48 * u, ust = pen.y - 14 * u, alt = pen.y + pen.h + 30 * u, sal = Math.sin(t * .6 + x0) * 2 * u;
    c.fillStyle = mt('c9603a', '4d2a3a');
    c.beginPath(); c.moveTo(x0, ust); c.lineTo(x0 + yon * pw, ust); c.quadraticCurveTo(x0 + yon * (pw * .55 + sal), (ust + alt) / 2, x0 + yon * (pw * .8 + sal), alt); c.lineTo(x0, alt); c.fill();
    c.fillStyle = mt('a84a2c', '3a1f2e');
    for (let i = 1; i < 4; i++) c.fillRect(x0 + yon * (pw * i / 4) - (yon < 0 ? 3 * u : 0), ust, 3 * u, (alt - ust) * .92);
  }
  /* gündüz güneş ışığı */
  if (night < .9) {
    c.fillStyle = `rgba(255,236,180,${.08 * (1 - night)})`;
    c.beginPath(); c.moveTo(cam.x + 20 * u, pen.y + pen.h); c.lineTo(cam.x + cam.w - 20 * u, pen.y + pen.h); c.lineTo(cam.x + cam.w - 160 * u, H); c.lineTo(cam.x - 180 * u, H); c.fill();
  }

  /* mantar pano */
  if (Y.pano) {
    const p = Y.pano;
    c.fillStyle = mt('8a5a35', '3a2a2c'); c.fillRect(p.x - 6 * u, p.y - 6 * u, p.w + 12 * u, p.h + 12 * u);
    c.fillStyle = mt('c69c6d', '5a4540'); c.fillRect(p.x, p.y, p.w, p.h);
    /* takvim */
    const tx = p.x + 10 * u, ty = p.y + 10 * u, tw = 56 * u, th = 62 * u;
    c.fillStyle = '#fffdf5'; c.fillRect(tx, ty, tw, th); c.fillStyle = '#d62839'; c.fillRect(tx, ty, tw, 14 * u);
    c.fillStyle = '#fff'; c.font = `700 ${8 * u}px ${font}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(AYLAR[new Date().getMonth()], tx + tw / 2, ty + 7 * u);
    c.fillStyle = '#6b5a32'; c.font = `600 ${7 * u}px ${font}`; c.fillText('DENEME', tx + tw / 2, ty + 24 * u);
    c.fillStyle = '#14213d'; c.font = `800 ${22 * u}px ${font}`; c.fillText(String(d.deneme), tx + tw / 2, ty + 44 * u);
    /* bug notları: çözülenlerin üstü çizili */
    const cizili = d.ezilen % 7;
    for (let i = 0; i < 6; i++) {
      const nx = p.x + 76 * u + (i % 3) * 38 * u, ny = p.y + 12 * u + Math.floor(i / 3) * 38 * u, a = (rnd(i + 3) - .5) * .2;
      c.save(); c.translate(nx + 15 * u, ny + 15 * u); c.rotate(a);
      c.fillStyle = ['#ffd84d', '#ff9fb2', '#9fe3a5'][i % 3]; c.fillRect(-15 * u, -15 * u, 30 * u, 30 * u);
      c.fillStyle = '#3b2418'; c.beginPath(); c.ellipse(0, 2 * u, 6 * u, 8 * u, 0, 0, 7); c.fill();
      c.strokeStyle = '#3b2418'; c.lineWidth = 1.2 * u; c.beginPath();
      for (const s of [-1, 1]) for (const yy of [-3, 2, 7]) { c.moveTo(s * 5 * u, yy * u); c.lineTo(s * 11 * u, (yy - 2) * u); }
      c.stroke();
      if (i < cizili) { c.strokeStyle = '#d62839'; c.lineWidth = 3 * u; c.beginPath(); c.moveTo(-12 * u, -12 * u); c.lineTo(12 * u, 12 * u); c.moveTo(12 * u, -12 * u); c.lineTo(-12 * u, 12 * u); c.stroke(); }
      c.restore();
    }
    /* Icaron fotoğrafı */
    const fx = p.x + 12 * u, fy = p.y + 82 * u;
    c.save(); c.translate(fx + 28 * u, fy + 30 * u); c.rotate(-.06);
    c.fillStyle = '#fff'; c.fillRect(-28 * u, -28 * u, 56 * u, 60 * u);
    c.fillStyle = '#8fc9f0'; c.fillRect(-23 * u, -23 * u, 46 * u, 38 * u);
    c.fillStyle = '#e2473f'; c.beginPath(); c.ellipse(0, -4 * u, 9 * u, 5 * u, 0, 0, 7); c.fill();
    c.strokeStyle = '#26344f'; c.lineWidth = 2 * u; c.beginPath(); c.moveTo(-17 * u, -8 * u); c.lineTo(17 * u, -8 * u); c.stroke();
    c.fillStyle = '#14213d'; c.font = `700 ${7 * u}px ${font}`; c.textAlign = 'center'; c.fillText('ICARON', 0, 24 * u);
    c.restore();
    /* raptiyeler */
    for (const [x, y] of [[tx + 6 * u, ty + 4 * u], [fx + 28 * u, fy + 4 * u]]) { c.fillStyle = '#d62839'; c.beginPath(); c.arc(x, y, 3.5 * u, 0, 7); c.fill(); }
    /* hedef kartı */
    c.fillStyle = '#fffdf5'; c.save(); c.translate(p.x + 120 * u, p.y + 110 * u); c.rotate(.04);
    c.fillRect(-36 * u, -20 * u, 72 * u, 40 * u);
    c.fillStyle = '#2f4a7a'; c.font = `700 ${7.5 * u}px ${font}`; c.textAlign = 'center';
    c.fillText('YAPILACAKLAR', 0, -10 * u);
    c.fillStyle = '#6b5a32'; c.font = `500 ${6.5 * u}px ${font}`;
    c.fillText('✓ staj', 0, 1 * u); c.fillText('✓ TEKNOFEST', 0, 11 * u);
    c.restore();
  }

  /* kapı */
  const kh = mt('e9e2d4', '7d84aa');
  c.fillStyle = kh; c.fillRect(kapi.x - 8 * u, kapi.y - 8 * u, kapi.w + 16 * u, kapi.h + 8 * u);
  c.fillStyle = mt('2f3550', '141830'); c.fillRect(kapi.x, kapi.y, kapi.w, kapi.h);
  c.fillStyle = mt('3d4566', '1a1f3c'); c.fillRect(kapi.x, kapi.y + kapi.h * .82, kapi.w, kapi.h * .18);

  /* zemin */
  g = c.createLinearGradient(0, zemin, 0, H); g.addColorStop(0, mt('9a6a45', '3b2a33')); g.addColorStop(1, mt('7d5234', '2a1f28'));
  c.fillStyle = g; c.fillRect(0, zemin, W, H - zemin);
  c.fillStyle = mt('6b4428', '22181f'); for (let x = -20; x < W; x += 90 * u) c.fillRect(x + (zemin % 40), zemin, 2, H - zemin);
  c.fillStyle = mt('e9e2d4', '6d7398'); c.fillRect(0, zemin - 9 * u, W, 9 * u);
  /* halı */
  c.fillStyle = mt('b84a3a', '4a2433'); c.beginPath(); c.ellipse(Y.sx + 10 * u, zemin + 20 * u, 150 * u, 22 * u, 0, 0, 7); c.fill();
  c.strokeStyle = mt('e9a23b', '6b4a3a'); c.lineWidth = 3 * u; c.beginPath(); c.ellipse(Y.sx + 10 * u, zemin + 20 * u, 126 * u, 15 * u, 0, 0, 7); c.stroke();

  /* kapı kanadı: menteşe solda */
  { const o = d.kapi, lw = kapi.w * (1 - o * .82), e = o * 10 * u;
    c.fillStyle = mt('b07a4a', '4a3436');
    c.beginPath(); c.moveTo(kapi.x, kapi.y); c.lineTo(kapi.x + lw, kapi.y + e); c.lineTo(kapi.x + lw, kapi.y + kapi.h - e); c.lineTo(kapi.x, kapi.y + kapi.h); c.fill();
    if (o < .6) { c.fillStyle = mt('8a5a35', '352629'); c.fillRect(kapi.x + lw * .14, kapi.y + kapi.h * .08, lw * .72, kapi.h * .36); c.fillRect(kapi.x + lw * .14, kapi.y + kapi.h * .52, lw * .72, kapi.h * .38);
      c.fillStyle = '#e7b23a'; c.beginPath(); c.arc(kapi.x + lw * .84, kapi.y + kapi.h * .52, 5 * u, 0, 7); c.fill(); } }

  /* yürüyenler: kapı ile masa arasında */
  let patronBas: [number, number] | null = null, patronKutu: Dik | null = null, seymaBas: [number, number] | null = null, seymaKutu: Dik | null = null;
  if (d.patron) {
    const px = Y.kapiOrta + (Y.patronDur - Y.kapiOrta) * d.patron.p, yuruyor = d.patron.p > 0 && d.patron.p < 1 && d.patron.hareket;
    patronBas = ayakta(c, px, zemin, u, d.patron.yon, yuruyor ? t * 7 : 0, PATRON, 'tablet');
    patronKutu = { x: px - 26 * u, y: patronBas[1], w: 52 * u, h: zemin - patronBas[1] };
  }
  if (!d.seyma.oturuyor && d.seyma.gorunur) {
    const x = Y.sx + (Y.kapiOrta - Y.sx) * d.seyma.p, yuruyor = d.seyma.p > 0 && d.seyma.p < 1 && d.seyma.hareket;
    seymaBas = ayakta(c, x, zemin, u, d.seyma.yon, yuruyor ? t * 7 : 0, SEYMA, d.seyma.tasi);
    seymaKutu = { x: x - 26 * u, y: seymaBas[1], w: 52 * u, h: zemin - seymaBas[1] };
  }

  /* masa */
  const mx0 = Y.masaX0, mx1 = Y.masaX1;
  c.fillStyle = mt('5b3a22', '261a20'); c.fillRect(mx0 + 8 * u, masaUst, 8 * u, zemin - masaUst); c.fillRect(mx1 - 16 * u, masaUst, 8 * u, zemin - masaUst);
  c.fillStyle = mt('8a5a35', '362630'); c.fillRect(mx1 - 120 * u, masaUst + 10 * u, 104 * u, zemin - masaUst - 12 * u);
  c.fillStyle = mt('6b4428', '2a1f28'); for (let i = 0; i < 3; i++) c.fillRect(mx1 - 112 * u, masaUst + 18 * u + i * 30 * u, 88 * u, 24 * u);
  c.fillStyle = '#e7b23a'; for (let i = 0; i < 3; i++) c.fillRect(mx1 - 76 * u, masaUst + 28 * u + i * 30 * u, 16 * u, 3 * u);
  c.fillStyle = mt('b07a4a', '4a3436'); c.fillRect(mx0, masaUst, mx1 - mx0, 11 * u);
  c.fillStyle = mt('c99566', '57404a'); c.fillRect(mx0, masaUst, mx1 - mx0, 3 * u);
  /* klavye */
  c.fillStyle = mt('2b3446', '1a1f2c'); c.fillRect(Y.sx + 56 * u, masaUst - 5 * u, 52 * u, 5 * u);

  /* oturan Şeyma ya da boş sandalye */
  if (d.seyma.oturuyor) {
    seymaBas = oturan(c, Y.sx, zemin, u, d.poz, t);
    seymaKutu = { x: Y.sx - 50 * u, y: seymaBas[1], w: 120 * u, h: zemin - seymaBas[1] - 50 * u };
  } else bosSandalye(c, Y.sx, zemin, u);

  /* ekran */
  ekran(c, mon, u, d, era, t, font);

  /* kupa ve biriken bardaklar */
  const [kx, ky] = Y.kupa;
  if (d.seyma.oturuyor) {
    c.fillStyle = '#fff'; c.fillRect(kx - 8 * u, ky - 20 * u, 16 * u, 20 * u);
    c.fillStyle = '#c9603a'; c.fillRect(kx - 8 * u, ky - 13 * u, 16 * u, 6 * u);
    if (d.kahve > .3 && !piksel) {
      c.strokeStyle = `rgba(255,255,255,${.35 * Math.min(1, d.kahve)})`; c.lineWidth = 2 * u;
      for (const s of [-3, 3]) { c.beginPath(); c.moveTo(kx + s * u, ky - 24 * u); c.bezierCurveTo(kx + s * u + Math.sin(t * 2 + s) * 5 * u, ky - 32 * u, kx + s * u - Math.sin(t * 2 + s) * 5 * u, ky - 38 * u, kx + s * u, ky - 46 * u); c.stroke(); }
    }
  }
  for (let i = 0; i < (Y.mobil ? Math.min(2, d.bardak) : d.bardak); i++) {
    const bx = kx + 30 * u + i * 13 * u, by = masaUst, yat = i % 3 === 2;
    c.save(); c.translate(bx, by - (yat ? 5 * u : 0)); if (yat) c.rotate(Math.PI / 2);
    c.fillStyle = '#f3ede2'; c.beginPath(); c.moveTo(-5 * u, -16 * u); c.lineTo(5 * u, -16 * u); c.lineTo(4 * u, 0); c.lineTo(-4 * u, 0); c.fill();
    c.fillStyle = '#8a5a35'; c.fillRect(-5 * u, -10 * u, 10 * u, 4 * u); c.restore();
  }
  /* kırık pervane */
  if (!Y.mobil) { const px = Y.lamba[0] - 46 * u, py = masaUst - 3 * u;
    c.fillStyle = mt('3b4456', '1f2433'); c.beginPath(); c.arc(px, py, 3 * u, 0, 7); c.fill();
    c.beginPath(); c.ellipse(px - 15 * u, py, 15 * u, 2.6 * u, 0, 0, 7); c.fill();
    c.beginPath(); c.moveTo(px, py - 2 * u); c.lineTo(px + 9 * u, py - 3 * u); c.lineTo(px + 7 * u, py + 1 * u); c.lineTo(px, py + 2 * u); c.fill(); }
  /* masa lambası */
  const [lx, ly] = Y.lamba, lambaAcik = night > .25 && !Y.mobil;
  if (!Y.mobil) {
  c.fillStyle = mt('2b3446', '1f2433'); c.beginPath(); c.ellipse(lx, ly - 2 * u, 16 * u, 4 * u, 0, 0, 7); c.fill();
  c.strokeStyle = c.fillStyle; c.lineWidth = 4 * u; c.beginPath(); c.moveTo(lx, ly - 4 * u); c.lineTo(lx + 10 * u, ly - 50 * u); c.lineTo(lx - 14 * u, ly - 74 * u); c.stroke();
  c.fillStyle = '#e9a23b'; c.beginPath(); c.moveTo(lx - 14 * u, ly - 82 * u); c.lineTo(lx - 36 * u, ly - 60 * u); c.lineTo(lx - 10 * u, ly - 56 * u); c.fill();
  }

  /* gece: oda kararır, pencere ve ışıklar parlar */
  if (night > 0) {
    c.save(); c.fillStyle = `rgba(6,10,36,${.42 * night})`;
    c.beginPath(); c.rect(0, 0, W, H); c.rect(cam.x, cam.y, cam.w, cam.h); c.fill('evenodd'); c.restore();
  }
  c.save(); c.globalCompositeOperation = 'lighter';
  if (lambaAcik) { g = c.createRadialGradient(lx - 26 * u, ly - 50 * u, 4 * u, lx - 26 * u, ly - 50 * u, 280 * u); g.addColorStop(0, `rgba(255,190,110,${.42 * night})`); g.addColorStop(1, 'rgba(255,190,110,0)'); c.fillStyle = g; c.fillRect(lx - 26 * u - 280 * u, ly - 50 * u - 280 * u, 560 * u, 560 * u); }
  g = c.createRadialGradient(mon.x + mon.w / 2, mon.y + mon.h / 2, 10 * u, mon.x + mon.w / 2, mon.y + mon.h / 2, 190 * u);
  const mr = d.build === 'hata' ? '255,90,90' : '110,170,255';
  g.addColorStop(0, `rgba(${mr},${.08 + .2 * night})`); g.addColorStop(1, `rgba(${mr},0)`);
  c.fillStyle = g; c.fillRect(mon.x - 200 * u, mon.y - 200 * u, mon.w + 400 * u, mon.h + 400 * u);
  c.restore();

  return {
    gemi: [cam.x + k.gemi[0] * ol, cam.y + k.gemi[1] * ol], dron: [cam.x + k.dron[0] * ol, cam.y + k.dron[1] * ol], olcek: ol,
    seymaBas, patronBas, seymaKutu, patronKutu,
  };
}

/** Masadaki ekran: kod satırları kayar, altta derleme durumu */
function ekran(c: CanvasRenderingContext2D, m: Dik, u: number, d: Durum, era: string, t: number, font: string) {
  const crt = era === '1995', eski = era === '2007';
  const kasa = crt ? '#d8d0bc' : eski ? '#14161c' : '#1d2433', b = (crt ? 12 : eski ? 9 : 5) * u;
  /* ayak */
  c.fillStyle = crt ? '#bfb6a0' : '#2b3446';
  if (crt) { c.fillRect(m.x + m.w * .2, m.y + m.h, m.w * .6, 10 * u); c.fillStyle = '#a89f88'; c.beginPath(); c.moveTo(m.x + m.w, m.y + 8 * u); c.lineTo(m.x + m.w + 26 * u, m.y + 22 * u); c.lineTo(m.x + m.w + 26 * u, m.y + m.h - 8 * u); c.lineTo(m.x + m.w, m.y + m.h); c.fill(); }
  else { c.fillRect(m.x + m.w / 2 - 4 * u, m.y + m.h, 8 * u, 18 * u); c.fillRect(m.x + m.w / 2 - 26 * u, m.y + m.h + 18 * u, 52 * u, 4 * u); }
  c.fillStyle = kasa; c.beginPath(); c.roundRect(m.x, m.y, m.w, m.h, (crt ? 8 : 4) * u); c.fill();
  const ex = m.x + b, ey = m.y + b, ew = m.w - 2 * b, eh = m.h - 2 * b - (crt ? 6 * u : 0);
  c.fillStyle = crt ? '#031a08' : eski ? '#0b2a4a' : '#0f1b2d'; c.fillRect(ex, ey, ew, eh);
  c.save(); c.beginPath(); c.rect(ex, ey, ew, eh - 11 * u); c.clip();
  const sh = 8 * u, kay = d.kod % 1, ilk = Math.floor(d.kod);
  const renkler = crt ? ['#3cff7a', '#2bd162', '#7dffa6'] : ['#ffd84d', '#7cc7ff', '#ff8fb1', '#9fe3a5', '#e6edf7'];
  for (let i = 0; i < Math.ceil(eh / sh) + 1; i++) {
    const L = ilk + i, y = ey + 4 * u + (i - kay) * sh, girinti = Math.floor(rnd(L * 3.1) * 4) * 6 * u;
    let x = ex + 4 * u + girinti;
    const parca = 1 + Math.floor(rnd(L * 1.7) * 4);
    for (let j = 0; j < parca && x < ex + ew - 6 * u; j++) {
      const w = (8 + rnd(L * 5 + j) * 26) * u; c.fillStyle = renkler[Math.floor(rnd(L * 9 + j) * renkler.length)];
      c.fillRect(x, y, Math.min(w, ex + ew - 4 * u - x), 3.4 * u); x += w + 4 * u;
    }
  }
  /* imleç */
  if (Math.sin(t * 6) > 0) { c.fillStyle = crt ? '#3cff7a' : '#fff'; c.fillRect(ex + ew * .5, ey + eh - 22 * u, 5 * u, 6 * u); }
  c.restore();
  /* durum çubuğu */
  const ok = d.build === 'ok';
  c.fillStyle = ok ? (crt ? '#0a5a22' : '#1e9e5a') : '#d62839'; c.fillRect(ex, ey + eh - 11 * u, ew, 11 * u);
  c.fillStyle = '#fff'; c.font = `700 ${7.5 * u}px ${font}`; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText(ok ? '✓ derleme tamam' : '✗ 3 hata', ex + 5 * u, ey + eh - 5.5 * u);
  if (eski) { c.fillStyle = '#ffffff14'; c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex + ew * .55, ey); c.lineTo(ex, ey + eh * .7); c.fill(); }
  if (crt) { c.fillStyle = '#7a7262'; c.fillRect(m.x + m.w - 22 * u, m.y + m.h - 9 * u, 12 * u, 3 * u); c.fillStyle = '#3cff7a'; c.fillRect(m.x + 10 * u, m.y + m.h - 9 * u, 4 * u, 3 * u); }
}
