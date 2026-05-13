/**
 * Copies built static files from public/ → hostinger-ready/
 * for upload to Hostinger public_html (no Node.js required on the server).
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const pub = path.join(root, 'public');
const out = path.join(root, 'hostinger-ready');

const required = [
  'index.html',
  'og.jpg',
  'og.svg',
  'favicon.svg',
  'robots.txt',
  'sitemap.xml',
  'site.webmanifest',
  '.htaccess',
  'android-chrome-192x192.png',
  'android-chrome-512x512.png',
  'apple-touch-icon.png',
];

const uploadReadme = `IPCARE site — Hostinger upload bundle
================================

1. Zip everything INSIDE this folder (index.html and .htaccess must be at the root of the zip).
   Or upload via File Manager without zipping.

2. hPanel → Websites → your domain → Files → File Manager → open public_html
   (or the folder for an addon domain).

3. Upload all files here into that folder. Overwrite when updating.

4. Enable SSL: hPanel → Security → SSL → activate free certificate for this domain.

5. This site is static HTML/CSS/JS — you do NOT need to enable Node.js on shared hosting.

Optional: After Search Console setup, add the google-site-verification meta tag in index.html.
`;

function main() {
  for (const f of required) {
    const p = path.join(pub, f);
    if (!fs.existsSync(p)) {
      console.error(`Missing ${path.join('public', f)}. Run: npm run build`);
      process.exit(1);
    }
  }

  const imagesDir = path.join(pub, 'images');
  if (!fs.existsSync(imagesDir)) {
    console.warn('Warning: public/images/ is missing — field/hero images may 404.');
  } else {
    const imgs = fs.readdirSync(imagesDir).filter((n) => !n.startsWith('.'));
    if (imgs.length === 0) {
      console.warn('Warning: public/images/ is empty — add JPG/WebP assets before go-live.');
    }
  }

  fs.rmSync(out, { recursive: true, force: true });
  fs.cpSync(pub, out, { recursive: true });

  fs.writeFileSync(path.join(out, 'HOSTINGER-UPLOAD-README.txt'), uploadReadme, 'utf8');

  console.log('');
  console.log(`Hostinger bundle ready: ${out}`);
  console.log('(Includes HOSTINGER-UPLOAD-README.txt for whoever uploads the files.)');
  console.log('');
  console.log('Quick steps:');
  console.log('  1. Zip the *contents* of hostinger-ready/ (index.html at zip root), or upload via File Manager.');
  console.log('  2. hPanel → File Manager → public_html → upload all files.');
  console.log('  3. Enable free SSL for the domain.');
  console.log('');
}

main();
