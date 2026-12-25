// Saves: an older story begins again (and is kept aside), a choice you left unanswered comes back,
// the Chapter II shortcuts in the dev menu work, and no card can start a Round by mistake.
import { open } from './helpers.mjs';
const { browser, page, errs } = await open();
const set = async (o) => { await page.evaluate((o) => { localStorage.clear(); for (const k in o) localStorage.setItem(k, typeof o[k] === 'string' ? o[k] : JSON.stringify(o[k])); }, o); await page.reload(); await page.waitForTimeout(1800); };
await set({ 'little-light-slot-1': { v: 4, rounds: 23, chapter: 'autumn', skills: { sunburn: 3 } }, 'little-light-active-slot': '1' });
console.log('old save:', (await page.textContent('.slot.active')).replace(/\s+/g, ' '), '| kept aside:', await page.evaluate(() => !!localStorage.getItem('little-light-old-1')));
await page.tap('[data-a="go"]'); await page.waitForTimeout(500);
console.log('starts with:', await page.textContent('.owl p'));
for (const road of ['iron', 'natural']) {
  await set({ 'little-light-dev': '1' });
  await page.evaluate((r) => window.__game.ui.h.dev('autumn', r), road); await page.waitForTimeout(2500);
  while (await page.$('.owl')) { await page.tap('.owl'); await page.waitForTimeout(80); }
  await page.tap('[data-a="next"]'); await page.waitForTimeout(1200);
  while (await page.$('.owl')) { await page.tap('.owl'); await page.waitForTimeout(80); }
  await page.tap('[data-a="start"]'); await page.waitForTimeout(1500);
  console.log(road, await page.evaluate(() => { const b = window.__game.scene.battle; return JSON.stringify({ chapter: b.chapter.id, friends: b.units.map((u) => u.kind).join(' '), spells: b.lasting.map((l) => l.id), frosted: b.enemies.every((e) => e.frost > 0) }); }));
  if (road === 'iron') {
    // Real time: frost, Shards, and the lasting Spell, as you see them.
    await page.evaluate(() => { const b = window.__game.scene.battle; for (let i = 0; i < 6; i++) b.spawnEnemy('woodcutter', 300 + i * 25, 1150); for (let i = 0; i < 3; i++) b.shards.push({ id: 9000 + i, x: 250 + i * 110, y: 1230, vx: 0, vy: 0, kind: ['gold', 'green', 'rose'][i], t: 9 }); b.setTarget(360, 1120); });
    await page.waitForTimeout(900); await page.screenshot({ path: 'shots/x-shards.png' });
    await page.tap('[data-last="frost"]'); await page.waitForTimeout(250); await page.screenshot({ path: 'shots/x-frostbite.png' });
    console.log('frost used:', await page.evaluate(() => window.__game.scene.battle.stats.lasting.frost));
    await page.evaluate(() => { const b = window.__game.scene.battle; b.tree.hp = b.tree.max = 99999; b.time = 124; });
    await page.waitForTimeout(6000);
    await page.evaluate(() => { const b = window.__game.scene.battle; b.boss.phase = 1; b.rot = 3; b.moteT = 0; });
    await page.waitForTimeout(1500); await page.screenshot({ path: 'shots/x-queen.png' });
  }
}
// Closing the game in the middle of a choice.
await page.evaluate(() => { const g = window.__game; g.profile.folkHeld = 'smith'; localStorage.setItem('little-light-slot-test', JSON.stringify(g.profile)); });
await page.reload(); await page.waitForTimeout(1800); await page.tap('[data-a="go"]'); await page.waitForTimeout(1800);
console.log('choice came back:', await page.textContent('[data-choice] h2'));
await page.tap('[data-pick="kept"]'); await page.waitForTimeout(400); await page.screenshot({ path: 'shots/x-kept.png' });
while (await page.$('.owl')) { await page.tap('.owl'); await page.waitForTimeout(80); }
await page.waitForTimeout(900);
await page.tap('[data-a="log"]'); await page.waitForTimeout(400); await page.screenshot({ path: 'shots/x-book.png' });
console.log(errs.join('\n') || 'no errors');
await browser.close();
