import { root, still } from '../core/dom';
import { size, draw } from '../scene/sahne';

export const DONEMLER = ['1995', '2007', '2026'] as const;
export type Donem = typeof DONEMLER[number];

const isaretle = (y: string) => { for (const b of document.querySelectorAll('[data-e]')) b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.e === y)); };

/** Dönemi değiştirir, sahneyi yeniden çizer ve seçimi hatırlar. */
export function era(y: string) {
  const go = () => { root.dataset.era = y; isaretle(y); size(); draw(still.matches ? 0 : performance.now()); };
  if ('startViewTransition' in document && !still.matches) document.startViewTransition(go).ready.catch(() => {});
  else go();
  try { localStorage.setItem('yil', y); } catch { /* gizli sekme */ }
}

/** Sayfa açılışında son seçilen dönemi geri yükler. */
export function donemBaslat() {
  let saved = '2026';
  try { saved = localStorage.getItem('yil') || saved; } catch { /* gizli sekme */ }
  if (!(DONEMLER as readonly string[]).includes(saved)) saved = '2026';
  root.dataset.era = saved; isaretle(saved);
}
