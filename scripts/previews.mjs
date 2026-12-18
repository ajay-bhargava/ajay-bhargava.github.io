import { readdirSync, readFileSync } from 'node:fs';
import { load } from 'cheerio';
import { openSync } from 'fontkit';
import sharp from 'sharp';

/** @param {string} name */
function font(name) {
  const face = openSync(new URL(import.meta.resolve(name)).pathname);
  if ('fonts' in face) throw Error(`Expected a single font: ${name}`);
  return face;
}
const heading = font('@fontsource/jersey-10/files/jersey-10-latin-400-normal.woff2');
const mono = font(
  '@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2',
);

// Outline the bundled fonts so the build never depends on system fonts.
/** @param {import('fontkit').Font} face @param {string} text @param {number} size @param {number} x @param {number} y */
function line(face, text, size, x, y) {
  const scale = size / face.unitsPerEm;
  const run = face.layout(text, { liga: false, calt: false });
  let cursor = 0;
  const paths = run.glyphs.map((glyph, i) => {
    const pos = run.positions[i];
    if (!pos) throw Error('Missing glyph position');
    const offset = cursor + pos.xOffset;
    cursor += pos.xAdvance;
    return glyph.id === face.glyphForCodePoint(32).id
      ? ''
      : `<path transform="translate(${offset} ${pos.yOffset})" d="${glyph.path.toSVG()}"/>`;
  });
  return `<g transform="translate(${x} ${y}) scale(${scale} ${-scale})">${paths.join('')}</g>`;
}

const portrait = readFileSync('src/portrait.txt', 'utf8')
  .split('\n')
  .map((row, i) => line(mono, row, 16.66, 0, 14 * i + 12))
  .join('');

/** @param {string} title */
function card(title) {
  const words = title.toUpperCase().split(/\s+/);
  const label = title === 'Ajay Bhargava, PhD' ? 'New York' : 'Ajay Bhargava, PhD';
  for (let size = 112; size >= 36; size -= 2) {
    const rows = [];
    let row = '';
    for (const word of words) {
      const next = row ? `${row} ${word}` : word;
      if ((heading.layout(next).advanceWidth * size) / heading.unitsPerEm <= 660) row = next;
      else {
        rows.push(row);
        row = word;
      }
    }
    rows.push(row);
    const spacing = size * 0.88;
    const height = (rows.length - 1) * spacing + size * 0.54;
    if (
      height > 390 ||
      rows.some((r) => (heading.layout(r).advanceWidth * size) / heading.unitsPerEm > 660)
    )
      continue;
    const top = (630 - height - 66) / 2;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
      <rect width="1200" height="630" fill="#eff1f5"/>
      <g fill="#5c5f77">${line(mono, label, 30, 64, top + 23)}</g>
      <g fill="#1e66f5">
        ${rows.map((r, i) => line(heading, r, size, 64, top + 66 + size * 0.54 + i * spacing)).join('')}
        <g stroke="#1e66f5" stroke-width="44" transform="translate(702 46) scale(0.93)">${portrait}</g>
      </g>
    </svg>`;
  }
  throw Error(`Preview title too long: ${title}`);
}

for (const file of readdirSync('dist', { recursive: true, encoding: 'utf8' })) {
  if (!file.endsWith('index.html')) continue;
  const $ = load(readFileSync(`dist/${file}`, 'utf8'));
  await sharp(Buffer.from(card($('h1').text().trim())))
    .png()
    .toFile(`dist/${file.replace(/index\.html$/, 'preview.png')}`);
}
