// The tree as it looks after different decisions, and the first seconds of a Round. Usage: node tools/trees.mjs saves.json ({ name: save })
import { readFileSync } from 'node:fs';
import { open } from './helpers.mjs';
const { browser, page, errs } = await open(), saves = JSON.parse(readFileSync(process.argv[2], 'utf8'));
for (const [name, save] of Object.entries(saves)) {
  await page.evaluate((s) => { localStorage.clear(); localStorage.setItem('little-light-active-slot', '1'); localStorage.setItem('little-light-slot-1', s); }, save); await page.reload(); await page.waitForTimeout(1500);
  await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => /Chapter|Continue/.test(b.textContent))?.click()); await page.waitForTimeout(1800);
  for (let i = 0; i < 40 && (await page.$('.owl')); i++) { await page.evaluate(() => (document.querySelector('.reply') ?? document.querySelector('.owl')).click()); await page.waitForTimeout(140); }
  await page.waitForTimeout(700); await page.screenshot({ path: `shots/tree-${name}.png` }); const buds = await page.evaluate(() => window.__game.ui.budViews().map((b) => b.id + ':' + b.state).join(' ')); console.log(name, '→', buds);
  for (const b of await page.$$eval('.boughs .bough', (l) => l.map((x) => x.dataset.bough))) { await page.evaluate((b) => window.__game.ui.openBough(b), b); await page.waitForTimeout(450); await page.screenshot({ path: `shots/tree-${name}-${b}.png` }); } await page.evaluate(() => window.__game.ui.openBough(null)); await page.waitForTimeout(500);
  if (['stand', 'turned'].includes(name)) { await page.evaluate(() => document.querySelector('[data-a="start"]')?.click()); await page.waitForTimeout(7000); await page.screenshot({ path: `shots/round-${name}.png` }); }
}
console.log(errs.join('\n') || 'no errors'); await browser.close();
