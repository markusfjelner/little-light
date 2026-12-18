// v9 checks: Autumn. Arriving, a Round with Barrow-walkers, Barrow lights and the Risen, the Barrow Queen's
// lullaby, the Wakeful's Deal, and the end of Autumn. Screenshots go to shots/v9-*.png.
import { open, load } from './helpers.mjs';

const { browser, page, errs } = await open();
const tapOwl = async () => { while (await page.$('.owl')) { await page.tap('.owl'); await page.waitForTimeout(200); } };
const grove = ['drive12', 'dig1', 'stand45', 'amber3', 'stand90', 'meetJarl', 'jarl'];
const save = {
  v: 4, rings: 600, amberBank: 4, digUnlocked: true, amber: [], amberKnown: ['gold', 'green', 'white'], digsTotal: 12, logsHeld: 6, logsAway: 20,
  skills: { brighter: 5, quick: 3, wider: 3, swift: 1, sunburn: 2, trail: 1, hedgehogs: 1, family: 2, quills: 1, burrow: 1, roots: 4, thorns: 1, ironBand: 1, spikes: 1 },
  log: { woodcutter: 600, hound: 120, foreman: 40 }, quests: Object.fromEntries(grove.map((q) => [q, { progress: 1, done: true }])),
  chapter: 'grove', chaptersWon: ['grove'], visited: ['grove'], rounds: 15, bestTimes: { grove: 200 },
  deals: { band: 'yes', spikes: 'yes' }, standing: { ironworks: 2, winter: 0, barrow: 0 }, endings: { grove: 'forge' },
  seen: [...grove.map((q) => 'give:' + q), 'banked'], sound: false,
};
await load(page, save);
await page.tap('[data-a="go"]'); await page.waitForTimeout(1200);
await tapOwl();
await page.tap('[data-a="next"]'); await page.waitForTimeout(1500);
await page.screenshot({ path: 'shots/v9-arrive.png' });
await tapOwl(); await page.waitForTimeout(800);
await page.screenshot({ path: 'shots/v9-tree.png' });
console.log('chapter:', await page.evaluate(() => window.__game.profile.chapter));

await page.tap('[data-a="start"]'); await page.waitForTimeout(2500);
await page.evaluate(() => {
  const b = window.__game.scene.battle;
  b.tree.hp = b.tree.max = 9999;
  b.digs.push({ id: 9101, x: 560, y: 1200, progress: 0, appearAt: 0, expireAt: 999, state: 'open' });
  for (let i = 0; i < 3; i++) b.spawnEnemy('walker', 520 + i * 30, 1500);
  for (let i = 0; i < 3; i++) b.spawnEnemy('barrowLight', 300 + i * 30, 1100);
});
await page.waitForTimeout(9000);
await page.screenshot({ path: 'shots/v9-battle.png' });
console.log('battle:', await page.evaluate(() => { const b = window.__game.scene.battle; return { carrying: b.enemies.filter((e) => e.amber).length, lured: b.units.filter((u) => u.lureT > 0).length, kinds: [...new Set(b.enemies.map((e) => e.def.id))] }; }));
await page.evaluate(() => { const b = window.__game.scene.battle; b.time = 124; });
await page.waitForFunction(() => { const b = window.__game.scene.battle; return b.boss && b.boss.state === 'sing'; }, null, { timeout: 60000 });
await page.waitForTimeout(500);
await page.screenshot({ path: 'shots/v9-lullaby.png' });
await page.evaluate(() => { const b = window.__game.scene.battle; b.boss.phase = 2; b.boss.state = 'walk'; b.boss.hp = 1; b.damage(b.boss, 50, 'crush', 'hedgehog'); });
await page.waitForSelector('.card [data-a="tree"]', { timeout: 60000 });
await page.screenshot({ path: 'shots/v9-results.png' });
await page.tap('[data-a="tree"]'); await page.waitForTimeout(500);
await tapOwl();
await page.waitForSelector('[data-ending]', { timeout: 10000 });
await page.screenshot({ path: 'shots/v9-ending.png' });
await page.tap('[data-end="wakeful"]'); await page.waitForTimeout(400);
await tapOwl(); await page.waitForTimeout(1500);
console.log('after:', await page.evaluate(() => { const p = window.__game.profile; return { endings: p.endings, risen: p.skills.risenFriends, standing: p.standing }; }));
await page.screenshot({ path: 'shots/v9-after.png' });
console.log(errs.join('\n') || 'no errors');
await browser.close();
