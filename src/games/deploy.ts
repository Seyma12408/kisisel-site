/** Deploy gecesi: yayın hattı dolarken hata böcekleri sunucuya yürür. Tıkla ya da dokun, ez.
 *  Klavye: oklarla nişangâhı gezdir, boşlukla ez. Kahve fincanı böcekleri yavaşlatır. */
import { oyunAc, type Kabuk, type Oyun } from './kabuk';

type Tur = 'bug' | 'null' | 'race' | 'merge' | 'kucuk';
interface Bocek { x: number; y: number; can: number; tur: Tur; hiz: number; faz: number; ol: number }
interface Yazi { x: number; y: number; t: string; o: number; renk: string }

const TURLER: Record<Tur, { can: number; hiz: number; ad: string; renk: string; r: number }> = {
  bug: { can: 1, hiz: 46, ad: 'Bug', renk: '#e2473f', r: 16 },
  null: { can: 2, hiz: 36, ad: 'NullReference', renk: '#7a4fd0', r: 19 },
  race: { can: 1, hiz: 96, ad: 'Race condition', renk: '#f2a93b', r: 13 },
  merge: { can: 1, hiz: 40, ad: 'Merge conflict', renk: '#2c86cf', r: 18 },
  kucuk: { can: 1, hiz: 70, ad: '', renk: '#2c86cf', r: 10 },
};

let k: Kabuk, bocekler: Bocek[] = [], yazilar: Yazi[] = [];
let ilerleme = 0, can = 3, puan = 0, ezilen = 0, t = 0, dogum = 0, yavas = 0, kizar = 0, seri = 0;
let kahve: { x: number; y: number; sure: number } | null = null, sonrakiKahve = 12, patronDedi = false;
let nx = 0, ny = 0; const ok = { u: false, d: false, l: false, r: false };
const SURE = 55;
const merkez = () => [k.W / 2, 56 + (k.H - 56) / 2 + 20] as const;
const AS = ['Build', 'Test', 'Deploy', 'Yayında'];

function dogur() {
  const [mx, my] = merkez(), a = Math.random() * Math.PI * 2, r = Math.hypot(k.W, k.H) / 2 + 30;
  const p = ilerleme, z = Math.random();
  const tur: Tur = p > .25 && z < .2 ? 'race' : p > .15 && z < .4 ? 'null' : p > .4 && z < .55 ? 'merge' : 'bug';
  bocekler.push({ x: mx + Math.cos(a) * r, y: Math.max(90, my + Math.sin(a) * r), can: TURLER[tur].can, tur, hiz: TURLER[tur].hiz * (1 + p * .8), faz: Math.random() * 6, ol: 0 });
}

function vur(x: number, y: number) {
  if (kahve && Math.hypot(x - kahve.x, y - kahve.y) < 30) { yavas = 5; kahve = null; k.duyur('Kahve içildi: böcekler 5 saniye yavaş.'); k.ses(700, .2); return; }
  let en: Bocek | null = null, d = 1e9;
  for (const b of bocekler) { if (b.ol) continue; const dd = Math.hypot(b.x - x, b.y - y); if (dd < TURLER[b.tur].r + 18 && dd < d) { d = dd; en = b; } }
  if (!en) { seri = 0; return; }
  en.can--; k.ses(220 + Math.random() * 80, .06, 'square');
  if (en.can > 0) { yazilar.push({ x: en.x, y: en.y - 20, t: 'bir daha!', o: 1, renk: '#fff' }); return; }
  en.ol = .01; ezilen++; seri++;
  const p = 10 + (en.tur === 'null' ? 10 : en.tur === 'race' ? 15 : 0) + Math.min(seri, 10);
  puan += p; yazilar.push({ x: en.x, y: en.y - 18, t: '+' + p, o: 1, renk: '#ffd84d' });
  if (en.tur === 'merge') for (const s of [-1, 1]) bocekler.push({ x: en.x + s * 16, y: en.y, can: 1, tur: 'kucuk', hiz: TURLER.kucuk.hiz, faz: Math.random() * 6, ol: 0 });
}

