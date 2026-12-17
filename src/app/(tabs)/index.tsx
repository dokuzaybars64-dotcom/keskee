import { Link, router } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Appear } from "@/components/appear";
import { CampaignCard, VenueCard } from "@/components/cards";
import { AmasyaCizgi } from "@/components/amasya-cizgi";
import { Chip, TabText } from "@/components/chip";
import { KeeParaSeridi } from "@/components/ekosistem/keepara-seridi";
import { EmptyState } from "@/components/empty-state";
import { FeaturedCarousel } from "@/components/featured-carousel";
import { Icon } from "@/components/icon";
import { PressableScale } from "@/components/pressable-scale";
import { Screen, Section, SectionAction } from "@/components/screen";
import { VenueCardSkeleton } from "@/components/skeleton";
import { Text } from "@/components/text";
import {
  categories,
  getDistrict,
  listBusinesses,
  mesafeMetre,
  mesafeYaz,
  listCampaigns,
  listFeatured,
} from "@/data";
import { useBolgeAcik } from "@/ekosistem/ayarlar-context";
import { ANAHTAR, depo } from "@/ekosistem/depo";
import { useAuth } from "@/lib/auth";
import { useKonum } from "@/lib/konum";
import { radius, space, typography, useColors } from "@/theme";

const GUNLER = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
/** "Perşembe, 17 Aralık" */
const bugunYazi = (d = new Date()) => `${GUNLER[d.getDay()]}, ${d.getDate()} ${AYLAR[d.getMonth()]}`;

/** Ana sayfa ilk açılışta iskeleti ne kadar göstersin (ms). */
const FIRST_PAINT_MS = 450;
let firstPaintDone = false;

