// Accessibility pass: axe (WCAG 2.1 A/AA) on each main state, in light and dark.
// Usage: node scripts/qa/a11y.mjs [baseUrl]
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';

const base = process.argv[2] || 'http://localhost:5173';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
const p = await ctx.newPage();
const results = [];
const scan = async (name) => {
  await p.waitForTimeout(400);
  const r = await new AxeBuilder({ page: p })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  for (const v of r.violations)
    results.push(
      `${name}: [${v.impact}] ${v.id} ${v.help} (${v.nodes
        .slice(0, 3)
        .map((n) => n.target.join(' '))
        .join(' | ')})`,
    );
  console.log('axe', name);
};
const btn = (n) => p.getByRole('button', { name: n, exact: true });
for (const theme of ['light', 'dark']) {
  await p.goto(base + '/');
  await p.evaluate((t) => {
    window.__app.seed('notes');
    const d = window.__app.load();
    d.theme = t;
    localStorage.setItem('amber:v1', JSON.stringify(d));
  }, theme);
  await p.goto(base + '/workspaces');
  await scan(`${theme} welcome`);
  await p.goto(base + '/');
  await p.locator('[data-i="0"]').waitFor();
  await scan(`${theme} editor + notes`);
  await p.locator('[data-i="1"]').hover();
  await p.getByRole('button', { name: 'Amber options for paragraph 2' }).click();
  await scan(`${theme} paragraph menu`);
  await p.keyboard.press('Escape');
  await p.keyboard.press('Control+k');
  await p.locator('#ask-input').fill('restaurants');
  await p.keyboard.press('Enter');
  await p.getByText('Loveless Cafe, Nashville').waitFor();
  await scan(`${theme} ask answer`);
  await btn('Done').click();
  await btn('Sources').click();
  await btn('Add Source').click();
  await btn('Save Source').click();
  await scan(`${theme} source form errors`);
  await btn('Amber').click();
  await btn('View Stats').click();
  await scan(`${theme} amber tab + stats`);
}
await p.evaluate(() => window.__app.seed('fresh'));
await p.goto(base + '/workspaces');
await btn('Create a New Workspace').click();
await scan('setup card');
console.log(results.length ? '\n' + results.join('\n') : '\nno issues');
await b.close();
