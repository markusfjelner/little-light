// Plays the opening in a phone-sized browser with real touch input and takes screenshots.
// Run after `npm run build`: node tools/flow.mjs
import { chromium } from 'playwright';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
const shot = (n) => page.screenshot({ path: `shots/${n}.png` });
await page.goto('file://' + process.cwd() + '/dist/index.html');
await page.waitForTimeout(2500);
await shot('a1-title');
await page.tap('[data-a="go"]'); await page.waitForTimeout(500);
await shot('a2-owl');
while (await page.$('.owl')) { await page.tap('.owl'); await page.waitForTimeout(250); }
await page.waitForFunction(() => !window.__game.scene.cameras.main.zoomEffect.isRunning, null, { timeout: 30000 });
const cdp = await ctx.newCDPSession(page);
const box = await page.locator('canvas').boundingBox();
const s = box.width / 720, P = 0.72;
const scr = (gx, gy) => ({ x: box.x + gx * s, y: box.y + gy * P * s });
const touch = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ ...p, id: 1 }] });
const l = await page.evaluate(() => { const b = window.__game.scene.battle; return { x: b.light.x, y: b.light.y }; });
await touch('touchStart', scr(l.x, l.y));
for (let i = 0; i < 40; i++) {
  const e = await page.evaluate(() => { const b = window.__game.scene.battle; const e = b?.enemies.find((e) => !e.fleeing); return e ? { x: e.x, y: e.y } : null; });
  if (e) await touch('touchMove', scr(e.x, e.y));
  await page.waitForTimeout(150);
  if (i === 12) await shot('a3-battle');
}
await touch('touchEnd');
await page.waitForSelector('.card [data-a="tree"]', { timeout: 120000 });
await shot('a4-result');
await page.tap('[data-a="tree"]'); await page.waitForTimeout(800);
await shot('a5-owl-after');
while (await page.$('.owl')) { await page.tap('.owl'); await page.waitForTimeout(200); }
await page.waitForTimeout(1200);
await page.evaluate(() => { const b = window.__game.ui.budViews().find((v) => v.id === 'roots'); window.__game.ui.select(b.id); });
await page.waitForTimeout(800);
await page.waitForTimeout(900);
await shot('a6-grove');
console.log(JSON.stringify(await page.evaluate(() => { const p = window.__game.profile; return { rounds: p.rounds, rings: p.rings, best: p.bestTime }; })));
console.log(errs.join('\n') || 'no errors');
await browser.close();
