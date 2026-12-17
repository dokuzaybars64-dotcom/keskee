import { create } from 'qrcode';
import { useMemo } from 'react';
import Svg, { Path, Rect } from 'react-native-svg';

/** QR modüllerini tek bir SVG yolu olarak çizer (her kare ayrı öğe olmasın). */
function qrYolu(icerik: string) {
  const qr = create(icerik, { errorCorrectionLevel: 'M' });
  const n = qr.modules.size;
  const d: string[] = [];
  for (let y = 0; y < n; y++) {
    let x = 0;
    while (x < n) {
      if (!qr.modules.get(y, x)) {
        x++;
        continue;
      }
      // Yan yana dolu kareleri tek dikdörtgende birleştir.
      let w = 1;
      while (x + w < n && qr.modules.get(y, x + w)) w++;
      d.push(`M${x} ${y}h${w}v1h-${w}z`);
      x += w;
    }
  }
  return { n, d: d.join('') };
}

/** QR kod: kenarda 2 modül boşluk (okunabilirlik için yeter). */
export function QrKod({ icerik, boyut, renk, zemin }: { icerik: string; boyut: number; renk: string; zemin: string }) {
  const { n, d } = useMemo(() => qrYolu(icerik), [icerik]);
  const k = 2;
  return (
    <Svg width={boyut} height={boyut} viewBox={`${-k} ${-k} ${n + 2 * k} ${n + 2 * k}`} accessibilityLabel="Kasa QR kodu">
      <Rect x={-k} y={-k} width={n + 2 * k} height={n + 2 * k} fill={zemin} />
      <Path d={d} fill={renk} />
    </Svg>
  );
}

/** Yazdırma sayfası için SVG metni. */
export function qrSvgMetni(icerik: string, renk = '#141414') {
  const { n, d } = qrYolu(icerik);
  const k = 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-k} ${-k} ${n + 2 * k} ${n + 2 * k}" shape-rendering="crispEdges"><rect x="${-k}" y="${-k}" width="${n + 2 * k}" height="${n + 2 * k}" fill="#fff"/><path d="${d}" fill="${renk}"/></svg>`;
}