const oyun: Oyun = {
  ad: 'Deploy gecesi', rekorAdi: 'deploy',
  baslat(kk) {
    k = kk; bocekler = []; yazilar = []; ilerleme = 0; can = 3; puan = 0; ezilen = 0; t = 0; dogum = 1; yavas = 0; kahve = null; sonrakiKahve = 12; patronDedi = false; seri = 0;
    [nx, ny] = merkez(); ny -= 80;
    k.duyur('Yayın gecesi. Böcekler sunucuya varmadan ez. Tıkla, dokun ya da ok tuşları ve boşluk.', 4);
  },
  isaret(x, y, tip) { nx = x; ny = y; if (tip === 'down') vur(x, y); },
  tus(t, b) {
    const m: Record<string, keyof typeof ok> = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r' };
    if (m[t]) ok[m[t]] = b;
    if ((t === ' ' || t === 'Enter') && b) vur(nx, ny);
  },
  adim(dt) {
    t += dt; ilerleme = Math.min(1, ilerleme + dt / SURE); yavas = Math.max(0, yavas - dt); kizar = Math.max(0, kizar - dt);
    nx = Math.max(0, Math.min(k.W, nx + ((ok.r ? 1 : 0) - (ok.l ? 1 : 0)) * 420 * dt));
    ny = Math.max(56, Math.min(k.H, ny + ((ok.d ? 1 : 0) - (ok.u ? 1 : 0)) * 420 * dt));
    k.hud(`Puan ${puan} · Ezilen ${ezilen} · Sunucu ${'♥'.repeat(can)} · ${AS[Math.min(3, Math.floor(ilerleme * 4))]} %${Math.floor(ilerleme * 100)}`);
    if (ilerleme > .5 && !patronDedi) { patronDedi = true; k.duyur('Tolgahan Bey: “Sabah demo var, sakın çökmesin!”', 3); }
    dogum -= dt;
    if (dogum <= 0) { dogur(); dogum = Math.max(.32, 1.3 - ilerleme * 1.1) * (.7 + Math.random() * .6); }
    sonrakiKahve -= dt;
    if (sonrakiKahve <= 0 && !kahve) { kahve = { x: 60 + Math.random() * (k.W - 120), y: 120 + Math.random() * (k.H - 200), sure: 4 }; sonrakiKahve = 14 + Math.random() * 6; }
    if (kahve && (kahve.sure -= dt) <= 0) kahve = null;
    const [mx, my] = merkez(), carpan = yavas > 0 ? .35 : 1;
    for (const b of bocekler) {
      if (b.ol) { b.ol += dt * 3; continue; }
      b.faz += dt * 10;
      const a = Math.atan2(my - b.y, mx - b.x) + (b.tur === 'race' ? Math.sin(b.faz * .5) * .9 : Math.sin(b.faz * .3) * .25);
      b.x += Math.cos(a) * b.hiz * carpan * dt; b.y += Math.sin(a) * b.hiz * carpan * dt;
      if (Math.hypot(b.x - mx, b.y - my) < 46) {
        b.ol = 1; can--; kizar = .6; seri = 0; k.ses(90, .35, 'sawtooth');
        k.duyur(`${TURLER[b.tur].ad || 'Bug'} sunucuya ulaştı!`, 1.5);
        if (can <= 0) return k.bitir('Sunucu çöktü', `Yayın %${Math.floor(ilerleme * 100)} noktasında kaldı. ${ezilen} böcek ezdin.`, puan);
      }
    }
    bocekler = bocekler.filter(b => b.ol < 1);
    for (const y of yazilar) { y.y -= 30 * dt; y.o -= dt; }
    yazilar = yazilar.filter(y => y.o > 0);
    if (ilerleme >= 1) { const bonus = can * 100; puan += bonus; k.ses(523, .2); k.ses(784, .3); k.bitir('Yayında!', `Deploy başarılı, sunucu ayakta kaldı (+${bonus}). ${ezilen} böcek ezdin.`, puan); }
  },
  ciz() {
    const c = k.c, W = k.W, H = k.H, [mx, my] = merkez();
    c.fillStyle = '#0b1230'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#16204a'; c.lineWidth = 1;
    for (let x = 0; x < W; x += 40) { c.beginPath(); c.moveTo(x, 56); c.lineTo(x, H); c.stroke(); }
    for (let y = 56; y < H; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    /* yayın hattı */
    const bw = Math.min(W - 40, 520), bx = (W - bw) / 2, by = 72;
    c.fillStyle = '#1d2a5a'; c.beginPath(); c.roundRect(bx, by, bw, 26, 13); c.fill();
    c.fillStyle = '#3ccf7a'; c.beginPath(); c.roundRect(bx, by, Math.max(26, bw * ilerleme), 26, 13); c.fill();
    c.font = '700 12px system-ui, sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'center';
    AS.forEach((a, i) => { c.fillStyle = ilerleme * 4 > i ? '#0b1230' : '#9fb0e0'; c.fillText(a, bx + bw * (i + .5) / 4, by + 13); });
    /* sunucu */
    c.save(); c.translate(mx, my);
    if (kizar > 0) c.translate((Math.random() - .5) * 8, 0);
    const g = c.createRadialGradient(0, 0, 10, 0, 0, 120); g.addColorStop(0, kizar > 0 ? '#ff5a5a40' : '#3ccf7a26'); g.addColorStop(1, '#0000'); c.fillStyle = g; c.fillRect(-120, -120, 240, 240);
    c.fillStyle = '#2b3446'; c.beginPath(); c.roundRect(-34, -48, 68, 96, 6); c.fill();
    for (let i = 0; i < 4; i++) {
      c.fillStyle = '#1a2030'; c.fillRect(-28, -42 + i * 22, 56, 18);
      c.fillStyle = (Math.sin(t * 6 + i * 2) > 0) ? '#3ccf7a' : '#1e6b42'; c.fillRect(-24, -36 + i * 22, 5, 5);
      c.fillStyle = i < 3 - can + 1 && can < 3 ? '#e2473f' : '#3ba0ff'; c.fillRect(-14, -36 + i * 22, 5, 5);
    }
    c.restore();
    /* kahve */
    if (kahve) {
      c.save(); c.translate(kahve.x, kahve.y); c.scale(1 + Math.sin(t * 6) * .06, 1 + Math.sin(t * 6) * .06);
      c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-12, -14, 24, 26, 3); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(14, -1, 7, -1.4, 1.4); c.stroke();
      c.fillStyle = '#c9603a'; c.fillRect(-12, -6, 24, 7); c.restore();
    }
    /* böcekler */
    for (const b of bocekler) {
      const T = TURLER[b.tur], r = T.r;
      c.save(); c.translate(b.x, b.y); c.rotate(Math.atan2(my - b.y, mx - b.x) + Math.PI / 2);
      if (b.ol) { c.globalAlpha = 1 - b.ol; c.scale(1 + b.ol, .3); }
      c.strokeStyle = '#0b1230'; c.lineWidth = 2.5;
      for (const s of [-1, 1]) for (const yy of [-r * .4, 0, r * .4]) { const ay = Math.sin(b.faz + yy) * 3; c.beginPath(); c.moveTo(s * r * .5, yy); c.lineTo(s * r * 1.1, yy + ay - 3); c.stroke(); }
      c.fillStyle = T.renk; c.beginPath(); c.ellipse(0, 0, r * .62, r, 0, 0, 7); c.fill();
      c.fillStyle = '#0b1230'; c.beginPath(); c.arc(0, -r * .9, r * .38, 0, 7); c.fill();
      c.fillRect(-1, -r * .6, 2, r * 1.4);
      if (b.can > 1) { c.fillStyle = '#fff'; c.font = '700 11px system-ui'; c.textAlign = 'center'; c.fillText(String(b.can), 0, r * .3); }
      c.restore();
      if (T.ad && !b.ol) { c.fillStyle = '#ffffffb0'; c.font = '600 10px system-ui'; c.textAlign = 'center'; c.fillText(T.ad, b.x, b.y + r + 12); }
    }
    for (const y of yazilar) { c.globalAlpha = Math.max(0, y.o); c.fillStyle = y.renk; c.font = '800 16px system-ui'; c.textAlign = 'center'; c.fillText(y.t, y.x, y.y); }
    c.globalAlpha = 1;
    if (yavas > 0) { c.fillStyle = '#c9603a'; c.font = '700 13px system-ui'; c.textAlign = 'left'; c.fillText('Kahve etkisi: ' + yavas.toFixed(1) + ' sn', 14, H - 20); }
    /* nişangâh */
    c.strokeStyle = '#ffd84d'; c.lineWidth = 2; c.beginPath(); c.arc(nx, ny, 16, 0, 7); c.moveTo(nx - 24, ny); c.lineTo(nx - 8, ny); c.moveTo(nx + 8, ny); c.lineTo(nx + 24, ny); c.moveTo(nx, ny - 24); c.lineTo(nx, ny - 8); c.moveTo(nx, ny + 8); c.lineTo(nx, ny + 24); c.stroke();
  },
};

export const ac = () => oyunAc(oyun);
