// Renders public/favicon.svg into the raster icons that apps without SVG
// favicon support read (Slack, iMessage, Google results, iOS home screen).
// Run after changing the logo: node scripts/generate-icons.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';

const svg = readFileSync('public/favicon.svg', 'utf8');

const render = (size) =>
  new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng();

// An .ico file is a small header plus one directory entry per embedded PNG.
function toIco(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(pngs.length, 4);

  let offset = 6 + 16 * pngs.length;
  const entries = pngs.map(({ size, data }) => {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0); // width
    entry.writeUInt8(size >= 256 ? 0 : size, 1); // height
    entry.writeUInt16LE(1, 4); // color planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += data.length;
    return entry;
  });

  return Buffer.concat([header, ...entries, ...pngs.map(({ data }) => data)]);
}

writeFileSync('public/favicon.ico', toIco([16, 32, 48].map((size) => ({ size, data: render(size) }))));
writeFileSync('public/apple-touch-icon.png', render(180));
writeFileSync('public/icon-192.png', render(192));

console.log('Wrote favicon.ico (16/32/48), apple-touch-icon.png (180), icon-192.png (192).');
