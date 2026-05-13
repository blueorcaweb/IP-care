/**
 * Rasterizes public/og.svg and favicon.svg for social / PWA meta tags.
 * Run: npm run build
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const pub = path.join(root, 'public');

async function main() {
  const sharp = (await import('sharp')).default;

  const ogSvg = path.join(pub, 'og.svg');
  const favSvg = path.join(pub, 'favicon.svg');

  if (!fs.existsSync(ogSvg)) {
    console.error('Missing public/og.svg');
    process.exit(1);
  }

  await sharp(ogSvg).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 88, mozjpeg: true }).toFile(path.join(pub, 'og.jpg'));
  console.log('Wrote public/og.jpg');

  const favBuf = fs.existsSync(favSvg) ? favSvg : ogSvg;
  await sharp(favBuf).resize(192, 192, { fit: 'cover', position: 'centre' }).png({ compressionLevel: 9 }).toFile(path.join(pub, 'android-chrome-192x192.png'));
  await sharp(favBuf).resize(512, 512, { fit: 'cover', position: 'centre' }).png({ compressionLevel: 9 }).toFile(path.join(pub, 'android-chrome-512x512.png'));
  await sharp(favBuf).resize(180, 180, { fit: 'cover', position: 'centre' }).png({ compressionLevel: 9 }).toFile(path.join(pub, 'apple-touch-icon.png'));
  console.log('Wrote android-chrome-*.png and apple-touch-icon.png');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
