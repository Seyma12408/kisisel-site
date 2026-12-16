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
  /** public/ altındaki görselin yolu, yoksa boş */
  ekranGoruntusu: string;
  /** Kod bağlantısı, paylaşılamıyorsa boş */
  kod: string;
  /** Canlı adres, yoksa boş */
  canli: string;
  oneCikan: boolean;
}

export const projeler: Proje[] = liste;
