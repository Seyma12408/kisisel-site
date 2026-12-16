import './kule.css';
import { $, root, still } from '../core/dom';
import { mix, rnd } from '../scene/sahne';

/** Konteyner kulesi: vinç sallanır, doğru anda bırakıp kule yaparsın. */

interface Kutu { x: number; i: number }
interface Dusen { x: number; y: number; v: number; vx: number; r: number; i: number }
interface Parca { x: number; y: number; vx: number; vy: number; o: number; c: string }
interface Durum {
  bw: number; bh: number; b: Kutu[]; can: number; puan: number; seri: number; faz: number;
  f: { x: number; y: number; v: number; i: number } | null; par: Parca[]; cam: number; camx: number;
  sal: number; t: number; sars: number; yazi: string; yt: number; bitti: boolean; dus: Dusen[];
}

const K = $('#kule'), kc = $<HTMLCanvasElement>('#kcv'), q = kc.getContext('2d')!;
let GS: Durum, kraf = 0, snd = false, ac: AudioContext | undefined, kprev: HTMLElement | null = null;
const etiket = ['C#', 'Python', 'ASP.NET', 'MongoDB', 'RAG', 'SQL Server', 'ML.NET', 'EF Core', 'Java', 'Yerel LLM', 'LINQ', 'Swagger', 'Git', 'AutoMapper', 'Razor'];
const renk = ['#e2473f', '#f2a93b', '#2c86cf', '#22a08a', '#7a4fd0', '#d9568f', '#4e9a3f', '#e97730'];
const gok: [number, string, string][] = [[0, '3f9be0', 'cdeefb'], [9, '2f7fd0', 'a9d8f5'], [18, '1d4f9f', '7fb4e6'], [27, '131f5c', '4668b8'], [36, '050a26', '1a2560'], [60, '02040f', '0a1030']];
const esik: [number, string][] = [[8, 'Toroslar aşağıda kaldı'], [15, 'Bulutların üstündesin'], [25, 'Gökyüzü kararıyor'], [35, 'Uzaydasın']];

function ses(f: number, d = .12, tip: OscillatorType = 'triangle') {
  if (!snd) return;
  try {
    ac ??= new AudioContext(); const o = ac.createOscillator(), g = ac.createGain();
    o.type = tip; o.frequency.value = f; g.gain.setValueAtTime(.16, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + d);
    o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d);
  } catch { /* ses yoksa sessiz devam */ }
}
const rekor = () => { try { return +(localStorage.getItem('kule') || 0); } catch { return 0; } };

function ksize() { const s = root.dataset.era === '1995' ? .4 : Math.min(devicePixelRatio || 1, 1.75); kc.width = Math.ceil(innerWidth * s); kc.height = Math.ceil(innerHeight * s); q.setTransform(s, 0, 0, s, 0, 0); }
function yeni() { const bw = Math.min(innerWidth * .36, 190); GS = { bw, bh: bw * .43, b: [], can: 3, puan: 0, seri: 0, faz: Math.random() * 6, f: null, par: [], cam: 0, camx: 0, sal: 0, t: 0, sars: 0, yazi: '', yt: 0, bitti: false, dus: [] }; $('#kson').hidden = true; hud(); }
function hud() { $('#kkat').textContent = String(GS.b.length); $('#kpuan').textContent = String(GS.puan); $('#kcan').textContent = 'Hak: ' + GS.can; }

export function oyunAc() {
  if (!K.hidden) return;
  kprev = document.activeElement as HTMLElement | null; K.hidden = false; ksize(); yeni();
  GS.yazi = 'Dokun ya da boşluk tuşuna bas, konteyneri bırak'; GS.yt = 4; $('#kkapat').focus();
  let l = performance.now();
  const dongu = (n: number) => { if (K.hidden) return; kstep(Math.min((n - l) / 1000, .033)); l = n; kdraw(); kraf = requestAnimationFrame(dongu); };
  kraf = requestAnimationFrame(dongu);
}
function oyunKapat() { K.hidden = true; cancelAnimationFrame(kraf); kprev?.focus?.(); }

const sallan = (i: number) => { const n = Math.max(GS.b.length, 1); return GS.sal * Math.sin(GS.t * 1.5) * Math.pow((i + 1) / n, 2); };
const tepe = () => GS.b.length ? GS.b.at(-1)!.x + sallan(GS.b.length - 1) : 0;
function vinc() { const n = GS.b.length, A = Math.min(innerWidth * .36, GS.bw * (1.1 + n * .025)), v = 1.25 + Math.min(n * .035, 1.25); return { A, v, x: GS.camx + A * Math.sin(GS.faz) }; }
function birak() { const g = GS; if (!g || g.bitti || g.f) return; g.f = { x: vinc().x, y: g.cam + Math.min(innerHeight * .47, g.bh * 6.2), v: 0, i: g.b.length }; ses(300, .06); }

