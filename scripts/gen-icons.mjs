import sharp from 'sharp';
import { readFile, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const iconsDir = join(__dirname, '..', 'public', 'icons');

async function rasterize(svgPath, outPath, size) {
  const svg = await readFile(svgPath);
  await sharp(svg, { density: 384 })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toFile(outPath);
  console.log(`✓ ${outPath} (${size}x${size})`);
}

await rasterize(join(iconsDir, 'icon.svg'), join(iconsDir, 'icon-192.png'), 192);
await rasterize(join(iconsDir, 'icon.svg'), join(iconsDir, 'icon-512.png'), 512);
await rasterize(join(iconsDir, 'icon.svg'), join(iconsDir, 'apple-touch-icon.png'), 180);
await rasterize(join(iconsDir, 'icon-maskable.svg'), join(iconsDir, 'icon-512-maskable.png'), 512);

console.log('All icons generated.');
