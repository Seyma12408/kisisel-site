import { ic, type Uygulama } from '../desktop/pencere';
import { sertifikalar } from '../data/ozgecmis';
import { esc } from '../core/dom';

const muhur = (renk: string) => `<svg class="muhur" viewBox="0 0 50 50" aria-hidden="true"><path d="M17 28l-5 20 13-7 13 7-5-20z" fill="${renk}"/><circle cx="25" cy="20" r="17" fill="#e7b23a"/><circle cx="25" cy="20" r="13.5" fill="none" stroke="#fff3c9" stroke-width="1.5" stroke-dasharray="2 2"/><circle cx="25" cy="20" r="11" fill="#fff3c9"/><path d="M19 20l4 5 8-9" fill="none" stroke="${renk}" stroke-width="3.5"/></svg>`;

export const sertifikaApp: Uygulama = {
  n: 'Sertifikalar',
  sinif: 'genis',
  i: ic('<path d="M4 8h42v29H4z" fill="#fff6d8"/><path d="M10 15h22M10 22h16" stroke="#b8964a" stroke-width="3"/><path d="M31 33l-3 14 7-4 7 4-3-14z" fill="#c8323c"/><circle cx="35" cy="29" r="8" fill="#e79a00"/>'),
  h: () => `<p class="note">${sertifikalar.length} belge. Hepsini 2026’da tamamladım.</p><div class="duvar">${sertifikalar.map((s, i) => `<article class="belge" style="--r:${s.renk};--egim:${[-1.2, .8, -.5][i % 3]}deg">
<span class="ust">Sertifika</span>
<b>${esc(s.ad)}</b>
<span class="kurum">${esc(s.kurum)}</span>
<span class="alt"><span>${esc([s.not, s.yil].filter(Boolean).join(' · '))}</span>${s.url ? `<a href="${s.url}" target="_blank" rel="noopener">Belgeyi gör</a>` : ''}</span>
${muhur(s.renk)}
</article>`).join('')}</div>`,
};