function kstep(d: number) {
  const g = GS; g.t += d; g.yt -= d; g.sars *= .88; g.faz += d * vinc().v;
  const hedef = Math.max(0, (g.b.length - 2) * g.bh); g.cam += (hedef - g.cam) * Math.min(1, d * 4); g.camx += ((g.b.length ? g.b.at(-1)!.x : 0) - g.camx) * Math.min(1, d * 3);
  if (g.f) {
    const f = g.f, ust = g.b.length * g.bh; f.v += 2600 * d; f.y -= f.v * d;
    if (f.y <= ust) {
      const dx = f.x - tepe(), a = Math.abs(dx), ilk = !g.b.length;
      if (a < g.bw * (ilk ? .75 : .52)) {
        const tam = a < g.bw * .07;
        if (tam) { g.seri++; g.sal *= .6; g.puan += 10 + 10 * g.seri; g.yazi = g.seri > 1 ? 'Tam isabet, seri ' + g.seri : 'Tam isabet'; g.yt = 1; ses(440 * Math.pow(1.122, Math.min(g.seri * 2, 14)), .25); }
        else { g.seri = 0; g.puan += 10; g.sal = Math.min(g.bw * .5, g.sal + a * .13); ses(170, .1, 'square'); }
        const ox = g.b.length ? g.b.at(-1)!.x : 0; g.b.push({ x: ilk ? f.x * (tam ? 0 : 1) : ox + (tam ? 0 : dx), i: f.i });
        for (let i = 0; i < (tam ? 22 : 9); i++) g.par.push({ x: f.x + (Math.random() - .5) * g.bw, y: ust, vx: (Math.random() - .5) * 340, vy: Math.random() * 240, o: 1, c: tam ? '#ffd84d' : '#fff' });
        const e = esik.find(e => e[0] === g.b.length); if (e) { g.yazi = e[1]; g.yt = 2.6; ses(660, .5); }
      } else { g.dus.push({ x: f.x, y: ust, v: f.v * .3, vx: Math.sign(dx) * 150, r: 0, i: f.i }); g.can--; g.seri = 0; g.sars = still.matches ? 0 : 14; ses(80, .4, 'sawtooth'); g.yazi = g.can ? 'Iskaladın' : ''; g.yt = 1.1; if (!g.can) bitir(); }
      g.f = null; hud();
    }
  }
  for (const p of g.par) { p.x += p.vx * d; p.y += p.vy * d; p.vy -= 600 * d; p.o -= d * 1.5; } g.par = g.par.filter(p => p.o > 0);
  for (const p of g.dus) { p.v += 1500 * d; p.y -= p.v * d; p.x += p.vx * d; p.r += p.vx * .016 * d; } g.dus = g.dus.filter(p => p.y > g.cam - innerHeight);
}

function bitir() {
  const g = GS; g.bitti = true; const r = rekor(), yeniR = g.puan > r;
  if (yeniR) try { localStorage.setItem('kule', String(g.puan)); } catch { /* gizli sekme */ }
  $('#kson h2').textContent = g.b.length + ' kat çıktın'; $('#ksont').textContent = g.puan + ' puan. ' + (yeniR ? 'Yeni rekorun bu.' : 'Rekorun ' + r + ' puan.');
  $('#kson').hidden = false; $('#ktekrar').focus();
}

