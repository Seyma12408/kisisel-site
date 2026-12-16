import { $, still } from '../core/dom';
import { yerlesim, odaCiz, type Yer, type OdaSonuc } from './oda';
import { durum, ayar, ilerlet, seymayaTikla, patronaTikla, kahveIste } from './senaryo';
import { PATRON_ADI } from '../data/replikler';

/** Arka plan: Şeyma'nın odası. Pencereden Mersin sahili görünür, saat değiştikçe gün döner. */

export { mix, rnd } from './kiyi';

const cv = $<HTMLCanvasElement>('#sky');
const c = cv.getContext('2d')!;
const balonKutusu = $('#balonlar');
let W = 0, H = 0, S = 1, Y: Yer;
let son: OdaSonuc | null = null;

/** Paylaşılan sahne durumu: saat ve elle mi ayarlandığı */
export const sahne = { hour: 0, manual: false };

/** Alttaki şeridin (saat çubuğu, telefonda simgeler de) üst kenarı */
export function altSerit() {
  const b = $('.bar').getBoundingClientRect().top, i = $('#icons').getBoundingClientRect().top;
  return i > innerHeight * .5 ? Math.min(b, i) : b;
}

export function size() {
  S = Math.min(devicePixelRatio || 1, 1.5);
  W = innerWidth; H = innerHeight;
  cv.width = Math.ceil(W * S); cv.height = Math.ceil(H * S);
  /* başlık yazısının sağ ucu ve düğmenin altı: pencere bunlarla çakışmasın */
  const aralik = document.createRange(); aralik.selectNodeContents($('header h1'));
  const yazi = aralik.getBoundingClientRect(), p = $('header p').getBoundingClientRect();
  aralik.selectNodeContents($('header p'));
  const sag = Math.max(yazi.right, aralik.getBoundingClientRect().right);
  /* telefonda simgeler alttaki şeride, yan telefonda sol sütuna iner: sahne bunların arasına sığar */
  const ik = $('#icons').getBoundingClientRect();
  Y = yerlesim(W, H, {
    sag: sag || W * .5, alt: $('#hb').getBoundingClientRect().bottom || p.bottom || H * .3,
    taban: altSerit(), sol: ik.top < H * .5 ? ik.right : 0,
  });
  ayar.mola = !!Y.perde;
}

export function draw(ms: number) {
  c.setTransform(S, 0, 0, S, 0, 0);
  son = odaCiz(c, Y, durum, ms, sahne.hour, 'Onest, system-ui, sans-serif');
  balonlariYerlestir();
}

/* Konuşma balonları: canvas yerine DOM, böylece yazı her ekranda keskin kalır */
const balonEl = new Map<string, HTMLElement>();
function balonlariYerlestir() {
  const gorulen = new Set<string>();
  for (const b of durum.balon) {
    const bas = b.kim === 'seyma' ? son?.seymaBas : son?.patronBas;
    if (!bas) continue;
    const anahtar = b.kim + b.metin;
    gorulen.add(anahtar);
    let el = balonEl.get(anahtar);
    if (!el) {
      for (const [k, e] of balonEl) if (k.startsWith(b.kim)) { e.remove(); balonEl.delete(k); }
      el = document.createElement('div');
      el.className = 'balon ' + b.kim;
      el.innerHTML = (b.kim === 'patron' ? `<b>${PATRON_ADI}</b>` : '') + '<span></span>';
      el.querySelector('span')!.textContent = b.metin;
      balonKutusu.append(el); balonEl.set(anahtar, el);
    }
    const w = el.offsetWidth, h = el.offsetHeight;
    const x = Math.max(6, Math.min(W - w - 6, bas[0] - w / 2)), y = Math.max(6, bas[1] - h - 12);
    el.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
    el.style.setProperty('--kuyruk', Math.round(Math.max(14, Math.min(w - 14, bas[0] - x))) + 'px');
  }
  for (const [k, e] of balonEl) if (!gorulen.has(k)) { e.remove(); balonEl.delete(k); }
}

/* Tıklanabilir yerler */
type Hedef = 'dron' | 'gemi' | 'seyma' | 'patron' | 'ekran' | 'kupa' | null;
const icinde = (x: number, y: number, r: { x: number; y: number; w: number; h: number } | null) => !!r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
function hedef(e: MouseEvent): Hedef {
  if (!son) return null;
  const x = e.clientX, y = e.clientY, o = son.olcek;
  if (icinde(x, y, son.patronKutu)) return 'patron';
  if (icinde(x, y, son.perde)) return 'gemi';
  if (icinde(x, y, son.cam)) {
    if (Math.hypot(x - son.dron[0], y - son.dron[1]) < 60 * o) return 'dron';
    if (Math.abs(x - son.gemi[0]) < 100 * o && y > son.gemi[1] - 50 * o && y < son.gemi[1] + 14 * o) return 'gemi';
  }
  if (icinde(x, y, Y.mon)) return 'ekran';
  if (Math.abs(x - Y.kupa[0]) < 16 * Y.u && y > Y.kupa[1] - 30 * Y.u && y < Y.kupa[1] + 4) return 'kupa';
  if (icinde(x, y, son.seymaKutu)) return 'seyma';
  return null;
}

export function setHour(h: number) {
  sahne.hour = Math.min(h, 23.99);
  const mins = Math.floor(sahne.hour * 60);
  $('#clock').textContent = String(Math.floor(mins / 60)).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0');
  const hr = sahne.hour;
  $('#hello').textContent = hr < 5 || hr >= 22 ? 'İyi geceler' : hr < 12 ? 'Günaydın' : hr < 18 ? 'İyi günler' : 'İyi akşamlar';
  if (still.matches) draw(0);
}

export function live() {
  if (sahne.manual) return;
  const d = new Date(), h = d.getHours() + d.getMinutes() / 60;
  $<HTMLInputElement>('#hour').value = String(h); setHour(h);
}

/** Sahneyi başlatır. Tıklamalar için dışarıdan işlevler alır. */
export function sahneBaslat(on: { dron(): void; gemi(): void; ekran(): void; durdur(): boolean }) {
  cv.addEventListener('pointermove', e => cv.style.cursor = hedef(e) ? 'pointer' : '');
  cv.addEventListener('click', e => {
    const h = hedef(e);
    if (h === 'dron') on.dron();
    else if (h === 'gemi') on.gemi();
    else if (h === 'ekran') on.ekran();
    else if (h === 'seyma') seymayaTikla();
    else if (h === 'patron') patronaTikla();
    else if (h === 'kupa') kahveIste();
    if (h && still.matches) draw(0);
  });
  $<HTMLInputElement>('#hour').addEventListener('input', e => { sahne.manual = true; setHour(+(e.target as HTMLInputElement).value); });
  $('#now').addEventListener('click', () => { sahne.manual = false; live(); });
  addEventListener('resize', () => { size(); draw(performance.now()); });
  size(); live(); draw(0); setInterval(live, 20000);
  /* yazı tipi inince başlığın genişliği değişir, yerleşimi yenile */
  document.fonts?.ready.then(() => { size(); draw(performance.now()); });
  /* yazı tipi geç gelirse ya da metin satıra sığmazsa başlık büyür: o zaman da yenile */
  let ilk = true;
  new ResizeObserver(() => { if (ilk) { ilk = false; return; } size(); draw(performance.now()); }).observe($('header'));
  let last = 0;
  const loop = (n: number) => {
    if (!still.matches && n - last > 30 && !on.durdur()) { ilerlet(last ? (n - last) / 1000 : 0); last = n; draw(n); }
    else if (n - last > 200) last = 0;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
