/** Kısa seçici. Öğe yoksa hata fırlatır, böylece yazım hatası sessizce kaybolmaz. */
export function $<T extends Element = HTMLElement>(s: string): T {
  const e = document.querySelector<T>(s);
  if (!e) throw new Error('Öğe bulunamadı: ' + s);
  return e;
}

/** Var olmayabilecek öğeler için. */
export const $$ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s);

export const root = document.documentElement;
export const still = matchMedia('(prefers-reduced-motion:reduce)');

/** HTML içine yazılacak metni kaçışlar. Veri dosyalarından gelen metinler için. */
export const esc = (s: string) =>
  s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
