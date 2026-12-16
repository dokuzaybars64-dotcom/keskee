/**
 * keskee logosundan uygulama simgesi, Android simgeleri, açılış görseli ve favicon üretir.
 * Kullanım: RESVG=<@resvg/resvg-js klasörü> node scripts/make-icons.js
 * (resvg projeye eklenmez; geçici bir klasöre kurulup yolu verilir.)
 */
const fs = require('fs');
const path = require('path');
const { Resvg } = require(process.env.RESVG || '@resvg/resvg-js');

const root = path.join(__dirname, '..');
const out = (f) => path.join(root, 'assets', 'images', f);
const font = path.join(root, 'node_modules/@expo-google-fonts/plus-jakarta-sans/800ExtraBold/PlusJakartaSans_800ExtraBold.ttf');
const RED = '#E30A17';

const logo = (size, fontSize, { kee = 'rgba(255,255,255,0.72)', kes = '#FFFFFF', bg, rx = 0, y = 0.5 } = {}) => `
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  ${bg ? `<rect width="${size}" height="${size}" rx="${rx}" fill="${bg}"/>` : ''}
  <text x="${size / 2}" y="${size * y}" dominant-baseline="central" text-anchor="middle"
        font-family="Plus Jakarta Sans" font-weight="800" font-size="${fontSize}" letter-spacing="${-fontSize * 0.03}">
    <tspan fill="${kes}">kes</tspan><tspan fill="${kee}">kee</tspan>
  </text>
</svg>`;

const render = (svg, file, width) => {
  const r = new Resvg(svg, {
    fitTo: width ? { mode: 'width', value: width } : { mode: 'original' },
    font: { fontFiles: [font], loadSystemFonts: false, defaultFontFamily: 'Plus Jakarta Sans' },
  });
  fs.writeFileSync(out(file), r.render().asPng());
  console.log('yazıldı', file);
};

// iOS / genel simge: kırmızı zemin, ortada logo (köşeleri sistem yuvarlar).
render(logo(1024, 250, { bg: RED, y: 0.47 }), 'icon.png');
// Android uyarlanabilir simge: ön yüz güvenli alanda (ortadaki %66), zemin düz kırmızı.
render(logo(1024, 165, {}), 'android-icon-foreground.png');
render(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect width="1024" height="1024" fill="${RED}"/></svg>`, 'android-icon-background.png');
render(logo(1024, 165, { kee: '#FFFFFF' }), 'android-icon-monochrome.png');
// Açılış görseli: saydam zemin üstünde beyaz logo (zemin rengi app.json'da kırmızı).
render(logo(1024, 250, {}), 'splash-icon.png');
// Favicon: kırmızı yuvarlak kare içinde "k".
render(`
<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 192 192">
  <rect width="192" height="192" rx="44" fill="${RED}"/>
  <text x="96" y="92" dominant-baseline="central" text-anchor="middle" font-family="Plus Jakarta Sans" font-weight="800" font-size="150" fill="#FFFFFF">k</text>
</svg>`, 'favicon.png', 48);
