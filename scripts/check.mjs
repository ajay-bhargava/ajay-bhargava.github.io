import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { load } from 'cheerio';

const files = readdirSync('dist', { recursive: true, encoding: 'utf8' });
const html = files.filter((f) => f.endsWith('.html'));
/** @param {string} file */
const read = (file) => readFileSync(`dist/${file}`, 'utf8');
const origin = 'https://ajay.with-context.co';
const legacy =
  /\b(?:ajay-bhargava\.github\.io|consulting\.with-context\.co|[\w.-]+\.(?:amazonaws\.com|cloudfront\.net|vercel\.app))\b/i;
const errors = new Set();
const media = new Set();
const required = [
  '',
  'work/',
  'writing/',
  'cv/',
  'consulting/',
  'disclosures/',
  ...[
    'clairvoyant',
    'scalable-execution',
    'timeseries-machine-learning',
    'uniting-visual-world',
  ].map((slug) => `blog/2025/${slug}/`),
];
for (const path of required)
  if (!html.includes(`${path}index.html`)) errors.add(`Missing /${path}`);
for (const file of files) {
  if (!/\.(html|css|js|xml|json|svg)$|^_redirects$/.test(file)) continue;
  const text = read(file);
  const hit = text.match(legacy);
  if (hit) errors.add(`${file}: old host ${hit[0]}`);
  if (!file.endsWith('.html')) continue;
  const $ = load(text);
  if (file.endsWith('index.html')) {
    const image = file.replace(/index\.html$/, 'preview.png');
    assert.equal($('meta[property="og:image"]').attr('content'), `${origin}/${image}`);
    assert.equal($('meta[property="og:title"]').attr('content'), $('title').text());
    const png = readFileSync(`dist/${image}`);
    assert.equal(png.readUInt32BE(16), 1200, image);
    assert.equal(png.readUInt32BE(20), 630, image);
  }
  if ($('h1').length !== 1 || text.includes('{%'))
    errors.add(`${file}: check heading or Liquid tags`);
  if (file.startsWith('blog/') && $('article img, article picture').length)
    errors.add(`${file}: use an ascii fence and link to the original figure instead`);
  for (const diagram of $('pre > code.language-ascii')) {
    const lines = $(diagram).text().trimEnd().split('\n');
    if (lines.length < 2 || lines.some((line) => line.includes('\t') || line.length > 40))
      errors.add(`${file}: use multiple lines, spaces and at most 40 columns for diagrams`);
  }
  for (const el of $('[href],[src]')) {
    const ref = el.attribs.href ?? el.attribs.src;
    if (!ref) {
      errors.add(`${file}: empty URL`);
      continue;
    }
    const url = new URL(ref, `${origin}/${file}`);
    if (url.origin !== origin) {
      if (el.attribs.src) errors.add(`${file}: external asset ${url.hostname}`);
      continue;
    }
    let dest = decodeURIComponent(url.pathname.slice(1));
    if (!dest || dest.endsWith('/')) dest += 'index.html';
    if (!existsSync(`dist/${dest}`)) errors.add(`${file}: broken ${ref}`);
    else if (
      url.hash &&
      dest.endsWith('.html') &&
      !load(read(dest))('[id]')
        .toArray()
        .some((n) => n.attribs.id === decodeURIComponent(url.hash.slice(1)))
    )
      errors.add(`${file}: missing anchor ${ref}`);
    if (dest.startsWith('media/')) media.add(dest);
  }
}
for (const file of files) {
  if (file.startsWith('media/') && !media.has(file)) errors.add(`Unused asset: ${file}`);
  if (statSync(`dist/${file}`).size > 25 * 1024 * 1024)
    errors.add(`Asset over Workers limit: ${file}`);
}
assert.equal(
  load(read('feed.xml'), { xml: true })('item').length,
  html.filter((f) => f.startsWith('blog/')).length,
);
assert.equal(read('ajay-bhargava.pdf').slice(0, 5), '%PDF-');
console.log(`Checked ${html.length} pages and ${media.size} media files.`);
if (errors.size) throw Error([...errors].join('\n'));
console.log(
  'No known legacy host references detected in site text. This does NOT verify traffic, DNS or other consumers.',
);
