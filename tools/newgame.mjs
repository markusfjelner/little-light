// Checks that a new game resets the Grove: Late Summer crown, no barrows, no iron on the tree.
import { open, load } from './helpers.mjs';
const { browser, page, errs } = await open();
await load(page, { v: 4, rings: 100, chapter: 'autumn', chaptersWon: ['grove'], visited: ['grove', 'autumn'], rounds: 20, endings: { grove: 'forge' }, skills: { ironBand: 1 }, deals: { band: 'yes' }, sound: false });
await page.tap('[data-a="go"]'); await page.waitForTimeout(1200);
while (await page.$('.owl')) { await page.tap('.owl'); await page.waitForTimeout(200); }
console.log('before:', await page.evaluate(() => window.__game.scene.crown.texture.key));
await page.evaluate(() => window.__game.ui.h.newGame());
await page.waitForTimeout(1500);
console.log('after new game:', await page.evaluate(() => { const s = window.__game.scene; return { crown: s.crown.texture.key, chapter: s.chapter.id, barrows: s.barrowsImg.visible, band: s.marks.band[0].visible }; }));
console.log(errs.join('\n') || 'no errors');
await browser.close();
