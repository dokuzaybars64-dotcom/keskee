/**
 * GEÇİCİ GİRİŞ. Supabase Auth bağlanana kadar örnek hesaplarla oturum açılır;
 * şifre doğrulaması yapılmaz ve oturum uygulama kapanınca silinir.
 */
import { createContext, useContext, useState, type ReactNode } from 'react';

import type { Role, User } from '@/data';

type Auth = {
  user: User | null;
  favorites: string[];
  signIn: (email: string, role: Role, districtId?: string) => User;
  setDistrict: (districtId: string | undefined) => void;
  signOut: () => void;
  toggleFavorite: (businessId: string) => void;
};

const AuthContext = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);

  const signIn = (email: string, role: Role, districtId?: string) => {
    const u: User =
      role === 'isyeri'
        ? { id: 'u-isyeri', name: 'Yeşilırmak Kafe', email, role }
        : { id: 'u-musteri', name: email.split('@')[0] || 'Misafir', email, role, districtId };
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
