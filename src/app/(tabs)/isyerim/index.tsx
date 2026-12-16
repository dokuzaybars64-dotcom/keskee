import { Stack } from 'expo-router';

import { BusinessLogin } from '@/components/isyeri/login';
import { BusinessPanel } from '@/components/isyeri/panel';
import { useAuth } from '@/lib/auth';

/** "İş yeri" sekmesi: iş yeri hesabıyla girildiyse panel, değilse giriş / başvuru. */
export default function BusinessTab() {
  const { user } = useAuth();
  const isBusiness = user?.role === 'isyeri';
  return (
    <>
      <Stack.Screen options={{ title: isBusiness ? 'İş yeri paneli' : 'İş yeri' }} />
      {isBusiness ? <BusinessPanel embedded /> : <BusinessLogin embedded />}
    </>
  );
}
