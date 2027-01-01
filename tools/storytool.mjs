// The story tool on a phone screen: every tab, notes, comparing and "play from here". Run after `npm run build`.
import { open } from './helpers.mjs';
const { browser, page, errs } = await open(), shot = (n) => page.screenshot({ path: `shots/t-${n}.png` }), wait = (ms = 250) => page.waitForTimeout(ms), tap = async (s) => { await page.locator(s).first().tap(); await wait(); };
const t0 = Date.now(); await page.goto('file://' + process.cwd() + '/dist/story.html'); await page.waitForSelector('.tabs'); console.log('opens in', Date.now() - t0, 'ms');
await shot('script'); await tap('[data-scene="pact#1"]'); await page.evaluate(() => document.querySelector('[id="sc-pact#1"]').scrollIntoView()); await wait(); await shot('pact');
await tap('[data-set="road:natural"]'); console.log('natural:', await page.textContent('.top b')); await wait();
await tap('.bub.says'); await shot('note'); await tap('[data-kind="Better line"]'); await page.fill('textarea', 'Shorter, and a bit more afraid.'); await tap('[data-save]');
await tap('[data-tab="map"]'); await shot('map'); await page.evaluate(() => [...document.querySelectorAll('.choice h4')].find((x) => x.textContent === 'The great fire').scrollIntoView()); await tap('[data-scene="c:fire"]'); await shot('map2');
await tap('[data-tab="threads"]'); await tap('[data-thread="rings"]'); await shot('thread'); await tap('[data-truth]'); await shot('back');
await tap('[data-tab="threads"]'); await tap('[data-sub="people"]'); await shot('people'); await tap('[data-who="Glim"]'); await shot('glim');
await tap('[data-tab="check"]'); await shot('check'); await tap('[data-scene="w:unheard"]'); await page.evaluate(() => document.querySelector('[data-scene="w:unheard"]').scrollIntoView()); await shot('unheard');
await tap('[data-sheet]'); await tap('[data-compare]'); await tap('.sheet [data-set="fire:fed"]'); await shot('path'); await tap('.sheet .big[data-close]'); await tap('[data-tab="script"]'); await tap('[data-chapter="earlyWinter"]'); await tap('[data-onlydiff]'); await shot('compare');
const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); console.log('wider than the screen by', wide);
// Play from here: the great fire, on this path.
await tap('[data-onlydiff]'); const i = await page.evaluate(() => window.__tool.story().stops.findIndex((s) => s.scenes.some((c) => c.id === 'fire')));
await tap(`[data-play="${i}"]`); await shot('play'); await tap('[data-go]'); await page.waitForFunction(() => window.__game?.scene?.grove !== undefined, null, { timeout: 20000 }); await page.waitForSelector('.owl', { timeout: 20000 });
console.log('in the game:', await page.textContent('.owl p')); await shot('game'); console.log(errs.join('\n') || 'no errors'); await browser.close();