export default function Home() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { user, ilce } = useAuth();
  // İlçe ana sayfada seçilmez: müşterinin kayıtta / Hesabım'da (giriş yoksa tanıtımda) seçtiği ilçe.
  const districtId = ilce;
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const [query, setQuery] = useState("");
  const [bugun, setBugun] = useState(false);
  const yakin = useKonum();
  const [ready, setReady] = useState(firstPaintDone);
  const searching = query.trim().length > 0;

  // İlk açılışta (giriş yoksa ve tanıtım görülmediyse) kısa tanıtım.
  useEffect(() => {
    if (user) return;
    let iptal = false;
    depo.oku<boolean>(ANAHTAR.tanitim).then((goruldu) => {
      if (!iptal && !goruldu) router.push("/tanitim");
    });
    return () => {
      iptal = true;
    };
    // Yalnızca açılışta bir kez bakılır.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (ready) return;
    const t = setTimeout(() => {
      firstPaintDone = true;
      setReady(true);
    }, FIRST_PAINT_MS);
    return () => clearTimeout(t);
  }, [ready]);

  const acik = useBolgeAcik();
  const yakinda = !!districtId && !acik(districtId);
  const filter = { districtId, categoryId, query, bugun, acik };
  // Yakınımda açıkken konumu bilinen mekanlar yakından uzağa, konumu olmayanlar sonda.
  const uzaklik = (b: { konum?: { lat: number; lng: number } }) =>
    yakin.konum && b.konum ? mesafeMetre(yakin.konum, b.konum) : undefined;
  const yakinaGore = <T,>(list: T[], b: (x: T) => { konum?: { lat: number; lng: number } }) =>
    yakin.acik ? [...list].sort((x, y) => (uzaklik(b(x)) ?? Infinity) - (uzaklik(b(y)) ?? Infinity)) : list;
  const mesafeOf = (b: { konum?: { lat: number; lng: number } }) => {
    const m = uzaklik(b);
    return m === undefined ? undefined : mesafeYaz(m);
  };
  const featured = yakinaGore(listFeatured(filter), (k) => k.business);
  const venues = yakinaGore(listBusinesses(filter), (b) => b);
  const matchingCampaigns = listCampaigns(filter);
  const latest = matchingCampaigns.slice(0, 4);
  const place = districtId ? getDistrict(districtId)?.name : "Amasya";

  // Bu sayfayı yalnızca müşteriler görür; iş yeri ve yönetici kendi modunda açılır.
  const accountHref = !user ? "/giris" : "/hesabim";

  return (
    <View style={{ flex: 1, backgroundColor: c.surface }}>
      {/* Üst bant: logo ve hesap. İnce, sabit; asıl karşılama içerikte. */}
      <View
        style={{
          paddingTop: insets.top + space[2],
          paddingHorizontal: space[4],
          paddingBottom: space[2],
          backgroundColor: c.surface,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Text variant="title1" color="brand" style={{ letterSpacing: -1.2 }}>
          keskee
        </Text>
        <Link href={accountHref} asChild>
          {/* Profil: girişte adın baş harfi, giriş yoksa kişi simgesi. */}
          <PressableScale
            accessibilityRole="link"
            accessibilityLabel="Profil"
            hitSlop={8}
            haptic="light"
            style={{
              width: 36,
              height: 36,
              borderRadius: radius.sm,
              backgroundColor: user ? c.ink : "transparent",
              borderWidth: user ? 0 : 1,
              borderColor: c.line,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {user ? (
              <Text variant="label" style={{ color: c.surface }}>
                {(user.name.trim()[0] ?? "?").toLocaleUpperCase("tr")}
              </Text>
            ) : (
              <Icon ios="person" md="person" size={18} color={c.inkMuted} />
            )}
          </PressableScale>
        </Link>
      </View>

      <Screen contentStyle={{ paddingTop: 0 }}>
        {/* Karşılama: tarih, yer ve Amasya silueti */}
        <View style={{ gap: space[2] }}>
          <Text variant="bodySm" color="inkMuted">
            {bugunYazi()} · {place}
            {matchingCampaigns.length > 0 ? `, ${matchingCampaigns.length} kampanya` : ""}
          </Text>
          <AmasyaCizgi style={{ marginHorizontal: -space[1] }} />
        </View>

        {/* KeePara: bakiye ve bugünkü giriş ödülü */}
        <View style={{ marginTop: -space[3] }}>
          <KeeParaSeridi />
        </View>

        {/* Arama: kampanya, kafe, restoran, kahveci, pastane */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            height: 44,
            paddingHorizontal: space[3],
            borderRadius: radius.md,
            backgroundColor: c.surfaceSunken,
            gap: space[2],
          }}
        >
          <Icon ios="magnifyingglass" md="search" size={17} color={c.inkMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Ne yesem, nerede içsem?"
            placeholderTextColor={c.inkMuted}
            returnKeyType="search"
            autoCorrect={false}
            clearButtonMode="while-editing"
            accessibilityLabel="Kampanya, kafe ya da restoran ara"
            style={[typography.body, { flex: 1, color: c.ink, height: "100%" }]}
          />
          {searching ? (
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="Aramayı temizle"
              onPress={() => setQuery("")}
              haptic="light"
              hitSlop={8}
            >
              <Icon ios="xmark.circle.fill" md="cancel" size={18} color={c.inkMuted} />
            </PressableScale>
          ) : null}
        </View>

        {/* Kategori seçimi */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginHorizontal: -space[4] }}
          contentContainerStyle={{ gap: space[5], paddingHorizontal: space[4] }}
        >
          <TabText
            label="Her şey"
            selected={!categoryId}
            onPress={() => setCategoryId(undefined)}
          />
          {categories.map((k) => (
            <TabText
              key={k.id}
              label={k.name}
              selected={categoryId === k.id}
              onPress={() => setCategoryId(k.id)}
            />
          ))}
        </ScrollView>

        {/* Hızlı süzgeçler: yakınımda (konum izniyle) ve bugün kullanılabilenler */}
        <View style={{ flexDirection: "row", gap: space[2], marginTop: -space[3] }}>
          <Chip
            label={yakin.durum === "bekliyor" ? "Konum alınıyor…" : "Yakınımda"}
            selected={yakin.durum !== "kapali"}
            onPress={() => (yakin.durum === "kapali" ? void yakin.ac() : yakin.kapat())}
          />
          <Chip label="Bugün geçerli" selected={bugun} onPress={() => setBugun((v) => !v)} />
        </View>

        {!searching && featured.length > 0 ? (
          <Section title="Bu hafta öne çıkanlar">
            <FeaturedCarousel items={featured} />
          </Section>
        ) : null}

        {searching ? (
          <Section title="Kampanyalar" note={`${matchingCampaigns.length} sonuç`}>
            {matchingCampaigns.length === 0 ? (
              <EmptyState
                icon={{ ios: "magnifyingglass", md: "search_off" }}
                title="Kampanya bulunamadı"
                description={`“${query.trim()}” için yayında kampanya yok. Başka bir kelime dene.`}
              />
            ) : (
              <View style={{ gap: space[4] }}>
                {matchingCampaigns.map((k, i) => (
                  <Appear key={k.id} index={i}>
                    <CampaignCard campaign={k} featured={k.featured} mesafe={mesafeOf(k.business)} />
                  </Appear>
                ))}
              </View>
            )}
          </Section>
        ) : null}

        <Section
          title="Mekanlar"
          note={searching ? `${venues.length} sonuç` : `${venues.length} yer${yakin.acik ? ", yakından uzağa" : ""}`}
        >
          {!ready ? (
            <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: space[3], rowGap: space[5] }}>
              {[0, 1, 2, 3].map((i) => (
                <View key={i} style={{ flexBasis: "45%", flexGrow: 1, maxWidth: "49%" }}>
                  <VenueCardSkeleton />
                </View>
              ))}
            </View>
          ) : venues.length === 0 ? (
            <EmptyState
              icon={{ ios: searching ? "magnifyingglass" : "storefront", md: searching ? "search_off" : "storefront" }}
              title={yakinda ? `${place} yakında` : searching ? "Mekan bulunamadı" : bugun ? "Bugün geçerli kampanya yok" : "Henüz üye iş yeri yok"}
              description={
                yakinda
                  ? "keskee bu ilçede henüz yayında değil. Hesabım’dan başka bir ilçe seçebilirsin."
                  : searching
                  ? `“${query.trim()}” için mekan bulunamadı.`
                  : bugun
                    ? "Bu seçimde bugün kullanılabilen kampanya yok. Yarın yine bak ya da tüm günleri göster."
                    : "Bu seçimde henüz üye iş yeri yok. Başka bir kategori seç."
              }
              action={
                searching
                  ? { title: "Aramayı temizle", onPress: () => setQuery("") }
                  : bugun
                    ? { title: "Tüm günleri göster", onPress: () => setBugun(false) }
                    : categoryId
                    ? { title: "Her şeyi göster", onPress: () => setCategoryId(undefined) }
                    : undefined
              }
            />
          ) : (
            <View
              style={{ flexDirection: "row", flexWrap: "wrap", columnGap: space[3], rowGap: space[5] }}
            >
              {venues.map((b, i) => (
                <Appear
                  key={b.id}
                  index={i}
                  style={{ flexBasis: "45%", flexGrow: 1, maxWidth: "49%" }}
                >
                  <VenueCard business={b} liveCount={b.liveCampaigns.length} mesafe={mesafeOf(b)} />
                </Appear>
              ))}
            </View>
          )}
        </Section>

        {searching ? null : (
          <Section
            title="Bitmeden yetiş"
            action={
              <Link
                href={{
                  pathname: "/kampanyalar",
                  params: {
                    ilce: districtId
                      ? getDistrict(districtId)?.slug
                      : undefined,
                    kategori: categoryId,
                  },
                }}
                asChild
              >
                <SectionAction label="Tümünü gör" />
              </Link>
            }
          >
            {latest.length === 0 ? (
              <EmptyState
                icon={{ ios: "tag", md: "sell" }}
                title="Yayında kampanya yok"
                description="Bu seçimde şu an yayında kampanya yok. Yakında yenileri eklenecek."
              />
            ) : (
              <View style={{ gap: space[4] }}>
                {latest.map((k, i) => (
                  <Appear key={k.id} index={i}>
                    <CampaignCard campaign={k} mesafe={mesafeOf(k.business)} />
                  </Appear>
                ))}
              </View>
            )}
          </Section>
        )}
      </Screen>
    </View>
  );
}
