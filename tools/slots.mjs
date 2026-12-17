// Save slots, round snapshots and the dev menu.
import { open, load, settle, base } from './helpers.mjs';
const { browser, page, errs } = await open();
const shot = (n) => page.screenshot({ path: `shots/${n}.png` });
const ev = (f, a) => page.evaluate(f, a);
// An old single save is migrated into slot 1.
await page.evaluate(() => { localStorage.clear(); localStorage.setItem('guardian-tree-save-v4', JSON.stringify({ v: 4, rounds: 7, rings: 40, chapter: 'grove' })); });
await page.reload(); await settle(page);
await shot('j1-title');
console.log('migrated', await ev(() => ({ slot1: !!localStorage.getItem('little-light-slot-1'), old: localStorage.getItem('guardian-tree-save-v4') })));
// Slot 2 is a new story.
await page.tap('[data-slot="2"]'); await settle(page);
await page.waitForTimeout(800);
console.log('active', await ev(() => localStorage.getItem('little-light-active-slot')), 'rounds', await ev(() => window.__game.profile.rounds));
// play round 1 quickly to the end
while (await page.$('.owl')) { await page.tap('.owl'); await page.waitForTimeout(200); }
await ev(() => { const b = window.__game.scene.battle; b.tree.hp = 1; });
await page.waitForSelector('.card [data-a="tree"]', { timeout: 30000 });
console.log('snapshots', await ev(() => JSON.parse(localStorage.getItem('little-light-snapshots')).map((s) => `${s.slot}:${s.round}`)));
await page.tap('.card [data-a="tree"]'); await page.waitForTimeout(800);
while (await page.$('.owl')) { await page.tap('.owl'); await page.waitForTimeout(200); }
// Unlock dev: pause menu in round 2, tap the version five times.
await page.tap('[data-a="start"]'); await settle(page);
await page.tap('[data-a="pause"]'); await page.waitForTimeout(400);
for (let i = 0; i < 5; i++) { await page.tap('[data-version]'); await page.waitForTimeout(80); }
await page.waitForTimeout(400);
await shot('j2-devmenu');
await page.tap('[data-a="dev-rings"]'); await page.waitForTimeout(200);
console.log('rings', await ev(() => window.__game.profile.rings));
await page.tap('[data-a="dev-boss"]'); await page.waitForTimeout(2500);
console.log('boss', await ev(() => !!window.__game.scene.battle.boss));
await page.tap('[data-a="pause"]'); await page.waitForTimeout(300); await page.tap('[data-a="dev"]'); await page.waitForTimeout(300);
await page.tap('[data-snap="0"]'); await settle(page); await page.waitForTimeout(1200);
console.log('after snapshot', await ev(() => ({ slot: localStorage.getItem('little-light-active-slot'), rounds: window.__game.profile.rounds })));
await shot('j3-test-slot');
// back to the title: the test slot is listed
await page.reload(); await settle(page);
await shot('j4-title-dev');
console.log(errs.join('\n') || 'no errors');
await browser.close();
