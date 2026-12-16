import { ic, type Uygulama } from '../desktop/pencere';
import { projeler, type Proje } from '../data/projeler';

const teknoloji = (p: Proje) => p.teknolojiler.join(', ');

export const projelerApp: Uygulama = {
  n: 'Projeler',
  i: ic('<path d="M4 12h16l5 6h21v24H4z" fill="#e79a00"/><path d="M4 21h42v21H4z" fill="#ffc83d"/>'),
  h: () => projeler.map(p => `<button class="file" data-open="${p.id}"><b>${p.ad}</b><span>${p.ozet}</span><span class="tech">${teknoloji(p)}</span></button>`).join(''),
};

/** Her proje için ayrı bir pencere */
export const projePencereleri = (): Record<string, Uygulama> => Object.fromEntries(projeler.map(p => [p.id, {
  n: p.ad,
  h: () => `<h3>${p.ozet}</h3><p>${p.aciklama}</p><p class="tech">${teknoloji(p)}</p><div class="row">${p.canli ? `<a class="btn" href="${p.canli}">Canlı siteyi aç</a>` : ''}${p.kod ? `<a class="btn ${p.canli ? 'alt' : ''}" href="${p.kod}">Kodu GitHub’da gör</a>` : ''}</div>`,
} satisfies Uygulama]));
