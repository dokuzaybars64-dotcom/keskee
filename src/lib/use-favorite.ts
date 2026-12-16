import { router } from 'expo-router';

import { useAuth } from '@/lib/auth';
import { haptics } from '@/lib/haptics';

/** Favori düğmeleri için: giriş yoksa girişe yollar; ekle / çıkar ile birlikte dokunsal geri bildirim. */
export function useFavorite(businessId: string) {
  const { user, favorites, toggleFavorite } = useAuth();
  const isFav = favorites.includes(businessId);
  const toggle = () => {
    if (!user) {
      router.push('/giris');
      return false;
    }
    if (isFav) haptics.medium();
    else haptics.success();
    toggleFavorite(businessId);
    return !isFav;
  };
  return { isFav, toggle, signedIn: !!user };
}
