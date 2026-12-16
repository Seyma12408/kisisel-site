import { ic, type Uygulama } from '../desktop/pencere';
import { deneyimHTML, beceriHTML } from '../data/ozgecmis';

export const hakkimdaApp: Uygulama = {
  n: 'Hakkımda',
  i: ic('<path d="M9 4h32v42H9z" fill="#fff"/><path d="M9 4h32v9H9z" fill="#e63973"/><path d="M15 21h20M15 28h20M15 35h12" stroke="#7b8db0" stroke-width="3"/>'),
  h: () => `<h3>Mersin’de bilgisayar mühendisliği okuyorum, son sınıftayım.</h3><p>İki konuda çalışıyorum: ASP.NET Core ile iş gören web uygulamaları ve belgelere dayanarak cevap veren yapay zekâ sistemleri.</p><p>Yapay zekâda en çok önemsediğim şey uydurmaması. LocalMind’da bunun üzerine çalıştım: model yerelde kalıyor, cevap belgeye dayanıyor.</p><p>Bilgisayar mühendisliği benim için bir tutku. TEKNOFEST’te Icaron takımının yazılım ekibindeyim, döner kanatlı bir İHA yapıyoruz. Arkada uçan drone oradan geliyor.</p><p>Bilgisayar başında değilsem tenis oynuyor, yürüyor, bisiklete biniyor ya da geziyorum.</p><h4>Deneyim</h4>${deneyimHTML}<h4>Eğitim</h4><p>Mersin Üniversitesi, Bilgisayar Mühendisliği, 2022’den beri. Nesne yönelimli programlama, veri yapıları, algoritmalar, veritabanı sistemleri ve yapay zekâ dersleri aldım.</p><h4>Kullandıklarım</h4>${beceriHTML}<div class="row"><button class="btn" data-open="projeler">Projelerime bak</button><button class="btn alt" data-open="sertifika">Sertifikalarım</button></div>`,
};
