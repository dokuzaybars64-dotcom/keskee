/** Dokunsal geri bildirim. Web'de hiçbir şey yapmaz; hata verirse sessizce geçer. */
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const on = Platform.OS === 'ios' || Platform.OS === 'android';
const safe = (p: Promise<unknown>) => p.catch(() => {});

export const haptics = {
  /** Buton basımı. */
  light: () => {
    if (on) safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light));
  },
  /** Chip, sekme gibi seçim değişimi. */
  selection: () => {
    if (on) safe(Haptics.selectionAsync());
  },
  /** Favoriye ekleme gibi başarılı işlem. */
  success: () => {
    if (on) safe(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success));
  },
  /** Favoriden çıkarma gibi orta şiddetli dokunuş. */
  medium: () => {
    if (on) safe(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium));
  },
};
