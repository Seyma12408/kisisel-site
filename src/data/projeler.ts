import liste from './projects.json';

/** Bir proje kaydı. Yeni proje eklemek için projects.json dosyasına kayıt eklemek yeterli. */
export interface Proje {
  id: string;
  ad: string;
  /** Tek cümlelik özet */
  ozet: string;
  /** Pencerede gösterilen uzun anlatım */
  aciklama: string;
  /** Çözdüğü sorun */
  sorun: string;
  /** Benim katkım (ekip projelerinde önemli) */
  katki: string;
  teknolojiler: string[];
  /** "Staj", "Gerçek müşteri", "Ekip projesi" gibi kısa rozetler */
  etiketler: string[];
  /** Yapay zekâ, Web uygulaması, Web API... Kapak çizimi yoksa buna göre seçilir */
  tur: string;
  /** public/ altındaki görselin yolu, yoksa boş */
  ekranGoruntusu: string;
  /** Kod bağlantısı; kod paylaşılamıyorsa boş */
  kod: string;
  /** Canlı adres, yoksa boş */
  canli: string;
  oneCikan: boolean;
}

export const projeler: Proje[] = liste;

/** Programlama dilleri filtrede her zaman görünür */
const DILLER = ['C#', 'Python', 'Go', 'JavaScript', 'TypeScript', 'Java'];

/** Filtrede gösterilecek teknolojiler: önce diller, sonra en az iki projede geçenler (çoktan aza) */
export function filtreTeknolojileri(): string[] {
  const say = new Map<string, number>();
  for (const p of projeler) for (const t of p.teknolojiler) say.set(t, (say.get(t) || 0) + 1);
  const diller = DILLER.filter(d => say.has(d));
  const diger = [...say].filter(([t, n]) => n >= 2 && !DILLER.includes(t)).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'tr')).map(([t]) => t);
  return [...diller, ...diger];
}