function kutu(x: number, y: number, i: number, r = 0) {
  const { bw: w, bh: h } = GS; q.save(); q.translate(x, y - h / 2); q.rotate(r);
  q.fillStyle = renk[i % renk.length]; q.fillRect(-w / 2, -h / 2, w, h); q.fillStyle = '#0002'; for (let k = 1; k < 14; k++) q.fillRect(-w / 2 + k * w / 14 - 1.5, -h / 2 + 5, 3, h - 10);
  q.fillStyle = '#ffffff40'; q.fillRect(-w / 2, -h / 2, w, 4); q.fillStyle = '#0004'; q.fillRect(-w / 2, h / 2 - 5, w, 5); q.fillRect(-w / 2, -h / 2, 6, h); q.fillRect(w / 2 - 6, -h / 2, 6, h);
  const s = etiket[i % etiket.length]; q.font = `800 ${Math.min(h * .4, w * 1.35 / s.length)}px ${getComputedStyle(document.body).fontFamily}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#0a1430aa'; q.fillText(s, 1.5, 2.5); q.fillStyle = '#fff'; q.fillText(s, 0, 0); q.restore();
}

function kdraw() {
  const g = GS, w = innerWidth, h = innerHeight, n = g.cam / g.bh; let k = 0; while (k < gok.length - 2 && gok[k + 1][0] <= n) k++;
  const a = gok[k], b = gok[k + 1], m = Math.max(0, Math.min(1, (n - a[0]) / (b[0] - a[0])));
  const gr = q.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, mix(a[1], b[1], m)); gr.addColorStop(1, mix(a[2], b[2], m)); q.fillStyle = gr; q.fillRect(0, 0, w, h);
  const yil = Math.max(0, Math.min(1, (n - 20) / 14)); if (yil) for (let i = 0; i < 140; i++) { q.globalAlpha = yil * (.4 + .5 * Math.abs(Math.sin(g.t + i))); q.fillStyle = '#fff'; const r = 1 + rnd(i + 9) * 2; q.fillRect(rnd(i) * w, (rnd(i + 300) * h + g.cam * .04) % h, r, r); } q.globalAlpha = 1;
  const X = (x: number) => w / 2 + x - g.camx, zemin = h * .84 + g.cam, Y = (y: number) => zemin - y;
  const ay = h * .2 + (g.cam - g.bh * 42) * .35; q.fillStyle = '#e9edf8'; q.beginPath(); q.arc(w * .8, ay, w * .07 + 26, 0, 7); q.fill(); q.fillStyle = '#cdd5ea'; for (const [x, y, r] of [[-20, -12, 9], [14, 8, 13], [-8, 20, 6]]) { q.beginPath(); q.arc(w * .8 + x, ay + y, r, 0, 7); q.fill(); }
  q.save(); if (g.sars > .5) q.translate((Math.random() - .5) * g.sars, (Math.random() - .5) * g.sars);
  const dag = h * .8 + g.cam * .5;
  if (dag < h + h * .5) { q.save(); for (const [amp, f, s, c] of [[.34, 5, 1.2, '#8fb0d6'], [.2, 7, 4, '#5f89b8']] as [number, number, number, string][]) { q.fillStyle = c; q.beginPath(); q.moveTo(0, h + dag); for (let x = 0; x <= w + 8; x += 8) { const u = (x + g.camx * .1) / Math.max(w, 700) * f + s; q.lineTo(x, dag - h * amp * (.5 + .28 * Math.sin(u * 2.1) + .16 * Math.sin(u * 5.3) + .07 * Math.sin(u * 13))); } q.lineTo(w, h + dag); q.fill(); } q.restore(); }
  for (let i = 0; i < 16; i++) { const lv = 4 + i * 1.5, y = Y(lv * g.bh) - h * .1, x = ((rnd(i + 50) * w * 1.5 + g.t * (8 + i % 5 * 4) - g.camx * .4) % (w + 320) + w + 320) % (w + 320) - 160; if (y < -80 || y > h + 80) continue; q.globalAlpha = .8; q.fillStyle = '#fff'; q.beginPath(); for (const [dx, dy, r] of [[0, 0, 26], [32, -13, 34], [70, -4, 28], [102, 4, 18]]) { q.moveTo(x + dx + r, y + dy); q.arc(x + dx, y + dy, r, 0, 7); } q.fill(); } q.globalAlpha = 1;
  q.strokeStyle = '#23395d'; q.lineWidth = 3; for (let i = 0; i < 4; i++) { const y = Y((3 + i * 2) * g.bh) - 60, x = (rnd(i + 80) * w + g.t * (34 + i * 9)) % (w + 80) - 40, c = Math.sin(g.t * 7 + i) * 8; q.beginPath(); q.moveTo(x - 14, y - c); q.quadraticCurveTo(x - 6, y - 8, x, y); q.quadraticCurveTo(x + 6, y - 8, x + 14, y - c); q.stroke(); }
  { const y = Y(31 * g.bh) - 40, x = (g.t * 40) % (w + 200) - 100; q.fillStyle = '#d6dcec'; q.fillRect(x - 11, y - 11, 22, 22); q.fillStyle = '#3d6fd0'; q.fillRect(x - 56, y - 8, 40, 16); q.fillRect(x + 16, y - 8, 40, 16); }
  if (zemin < h + g.bh * 3 + 200) {
    q.fillStyle = '#1c76b3'; q.fillRect(-20, zemin + g.bh * .55, w + 40, h * 2); q.fillStyle = '#ffffff44'; for (let i = 0; i < 26; i++) q.fillRect((rnd(i + 7) * w + Math.sin(g.t + i) * 12), zemin + g.bh * .65 + rnd(i + 90) * h * .22, 26 + rnd(i) * 50, 3);
    const u = g.bw, x = X(0); q.fillStyle = '#b92f39'; q.beginPath(); q.moveTo(x - u * 1.55, zemin); q.lineTo(x + u * 1.75, zemin); q.lineTo(x + u * 1.4, zemin + g.bh * .95); q.lineTo(x - u * 1.35, zemin + g.bh * .95); q.fill(); q.fillStyle = '#fff'; q.fillRect(x - u * 1.45, zemin - g.bh * 1.5, u * .5, g.bh * 1.5); q.fillStyle = '#2d4a6b'; q.fillRect(x - u * 1.38, zemin - g.bh * 1.3, u * .36, g.bh * .3); q.fillStyle = '#fff'; q.fillRect(x - u * 1.46, zemin + g.bh * .2, u * 3.03, 4);
  }
  g.b.forEach((o, i) => { const y = Y(i * g.bh); if (y > -g.bh && y < h + g.bh * 2) kutu(X(o.x + sallan(i)), y, o.i); });
  for (const p of g.dus) kutu(X(p.x), Y(p.y), p.i, p.r);
  if (!g.bitti) {
    const v = vinc(), yy = g.cam + Math.min(h * .47, g.bh * 6.2), cy = Y(yy) - g.bh, bx = X(v.x);
    q.fillStyle = '#f5b82e'; q.fillRect(-20, 64, w + 40, 14); q.fillStyle = '#0003'; for (let i = 0; i < w / 28; i++) q.fillRect(i * 28, 64, 3, 14);
    q.fillStyle = '#33415c'; q.fillRect(bx - 24, 58, 48, 26); q.strokeStyle = '#33415c'; q.lineWidth = 3; q.beginPath(); q.moveTo(bx, 84); q.lineTo(bx, cy - 18);
    if (!g.f) { q.moveTo(bx, cy - 18); q.lineTo(bx - g.bw * .42, cy); q.moveTo(bx, cy - 18); q.lineTo(bx + g.bw * .42, cy); } q.stroke();
    if (!g.f) kutu(bx, Y(yy), g.b.length); else kutu(X(g.f.x), Y(g.f.y), g.f.i);
  }
  for (const p of g.par) { q.globalAlpha = Math.max(0, p.o); q.fillStyle = p.c; q.fillRect(X(p.x) - 3, Y(p.y) - 3, 7, 7); } q.globalAlpha = 1; q.restore();
  if (g.yt > 0 && g.yazi) {
    q.globalAlpha = Math.min(1, g.yt * 2); q.textAlign = 'center'; q.textBaseline = 'middle'; const ff = getComputedStyle(document.body).fontFamily; let fs = Math.min(34, w / 13); q.font = `800 ${fs}px ${ff}`;
    const mw = q.measureText(g.yazi).width; if (mw > w - 48) { fs *= (w - 48) / mw; q.font = `800 ${fs}px ${ff}`; }
    const tw = q.measureText(g.yazi).width + 36; q.fillStyle = '#0a1a4ad0'; q.fillRect(w / 2 - tw / 2, 92, tw, 56); q.fillStyle = '#fff'; q.fillText(g.yazi, w / 2, 120); q.globalAlpha = 1;
  }
}

kc.addEventListener('pointerdown', e => { e.preventDefault(); birak(); });
$('#kkapat').addEventListener('click', oyunKapat); $('#ktekrar').addEventListener('click', () => { yeni(); $('#kkapat').blur(); }); $('#kcik').addEventListener('click', oyunKapat);
$('#kses').addEventListener('click', e => { snd = !snd; (e.target as HTMLElement).textContent = snd ? 'Sesi kapat' : 'Sesi aç'; ses(440, .15); });
document.addEventListener('keydown', e => { if (K.hidden) return; if (e.key === 'Escape') { e.stopImmediatePropagation(); oyunKapat(); } else if ((e.key === ' ' || e.key === 'ArrowDown') && !GS.bitti && !e.repeat) { e.preventDefault(); birak(); } }, true);
/* Boşluk tuşu, odaktaki düğmeye basmasın */
document.addEventListener('keyup', e => { if (!K.hidden && e.key === ' ' && !GS.bitti) e.preventDefault(); }, true);
addEventListener('resize', () => { if (!K.hidden) ksize(); });
