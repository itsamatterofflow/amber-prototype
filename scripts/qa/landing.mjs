// Landing page: use the hero app like a visitor, run axe, and check five widths for overflow.
// Usage: node scripts/qa/landing.mjs [baseUrl] [outDir]
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import fs from 'node:fs';

const base = process.argv[2] || 'http://localhost:5173';
const out = process.argv[3] || 'qa-shots';
const url = `${base}/landing-page`;
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const open = async (o) => (await b.newContext(o)).newPage();
const problems = [];
const watch = (p, tag) => {
  p.on('pageerror', (e) => problems.push(`${tag}: ${e.message}`));
  p.on('console', (m) => m.type() === 'error' && problems.push(`${tag}: ${m.text()}`));
};
const check = (ok, what) => {
  console.log(ok ? 'ok  ' : 'FAIL', what);
  if (!ok) problems.push(what);
};
const axe = async (p, name) => {
  const r = await new AxeBuilder({ page: p })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze();
  for (const v of r.violations)
    problems.push(
      `${name}: [${v.impact}] ${v.id} ${v.help} (${v.nodes
        .slice(0, 4)
        .map((n) => n.target.join(' '))
        .join(' | ')})`,
    );
  console.log('axe ', name, r.violations.length);
};

const p = await open({ viewport: { width: 1440, height: 900 } });
watch(p, 'desktop');
await p.goto(url);
const app = p.getByRole('region', { name: /Try Amber/ });
const btn = (name) => app.getByRole('button', { name, exact: true });
await p.waitForTimeout(900);
await p.screenshot({ path: `${out}/landing-hero.png` });
await axe(p, 'hero');

// Type a line; it follows the visitor down the page.
const first = app.getByLabel('The last line you wrote');
await first.click();
await p.keyboard.type('The letter was still on the table.');
check(
  (await p.locator('.lp-closing h2').innerText()).includes('The letter was still'),
  'line reaches the closing',
);
check(
  await app.getByText('What would have happened if it never arrived?').isVisible(),
  'question matches the line',
);
await btn('Ask me something else').click();
await p.waitForTimeout(500);
check(
  await app.getByText('What did they want ten seconds before this?').isVisible(),
  'asks something else',
);
await btn('Write my answer').click();
await p.waitForTimeout(100);
await p.keyboard.type('She wanted the door to stay shut.');
check(
  (await p.locator('.lp-closing h2').innerText()).includes('stay shut'),
  'the answer becomes the new last line',
);
// Formatting
await btn('Italic').click();
check((await btn('Italic').getAttribute('aria-pressed')) === 'true', 'italic is on');
await btn('Align center').click();
// Paragraph menu by keyboard, then replace and undo
await btn('Amber options for paragraph 2').focus();
await p.keyboard.press('Enter');
await axe(p, 'paragraph menu');
await p.keyboard.press('ArrowDown');
await p.keyboard.press('Enter');
await app.locator('#ask-input').fill('Replace door with window');
await p.keyboard.press('Enter');
await app.getByText(/Replaced 1 instance/).waitFor();
check(
  (await app.getByLabel('Paragraph 2', { exact: true }).inputValue()).includes('window'),
  'replace works',
);
await axe(p, 'ask bar result');
await btn('Undo').click();
check(
  (await app.getByLabel('Paragraph 2', { exact: true }).inputValue()).includes('door'),
  'undo works',
);
// Ask with the keyboard shortcut; the answer comes from a note
await p.keyboard.press('Control+k');
await app.locator('#ask-input').fill('What does this chapter owe?');
await p.keyboard.press('Enter');
await app.getByText(/From your note/).waitFor();
await p.screenshot({ path: `${out}/landing-ask.png` });
await btn('Done').click();
// Next line, inserted
await btn('Amber options for paragraph 2').click();
await p.getByRole('menuitem', { name: 'Edit and Author' }).click();
await app.locator('#ask-input').fill('Write the next line');
await p.keyboard.press('Enter');
await btn('Insert').click();
check(
  (await app.getByLabel('Paragraph 3', { exact: true }).inputValue()).startsWith('Nobody moved'),
  'insert works',
);
// Voice
await btn('Amber options for paragraph 3').click();
await p.getByRole('menuitem', { name: 'Write with Voice' }).click();
await p.waitForTimeout(1300);
await p.screenshot({ path: `${out}/landing-voice.png` });
await btn('Stop and insert').click();
check(
  (await app.getByLabel('Paragraph 4', { exact: true }).inputValue()).startsWith('Okay, so'),
  'voice inserts',
);
// Chapters and notes
await btn('Open Chapter 11').click();
check(
  (await app.getByLabel('Paragraph 1', { exact: true }).inputValue()).startsWith('The house'),
  'chapters switch',
);
await btn('New Section').click();
await p.waitForTimeout(100);
await p.keyboard.type('A new start.');
await btn('Options for Chapter 13').click();
await p.getByRole('menuitem', { name: 'Delete' }).click();
await axe(p, 'delete alert');
await p.getByRole('button', { name: 'Delete', exact: true }).click();
check((await btn('Open Chapter 13').count()) === 0, 'section deleted');
await btn('Add section note').click();
await app.locator('#note-title').fill('Beats');
await btn('Back to notes').click();
await btn('Sources').click();
await btn('Add Source').click();
await axe(p, 'source form');
await p.screenshot({ path: `${out}/landing-sources.png` });
check(
  (await p.evaluate(() => localStorage.getItem('amber:v1') || '')).includes('The letter') === false,
  'demo workspace untouched',
);
await p.close();

