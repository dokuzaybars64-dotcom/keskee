import { Redirect } from 'expo-router';

import { Screen } from '@/components/screen';
import { KampanyaOnaylari } from '@/components/yonetici/kampanya-onaylari';
import { useAuth } from '@/lib/auth';

/** Yönetici: iş yerlerinin onaya gönderdiği kampanyalar. */
export default function KampanyaOnaylariEkrani() {
  const { user } = useAuth();
  if (user?.role !== 'yonetici') return <Redirect href="/giris" />;
  return (
    <Screen>
      <KampanyaOnaylari />
    </Screen>
  );
}
