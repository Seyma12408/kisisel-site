/** Yeni oyunların ortak kabuğu: tam ekran, üst çubuk, Çık, Escape, ses, en iyi skor, bitiş kartı.
 *  Her oyun yalnızca kendi kurallarını yazar. */
import './oyun.css';
import { root } from '../core/dom';

export interface Kabuk {
  el: HTMLElement; cv: HTMLCanvasElement; c: CanvasRenderingContext2D; alan: HTMLElement;
  W: number; H: number;
  /** Üst çubuktaki skor yazısı */
  hud(t: string): void;
  /** Ortada kısa duyuru */
  duyur(t: string, sn?: number): void;
  ses(f: number, d?: number, tip?: OscillatorType): void;
  bitir(baslik: string, metin: string, puan: number): void;
  /** Oyun sürüyor mu (bitiş kartı açık değil) */
  oynuyor: boolean;
}

export interface Oyun {
  ad: string;
  /** localStorage anahtarı */
  rekorAdi: string;
  /** Canvas yerine DOM kullanan oyunlar için */
  dom?: boolean;
  /** Dokunmatik ekranda gösterilecek tuşlar: [etiket, tuş adı] */
  dokun?: [string, string][];
  baslat(k: Kabuk): void;
  adim?(dt: number): void;
  ciz?(): void;
  tus?(tus: string, basili: boolean): void;
  isaret?(x: number, y: number, tip: 'down' | 'move' | 'up'): void;
}

export const rekor = (ad: string) => { try { return +(localStorage.getItem(ad) || 0); } catch { return 0; } };
const rekorYaz = (ad: string, p: number) => { try { if (p > rekor(ad)) { localStorage.setItem(ad, String(p)); return true; } } catch { /* gizli sekme */ } return false; };

let sesAcik = false, ac: AudioContext | undefined;

export function oyunAc(o: Oyun) {
  if (document.querySelector('.oyun')) return;
  const onceki = document.activeElement as HTMLElement | null;
  const el = document.createElement('div');
  el.className = 'oyun'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', o.ad);
  el.innerHTML = `<canvas aria-hidden="true"></canvas><div class="oalan"></div>
    <div class="oust"><b></b><span class="ohud" aria-live="polite"></span><button class="oses">${sesAcik ? 'Sesi kapat' : 'Sesi aç'}</button><button class="ocik">Çık</button></div>
    <div class="oduyuru" aria-live="polite"></div>
    ${o.dokun ? `<div class="odokun">${o.dokun.map(([e, t]) => `<button data-tus="${t}" aria-label="${t}">${e}</button>`).join('')}</div>` : ''}
    <div class="oson" hidden><h2></h2><p></p><div class="row"><button class="btn otekrar">Tekrar oyna</button><button class="btn alt ocik2">Çık</button></div></div>`;
  el.querySelector('b')!.textContent = o.ad;
  document.body.append(el); document.body.dataset.oyun = '1';
  const cv = el.querySelector('canvas')!, c = cv.getContext('2d')!, alan = el.querySelector<HTMLElement>('.oalan')!;
  if (o.dom) cv.hidden = true; else alan.hidden = true;
  let duyuruZaman = 0;
  const k: Kabuk = {
    el, cv, c, alan, W: 0, H: 0, oynuyor: true,
    hud: t => { el.querySelector('.ohud')!.textContent = t; },
    duyur: (t, sn = 2) => { const d = el.querySelector<HTMLElement>('.oduyuru')!; d.textContent = t; d.classList.add('gor'); clearTimeout(duyuruZaman); duyuruZaman = window.setTimeout(() => d.classList.remove('gor'), sn * 1000); },
    ses: (f, d = .12, tip = 'triangle') => {
      if (!sesAcik) return;
      try {
        ac ??= new AudioContext(); const os = ac.createOscillator(), g = ac.createGain();
        os.type = tip; os.frequency.value = f; g.gain.setValueAtTime(.14, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + d);
        os.connect(g).connect(ac.destination); os.start(); os.stop(ac.currentTime + d);
      } catch { /* ses yoksa sessiz */ }
    },
    bitir: (baslik, metin, puan) => {
      k.oynuyor = false;
      const yeni = rekorYaz(o.rekorAdi, puan), son = el.querySelector<HTMLElement>('.oson')!;
      son.querySelector('h2')!.textContent = baslik;
      son.querySelector('p')!.textContent = `${metin} Puan: ${puan}. ${yeni ? 'Yeni rekor!' : 'En iyi: ' + rekor(o.rekorAdi) + '.'}`;
      son.hidden = false; son.querySelector<HTMLElement>('.otekrar')!.focus();
    },
  };
  const boyut = () => {
    const s = root.dataset.era === '1995' ? .5 : Math.min(devicePixelRatio || 1, 1.75);
    k.W = innerWidth; k.H = innerHeight; cv.width = Math.ceil(k.W * s); cv.height = Math.ceil(k.H * s); c.setTransform(s, 0, 0, s, 0, 0);
  };
  const basla = () => { el.querySelector<HTMLElement>('.oson')!.hidden = true; k.oynuyor = true; o.baslat(k); };
  boyut(); basla();

  /* klavye: Escape kapatır, diğer tuşlar oyuna */
  const tus = (e: KeyboardEvent, b: boolean) => {
    if (e.key === 'Escape') { if (b) { e.stopImmediatePropagation(); kapat(); } return; }
    if ((e.target as HTMLElement).closest?.('button') && (e.key === 'Enter' || e.key === ' ')) return;
    if (!k.oynuyor) return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    o.tus?.(e.key, b);
  };
  const tb = (e: KeyboardEvent) => tus(e, true), tk = (e: KeyboardEvent) => tus(e, false);
  document.addEventListener('keydown', tb, true); document.addEventListener('keyup', tk, true);
  /* dokunmatik tuşlar: basılı tutulur */
  el.querySelectorAll<HTMLElement>('[data-tus]').forEach(b => {
    const t = b.dataset.tus!;
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); o.tus?.(t, true); });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, () => o.tus?.(t, false));
  });
  const yer = (e: PointerEvent) => { const r = (o.dom ? alan : cv).getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] as const; };
  if (!o.dom) {
    cv.addEventListener('pointerdown', e => { if (k.oynuyor) o.isaret?.(...yer(e), 'down'); });
    cv.addEventListener('pointermove', e => { if (k.oynuyor) o.isaret?.(...yer(e), 'move'); });
    cv.addEventListener('pointerup', e => { if (k.oynuyor) o.isaret?.(...yer(e), 'up'); });
  }
  el.querySelector('.oses')!.addEventListener('click', e => { sesAcik = !sesAcik; (e.target as HTMLElement).textContent = sesAcik ? 'Sesi kapat' : 'Sesi aç'; });
  el.querySelector('.otekrar')!.addEventListener('click', basla);
  el.querySelectorAll('.ocik,.ocik2').forEach(b => b.addEventListener('click', () => kapat()));
  addEventListener('resize', boyut);
  el.querySelector<HTMLElement>('.ocik')!.focus();

  let son = performance.now(), raf = 0;
  const dongu = (n: number) => {
    const dt = Math.min((n - son) / 1000, .05); son = n;
    if (k.oynuyor) o.adim?.(dt);
    o.ciz?.();
    raf = requestAnimationFrame(dongu);
  };
  raf = requestAnimationFrame(dongu);

  function kapat() {
    cancelAnimationFrame(raf); removeEventListener('resize', boyut);
    document.removeEventListener('keydown', tb, true); document.removeEventListener('keyup', tk, true);
    el.remove(); delete document.body.dataset.oyun; onceki?.focus?.();
  }
}
