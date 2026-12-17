import Svg, { Circle, Path } from 'react-native-svg';

/**
 * Kategoriye göre elle çizilmiş gibi ince çizgi simgeler (48 x 48): ince belli çay bardağı,
 * Türk kahvesi fincanı, tabak ve çatal bıçak, Amasya elması, sahanda yumurta.
 * Fotoğrafı olmayan işletmelerin yer tutucusunda kullanılır.
 */
const CIZIM: Record<string, string> = {
  // İnce belli çay bardağı, tabağı ve buharı
  kafe: 'M17 12 C17 20 20.5 22 20.5 26 C20.5 30 17 32 17 37 H31 C31 32 27.5 30 27.5 26 C27.5 22 31 20 31 12 Z M17.5 16 H30.5 M11 41 H37 M21 8 C23 6 19 4.5 21 2.5 M27 8 C29 6 25 4.5 27 2.5',
  // Türk kahvesi fincanı ve tabağı
  kahveci: 'M11 19 H32 V27 C32 32.5 27.5 36 21.5 36 C15.5 36 11 32.5 11 27 Z M32 22 C37.5 22 37.5 30 32 30 M8 40 H35 M18 14 C20 12 16 10.5 18 8.5 M25 14 C27 12 23 10.5 25 8.5',
  // Tabak, çatal ve bıçak
  restoran: 'M5.5 12 V19 C5.5 21 9.5 21 9.5 19 V12 M7.5 12 V38 M42.5 12 C39.5 15 39 22 42.5 25 V38',
  // Amasya elması: sap ve yaprak
  pastane: 'M24 16 C18 11 9 14 9 24 C9 33 15 40 20 40 C22 40 23 39 24 39 C25 39 26 40 28 40 C33 40 39 33 39 24 C39 14 30 11 24 16 Z M24 16 C24 12 25 9 27.5 7 M25.5 11 C28 7 32.5 7.5 34 8.5 C32 12 28 12.5 25.5 11 Z',
  // Sahan ve sapı
  kahvalti: 'M35 26 H45 M8 26 A13 13 0 1 0 34 26 A13 13 0 1 0 8 26 Z',
};

export function KategoriCizimi({ categoryId, size = 48, color }: { categoryId?: string; size?: number; color: string }) {
  const id = categoryId && CIZIM[categoryId] ? categoryId : 'pastane';
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Path d={CIZIM[id]} stroke={color} strokeWidth={1.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {id === 'restoran' ? (
        <>
          <Circle cx={24.5} cy={25} r={11} stroke={color} strokeWidth={1.6} fill="none" />
          <Circle cx={24.5} cy={25} r={7} stroke={color} strokeWidth={1.2} fill="none" opacity={0.6} />
        </>
      ) : null}
      {id === 'kahvalti' ? (
        <>
          <Circle cx={17.5} cy={23.5} r={3.6} stroke={color} strokeWidth={1.6} fill="none" />
          <Circle cx={25.5} cy={29} r={3.6} stroke={color} strokeWidth={1.6} fill="none" />
        </>
      ) : null}
    </Svg>
  );
}
