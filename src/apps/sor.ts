import { $$ } from '../core/dom';
import { ic, type Uygulama } from '../desktop/pencere';

/* Yapay zekâ: worker klasörünü yayınlayınca verilen adresi buraya yaz.
   Örnek: 'https://seyma-asistan.KULLANICI.workers.dev' */
export const ASISTAN_URL: string = '';

/** Yapay zekâya ulaşılamazsa kullanılan hazır cevaplar: [desen, cevap, kaynak] */
const facts: [RegExp, string, string][] = [
  [/teknofest|icaron|iha|drone|dron|takım/, 'TEKNOFEST’te Icaron takımının yazılım ekibindeyim. Döner kanatlı bir insansız hava aracı geliştiriyoruz.', 'Takım'],
  [/kutvia|gönüllü|şu an/, 'Eylül 2026’dan beri Kutvia’da gönüllü çalışıyorum.', 'Deneyim'],
  [/hobi|boş zaman|seviyor|sever|tenis|bisiklet|gezi|yürüyüş/, 'Tenis oynamayı, yürüyüşü, bisikleti ve gezmeyi seviyorum.', 'İlgi alanları'],
  [/sertifika|belge|kurs/, 'Microsoft Türkiye AI Innovators, IBM ile Kodluyoruz AI4Future İleri Seviye ve Kodluyoruz Komut Mühendisliğine Giriş programlarını 2026’da tamamladım.', 'Sertifikalar'],
  [/staj|deneyim|çalış|microsoft|2 adam/, '2026 yazında Microsoft Türkiye’de AI Innovators stajyeriydim. Temmuz ve ağustosta da 2 Adam Yazılım’da backend stajı yaptım.', 'Deneyim'],
  [/localmind|rag|llm|yapay/, 'LocalMind, PDF’leri okuyup yalnızca belgeye dayanarak cevap veren yerel bir asistan. Python ve RAG ile yazdım.', 'Projeler'],
  [/uçuş|flight|bilet/, 'FlightBooking ile uçuş aranıyor, rezervasyon ve check-in yapılıyor. ASP.NET Core MVC ve MongoDB kullandım.', 'Projeler'],
  [/medix|erp|stok/, 'MedixFlow; ürün, depo, lot ve stok hareketlerini yöneten bir ERP. Stajımda üzerinde çalıştım.', 'Projeler'],
  [/villa|kütüphane/, 'Villa sistemi .NET 8 ve MongoDB ile yazıldı, yayında. Kütüphane projesi EF Core ve SQL Server kullanıyor.', 'Projeler'],
  [/okul|üniversite|oku|mezun|sınıf/, 'Mersin Üniversitesi’nde Bilgisayar Mühendisliği okuyorum, 2022’de başladım.', 'Eğitim'],
  [/dil|teknoloji|biliyor|c#|python|java/, 'C#, Python, Java ve SQL yazıyorum. En çok ASP.NET Core ile çalışıyorum. İngilizcem orta düzeyde.', 'Teknik beceriler'],
  [/iletişim|mail|ulaş/, 'seymasen6301@gmail.com adresinden yazabilirsin.', 'İletişim'],
];

export const sorApp: Uygulama = {
  n: 'Bana sor',
  i: ic('<path d="M5 7h40v28H23L12 45V35H5z" fill="#19b5a5"/><circle cx="16" cy="21" r="3" fill="#fff"/><circle cx="25" cy="21" r="3" fill="#fff"/><circle cx="34" cy="21" r="3" fill="#fff"/>'),
  h: () => `<div id="log" aria-live="polite"><p>Merhaba, Şeyma’nın asistanıyım. Onun hakkında ne merak ediyorsun? Bilmediğimi uydurmam.</p></div><div class="row">${['Nerede staj yaptı?', 'LocalMind nedir?', 'Hangi sertifikaları var?'].map(q => `<button class="btn alt" data-q="${q}">${q}</button>`).join('')}</div><form id="ask"><input aria-label="Sorun" placeholder="Bir şey sor" maxlength="300" autocomplete="off"><button class="btn">Sor</button></form><p class="note">${ASISTAN_URL ? 'Cevapları yapay zekâ yazar, hata yapabilir. Soruların Cloudflare üzerinde işlenir.' : 'Yapay zekâ henüz bağlı değil, şimdilik hazır cevaplar geliyor.'}</p>`,
};

const sohbet: { role: 'user' | 'assistant'; content: string }[] = [];
let mesgul = false;

function baloncuk(t: string, c = '', src = '') {
  const p = document.createElement('p'); p.textContent = t; if (c) p.className = c;
  if (src) { const s = document.createElement('small'); s.textContent = src; p.append(s); }
  const l = $$('#log'); if (l) { l.append(p); l.scrollTop = l.scrollHeight; }
  return p;
}

function hazir(q: string, not = '') {
  const low = q.toLocaleLowerCase('tr'), f = facts.find(f => f[0].test(low));
  if (f) baloncuk(f[1], '', 'Kaynak: ' + f[2] + not);
  else baloncuk('Bunun cevabı bende yok. Uydurmak istemem; İletişim penceresinden Şeyma’ya sorabilirsin.', '', not && not.slice(2));
}

export async function ask(q: string) {
  q = q.trim().slice(0, 300); if (!q || mesgul) return;
  baloncuk(q, 'me'); if (!ASISTAN_URL) return hazir(q);
  mesgul = true; sohbet.push({ role: 'user', content: q });
  const b = baloncuk('Düşünüyor…', 'bekle');
  try {
    const y = await fetch(ASISTAN_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mesajlar: sohbet.slice(-6) }), signal: AbortSignal.timeout(25000) });
    const d = await y.json(); b.remove();
    if (y.status === 429) { sohbet.pop(); baloncuk(d.hata); }
    else {
      if (!y.ok || !d.cevap) throw 0;
      sohbet.push({ role: 'assistant', content: d.cevap });
      const m = (d.cevap as string).match(/^([\s\S]*?)\n+\s*(Kaynak:.*)\s*$/);
      baloncuk(m ? m[1] : d.cevap, '', m ? m[2] : '');
    }
  } catch { b.remove(); sohbet.pop(); hazir(q, '. Yapay zekâya ulaşılamadı, bu hazır bir cevap.'); }
  finally { mesgul = false; }
}
