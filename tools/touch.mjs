// Real touch input: open a bud, tap beside it, buy, and drag the light in a Round.
import { open, tapBud, settle } from './helpers.mjs';
const { browser, page, errs } = await open();
await page.evaluate(() => window.__game.ui.h.dev('autumn', 'natural')); await page.waitForTimeout(2500);
const owls = async () => { while (await page.$('.owl')) { await page.tap('.owl'); await page.waitForTimeout(80); } };
await owls(); await settle(page);
await tapBud(page, 'brighter'); await page.waitForTimeout(300);
console.log('card open:', !!(await page.$('[data-a="buy"]')), '| Chapter or Defend button on screen:', !!(await page.$('[data-a="next"], [data-a="start"]')));
await page.tap('[data-a="buy"]'); console.log('bought:', await page.evaluate(() => window.__game.profile.skills.brighter));
const where = () => page.evaluate(() => window.__game.ui.bough), one = await where(); await page.evaluate(() => { const a = document.querySelector('.barea'), t = (x) => new Touch({ identifier: 1, target: a, clientX: x, clientY: 300 }); a.dispatchEvent(new TouchEvent('touchstart', { touches: [t(300)], changedTouches: [t(300)] })); a.dispatchEvent(new TouchEvent('touchend', { changedTouches: [t(120)] })); });
console.log('swiped from', one, 'to', await where()); await page.waitForTimeout(300);
await page.tap('[data-a="whole"]'); await settle(page); console.log('back to the whole tree:', await page.evaluate(() => window.__game.ui.selected === null && !document.querySelector('.bview')));

await page.waitForTimeout(600); await page.tap('[data-a="next"]'); await page.waitForTimeout(1300); await owls();
await page.tap('[data-a="start"]'); await page.waitForTimeout(1500);
const at = () => page.evaluate(() => { const l = window.__game.scene.battle.light; return [Math.round(l.x), Math.round(l.y)]; });
const pt = await page.evaluate(() => { const r = document.querySelector('canvas').getBoundingClientRect(), l = window.__game.scene.battle.light, k = r.width / 720; return { x: r.left + l.x * k, y: r.top + l.y * 0.72 * k }; });
const from = await at(), cdp = await page.context().newCDPSession(page), T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
await T('touchStart', pt.x, pt.y); for (let i = 1; i <= 12; i++) { await T('touchMove', pt.x + i * 8, pt.y + i * 10); await page.waitForTimeout(40); } await page.waitForTimeout(400);
console.log('light dragged from', from, 'to', await at()); await T('touchEnd');
await page.evaluate(() => window.__game.scene.battle.amber.push('green')); await page.waitForTimeout(300);
await page.tap('[data-cast="0"]'); await page.waitForTimeout(100);
// A finger on a button must not eat the next touch on the light.
for (const wait of [40, 300]) {
  await page.evaluate(() => window.__game.scene.battle.amber.push('gold')); await page.waitForTimeout(300); await page.tap('[data-cast="0"]'); await page.waitForTimeout(wait);
  const s = await page.evaluate(() => { const r = document.querySelector('canvas').getBoundingClientRect(), l = window.__game.scene.battle.light, k = r.width / 720; return { x: r.left + l.x * k, y: r.top + l.y * 0.72 * k }; }), a = await at();
  await T('touchStart', s.x, s.y); for (let i = 1; i <= 8; i++) { await T('touchMove', s.x - i * 9, s.y); await page.waitForTimeout(40); } await page.waitForTimeout(300); const b = await at(); await T('touchEnd'); await page.waitForTimeout(200);
  console.log('drag right after a Spell:', Math.abs(a[0] - b[0]) > 40 ? 'moves' : 'DOES NOT MOVE', a, b);
}
console.log('Root Trap cast:', await page.evaluate(() => window.__game.scene.battle.stats.amberCast.green === 1));
console.log(errs.join('\n') || 'no errors'); await browser.close();
