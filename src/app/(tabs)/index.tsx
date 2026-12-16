import { Link, router } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Appear } from "@/components/appear";
import { Button } from "@/components/button";
import { CampaignCard, VenueCard } from "@/components/cards";
import { Chip } from "@/components/chip";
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
  listCampaigns,
  listFeatured,
} from "@/data";
import { useAuth } from "@/lib/auth";
import { radius, space, typography, useColors } from "@/theme";

/** Ana sayfa ilk açılışta iskeleti ne kadar göstersin (ms). */
const FIRST_PAINT_MS = 450;
let firstPaintDone = false;

export default function Home() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  // İlçe ana sayfada seçilmez: müşterinin kayıtta / Hesabım'da seçtiği ilçe kullanılır.
  const districtId = user?.districtId;
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const [query, setQuery] = useState("");
  const [ready, setReady] = useState(firstPaintDone);
  const searching = query.trim().length > 0;

  useEffect(() => {
    if (ready) return;
    const t = setTimeout(() => {
      firstPaintDone = true;
      setReady(true);
    }, FIRST_PAINT_MS);
    return () => clearTimeout(t);
  }, [ready]);

  const filter = { districtId, categoryId, query };
  const featured = listFeatured(filter);
  const venues = listBusinesses(filter);
  const matchingCampaigns = listCampaigns(filter);
  const latest = matchingCampaigns.slice(0, 4);
  const place = districtId ? getDistrict(districtId)?.name : "Amasya";

  const accountHref = !user
    ? "/giris"
    : user.role === "isyeri"
      ? "/isyeri/panel"
      : "/hesabim";

  return (
    <View style={{ flex: 1, backgroundColor: c.surface }}>
      {/* Üst bant: logo ve hesap */}
      <View
        style={{
          paddingTop: insets.top + space[3],
          paddingHorizontal: space[4],
          paddingBottom: space[3],
          backgroundColor: c.surface,
          borderBottomWidth: 1,
          borderBottomColor: c.line,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View>
            <Text variant="title1" style={{ color: c.brandInk }}>
              kes
              <Text variant="title1" color="brand">
                kee
              </Text>
            </Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Icon ios="mappin.and.ellipse" md="location_on" size={13} color={c.inkMuted} />
              <Text variant="bodySm" color="inkMuted">
                {place} kampanyaları
              </Text>
            </View>
          </View>
          <Link href={accountHref} asChild>
            {/* Küçük daire profil butonu: girişte adın baş harfi, giriş yoksa kişi simgesi. */}
            <PressableScale
              accessibilityRole="link"
              accessibilityLabel="Profil"
              hitSlop={8}
              haptic="light"
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: user ? c.brand : c.surfaceRaised,
                borderWidth: user ? 0 : 1,
                borderColor: c.line,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {user ? (
                <Text variant="label" color="onBrand">
                  {(user.name.trim()[0] ?? "?").toLocaleUpperCase("tr")}
                </Text>
              ) : (
                <Icon ios="person" md="person" size={20} color={c.inkMuted} />
              )}
            </PressableScale>
          </Link>
        </View>
      </View>

      <Screen>
        {/* Arama: kampanya, kafe, restoran, kahveci, pastane */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            height: 48,
            paddingHorizontal: space[4],
            borderRadius: radius.pill,
            borderWidth: 1,
            borderColor: c.line,
            backgroundColor: c.surfaceSunken,
            gap: space[2],
          }}
        >
          <Icon ios="magnifyingglass" md="search" size={18} color={c.inkMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Kampanya, kafe, restoran ara"
            placeholderTextColor={c.inkDisabled}
            returnKeyType="search"
            autoCorrect={false}
            clearButtonMode="while-editing"
            accessibilityLabel="Ara"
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
          contentContainerStyle={{ gap: space[2], paddingHorizontal: space[4] }}
        >
          <Chip
            label="Her şey"
            selected={!categoryId}
            onPress={() => setCategoryId(undefined)}
          />
          {categories.map((k) => (
            <Chip
              key={k.id}
              label={k.name}
              selected={categoryId === k.id}
              onPress={() => setCategoryId(k.id)}
            />
          ))}
        </ScrollView>

        {!searching && featured.length > 0 ? (
          <Section overline="SEÇKİ" title="Öne çıkan kampanyalar">
            <FeaturedCarousel items={featured} />
          </Section>
        ) : null}

        {searching ? (
          <Section overline="ARAMA" title={`Kampanyalar (${matchingCampaigns.length})`}>
            {matchingCampaigns.length === 0 ? (
              <EmptyState
                icon={{ ios: "magnifyingglass", md: "search_off" }}
                title="Kampanya bulunamadı"
                description={`“${query.trim()}” için yayında kampanya yok. Başka bir kelime dene.`}
              />
            ) : (
              <View style={{ gap: space[3] }}>
                {matchingCampaigns.map((k, i) => (
                  <Appear key={k.id} index={i}>
                    <CampaignCard campaign={k} featured={k.featured} />
                  </Appear>
                ))}
              </View>
            )}
          </Section>
        ) : null}

        <Section
          overline={searching ? undefined : "AMASYA"}
          title={
            searching ? `Mekanlar (${venues.length})` : "Kafe ve restoranlar"
          }
        >
          {!ready ? (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[3] }}>
              {[0, 1, 2, 3].map((i) => (
                <View key={i} style={{ flexBasis: "45%", flexGrow: 1, maxWidth: "49%" }}>
                  <VenueCardSkeleton />
                </View>
              ))}
            </View>
          ) : venues.length === 0 ? (
            <EmptyState
              icon={{ ios: searching ? "magnifyingglass" : "storefront", md: searching ? "search_off" : "storefront" }}
              title={searching ? "Mekan bulunamadı" : "Henüz üye iş yeri yok"}
              description={
                searching
                  ? `“${query.trim()}” için mekan bulunamadı.`
                  : "Bu seçimde henüz üye iş yeri yok. Başka bir kategori seç."
              }
              action={
                searching
                  ? { title: "Aramayı temizle", onPress: () => setQuery("") }
                  : categoryId
                    ? { title: "Her şeyi göster", onPress: () => setCategoryId(undefined) }
                    : undefined
              }
            />
          ) : (
            <View
              style={{ flexDirection: "row", flexWrap: "wrap", gap: space[3] }}
            >
              {venues.map((b, i) => (
                <Appear
                  key={b.id}
                  index={i}
                  style={{ flexBasis: "45%", flexGrow: 1, maxWidth: "49%" }}
                >
                  <VenueCard business={b} liveCount={b.liveCampaigns.length} />
                </Appear>
              ))}
            </View>
          )}
        </Section>

        {searching ? null : (
          <Section
            overline="SON FIRSATLAR"
            title="Yakında bitenler"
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
              <View style={{ gap: space[3] }}>
                {latest.map((k, i) => (
                  <Appear key={k.id} index={i}>
                    <CampaignCard campaign={k} />
                  </Appear>
                ))}
              </View>
            )}
          </Section>
        )}

        <View
          style={{
            backgroundColor: c.brandWash,
            borderRadius: radius.xl,
            padding: space[5],
            gap: space[3],
          }}
        >
          <Text variant="title3" color="brandInk">
            İşletmeniz Amasya’da mı?
          </Text>
          <Text color="inkMuted">
            Üye iş yeri olun, kampanyalarınızı tüm Amasya’ya duyurun.
          </Text>
          <Button
            title="Üye iş yeri girişi"
            variant="outline"
            onPress={() => router.push("/isyeri/giris")}
          />
        </View>
      </Screen>
    </View>
  );
}
