/** Drone teslimatı: kargo noktasından paketi al, yanıp sönen çatıya yavaşça in.
 *  Ok tuşları ya da WASD; telefonda ekrandaki tuşlar. Martılara ve rüzgâra dikkat, batarya biter. */
import { oyunAc, type Kabuk, type Oyun } from './kabuk';
import { mix, rnd, geceOrani } from '../scene/kiyi';
import { sahne } from '../scene/sahne';

interface Bina { x: number; w: number; h: number; renk: number }
interface Marti { x: number; y: number; v: number; faz: number }
interface Kivilcim { x: number; y: number; vx: number; vy: number; o: number }

let k: Kabuk;
let binalar: Bina[] = [], martilar: Marti[] = [], kiv: Kivilcim[] = [];
let x = 0, y = 0, vx = 0, vy = 0, s = 1, pil = 100, can = 3, puan = 0, teslim = 0;
let tasiyor = true, hedef = 1, konan = -1, t = 0, alis = 0, ruzgar = 0, ruzgarSure = 0, sonrakiRuzgar = 8, bekle = 0;
const bas = { yukari: false, asagi: false, sol: false, sag: false };
const UST = 56;

const cati = (b: Bina) => k.H - b.h;

function kur() {
  binalar = []; let bx = 8;
  while (bx < k.W - 40) {
    const w = (70 + rnd(bx * .37) * 60) * Math.max(.7, Math.min(1.2, k.W / 1200));
    binalar.push({ x: bx, w: Math.min(w, k.W - 8 - bx), h: k.H * (.14 + rnd(bx * .91) * .34), renk: binalar.length % 4 });
    bx += w + 14 + rnd(bx) * 26;
  }
  binalar[0].h = k.H * .22;
  martilar = [];
}

function dogus() {
  const b = binalar[0];
  s = Math.max(.7, Math.min(1.1, k.W / 1200));
  x = b.x + b.w / 2; y = cati(b) - 10 * s; vx = vy = 0; konan = 0; pil = Math.max(pil, 40);
}

function yeniHedef() {
  let i = hedef;
  while (i === hedef || i === 0) i = 1 + Math.floor(Math.random() * (binalar.length - 1));
  hedef = i; alis = t;
}

function carp() {
  for (let i = 0; i < 24; i++) kiv.push({ x, y, vx: (Math.random() - .5) * 300, vy: (Math.random() - .8) * 300, o: 1 });
  can--; k.ses(110, .4, 'sawtooth'); bekle = 1.2; konan = -2;
  if (can <= 0) k.bitir('Drone düştü', `${teslim} paket teslim ettin.`, puan);
  else k.duyur('Çarptın! Kargo noktasından yeniden kalkıyorsun.');
}

function hudYaz() { k.hud(`Puan ${puan} · Teslim ${teslim} · Can ${'♥'.repeat(Math.max(0, can))} · Pil %${Math.round(pil)}`); }

