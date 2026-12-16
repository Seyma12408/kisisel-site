import './eras/donemler.css';
import './styles/temel.css';
import './desktop/masaustu.css';
import './apps/uygulamalar.css';
import './apps/pencereler.css';

import { $ } from './core/dom';
import { apps, open, shut, ondekiniKapat, simgeleriCiz, pencereBaslat, ic } from './desktop/pencere';
import { projelerApp, projePencereleri } from './apps/projeler';
import { hakkimdaApp } from './apps/hakkimda';
import { sertifikaApp } from './apps/sertifika';
import { sorApp, ask } from './apps/sor';
import { icaronApp } from './apps/icaron';
import { terminalApp, calis, terminalBaslat } from './apps/terminal';
import { iletisimApp, adresiKopyala } from './apps/iletisim';
import { hizli, hizliKapat, hizliAcik } from './apps/hizli';
import { era, donemBaslat } from './eras/donem';
import { sahneBaslat } from './scene/sahne';
import { kuleyiAc } from './games/yukle';

/* Uygulamalar: sıra, masaüstü simgelerinin sırasıdır */
Object.assign(apps, {
  projeler: projelerApp,
  ben: hakkimdaApp,
  sertifika: sertifikaApp,
  sor: sorApp,
  oyun: { n: 'Konteyner kulesi', i: ic('<path d="M6 5h40v5H6z" fill="#f5b82e"/><path d="M26 10v8" stroke="#fff" stroke-width="3"/><path d="M11 18h30v9H11z" fill="#7a4fd0"/><path d="M8 28h30v9H8z" fill="#22a08a"/><path d="M12 38h30v9H12z" fill="#e2473f"/>'), git: kuleyiAc },
  icaron: icaronApp,
  terminal: terminalApp,
  iletisim: iletisimApp,
  ...projePencereleri(),
});
simgeleriCiz();

/* Tek tıklama dinleyicisi: data-open, kapat, hazır sorular, dönem, hızlı bakış, kopyala */
document.addEventListener('click', e => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('button'); if (!b) return;
  if (b.dataset.open) open(b.dataset.open);
  else if (b.matches('.x')) shut(b.closest<HTMLElement>('.win')!);
  else if (b.dataset.q) ask(b.dataset.q);
  else if (b.dataset.e) era(b.dataset.e);
  else if (b.id === 'hb') hizli();
  else if (b.id === 'hkapat') hizliKapat();
  else if (b.id === 'copy') adresiKopyala(b);
});
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target as HTMLFormElement, i = f.querySelector('input')!;
  if (f.id === 'tform') calis(i.value); else ask(i.value);
  i.value = '';
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (hizliAcik()) return hizliKapat();
  ondekiniKapat();
});

pencereBaslat();
terminalBaslat();
donemBaslat();
sahneBaslat({
  dron: () => open('icaron'),
  gemi: kuleyiAc,
  ekran: () => open('projeler'),
  /* Oyun ya da hızlı bakış açıkken sahneyi çizme */
  durdur: () => !$('#kule').hidden || hizliAcik(),
});
