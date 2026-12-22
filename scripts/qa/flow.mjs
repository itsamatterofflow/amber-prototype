// Click through every main flow and save a screenshot per step.
// Usage: node scripts/qa/flow.mjs [baseUrl] [outDir]
import { chromium } from 'playwright';
import fs from 'node:fs';

const base = process.argv[2] || 'http://localhost:5173';
const out = process.argv[3] || 'qa-shots';
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
p.on('pageerror', (e) => errors.push(e.message));
p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
let n = 0;
const shot = async (name) => {
  await p.waitForTimeout(350);
  await p.screenshot({ path: `${out}/${String(++n).padStart(2, '0')}-${name}.png` });
  console.log('shot', name);
};
const btn = (name) => p.getByRole('button', { name, exact: true });

// 1. First visit: welcome, create, template, context
await p.goto(base + '/');
await p.evaluate(() => window.__app.seed('fresh'));
await p.goto(base + '/workspaces');
await shot('welcome-empty');
await btn('Create a New Workspace').click();
await p.getByText('Tell Amber what you').waitFor();
await shot('setup-templates');
await btn('Fiction Novel').click();
await p
  .locator('#starter')
  .fill('I am writing a science fiction novel about a girl who maps dreams.');
await shot('setup-context');
await btn('Save Context').click();
await p.locator('[data-i="0"]').click();
await p.keyboard.type('The first dream she mapped was her own.');
await shot('editor-first-line');

// 2. Novel in progress
await p.evaluate(() => window.__app.seed('novel'));
await p.goto(base + '/workspaces');
await p.getByRole('button', { name: /Another World/ }).waitFor();
await shot('welcome-recents');
await p.getByRole('button', { name: /Another World/ }).click();
await p.locator('[data-i="0"]').waitFor();
await shot('editor');
await p.locator('[data-i="1"]').hover();
await p.getByRole('button', { name: 'Amber options for paragraph 2' }).click();
await shot('paragraph-menu');
await p.getByRole('menuitem', { name: 'Edit and Author' }).click();
await p.locator('#ask-input').fill('Replace instances of Kat to Kate');
await shot('command-typed');
await p.keyboard.press('Enter');
await p.getByText(/Replaced \d+ instance/).waitFor();
await shot('command-replaced');
await btn('Undo').click();
// Ask a question
await p.keyboard.press('Control+k');
await p.locator('#ask-input').fill('Good restaurants for the road trip?');
await p.keyboard.press('Enter');
await p.getByText('Loveless Cafe, Nashville').waitFor();
await shot('ask-answer');
await btn('Done').click();
await p.waitForTimeout(300);
// Generate
await p.locator('[data-i="3"]').hover();
await p.getByRole('button', { name: 'Amber options for paragraph 4' }).click();
await p.getByRole('menuitem', { name: 'Edit and Author' }).click();
await p.waitForTimeout(300);
await p.locator('#ask-input').fill("I'm stuck, write the next paragraph");
await p.keyboard.press('Enter');
await btn('Insert').waitFor();
await shot('generate');
await btn('Insert').click();
// Error state
await p.keyboard.press('Control+k');
await p.locator('#ask-input').fill('fail please');
await p.keyboard.press('Enter');
await p.getByRole('alert').waitFor();
await shot('ask-error');
await btn('Close').click();
// Voice
await p.locator('[data-i="0"]').hover();
await p.getByRole('button', { name: 'Amber options for paragraph 1' }).click();
await p.getByRole('menuitem', { name: 'Write with Voice' }).click();
await p.waitForTimeout(1600);
await shot('voice');
await btn('Stop and insert').click();
// Selection chip
await p.locator('[data-i="1"]').dblclick();
await shot('selection-chip');
await p.keyboard.press('Escape');
// Sections: add, rename, delete
await btn('New Section').click();
await p.keyboard.type('Chapter 4: The Motel');
await p.keyboard.press('Enter');
await shot('section-added');
await p.getByRole('button', { name: 'Options for Chapter 2' }).click();
await shot('section-menu');
await p.getByRole('menuitem', { name: 'Delete' }).click();
await shot('delete-alert');
await p.locator('dialog').getByRole('button', { name: 'Delete' }).click();
// Notes
await btn('Add pinned note').click();
await p.locator('#note-title').fill('Characters & Backstory');
await p.locator('#note-body').fill('Brian Parker: engaged to Alana, 23. Natural born leader.');
await shot('note-edit');
await btn('Back to notes').click();
await btn('View Stats').click();
await shot('notes-and-stats');
// Sources
await btn('Sources').click();
await btn('Add Source').click();
await btn('Save Source').click();
await shot('source-errors');
// Dark + mobile
await p.evaluate(() => window.__app.seed('notes'));
await p.goto(base + '/');
await p.evaluate(() => {
  const d = window.__app.load();
  d.theme = 'dark';
  localStorage.setItem('amber:v1', JSON.stringify(d));
});
await p.goto(base + '/');
await shot('dark');
for (const w of [768, 375]) {
  const m = await b.newPage({ viewport: { width: w, height: w === 375 ? 812 : 1024 } });
  await m.goto(base + '/');
  await m.evaluate(() => window.__app.seed('novel'));
  await m.goto(base + '/');
  await m.waitForTimeout(400);
  await m.screenshot({ path: `${out}/${String(++n).padStart(2, '0')}-editor-${w}.png` });
  const over = await m.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (over > 0) errors.push(`overflow ${w}: ${over}px`);
  await m.close();
}
console.log(errors.length ? 'ERRORS\n' + errors.join('\n') : 'no errors');
await b.close();