const oyun: Oyun = {
  ad: 'Drone teslimatı', rekorAdi: 'dron',
  dokun: [['←', 'ArrowLeft'], ['↑', 'ArrowUp'], ['↓', 'ArrowDown'], ['→', 'ArrowRight']],
  baslat(kk) {
    k = kk; kur(); pil = 100; can = 3; puan = 0; teslim = 0; t = 0; tasiyor = true; kiv = []; ruzgar = 0; sonrakiRuzgar = 8;
    hedef = 0; dogus(); yeniHedef(); hudYaz();
    k.duyur('Paket sende. Yanıp sönen çatıya yavaşça in. Ok tuşları ya da WASD.', 4);
  },
  tus(tu, b) {
    const m: Record<string, keyof typeof bas> = { ArrowUp: 'yukari', w: 'yukari', W: 'yukari', ' ': 'yukari', ArrowDown: 'asagi', s: 'asagi', S: 'asagi', ArrowLeft: 'sol', a: 'sol', A: 'sol', ArrowRight: 'sag', d: 'sag', D: 'sag' };
    if (m[tu]) bas[m[tu]] = b;
  },
  adim(dt) {
    t += dt; hudYaz();
    for (const p of kiv) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 500 * dt; p.o -= dt * .8; }
    kiv = kiv.filter(p => p.o > 0);
    if (bekle > 0) { bekle -= dt; if (bekle <= 0 && can > 0) dogus(); return; }
    /* rüzgâr */
    sonrakiRuzgar -= dt;
    if (sonrakiRuzgar <= 0) { ruzgar = (Math.random() < .5 ? -1 : 1) * (90 + Math.min(teslim, 8) * 15); ruzgarSure = 3; sonrakiRuzgar = 9 + Math.random() * 5; k.duyur('Rüzgâr ' + (ruzgar < 0 ? '←' : '→'), 2.5); }
    if (ruzgarSure > 0) ruzgarSure -= dt; else ruzgar = 0;
    /* martılar: teslimat arttıkça çoğalır */
    while (martilar.length < Math.min(1 + Math.floor(teslim / 2), 6)) { const sag = Math.random() < .5; martilar.push({ x: sag ? k.W + 30 : -30, y: UST + 40 + Math.random() * k.H * .45, v: (sag ? -1 : 1) * (60 + Math.random() * 60 + teslim * 6), faz: Math.random() * 6 }); }
    for (const m of martilar) { m.x += m.v * dt; m.faz += dt * 8; if (m.x < -60 || m.x > k.W + 60) { m.v *= -1; m.y = UST + 40 + Math.random() * k.H * .45; } }
    /* uçuş */
    const itki = bas.yukari && pil > 0;
    if (konan >= 0) {
       
      if (konan === 0) { pil = Math.min(100, pil + 30 * dt); if (!tasiyor) { tasiyor = true; yeniHedef(); k.duyur('Yeni paket alındı.'); k.ses(520, .1); } }
      if (itki) { konan = -1; vy = -60; } else return;
    }
    vx += ((bas.sag ? 520 : 0) - (bas.sol ? 520 : 0) + ruzgar) * dt;
    vy += (430 - (itki ? 980 : 0) + (bas.asagi ? 300 : 0)) * dt;
    vx *= 1 - .9 * dt; vy *= 1 - .4 * dt;
    pil = Math.max(0, pil - (itki ? 5 : 1.2) * dt - (bas.sol || bas.sag ? 1.2 : 0) * dt);
    if (pil === 0 && itki) k.duyur('Pil bitti!');
    x += vx * dt; y += vy * dt;
    if (y < UST + 20) { y = UST + 20; vy = Math.max(0, vy); }
    if (x < 20) { x = 20; vx = 0; } if (x > k.W - 20) { x = k.W - 20; vx = 0; }
    const yar = 22 * s, alt = y + 10 * s;
    if (alt >= k.H - 4) return carp();
    for (const m of martilar) if (Math.abs(m.x - x) < yar + 10 && Math.abs(m.y - y) < 14 * s + 6) { k.duyur('Martıya çarptın!'); return carp(); }
    for (let i = 0; i < binalar.length; i++) {
      const b = binalar[i], r = cati(b);
      if (x + yar < b.x || x - yar > b.x + b.w || alt < r) continue;
      /* çatıya yukarıdan ve yavaş gelirse konar */
      if (alt - vy * dt <= r + 2 && vy >= 0 && x > b.x - 4 && x < b.x + b.w + 4) {
        if (vy < 200 && Math.abs(vx) < 170) {
          y = r - 10 * s; vy = 0; vx = 0; konan = i; k.ses(330, .08);
          if (i === hedef && tasiyor) {
            const kazanc = 100 + Math.round(Math.abs(binalar[hedef].x - binalar[0].x) / 10) + Math.max(0, Math.round((25 - (t - alis)) * 4));
            puan += kazanc; teslim++; tasiyor = false; k.ses(660, .15); k.ses(880, .2);
            k.duyur(`Teslim edildi! +${kazanc}. Yeni paket için kargo noktasına dön.`, 3);
            hedef = 0;
          }
          return;
        }
        k.duyur('Çok hızlı indin!'); return carp();
      }
      return carp();
    }
  },
  ciz() {
    const c = k.c, W = k.W, H = k.H, n = geceOrani(sahne.hour), mt = (a: string, b: string) => mix(a, b, n);
    let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mt('5d9fd6', '0a1240')); g.addColorStop(1, mt('cdeefb', '26357a'));
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    /* uzakta Toroslar ve deniz */
    c.fillStyle = mt('8fb0d6', '2a3570'); c.beginPath(); c.moveTo(0, H);
    for (let i = 0; i <= W; i += 20) c.lineTo(i, H * .55 - Math.sin(i * .006) * H * .08 - Math.sin(i * .017) * H * .03);
    c.lineTo(W, H); c.fill();
    c.fillStyle = mt('2a7fb0', '12205a'); c.fillRect(0, H * .72, W, H * .28);
    /* binalar */
    binalar.forEach((b, i) => {
      const r = cati(b);
      c.fillStyle = mt(['f4efe6', 'f0d9c0', 'dfe8ee', 'e8dcc8'][b.renk], ['18204e', '1c2557', '141b45', '1a2352'][b.renk]); c.fillRect(b.x, r, b.w, b.h);
      for (let yy = r + 14; yy < H - 10; yy += 18) for (let xx = b.x + 8; xx < b.x + b.w - 10; xx += 16) { c.fillStyle = n > .3 && rnd(xx * 3 + yy) > .5 ? '#ffd67a' : mt('9db4c8', '27316a'); c.fillRect(xx, yy, 7, 9); }
      if (i === 0) { c.fillStyle = '#22a08a'; c.fillRect(b.x, r - 5, b.w, 5); lev(c, b.x + b.w / 2, r - 18, 'KARGO', '#22a08a'); }
      else if (i === hedef && tasiyor) {
        const yan = Math.sin(t * 8) > 0; c.fillStyle = yan ? '#ffd84d' : '#e9a23b'; c.fillRect(b.x, r - 5, b.w, 5);
        c.strokeStyle = '#ffd84d'; c.lineWidth = 2; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(b.x + b.w / 2, r - 30); c.lineTo(b.x + b.w / 2, UST + 10); c.stroke(); c.setLineDash([]);
        lev(c, b.x + b.w / 2, r - 22, 'TESLİMAT', '#d98f2b');
      }
    });
    /* martılar */
    c.strokeStyle = mt('ffffff', 'cfd6f5'); c.lineWidth = 3; c.lineCap = 'round';
    for (const m of martilar) { const kanat = Math.sin(m.faz) * 6; c.beginPath(); c.moveTo(m.x - 14, m.y - kanat); c.quadraticCurveTo(m.x - 6, m.y - 8, m.x, m.y); c.quadraticCurveTo(m.x + 6, m.y - 8, m.x + 14, m.y - kanat); c.stroke(); }
    /* rüzgâr çizgileri */
    if (ruzgar) { c.strokeStyle = '#ffffff55'; c.lineWidth = 2; for (let i = 0; i < 14; i++) { const yy = UST + 30 + rnd(i) * H * .6, xx = ((t * ruzgar * 3 + rnd(i + 9) * W) % W + W) % W; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + Math.sign(ruzgar) * 40, yy); c.stroke(); } }
    /* drone */
    if (bekle <= 0) {
      c.save(); c.translate(x, y); c.rotate(Math.max(-.35, Math.min(.35, vx / 600))); c.scale(s, s);
      if (tasiyor) { c.strokeStyle = '#26344f'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, 8); c.lineTo(0, 20); c.stroke(); c.fillStyle = '#c69c6d'; c.fillRect(-9, 20, 18, 14); c.fillStyle = '#8a5a35'; c.fillRect(-9, 25, 18, 3); }
      c.strokeStyle = '#26344f'; c.lineWidth = 4; c.beginPath(); c.moveTo(-28, -6); c.lineTo(28, -6); c.stroke();
      c.fillStyle = '#e2473f'; c.beginPath(); c.ellipse(0, 0, 16, 9, 0, 0, 7); c.fill();
      c.fillStyle = '#14213d'; c.beginPath(); c.arc(0, 4, 4, 0, 7); c.fill();
      for (const px of [-28, 28]) { c.fillStyle = '#ffffff99'; c.beginPath(); c.ellipse(px, -10, 16 * Math.abs(Math.cos(t * 30)) + 3, 2.5, 0, 0, 7); c.fill(); }
      c.restore();
    }
    for (const p of kiv) { c.globalAlpha = Math.max(0, p.o); c.fillStyle = '#ffb347'; c.fillRect(p.x, p.y, 4, 4); }
    c.globalAlpha = 1;
    /* pil çubuğu */
    c.fillStyle = '#0a1a4ab0'; c.fillRect(12, UST + 12, 104, 14);
    c.fillStyle = pil > 30 ? '#3ccf7a' : '#e2473f'; c.fillRect(14, UST + 14, pil, 10);
  },
};

function lev(c: CanvasRenderingContext2D, x: number, y: number, t: string, renk: string) {
  c.font = '700 11px system-ui, sans-serif'; const w = c.measureText(t).width + 12;
  c.fillStyle = renk; c.beginPath(); c.roundRect(x - w / 2, y - 9, w, 18, 4); c.fill();
  c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y);
}

export const ac = () => oyunAc(oyun);
