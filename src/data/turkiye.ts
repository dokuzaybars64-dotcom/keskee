/**
 * TÜRKİYE İL VE İLÇELERİ. 81 il (plaka sırasıyla) ve ilçeleri; yönetici panelindeki bölge
 * yönetimi bu listeden çalışır. Büyükşehirlerde "Merkez" ilçesi yoktur (merkez ilçeler adıyla
 * yazılır), diğer illerde "Merkez" ilk sıradadır.
 *
 * Kimlikler: il → slug ("amasya"), ilçe → "il-ilce" ("amasya-merzifon").
 */

export type Il = { id: string; plaka: number; ad: string; ilceler: Ilce[] };
export type Ilce = { id: string; ilId: string; ad: string; slug: string };

/** Türkçe karakterleri sadeleştirip küçük harfli slug üretir ("Gümüşhacıköy" → "gumushacikoy"). */
export function slugla(s: string) {
  return s
    .toLocaleLowerCase('tr')
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ı/g, 'i')
    .replace(/İ/g, 'i')
    .replace(/i̇/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ş/g, 's')
    .replace(/ü/g, 'u')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** [il adı, ilçeler] — plaka sırası dizideki sıradır (1'den başlar). */
const HAM: [string, string][] = [
  ['Adana', 'Aladağ,Ceyhan,Çukurova,Feke,İmamoğlu,Karaisalı,Karataş,Kozan,Pozantı,Saimbeyli,Sarıçam,Seyhan,Tufanbeyli,Yumurtalık,Yüreğir'],
  ['Adıyaman', 'Merkez,Besni,Çelikhan,Gerger,Gölbaşı,Kahta,Samsat,Sincik,Tut'],
  ['Afyonkarahisar', 'Merkez,Başmakçı,Bayat,Bolvadin,Çay,Çobanlar,Dazkırı,Dinar,Emirdağ,Evciler,Hocalar,İhsaniye,İscehisar,Kızılören,Sandıklı,Sinanpaşa,Sultandağı,Şuhut'],
  ['Ağrı', 'Merkez,Diyadin,Doğubayazıt,Eleşkirt,Hamur,Patnos,Taşlıçay,Tutak'],
  ['Amasya', 'Merkez,Göynücek,Gümüşhacıköy,Hamamözü,Merzifon,Suluova,Taşova'],
  ['Ankara', 'Akyurt,Altındağ,Ayaş,Bala,Beypazarı,Çamlıdere,Çankaya,Çubuk,Elmadağ,Etimesgut,Evren,Gölbaşı,Güdül,Haymana,Kahramankazan,Kalecik,Keçiören,Kızılcahamam,Mamak,Nallıhan,Polatlı,Pursaklar,Sincan,Şereflikoçhisar,Yenimahalle'],
  ['Antalya', 'Akseki,Aksu,Alanya,Demre,Döşemealtı,Elmalı,Finike,Gazipaşa,Gündoğmuş,İbradı,Kaş,Kemer,Kepez,Konyaaltı,Korkuteli,Kumluca,Manavgat,Muratpaşa,Serik'],
  ['Artvin', 'Merkez,Ardanuç,Arhavi,Borçka,Hopa,Kemalpaşa,Murgul,Şavşat,Yusufeli'],
  ['Aydın', 'Bozdoğan,Buharkent,Çine,Didim,Efeler,Germencik,İncirliova,Karacasu,Karpuzlu,Koçarlı,Köşk,Kuşadası,Kuyucak,Nazilli,Söke,Sultanhisar,Yenipazar'],
  ['Balıkesir', 'Altıeylül,Ayvalık,Balya,Bandırma,Bigadiç,Burhaniye,Dursunbey,Edremit,Erdek,Gömeç,Gönen,Havran,İvrindi,Karesi,Kepsut,Manyas,Marmara,Savaştepe,Sındırgı,Susurluk'],
  ['Bilecik', 'Merkez,Bozüyük,Gölpazarı,İnhisar,Osmaneli,Pazaryeri,Söğüt,Yenipazar'],
  ['Bingöl', 'Merkez,Adaklı,Genç,Karlıova,Kiğı,Solhan,Yayladere,Yedisu'],
  ['Bitlis', 'Merkez,Adilcevaz,Ahlat,Güroymak,Hizan,Mutki,Tatvan'],
  ['Bolu', 'Merkez,Dörtdivan,Gerede,Göynük,Kıbrıscık,Mengen,Mudurnu,Seben,Yeniçağa'],
  ['Burdur', 'Merkez,Ağlasun,Altınyayla,Bucak,Çavdır,Çeltikçi,Gölhisar,Karamanlı,Kemer,Tefenni,Yeşilova'],
  ['Bursa', 'Büyükorhan,Gemlik,Gürsu,Harmancık,İnegöl,İznik,Karacabey,Keles,Kestel,Mudanya,Mustafakemalpaşa,Nilüfer,Orhaneli,Orhangazi,Osmangazi,Yenişehir,Yıldırım'],
  ['Çanakkale', 'Merkez,Ayvacık,Bayramiç,Biga,Bozcaada,Çan,Eceabat,Ezine,Gelibolu,Gökçeada,Lapseki,Yenice'],
  ['Çankırı', 'Merkez,Atkaracalar,Bayramören,Çerkeş,Eldivan,Ilgaz,Kızılırmak,Korgun,Kurşunlu,Orta,Şabanözü,Yapraklı'],
  ['Çorum', 'Merkez,Alaca,Bayat,Boğazkale,Dodurga,İskilip,Kargı,Laçin,Mecitözü,Oğuzlar,Ortaköy,Osmancık,Sungurlu,Uğurludağ'],
  ['Denizli', 'Acıpayam,Babadağ,Baklan,Bekilli,Beyağaç,Bozkurt,Buldan,Çal,Çameli,Çardak,Çivril,Güney,Honaz,Kale,Merkezefendi,Pamukkale,Sarayköy,Serinhisar,Tavas'],
  ['Diyarbakır', 'Bağlar,Bismil,Çermik,Çınar,Çüngüş,Dicle,Eğil,Ergani,Hani,Hazro,Kayapınar,Kocaköy,Kulp,Lice,Silvan,Sur,Yenişehir'],
  ['Edirne', 'Merkez,Enez,Havsa,İpsala,Keşan,Lalapaşa,Meriç,Süloğlu,Uzunköprü'],
  ['Elazığ', 'Merkez,Ağın,Alacakaya,Arıcak,Baskil,Karakoçan,Keban,Kovancılar,Maden,Palu,Sivrice'],
  ['Erzincan', 'Merkez,Çayırlı,İliç,Kemah,Kemaliye,Otlukbeli,Refahiye,Tercan,Üzümlü'],
  ['Erzurum', 'Aşkale,Aziziye,Çat,Hınıs,Horasan,İspir,Karaçoban,Karayazı,Köprüköy,Narman,Oltu,Olur,Palandöken,Pasinler,Pazaryolu,Şenkaya,Tekman,Tortum,Uzundere,Yakutiye'],
  ['Eskişehir', 'Alpu,Beylikova,Çifteler,Günyüzü,Han,İnönü,Mahmudiye,Mihalgazi,Mihalıççık,Odunpazarı,Sarıcakaya,Seyitgazi,Sivrihisar,Tepebaşı'],
  ['Gaziantep', 'Araban,İslahiye,Karkamış,Nizip,Nurdağı,Oğuzeli,Şahinbey,Şehitkamil,Yavuzeli'],
  ['Giresun', 'Merkez,Alucra,Bulancak,Çamoluk,Çanakçı,Dereli,Doğankent,Espiye,Eynesil,Görele,Güce,Keşap,Piraziz,Şebinkarahisar,Tirebolu,Yağlıdere'],
  ['Gümüşhane', 'Merkez,Kelkit,Köse,Kürtün,Şiran,Torul'],
  ['Hakkari', 'Merkez,Çukurca,Derecik,Şemdinli,Yüksekova'],
  ['Hatay', 'Altınözü,Antakya,Arsuz,Belen,Defne,Dörtyol,Erzin,Hassa,İskenderun,Kırıkhan,Kumlu,Payas,Reyhanlı,Samandağ,Yayladağı'],
  ['Isparta', 'Merkez,Aksu,Atabey,Eğirdir,Gelendost,Gönen,Keçiborlu,Senirkent,Sütçüler,Şarkikaraağaç,Uluborlu,Yalvaç,Yenişarbademli'],
  ['Mersin', 'Akdeniz,Anamur,Aydıncık,Bozyazı,Çamlıyayla,Erdemli,Gülnar,Mezitli,Mut,Silifke,Tarsus,Toroslar,Yenişehir'],
  ['İstanbul', 'Adalar,Arnavutköy,Ataşehir,Avcılar,Bağcılar,Bahçelievler,Bakırköy,Başakşehir,Bayrampaşa,Beşiktaş,Beykoz,Beylikdüzü,Beyoğlu,Büyükçekmece,Çatalca,Çekmeköy,Esenler,Esenyurt,Eyüpsultan,Fatih,Gaziosmanpaşa,Güngören,Kadıköy,Kağıthane,Kartal,Küçükçekmece,Maltepe,Pendik,Sancaktepe,Sarıyer,Silivri,Sultanbeyli,Sultangazi,Şile,Şişli,Tuzla,Ümraniye,Üsküdar,Zeytinburnu'],
  ['İzmir', 'Aliağa,Balçova,Bayındır,Bayraklı,Bergama,Beydağ,Bornova,Buca,Çeşme,Çiğli,Dikili,Foça,Gaziemir,Güzelbahçe,Karabağlar,Karaburun,Karşıyaka,Kemalpaşa,Kınık,Kiraz,Konak,Menderes,Menemen,Narlıdere,Ödemiş,Seferihisar,Selçuk,Tire,Torbalı,Urla'],
  ['Kars', 'Merkez,Akyaka,Arpaçay,Digor,Kağızman,Sarıkamış,Selim,Susuz'],
  ['Kastamonu', 'Merkez,Abana,Ağlı,Araç,Azdavay,Bozkurt,Cide,Çatalzeytin,Daday,Devrekani,Doğanyurt,Hanönü,İhsangazi,İnebolu,Küre,Pınarbaşı,Seydiler,Şenpazar,Taşköprü,Tosya'],
  ['Kayseri', 'Akkışla,Bünyan,Develi,Felahiye,Hacılar,İncesu,Kocasinan,Melikgazi,Özvatan,Pınarbaşı,Sarıoğlan,Sarız,Talas,Tomarza,Yahyalı,Yeşilhisar'],
  ['Kırklareli', 'Merkez,Babaeski,Demirköy,Kofçaz,Lüleburgaz,Pehlivanköy,Pınarhisar,Vize'],
  ['Kırşehir', 'Merkez,Akçakent,Akpınar,Boztepe,Çiçekdağı,Kaman,Mucur'],
  ['Kocaeli', 'Başiskele,Çayırova,Darıca,Derince,Dilovası,Gebze,Gölcük,İzmit,Kandıra,Karamürsel,Kartepe,Körfez'],
  ['Konya', 'Ahırlı,Akören,Akşehir,Altınekin,Beyşehir,Bozkır,Cihanbeyli,Çeltik,Çumra,Derbent,Derebucak,Doğanhisar,Emirgazi,Ereğli,Güneysınır,Hadim,Halkapınar,Hüyük,Ilgın,Kadınhanı,Karapınar,Karatay,Kulu,Meram,Sarayönü,Selçuklu,Seydişehir,Taşkent,Tuzlukçu,Yalıhüyük,Yunak'],
  ['Kütahya', 'Merkez,Altıntaş,Aslanapa,Çavdarhisar,Domaniç,Dumlupınar,Emet,Gediz,Hisarcık,Pazarlar,Simav,Şaphane,Tavşanlı'],
  ['Malatya', 'Akçadağ,Arapgir,Arguvan,Battalgazi,Darende,Doğanşehir,Doğanyol,Hekimhan,Kale,Kuluncak,Pütürge,Yazıhan,Yeşilyurt'],
  ['Manisa', 'Ahmetli,Akhisar,Alaşehir,Demirci,Gölmarmara,Gördes,Kırkağaç,Köprübaşı,Kula,Salihli,Sarıgöl,Saruhanlı,Selendi,Soma,Şehzadeler,Turgutlu,Yunusemre'],
  ['Kahramanmaraş', 'Afşin,Andırın,Çağlayancerit,Dulkadiroğlu,Ekinözü,Elbistan,Göksun,Nurhak,Onikişubat,Pazarcık,Türkoğlu'],
  ['Mardin', 'Artuklu,Dargeçit,Derik,Kızıltepe,Mazıdağı,Midyat,Nusaybin,Ömerli,Savur,Yeşilli'],
  ['Muğla', 'Bodrum,Dalaman,Datça,Fethiye,Kavaklıdere,Köyceğiz,Marmaris,Menteşe,Milas,Ortaca,Seydikemer,Ula,Yatağan'],
  ['Muş', 'Merkez,Bulanık,Hasköy,Korkut,Malazgirt,Varto'],
  ['Nevşehir', 'Merkez,Acıgöl,Avanos,Derinkuyu,Gülşehir,Hacıbektaş,Kozaklı,Ürgüp'],
  ['Niğde', 'Merkez,Altunhisar,Bor,Çamardı,Çiftlik,Ulukışla'],
  ['Ordu', 'Akkuş,Altınordu,Aybastı,Çamaş,Çatalpınar,Çaybaşı,Fatsa,Gölköy,Gülyalı,Gürgentepe,İkizce,Kabadüz,Kabataş,Korgan,Kumru,Mesudiye,Perşembe,Ulubey,Ünye'],
  ['Rize', 'Merkez,Ardeşen,Çamlıhemşin,Çayeli,Derepazarı,Fındıklı,Güneysu,Hemşin,İkizdere,İyidere,Kalkandere,Pazar'],
  ['Sakarya', 'Adapazarı,Akyazı,Arifiye,Erenler,Ferizli,Geyve,Hendek,Karapürçek,Karasu,Kaynarca,Kocaali,Pamukova,Sapanca,Serdivan,Söğütlü,Taraklı'],
  ['Samsun', 'Alaçam,Asarcık,Atakum,Ayvacık,Bafra,Canik,Çarşamba,Havza,İlkadım,Kavak,Ladik,Ondokuzmayıs,Salıpazarı,Tekkeköy,Terme,Vezirköprü,Yakakent'],
  ['Siirt', 'Merkez,Baykan,Eruh,Kurtalan,Pervari,Şirvan,Tillo'],
  ['Sinop', 'Merkez,Ayancık,Boyabat,Dikmen,Durağan,Erfelek,Gerze,Saraydüzü,Türkeli'],
  ['Sivas', 'Merkez,Akıncılar,Altınyayla,Divriği,Doğanşar,Gemerek,Gölova,Gürün,Hafik,İmranlı,Kangal,Koyulhisar,Suşehri,Şarkışla,Ulaş,Yıldızeli,Zara'],
  ['Tekirdağ', 'Çerkezköy,Çorlu,Ergene,Hayrabolu,Kapaklı,Malkara,Marmaraereğlisi,Muratlı,Saray,Süleymanpaşa,Şarköy'],
  ['Tokat', 'Merkez,Almus,Artova,Başçiftlik,Erbaa,Niksar,Pazar,Reşadiye,Sulusaray,Turhal,Yeşilyurt,Zile'],
  ['Trabzon', 'Akçaabat,Araklı,Arsin,Beşikdüzü,Çarşıbaşı,Çaykara,Dernekpazarı,Düzköy,Hayrat,Köprübaşı,Maçka,Of,Ortahisar,Sürmene,Şalpazarı,Tonya,Vakfıkebir,Yomra'],
  ['Tunceli', 'Merkez,Çemişgezek,Hozat,Mazgirt,Nazımiye,Ovacık,Pertek,Pülümür'],
  ['Şanlıurfa', 'Akçakale,Birecik,Bozova,Ceylanpınar,Eyyübiye,Halfeti,Haliliye,Harran,Hilvan,Karaköprü,Siverek,Suruç,Viranşehir'],
  ['Uşak', 'Merkez,Banaz,Eşme,Karahallı,Sivaslı,Ulubey'],
  ['Van', 'Bahçesaray,Başkale,Çaldıran,Çatak,Edremit,Erciş,Gevaş,Gürpınar,İpekyolu,Muradiye,Özalp,Saray,Tuşba'],
  ['Yozgat', 'Merkez,Akdağmadeni,Aydıncık,Boğazlıyan,Çandır,Çayıralan,Çekerek,Kadışehri,Saraykent,Sarıkaya,Sorgun,Şefaatli,Yenifakılı,Yerköy'],
  ['Zonguldak', 'Merkez,Alaplı,Çaycuma,Devrek,Ereğli,Gökçebey,Kilimli,Kozlu'],
  ['Aksaray', 'Merkez,Ağaçören,Eskil,Gülağaç,Güzelyurt,Ortaköy,Sarıyahşi,Sultanhanı'],
  ['Bayburt', 'Merkez,Aydıntepe,Demirözü'],
  ['Karaman', 'Merkez,Ayrancı,Başyayla,Ermenek,Kazımkarabekir,Sarıveliler'],
  ['Kırıkkale', 'Merkez,Bahşılı,Balışeyh,Çelebi,Delice,Karakeçili,Keskin,Sulakyurt,Yahşihan'],
  ['Batman', 'Merkez,Beşiri,Gercüş,Hasankeyf,Kozluk,Sason'],
  ['Şırnak', 'Merkez,Beytüşşebap,Cizre,Güçlükonak,İdil,Silopi,Uludere'],
  ['Bartın', 'Merkez,Amasra,Kurucaşile,Ulus'],
  ['Ardahan', 'Merkez,Çıldır,Damal,Göle,Hanak,Posof'],
  ['Iğdır', 'Merkez,Aralık,Karakoyunlu,Tuzluca'],
  ['Yalova', 'Merkez,Altınova,Armutlu,Çınarcık,Çiftlikköy,Termal'],
  ['Karabük', 'Merkez,Eflani,Eskipazar,Ovacık,Safranbolu,Yenice'],
  ['Kilis', 'Merkez,Elbeyli,Musabeyli,Polateli'],
  ['Osmaniye', 'Merkez,Bahçe,Düziçi,Hasanbeyli,Kadirli,Sumbas,Toprakkale'],
  ['Düzce', 'Merkez,Akçakoca,Cumayeri,Çilimli,Gölyaka,Gümüşova,Kaynaşlı,Yığılca'],
];

export const iller: Il[] = HAM.map(([ad, liste], i) => {
  const ilId = slugla(ad);
  return {
    id: ilId,
    plaka: i + 1,
    ad,
    ilceler: liste.split(',').map((x) => {
      const slug = slugla(x);
      return { id: `${ilId}-${slug}`, ilId, ad: x, slug };
    }),
  };
});

export const toplamIlce = iller.reduce((t, il) => t + il.ilceler.length, 0);

export const getIl = (id: string) => iller.find((il) => il.id === id);
export const getIlce = (id: string) => {
  for (const il of iller) {
    const x = il.ilceler.find((c) => c.id === id);
    if (x) return x;
  }
  return undefined;
};

const ara = (s: string) => slugla(s).replace(/-/g, '');

/** Ada göre arama (Türkçe karakter ve büyük/küçük harf duyarsız). Plaka numarası da aranabilir. */
export function ilAra(q: string) {
  const t = ara(q.trim());
  if (!t) return iller;
  return iller.filter((il) => ara(il.ad).includes(t) || String(il.plaka).padStart(2, '0').startsWith(q.trim()));
}

export function ilceAra(il: Il, q: string) {
  const t = ara(q.trim());
  return t ? il.ilceler.filter((x) => ara(x.ad).includes(t)) : il.ilceler;
}

/**
 * Uygulamanın kendi ilçe kaydını (şimdilik yalnızca Amasya: d1…d7) Türkiye listesindeki ile ve
 * ilçeye çevirir. Supabase bağlanınca işletmeler doğrudan il/ilçe kimliğiyle tutulacak.
 */
export const UYGULAMA_ILI = 'amasya';
export function uygulamaBolgesi(slug: string | undefined): { ilId?: string; ilceId?: string } {
  if (!slug) return {};
  const ilce = getIl(UYGULAMA_ILI)?.ilceler.find((x) => x.slug === slug);
  return ilce ? { ilId: ilce.ilId, ilceId: ilce.id } : { ilId: UYGULAMA_ILI };
}
