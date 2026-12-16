import { Redirect } from 'expo-router';

import { useAuth } from '@/lib/auth';

/** "İş yeri" sekmesi. Sekmeye basınca _layout giriş/paneli açar; bu sayfaya doğrudan gelinirse yönlendirir. */
export default function BusinessTab() {
  const { user } = useAuth();
  return <Redirect href={user?.role === 'isyeri' ? '/isyeri/panel' : '/isyeri/giris'} />;
}
