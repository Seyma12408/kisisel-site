import { $ } from '../core/dom';

/** Masaüstündeki bir uygulama. h pencere içeriğini verir; git varsa pencere yerine o çalışır (ör. oyun). */
export interface Uygulama {
  n: string;
  /** Masaüstü simgesi (SVG). Yoksa simge gösterilmez. */
  i?: string;
  h?: () => string;
  git?: () => void;
  /** Pencereye eklenecek sınıf, ör. 'genis' */
  sinif?: string;
  /** Pencere açıldıktan sonra çalışır (olay bağlamak için) */
  acildi?: (w: HTMLElement) => void;
}

export const apps: Record<string, Uygulama> = {};

export const ic = (b: string) => `<svg viewBox="0 0 50 50" aria-hidden="true">${b}</svg>`;

let z = 10, count = 0;
/* alttaki şeridin yüksekliği; telefonda simge şeridi de dahil */
const bar = () => { const b = $('.bar').getBoundingClientRect().top, i = $('#icons').getBoundingClientRect().top; return innerHeight - (i > innerHeight * .5 ? Math.min(b, i) : b); };
const fit = new ResizeObserver(es => { for (const { target } of es) { const w = target as HTMLElement, lim = innerHeight - w.offsetHeight - bar() - 24; if (w.offsetTop > lim) w.style.top = Math.max(8, lim) + 'px'; } });
const front = (w: HTMLElement) => { w.style.zIndex = String(++z); };

export function shut(w: HTMLElement) {
  const id = w.dataset.w; w.remove();
  document.querySelector<HTMLElement>(`[data-open="${id}"]`)?.focus();
}

export function open(id: string, quiet?: boolean) {
  const a = apps[id];
  if (a.git) return a.git();
  let w = document.querySelector<HTMLElement>(`[data-w="${id}"]`);
  if (w) { front(w); w.querySelector<HTMLElement>('.x')!.focus(); return; }
  w = document.createElement('section'); w.className = 'win' + (a.sinif ? ' ' + a.sinif : ''); w.dataset.w = id; w.setAttribute('aria-label', a.n);
  w.innerHTML = `<div class="tit"><h2>${a.n}</h2><button class="x" aria-label="Kapat">×</button></div><div class="in">${a.h!()}</div>`;
  $('#wins').append(w); front(w); fit.observe(w);
  const small = innerWidth <= 640, o = small ? 0 : (count++ % 5) * 28;
  const x = small ? 12 : Math.max(140, innerWidth - w.offsetWidth - 40 - o), y = small ? 16 : Math.max(12, Math.min(innerHeight * .3 + o, innerHeight - w.offsetHeight - 90));
  w.style.left = Math.min(x, innerWidth - w.offsetWidth - 12) + 'px'; w.style.top = y + 'px';
  a.acildi?.(w);
  if (!quiet) (id === 'terminal' ? w.querySelector<HTMLElement>('input')! : w.querySelector<HTMLElement>('.x')!).focus({ preventScroll: true });
}

/** En öndeki pencereyi kapatır. Kapatacak pencere yoksa false döner. */
export function ondekiniKapat() {
  const w = [...document.querySelectorAll<HTMLElement>('.win')].sort((a, b) => +b.style.zIndex - +a.style.zIndex)[0];
  if (!w) return false;
  shut(w); return true;
}

export function simgeleriCiz() {
  $('#icons').innerHTML = Object.entries(apps).filter(a => a[1].i).map(([k, a]) => `<button data-open="${k}">${a.i}<span>${a.n}</span></button>`).join('');
}

/** Sürükleme ve öne getirme */
export function pencereBaslat() {
  let drag: { w: HTMLElement; x: number; y: number } | null = null;
  document.addEventListener('pointerdown', e => {
    const t = e.target as HTMLElement, w = t.closest<HTMLElement>('.win'); if (!w) return;
    front(w);
    if (t.closest('.tit') && !t.closest('.x')) drag = { w, x: e.clientX - w.offsetLeft, y: e.clientY - w.offsetTop };
  });
  document.addEventListener('pointermove', e => {
    if (!drag) return;
    drag.w.style.left = Math.max(80 - drag.w.offsetWidth, Math.min(innerWidth - 80, e.clientX - drag.x)) + 'px';
    drag.w.style.top = Math.max(0, Math.min(innerHeight - 120, e.clientY - drag.y)) + 'px';
  });
  for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, () => drag = null);
  addEventListener('resize', () => { for (const w of document.querySelectorAll<HTMLElement>('.win')) w.style.left = Math.max(12, Math.min(w.offsetLeft, innerWidth - w.offsetWidth - 12)) + 'px'; });
}
