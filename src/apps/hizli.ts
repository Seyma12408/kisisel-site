import { $ } from '../core/dom';
import { projeler } from '../data/projeler';
import { iletisim, deneyimHTML, beceriHTML, sertifikalar, sertifikaKurum } from '../data/ozgecmis';

/** İşe alımcılar için sade, oyunsuz tek sayfa */
let onceki: HTMLElement | null = null;

export const hizliAcik = () => !$('#hizli').hidden;

export function hizli() {
  const h = $('#hizli'); onceki = document.activeElement as HTMLElement | null;
  h.innerHTML = `<div><div class="ust"><h2>Şeyma Şen</h2><button class="btn" id="hkapat">Kapat</button></div><p style="font-size:20px">Backend ve yapay zekâ geliştiriyorum. Mersin Üniversitesi Bilgisayar Mühendisliği son sınıf öğrencisiyim.</p><div><p><b>${iletisim.eposta}</b></p><p><a href="${iletisim.linkedin}">linkedin.com/in/seyma-sen</a></p><p><a href="${iletisim.github}">github.com/Seyma12408</a></p></div><section><h3>Deneyim</h3><div style="display:grid;gap:14px">${deneyimHTML}</div></section><section><h3>Öne çıkan projeler</h3>${['localmind', 'aslan', 'flight'].map(id => projeler.find(p => p.id === id)!).map(p => `<article><b>${p.ad}</b><p>${p.ozet} ${p.canli ? `<a href="${p.canli}">Canlı</a>, ` : ''}${p.kod ? `<a href="${p.kod}">kod</a>` : ''}</p><span class="tech">${p.teknolojiler.join(', ')}</span></article>`).join('')}</section><section><h3>Beceriler</h3>${beceriHTML}</section><section><h3>Sertifikalar</h3>${sertifikalar.map(s => `<p><b>${s.ad}</b>, ${sertifikaKurum(s)}</p>`).join('')}</section></div>`;
  h.hidden = false; h.scrollTop = 0; $('#hkapat').focus();
}

export function hizliKapat() {
  $('#hizli').hidden = true; onceki?.focus?.(); onceki = null;
}