// Every width: no sideways scroll, axe on the whole page after the scenes have played.
for (const [w, h] of [
  [1920, 1080],
  [1440, 900],
  [1024, 768],
  [768, 1024],
  [390, 844],
  [320, 640],
]) {
  const m = await open({ viewport: { width: w, height: h }, hasTouch: w < 800 });
  watch(m, `${w}px`);
  await m.goto(url);
  await m.waitForTimeout(700);
  const total = await m.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += h / 2) {
    await m.evaluate((t) => window.scrollTo({ top: t, behavior: 'instant' }), y);
    await m.waitForTimeout(160);
  }
  await m.waitForTimeout(3500);
  await axe(m, `${w}px`);
  const wide = await m.evaluate(() => {
    const over = [...document.querySelectorAll('.lp *')].filter(
      (e) =>
        e.getBoundingClientRect().right > innerWidth + 1 &&
        !e.closest('.app__tools, .lp-desk--side, .menu'),
    );
    return [
      document.documentElement.scrollWidth - innerWidth,
      over.slice(0, 3).map((e) => e.className),
    ];
  });
  check(wide[0] <= 0 && !wide[1].length, `${w}px has no overflow ${wide[1]}`);
  await m.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await m.screenshot({ path: `${out}/landing-${w}.png`, fullPage: true });
  if (w === 390) {
    await m.getByRole('button', { name: 'Menu', exact: true }).click();
    await m.screenshot({ path: `${out}/landing-390-menu.png` });
    await axe(m, 'phone menu');
    await m.keyboard.press('Escape');
    const a = m.getByRole('region', { name: /Try Amber/ });
    await a.getByRole('button', { name: 'Show notes' }).click();
    await a.scrollIntoViewIfNeeded();
    await m.screenshot({ path: `${out}/landing-390-notes.png` });
    await axe(m, 'phone notes');
  }
  await m.close();
}

// Less motion: everything is in its finished state without waiting.
const calm = await open({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
watch(calm, 'reduced motion');
await calm.goto(url);
await calm.locator('#tonight').scrollIntoViewIfNeeded();
await calm.waitForTimeout(300);
check(
  (await calm.locator('#tonight .lp-unseen').innerText()) === '',
  'reduced motion shows the finished scene',
);
await b.close();
console.log(problems.length ? `\nPROBLEMS\n${problems.join('\n')}` : '\nno problems');
process.exit(problems.length ? 1 : 0);
