import { ic, type Uygulama } from '../desktop/pencere';
import { deneyimler, egitim, beceriler, dil, ilgiler, sertifikalar } from '../data/ozgecmis';
import { projeler } from '../data/projeler';

const ilgiSimge: Record<string, string> = {
  Tenis: '<circle cx="12" cy="12" r="9" fill="#d7e84a"/><path d="M4 9c5 1 7 5 6 12M20 15c-5-1-7-5-6-12" fill="none" stroke="#fff" stroke-width="2"/>',
  Yürüyüş: '<path d="M3 20l6-9 4 4 3-5 5 10z" fill="#4e9a3f"/><circle cx="17" cy="5" r="2.5" fill="#f2a93b"/>',
  Bisiklet: '<circle cx="6" cy="16" r="4.5" fill="none" stroke="#2478d4" stroke-width="2"/><circle cx="18" cy="16" r="4.5" fill="none" stroke="#2478d4" stroke-width="2"/><path d="M6 16l4-8h6l2 8M10 8l2 8h-6" fill="none" stroke="#14213d" stroke-width="2"/>',
  Gezmek: '<path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7z" fill="#e2473f"/><circle cx="12" cy="9" r="2.6" fill="#fff"/>',
};

const stajSayisi = deneyimler.filter(d => /staj/i.test(d.rol)).length;

export const hakkimdaApp: Uygulama = {
  n: 'Hakkımda',
  sinif: 'genis',
  i: ic('<path d="M9 4h32v42H9z" fill="#fff"/><path d="M9 4h32v9H9z" fill="#e63973"/><path d="M15 21h20M15 28h20M15 35h12" stroke="#7b8db0" stroke-width="3"/>'),
  h: () => `<div class="kimlik">
<svg class="monogram" viewBox="0 0 80 80" aria-hidden="true"><rect width="80" height="80" rx="18" fill="#16306b"/><path d="M0 58c14-8 26 4 40-2s26-10 40-4v28H0z" fill="#1f6fb3"/><path d="M0 66c14-6 26 4 40-1s26-8 40-3v18H0z" fill="#3f9be0"/><text x="40" y="44" text-anchor="middle" font-size="30" font-weight="800" fill="#ffc83d" font-family="inherit">ŞŞ</text></svg>
<div><h3>Şeyma Şen</h3><p>Bilgisayar mühendisliği son sınıf öğrencisi. Backend ve yapay zekâ geliştiriyorum.</p><p class="yer">Mersin</p></div>
<dl class="sayilar"><div><dt>Proje</dt><dd>${projeler.length}</dd></div><div><dt>Staj</dt><dd>${stajSayisi}</dd></div><div><dt>Sertifika</dt><dd>${sertifikalar.length}</dd></div></dl>
</div>
<p>İki konuda çalışıyorum: ASP.NET Core ile iş gören web uygulamaları ve belgelere dayanarak cevap veren yapay zekâ sistemleri.</p>
<p>Yapay zekâda en çok önemsediğim şey uydurmaması. LocalMind’da bunun üzerine çalıştım: model yerelde kalıyor, cevap belgeye dayanıyor.</p>
<p>Bilgisayar mühendisliği benim için bir tutku. TEKNOFEST’te Icaron takımının yazılım ekibindeyim, döner kanatlı bir İHA yapıyoruz. Arkada uçan drone oradan geliyor.</p>
<h4>Yolculuk</h4>
<ol class="zaman">${deneyimler.map(d => `<li${d.suren ? ' class="suren"' : ''}><span class="ne-zaman">${d.zaman}</span><b>${d.rol}</b><span class="nerede">${d.yer}</span><p>${d.aciklama === d.zaman + '.' ? '' : d.aciklama}</p></li>`).join('')}
<li class="okul"><span class="ne-zaman">${egitim.zaman}</span><b>${egitim.bolum}</b><span class="nerede">${egitim.okul}</span><p>${egitim.dersler}</p></li></ol>
<h4>Kullandıklarım</h4>
<div class="beceri">${beceriler.map(([k, v]) => `<div><span>${k}</span><ul class="cipler">${v.map(t => `<li>${t}</li>`).join('')}</ul></div>`).join('')}<div><span>${dil.ad}</span><ul class="cipler"><li>${dil.seviye}</li></ul></div></div>
<h4>Bilgisayar başında değilsem</h4>
<ul class="ilgi">${ilgiler.map(i => `<li><svg viewBox="0 0 24 24" aria-hidden="true">${ilgiSimge[i] || ''}</svg>${i}</li>`).join('')}</ul>
<div class="row"><button class="btn" data-open="projeler">Projelerime bak</button><button class="btn alt" data-open="sertifika">Sertifikalarım</button><button class="btn alt" data-open="iletisim">Bana yaz</button></div>`,
};
