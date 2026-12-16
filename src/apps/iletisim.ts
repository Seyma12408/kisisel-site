import { ic, type Uygulama } from '../desktop/pencere';
import { iletisim } from '../data/ozgecmis';

export const iletisimApp: Uygulama = {
  n: 'İletişim',
  i: ic('<path d="M4 10h42v30H4z" fill="#fff"/><path d="M4 10l21 18 21-18" fill="none" stroke="#2478d4" stroke-width="4"/>'),
  h: () => `<h3>Bir proje ya da iş için yazabilirsin.</h3><p><b>${iletisim.eposta}</b></p><div class="row"><button class="btn" id="copy">Adresi kopyala</button><a class="btn alt" href="${iletisim.linkedin}">LinkedIn</a><a class="btn alt" href="${iletisim.github}">GitHub</a></div>`,
};

export async function adresiKopyala(b: HTMLElement) {
  try { await navigator.clipboard.writeText(iletisim.eposta); b.textContent = 'Kopyalandı'; }
  catch { b.textContent = 'Kopyalanamadı, elle seç'; }
}
