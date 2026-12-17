/**
 * GEÇİCİ GİRİŞ. Supabase Auth bağlanana kadar örnek hesaplarla oturum açılır; şifre doğrulaması
 * yapılmaz. Oturum ve favoriler telefonda saklanır (ekosistem deposu): uygulama kapanıp açılınca
 * yerinde durur, çıkış yapınca silinir. Supabase gelince aynı arayüz sunucu oturumunu kullanır.
 * Hesap türü (müşteri / üye iş yeri / yönetici) uygulamanın hangi modda açılacağını belirler.
 */
import type { Href } from 'expo-router';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

import type { Role, User } from '@/data';
import { ANAHTAR, depo } from '@/ekosistem/depo';

type SignInOptions = {
  /** Kullanıcı kimliği (iş yeri hesabında başvurunun sahibi). */
  id?: string;
  name?: string;
  districtId?: string;
};

type Auth = {
  user: User | null;
  favorites: string[];
  /** Ana sayfanın süzüldüğü ilçe: müşterinin ilçesi, giriş yoksa bu telefonda seçilen (tanıtımda). */
  ilce?: string;
  signIn: (email: string, role: Role, opts?: SignInOptions) => User;
  setDistrict: (districtId: string | undefined) => void;
  signOut: () => void;
  toggleFavorite: (businessId: string) => void;
};

/** Her hesap türünün açılış ekranı. */
export const homeOf = (role: Role | undefined): Href =>
  (role === 'isyeri' ? '/panel' : role === 'yonetici' ? '/yonetici' : '/') as Href;

const AuthContext = createContext<Auth | null>(null);

type Kayit = { user: User | null; favorites: string[]; misafirIlce?: string };

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [misafirIlce, setMisafirIlce] = useState<string | undefined>();
  const [hazir, setHazir] = useState(false);
  const yuklendi = useRef(false);

  // Açılışta kayıtlı oturumu ve favorileri oku.
  useEffect(() => {
    let iptal = false;
    depo.oku<Kayit>(ANAHTAR.oturum).then((k) => {
      if (iptal) return;
      if (k) {
        setUser(k.user);
        setFavorites(k.favorites ?? []);
        setMisafirIlce(k.misafirIlce);
      }
      yuklendi.current = true;
      setHazir(true);
    });
    return () => {
      iptal = true;
    };
  }, []);

  // Her değişiklikte sakla (okuma bitmeden yazma: boş veriyle eskiyi ezmesin).
  useEffect(() => {
    if (!yuklendi.current) return;
    if (!user && favorites.length === 0 && !misafirIlce) void depo.sil(ANAHTAR.oturum);
    else void depo.yaz<Kayit>(ANAHTAR.oturum, { user, favorites, misafirIlce });
  }, [user, favorites, misafirIlce]);

  const signIn = (email: string, role: Role, opts: SignInOptions = {}) => {
    const u: User =
      role === 'isyeri'
        ? { id: opts.id ?? 'u-isyeri', name: opts.name ?? 'Yeşilırmak Kafe', email, role }
        : role === 'yonetici'
          ? { id: 'u-yonetici', name: opts.name ?? 'Yönetici', email, role }
          : // Müşteri kimliği e-postadan: coin cüzdanı ve çark hakları hesaba bağlı kalsın.
            { id: opts.id ?? `u-m-${email.trim().toLocaleLowerCase('tr')}`, name: opts.name || email.split('@')[0] || 'Misafir', email, role, districtId: opts.districtId ?? misafirIlce };
    setUser(u);
    return u;
  };

  const setDistrict = (districtId: string | undefined) => {
    setMisafirIlce(districtId);
    setUser((u) => (u ? { ...u, districtId } : u));
  };

  const signOut = () => {
    setUser(null);
    setFavorites([]);
  };

  const toggleFavorite = (id: string) =>
    setFavorites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));

  // Kayıtlı oturum okunmadan ekranlar açılmasın (girişli kullanıcı bir an misafir görünmesin).
  if (!hazir) return null;

  return (
    <AuthContext.Provider value={{ user, favorites, ilce: user ? user.districtId : misafirIlce, signIn, setDistrict, signOut, toggleFavorite }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth, AuthProvider içinde kullanılmalı');
  return ctx;
}
