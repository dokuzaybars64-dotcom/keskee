/**
 * GEÇİCİ GİRİŞ. Supabase Auth bağlanana kadar örnek hesaplarla oturum açılır;
 * şifre doğrulaması yapılmaz ve oturum uygulama kapanınca silinir.
 * Hesap türü (müşteri / üye iş yeri / yönetici) uygulamanın hangi modda açılacağını belirler.
 */
import type { Href } from 'expo-router';
import { createContext, useContext, useState, type ReactNode } from 'react';

import type { Role, User } from '@/data';

type SignInOptions = {
  /** Kullanıcı kimliği (iş yeri hesabında başvurunun sahibi). */
  id?: string;
  name?: string;
  districtId?: string;
};

type Auth = {
  user: User | null;
  favorites: string[];
  signIn: (email: string, role: Role, opts?: SignInOptions) => User;
  setDistrict: (districtId: string | undefined) => void;
  signOut: () => void;
  toggleFavorite: (businessId: string) => void;
};

/** Her hesap türünün açılış ekranı. */
export const homeOf = (role: Role | undefined): Href =>
  (role === 'isyeri' ? '/panel' : role === 'yonetici' ? '/yonetici' : '/') as Href;

const AuthContext = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);

  const signIn = (email: string, role: Role, opts: SignInOptions = {}) => {
    const u: User =
      role === 'isyeri'
        ? { id: opts.id ?? 'u-isyeri', name: opts.name ?? 'Yeşilırmak Kafe', email, role }
        : role === 'yonetici'
          ? { id: 'u-yonetici', name: opts.name ?? 'Yönetici', email, role }
          : // Müşteri kimliği e-postadan: coin cüzdanı ve çark hakları hesaba bağlı kalsın.
            { id: opts.id ?? `u-m-${email.trim().toLocaleLowerCase('tr')}`, name: opts.name || email.split('@')[0] || 'Misafir', email, role, districtId: opts.districtId };
    setUser(u);
    return u;
  };

  const setDistrict = (districtId: string | undefined) => setUser((u) => (u ? { ...u, districtId } : u));

  const signOut = () => {
    setUser(null);
    setFavorites([]);
  };

  const toggleFavorite = (id: string) =>
    setFavorites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));

  return (
    <AuthContext.Provider value={{ user, favorites, signIn, setDistrict, signOut, toggleFavorite }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth, AuthProvider içinde kullanılmalı');
  return ctx;
}
