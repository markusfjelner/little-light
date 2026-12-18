// v7.3 checks: "Begin Chapter II" after the Grove is won, light columns over Dig spots in fog,
// the calmer Sunburn, Mirror Light digging. Screenshots go to shots/v73-*.png.
import { open, load } from './helpers.mjs';

const { browser, page, errs } = await open();
const won = {
  v: 4, rings: 300, amberBank: 6, digUnlocked: true, amber: [], amberKnown: ['gold', 'green'], digsTotal: 8,
  skills: { brighter: 4, quick: 2, wider: 2, sunburn: 2, mirror: 1, trail: 1, hedgehogs: 1, family: 1, roots: 3 },
  log: { woodcutter: 400, hound: 90, foreman: 30 }, quests: Object.fromEntries(['drive12', 'dig1', 'stand45', 'amber3', 'stand90', 'meetJarl', 'jarl'].map((q) => [q, { progress: 1, done: true }])),
  chapter: 'grove', chaptersWon: ['grove'], visited: ['grove'], rounds: 14, bestTime: 190, seen: ['give:drive12'], sound: false,
};
await load(page, won);
await page.tap('[data-a="go"]'); await page.waitForTimeout(1500);
const btn = await page.textContent('[data-a="next"]').catch(() => null);
console.log('next button:', btn, '| defend shown:', !!(await page.$('[data-a="start"]')));
await page.screenshot({ path: 'shots/v73-next.png' });
await page.tap('[data-a="next"]'); await page.waitForTimeout(1200);
while (await page.$('.owl')) { await page.tap('.owl'); await page.waitForTimeout(250); }
console.log('chapter now:', await page.evaluate(() => window.__game.profile.chapter), '| best here:', await page.evaluate(() => window.__game.profile.bestTimes));
await page.tap('[data-a="start"]'); await page.waitForTimeout(2500);
await page.evaluate(() => {
  const b = window.__game.scene.battle;
  b.tree.hp = b.tree.max = 5000;
  b.digs.push({ id: 9001, x: 600, y: 600, progress: 0, appearAt: 0, expireAt: 999, state: 'open' });
  b.digs.push({ id: 9002, x: 2 * 360 - 360, y: 2 * 972 - 700, progress: 0, appearAt: 0, expireAt: 999, state: 'open' });
  b.setTarget(360, 700); // Mirror Light lands on spot 9002
  for (const e of b.enemies.slice(0, 6)) b.sunburn(e, 1, 30);
});
await page.waitForTimeout(1500);
await page.screenshot({ path: 'shots/v73-fog.png' });
console.log('mirror digging:', await page.evaluate(() => { const b = window.__game.scene.battle; return { lock: b.mirrorDig, progress: b.digs.find((d) => d.id === 9002)?.progress.toFixed(2) }; }));
await page.waitForTimeout(3000);
console.log('spot 9002 after 4.5 s:', await page.evaluate(() => window.__game.scene.battle.digs.find((d) => d.id === 9002)?.state));
console.log(errs.join('\n') || 'no errors');
await browser.close();
