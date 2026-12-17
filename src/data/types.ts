export type District = { id: string; name: string; slug: string; order: number };

export type Category = { id: string; name: string };

export type BusinessStatus = 'beklemede' | 'onayli' | 'askida';

export type Business = {
  id: string;
  ownerId: string;
  slug: string;
  name: string;
  districtId: string;
  categoryId: string;
  description: string;
  address: string;
  phone: string;
  hours: string;
  /** Gerçek fotoğraf gelene kadar renkli kutu için ton (0-5). */
  photoTones: number[];
  /**
   * Örnek görsel (yalnızca demo; yayınlanmayacak): uygulamaya eklenmiş dosya (require sonucu, sayı)
   * ya da internet adresi. Yoksa renkli kutu gösterilir.
   */
  photo?: number | string;
  premium: boolean;
  status: BusinessStatus;
  /** Mekanın konumu (yakınımda sıralaması için). İşletme panelden seçecek; yoksa mesafe gösterilmez. */
  konum?: { lat: number; lng: number };
};

export type CampaignType = 'yuzde' | 'sabit-fiyat' | 'bir-alana-bir' | 'diger';
export type CampaignStatus = 'taslak' | 'onay-bekliyor' | 'yayinda' | 'suresi-doldu';

export type Campaign = {
  id: string;
  businessId: string;
  title: string;
  description: string;
  type: CampaignType;
  value?: number;
  startsAt: string; // YYYY-MM-DD
  endsAt: string; // YYYY-MM-DD
  validDays?: string;
  /** Geçerli günler: 0 Pazar … 6 Cumartesi. Yoksa her gün. */
  gunler?: number[];
  /** Geçerli saat aralığı ("14:00"-"17:00"). Yoksa gün boyu. */
  saat?: { bas: string; bit: string };
  conditions?: string;
  featured: boolean;
  status: CampaignStatus;
  /**
   * keskee Plus ayrıcalığı. "ozel": yalnızca Plus üyeleri kullanır, diğerleri görür ama kullanamaz.
   * "erken": Plus üyeleri hemen, herkes `herkeseAcilis` anından sonra kullanır.
   */
  plus?: 'ozel' | 'erken';
  /** Erken erişimde kampanyanın herkese açıldığı an (ISO tarih-saat). */
  herkeseAcilis?: string;
};

export type Role = 'musteri' | 'isyeri' | 'yonetici';

export type User = { id: string; name: string; email: string; role: Role; /** Müşterinin seçtiği ilçe; ana sayfa buna göre süzülür. */ districtId?: string };
