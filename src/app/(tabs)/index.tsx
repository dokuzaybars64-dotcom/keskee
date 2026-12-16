import { Link, router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SymbolView } from "expo-symbols";

import { Button } from "@/components/button";
import { CampaignCard, VenueCard } from "@/components/cards";
import { Chip } from "@/components/chip";
import { Screen, Section } from "@/components/screen";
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

export default function Home() {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  // İlçe ana sayfada seçilmez: müşterinin kayıtta / Hesabım'da seçtiği ilçe kullanılır.
  const districtId = user?.districtId;
  const [categoryId, setCategoryId] = useState<string | undefined>();
  const [query, setQuery] = useState("");
  const searching = query.trim().length > 0;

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
          backgroundColor: c.brandWash,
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
            <Text variant="bodySm" color="inkMuted">
              {place} kampanyaları
            </Text>
          </View>
          <Link href={accountHref} asChild>
            {/* Küçük daire profil butonu: girişte adın baş harfi, giriş yoksa kişi simgesi. */}
            <Pressable
              accessibilityRole="link"
              accessibilityLabel="Profil"
              hitSlop={8}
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
                <SymbolView
                  name={{ ios: "person", android: "person" }}
                  tintColor={c.inkMuted}
                  size={22}
                  fallback={<Text color="inkMuted">👤</Text>}
                />
              )}
            </Pressable>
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
            backgroundColor: c.surfaceRaised,
            gap: space[2],
          }}
        >
          <Text color="inkMuted">🔍</Text>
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
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Aramayı temizle"
              onPress={() => setQuery("")}
              hitSlop={8}
            >
              <Text variant="label" color="brandText">
                Temizle
              </Text>
            </Pressable>
          ) : null}
        </View>

        {/* Kategori seçimi */}
        <View style={{ gap: space[2] }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: space[2] }}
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
        </View>

        {!searching && featured.length > 0 ? (
          <Section title="Öne çıkan kampanyalar">
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: space[3], paddingBottom: space[2] }}
            >
              {featured.map((k) => (
                <View key={k.id} style={{ width: 300 }}>
                  <CampaignCard campaign={k} featured />
                </View>
              ))}
            </ScrollView>
          </Section>
        ) : null}

        {searching ? (
          <Section title={`Kampanyalar (${matchingCampaigns.length})`}>
            {matchingCampaigns.length === 0 ? (
              <Text color="inkMuted">
                “{query.trim()}” için kampanya bulunamadı.
              </Text>
            ) : (
              <View style={{ gap: space[3] }}>
                {matchingCampaigns.map((k) => (
                  <CampaignCard key={k.id} campaign={k} featured={k.featured} />
                ))}
              </View>
            )}
          </Section>
        ) : null}

        <Section
          title={
            searching ? `Mekanlar (${venues.length})` : "Kafe ve restoranlar"
          }
        >
          {venues.length === 0 ? (
            <Text color="inkMuted">
              {searching
                ? `“${query.trim()}” için mekan bulunamadı.`
                : "Bu seçimde henüz üye iş yeri yok."}
            </Text>
          ) : (
            <View
              style={{ flexDirection: "row", flexWrap: "wrap", gap: space[3] }}
            >
              {venues.map((b) => (
                <View
                  key={b.id}
                  style={{ flexBasis: "45%", flexGrow: 1, maxWidth: "49%" }}
                >
                  <VenueCard business={b} liveCount={b.liveCampaigns.length} />
                </View>
              ))}
            </View>
          )}
        </Section>

        {searching ? null : (
          <Section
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
                <Pressable accessibilityRole="link">
                  <Text variant="label" color="brandText">
                    Tümünü gör
                  </Text>
                </Pressable>
              </Link>
            }
          >
            {latest.length === 0 ? (
              <Text color="inkMuted">Bu seçimde yayında kampanya yok.</Text>
            ) : (
              <View style={{ gap: space[3] }}>
                {latest.map((k) => (
                  <CampaignCard key={k.id} campaign={k} />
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
