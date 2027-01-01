// Only the last scene with Glim and Uggla: every line waits for a tap, and moving the light away is letting go.
import { open } from './helpers.mjs';
const { browser, page, errs } = await open(), wait = (ms) => page.waitForTimeout(ms);
await wait(1500); await page.evaluate(() => window.__game.ui.h.dev('mid', 'natural rest refused stand spring')); await wait(2500);
for (let i = 0; i < 60 && !(await page.evaluate(() => !!window.__game.scene.bye)); i++) { if (await page.$('.owl')) await page.tap('.owl'); await wait(150); }
await wait(2000);
const cdp = await page.context().newCDPSession(page), T = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [p] : [] });
const at = (k) => page.evaluate((k) => { const s = window.__game.scene, c = s.cameras.main, r = document.querySelector('canvas').getBoundingClientRect(), g = s.bye, o = k === 'me' ? g : g.glim, z = (c.zoom * r.width) / 720; return { x: r.left + (o.x - c.worldView.x) * z, y: r.top + (o.y - c.worldView.y) * z }; }, k);
const words = () => page.evaluate(() => document.querySelector('.caption p, .caption span')?.textContent ?? '');
const move = async (dx, dy) => { const m = await at('me'); await T('touchStart', m); for (let i = 1; i <= 10; i++) { await T('touchMove', { x: m.x + (dx * i) / 10, y: m.y + (dy * i) / 10 }); await wait(40); } await wait(400); await T('touchEnd'); };
console.log(await words()); const a = await at('me'), z = await at('glim'); await move(z.x - a.x - 14, z.y - a.y + 10); await wait(2500); console.log('1:', await words());
const one = await words(); await wait(6000); console.log('waits for a tap:', one === (await words())); await page.screenshot({ path: 'shots/goodbye1.png' });
for (let i = 0; i < 22; i++) { if (await page.$('[data-ask]')) { await page.waitForTimeout(500); await page.screenshot({ path: 'shots/goodbye-ask.png' }); console.log('she asks:', await page.textContent('[data-ask] p')); await page.tap('.reply >> nth=1'); await wait(500); console.log('answer:', await words()); await page.screenshot({ path: 'shots/goodbye-answer.png' }); } await page.touchscreen.tap(195, 740); await wait(420); console.log('tap:', await words()); if (i === 3) { await move(-130, 90); await wait(2600); console.log('  too early:', await words(), await page.evaluate(() => { const g = window.__game.scene.bye; return [g.x | 0, g.y | 0, g.tx | 0, g.ty | 0, Math.round(window.__game.scene.game.loop.actualFps)].join(); })); await move(130, -90); await wait(2500); console.log('  back:', await words()); } }
await page.screenshot({ path: 'shots/goodbye2.png' }); await move(-140, 100); await wait(1500); console.log('away:', await words()); await wait(9000); console.log('Ending on screen:', await page.evaluate(() => !!document.querySelector('.finalpic')));
console.log(errs.join('\n') || 'no errors'); await browser.close();
