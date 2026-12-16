// Screenshot routes for visual QA against Figma.
// Usage: node scripts/qa/shoot.mjs <baseUrl> <outDir> <state|none> <light|dark> <route>@<w>x<h> ...
// Env: QA_SEED_HOOK  window function that seeds a demo state (default "__app.seed")
//      QA_THEME_KEY  localStorage key for the theme (default "amber:theme")
//      QA_WAIT       ms to wait after load (default 2000)
// Sets reducedMotion "no-preference"; run a separate pass with QA_REDUCE=1 to check reduce.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const [, , base, out, seed, theme, ...shots] = process.argv;
const hook = process.env.QA_SEED_HOOK || '__app.seed';
const themeKey = process.env.QA_THEME_KEY || 'amber:theme';
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
for (const shot of shots) {
  const [route, size] = shot.split('@');
  const [width, height] = size.split('x').map(Number);
  const context = await browser.newContext({
    viewport: { width, height },
    reducedMotion: process.env.QA_REDUCE ? 'reduce' : 'no-preference',
  });
  const page = await context.newPage();
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(base + '/');
  await page.evaluate(
    async ({ seed, theme, hook, themeKey }) => {
      localStorage.setItem(themeKey, theme);
      if (seed !== 'none') await hook.split('.').reduce((o, k) => o[k], window)(seed);
    },
    { seed, theme, hook, themeKey },
  );
  await page.goto(base + route);
  await page.waitForTimeout(Number(process.env.QA_WAIT || 2000));
  const name = `${route.replace(/\//g, '_') || 'root'}_${seed}_${theme}_${width}x${height}.png`;
  await page.screenshot({ path: path.join(out, name), fullPage: true });
  console.log(name, errors.length ? `\n  ${errors.join('\n  ')}` : '');
  await context.close();
}
await browser.close();
