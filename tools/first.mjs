// The tree after the very first Round, and on a small phone.
import { chromium } from 'playwright'; import { readFileSync } from 'node:fs'; import { base } from './helpers.mjs';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const saves = { ...JSON.parse(readFileSync(process.argv[2], 'utf8')) };
for (const [name, w, h, save, bough] of [['first', 390, 844, 'first', 'light'], ['small', 375, 667, 'winter-warm', 'light'], ['big', 430, 932, 'winter-warm', 'friends']]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }), page = await c.newPage(); page.on('pageerror', (e) => console.log('error', e.message));
  await page.goto('file://' + process.cwd() + '/dist/index.html'); await page.evaluate((s) => { localStorage.setItem('little-light-active-slot', '1'); localStorage.setItem('little-light-slot-1', s); }, saves[save]); await page.reload(); await page.waitForTimeout(1500);
  await page.evaluate(() => [...document.querySelectorAll('button')].find((x) => /Chapter|Continue/.test(x.textContent))?.click()); await page.waitForTimeout(1800);
  for (let i = 0; i < 40 && (await page.$('.owl')); i++) { await page.evaluate(() => (document.querySelector('.reply') ?? document.querySelector('.owl')).click()); await page.waitForTimeout(140); }
  await page.waitForTimeout(900); await page.screenshot({ path: `shots/f-${name}.png` }); if (await page.$(`.boughs [data-bough="${bough}"]`)) { await page.tap(`.boughs [data-bough="${bough}"]`); await page.waitForTimeout(600); await page.screenshot({ path: `shots/f-${name}-in.png` }); } else console.log('no bough', name);
  await c.close();
}
await b.close();
