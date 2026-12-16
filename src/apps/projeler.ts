import { ic, type Uygulama } from '../desktop/pencere';
import { projeler, filtreTeknolojileri, type Proje } from '../data/projeler';
import { kapak } from './kapaklar';
import { esc } from '../core/dom';

const rozetler = (p: Proje) =>
  (p.canli ? '<span class="rozet canli">Yayında</span>' : '') + p.etiketler.map(e => `<span class="rozet">${esc(e)}</span>`).join('');

const kapakHTML = (p: Proje, buyuk = false) => {
  const k = kapak(p.id, p.tur);
  return `<span class="kapak${buyuk ? ' buyuk' : ''}" style="--k:${k.renk}">${k.svg}</span>`;
};

const satir = (p: Proje) =>
  `<li data-tek="${esc(p.teknolojiler.join('|'))}"><button class="proje${p.oneCikan ? ' one' : ''}" data-open="${p.id}">${kapakHTML(p)}<span class="pmetin"><b>${esc(p.ad)}</b><span class="rozetler">${rozetler(p)}</span><span class="pozet">${esc(p.ozet)}</span><span class="tech">${esc(p.teknolojiler.slice(0, 4).join(' · '))}${p.teknolojiler.length > 4 ? ' · …' : ''}</span></span></button></li>`;

export const projelerApp: Uygulama = {
  n: 'Projeler',
  i: ic('<path d="M4 12h16l5 6h21v24H4z" fill="#e79a00"/><path d="M4 21h42v21H4z" fill="#ffc83d"/>'),
  h: () => {
    const one = projeler.filter(p => p.oneCikan), diger = projeler.filter(p => !p.oneCikan);
    return `<div class="filtre" role="group" aria-label="Teknolojiye göre süz"><button class="cip" data-filtre="" aria-pressed="true">Tümü</button>${filtreTeknolojileri().map(t => `<button class="cip" data-filtre="${esc(t)}" aria-pressed="false">${esc(t)}</button>`).join('')}</div>
<p class="sayac" aria-live="polite">${projeler.length} proje</p>
<section class="pgrup"><h4>Öne çıkanlar</h4><ul class="plist">${one.map(satir).join('')}</ul></section>
<section class="pgrup"><h4>Diğer projeler</h4><ul class="plist">${diger.map(satir).join('')}</ul></section>`;
  },
  sinif: 'genis',
  acildi: w => {
    w.addEventListener('click', e => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-filtre]'); if (!b) return;
      const t = b.dataset.filtre!;
      for (const c of w.querySelectorAll('[data-filtre]')) c.setAttribute('aria-pressed', String(c === b));
      let n = 0;
      for (const li of w.querySelectorAll<HTMLElement>('.plist li')) { const g = !t || li.dataset.tek!.split('|').includes(t); li.hidden = !g; if (g) n++; }
      for (const s of w.querySelectorAll<HTMLElement>('.pgrup')) s.hidden = !s.querySelector('li:not([hidden])');
      w.querySelector('.sayac')!.textContent = t ? `${t} kullanılan ${n} proje` : `${n} proje`;
    });
  },
};

/** Her proje için ayrı bir pencere */
export const projePencereleri = (): Record<string, Uygulama> => Object.fromEntries(projeler.map(p => [p.id, {
  n: p.ad,
  sinif: 'genis',
  h: () => {
    const katkiAyri = p.katki && !p.aciklama.includes(p.katki);
    const bilgi = [p.sorun && ['Çözdüğü sorun', p.sorun], katkiAyri && ['Benim katkım', p.katki]].filter(Boolean) as [string, string][];
    const dugmeler = (p.canli ? `<a class="btn" href="${p.canli}" target="_blank" rel="noopener">Canlı siteyi aç</a>` : '') +
      (p.kod ? `<a class="btn ${p.canli ? 'alt' : ''}" href="${p.kod}" target="_blank" rel="noopener">Kodu GitHub’da gör</a>` : '<span class="note">Kodu şimdilik paylaşmıyorum.</span>');
    return `<div class="pbas" style="--k:${kapak(p.id, p.tur).renk}">${kapakHTML(p, true)}<div><span class="rozetler">${rozetler(p)}<span class="rozet tur">${esc(p.tur)}</span></span><h3>${esc(p.ozet)}</h3></div></div>
<p>${esc(p.aciklama)}</p>
${bilgi.length ? `<dl class="pbilgi">${bilgi.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl>` : ''}
<ul class="cipler" aria-label="Teknolojiler">${p.teknolojiler.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
<div class="row">${dugmeler}<button class="btn alt" data-open="projeler">Bütün projeler</button></div>`;
  },
} satisfies Uygulama]));
