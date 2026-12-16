import { ic, type Uygulama } from '../desktop/pencere';
import { sertifikalar } from '../data/ozgecmis';

export const sertifikaApp: Uygulama = {
  n: 'Sertifikalar',
  i: ic('<path d="M4 8h42v29H4z" fill="#fff6d8"/><path d="M10 15h22M10 22h16" stroke="#b8964a" stroke-width="3"/><path d="M31 33l-3 14 7-4 7 4-3-14z" fill="#c8323c"/><circle cx="35" cy="29" r="8" fill="#e79a00"/>'),
  h: () => sertifikalar.map(s => `<div class="sert"><svg viewBox="0 0 50 50" aria-hidden="true"><path d="M17 28l-5 20 13-7 13 7-5-20z" fill="${s.renk}"/><circle cx="25" cy="20" r="17" fill="#e7b23a"/><circle cx="25" cy="20" r="12" fill="#fff3c9"/><path d="M19 20l4 5 8-9" fill="none" stroke="${s.renk}" stroke-width="3.5"/></svg><div><b>${s.ad}</b><span>${s.kurum}</span>${s.url ? `<br><a href="${s.url}">Belgeyi gör</a>` : ''}</div></div>`).join(''),
};
