// After `vite build`: write the extra HTML files GitHub Pages needs.
// - 404.html lets client-side routes load on a direct visit.
// - landing-page/index.html gives the marketing page a real URL with its own title and share card.
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const SITE = 'https://itsamatterofflow.github.io/amber-prototype/';
const html = readFileSync('dist/index.html', 'utf8');
cpSync('dist/index.html', 'dist/404.html');

const title = 'Amber: the novel writing app that helps with your next line';
const description =
  'Type the last line of your novel and get a question that helps you write the next one. Try the working demo, no sign-up.';
const url = `${SITE}landing-page/`;
const swap = (s, from, to) => {
  if (!from.test(s)) throw new Error(`index.html changed: ${from} not found`);
  return s.replace(from, to);
};
let page = swap(html, /<title>[^<]*<\/title>/, `<title>${title}</title>`);
page = swap(
  page,
  /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/,
  `<meta name="description" content="${description}" />
    <link rel="canonical" href="${url}" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:image" content="${SITE}landing/og.jpg" />
    <meta name="twitter:card" content="summary_large_image" />`,
);
mkdirSync('dist/landing-page', { recursive: true });
writeFileSync('dist/landing-page/index.html', page);
