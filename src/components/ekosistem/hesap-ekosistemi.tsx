import { formatDate } from '@/data';
import { formatYuzde, tl } from '@/ekosistem/ayarlar';
import { useAyarlar } from '@/ekosistem/ayarlar-context';
import { useBenimCuzdanim } from '@/ekosistem/cuzdan';
import { CoinKarti } from './coin';
import { GezinmeSatiri } from './plan';

/** Hesabım: coin bakiyesi, KeePara sekmesine kısayol ve keskee Plus durumu. Hareketler ve kazanma yolları KeePara sekmesinde. */
export function HesapEkosistemi() {
  const { ayarlar: a } = useAyarlar();
  const { cuzdan, plus } = useBenimCuzdanim();
  const k = a.kazanim;

  return (
    <>
      <CoinKarti />
      <GezinmeSatiri baslik={`${a.coin.ad} kazan ve harca`} alt="Günlük ödül, Google Haritalar yorumu, Instagram, davet, mağaza ve hareketler" href="/keepara" />
      <GezinmeSatiri
        altin
        baslik={plus ? 'keskee Plus üyesisin' : 'keskee Plus'}
        alt={plus && cuzdan.plus ? `${formatDate(cuzdan.plus.bitis)} tarihine kadar` : `Ayda ${tl(a.fiyat.plusAylik)}: günde ${a.cark.plusGunluk} çark hakkı, ${formatYuzde(k.plusCarpan)}x ${a.coin.ad}`}
        href="/plus"
      />
    </>
  );
}
