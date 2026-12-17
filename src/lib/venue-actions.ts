/** İşletme için ortak eylemler (harita, paylaş). Yalnızca görünüm katmanı kullanır; veri değişmez. */
import * as ExpoLinking from 'expo-linking';
import { Linking, Platform, Share } from 'react-native';

import type { Business, CampaignWithBusiness } from '@/data';

export const mapUrlOf = (b: Business) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${b.name} ${b.address} Amasya`)}`;

export const openMap = (b: Business) => Linking.openURL(mapUrlOf(b));

export async function shareVenue(b: Business) {
  const message = `${b.name} (Amasya) kampanyaları keskee'de`;
  try {
    if (Platform.OS === 'web') {
      const nav = globalThis.navigator as Navigator | undefined;
      if (nav?.share) await nav.share({ title: b.name, text: message });
      return;
    }
    await Share.share({ message, title: b.name });
  } catch {
    // Kullanıcı vazgeçti ya da paylaşım desteklenmiyor.
  }
}

/** Kampanyayı paylaş: başlık, işletme ve uygulamada kampanyayı açan bağlantı. */
export async function shareCampaign(k: CampaignWithBusiness) {
  const url = ExpoLinking.createURL(`/kampanya/${k.id}`);
  const message = `${k.title}, ${k.business.name} (Amasya). keskee'de: ${url}`;
  try {
    if (Platform.OS === 'web') {
      const nav = globalThis.navigator as Navigator | undefined;
      if (nav?.share) await nav.share({ title: k.title, text: message });
      return;
    }
    await Share.share({ message, title: k.title });
  } catch {
    // Kullanıcı vazgeçti ya da paylaşım desteklenmiyor.
  }
}
