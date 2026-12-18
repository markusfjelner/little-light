// v8 checks: the Forge-master's first Deal (the Iron Band), and the three-way ending of Chapter I.
// Screenshots go to shots/v8-*.png.
import { open, load } from './helpers.mjs';

const { browser, page, errs } = await open();
const tapOwl = async () => { while (await page.$('.owl')) { await page.tap('.owl'); await page.waitForTimeout(220); } };
const quests = Object.fromEntries(['drive12', 'dig1', 'stand45', 'amber3', 'stand90', 'meetJarl'].map((q) => [q, { progress: 1, done: true }]));
const save = {
  v: 4, rings: 200, amberBank: 3, digUnlocked: true, amber: [], amberKnown: ['gold', 'green'], digsTotal: 6, logsHeld: 11, logsAway: 6,
  skills: { brighter: 4, quick: 2, wider: 2, sunburn: 1, trail: 1, hedgehogs: 1, family: 1, roots: 3, thorns: 1 },
  log: { woodcutter: 300, hound: 60, foreman: 20 }, quests, chapter: 'grove', chaptersWon: [], visited: ['grove'], rounds: 12, bestTimes: { grove: 150 },
  seen: ['give:drive12', 'give:dig1', 'give:stand45', 'give:amber3', 'give:stand90', 'give:meetJarl', 'give:jarl', 'banked'], sound: false,
};
await load(page, save);
await page.tap('[data-a="go"]'); await page.waitForTimeout(1500);
console.log('deal shown:', !!(await page.$('[data-deal]')));
await page.screenshot({ path: 'shots/v8-deal.png' });
await page.tap('[data-a="dealyes"]'); await page.waitForTimeout(600);
await tapOwl(); await page.waitForTimeout(800);
console.log('after deal:', await page.evaluate(() => { const p = window.__game.profile; return { logs: p.logsHeld, band: p.skills.ironBand, standing: p.standing }; }));
await page.screenshot({ path: 'shots/v8-band.png' });

// Beat the Jarl: the Chapter ends on a choice.
await page.tap('[data-a="start"]'); await page.waitForTimeout(2500);
await page.evaluate(() => { const b = window.__game.scene.battle; b.tree.hp = b.tree.max = 9999; b.time = 119; });
await page.waitForFunction(() => window.__game.scene.battle.boss, null, { timeout: 30000 });
await page.evaluate(() => { const b = window.__game.scene.battle; b.boss.phase = 2; b.boss.hp = 1; b.damage(b.boss, 50, 'crush', 'hedgehog'); });
await page.waitForSelector('.card [data-a="tree"]', { timeout: 60000 });
await page.tap('[data-a="tree"]'); await page.waitForTimeout(500);
await tapOwl();
await page.waitForSelector('[data-ending]', { timeout: 10000 });
await page.screenshot({ path: 'shots/v8-ending.png' });
await page.tap('[data-end="forge"]'); await page.waitForTimeout(400);
await tapOwl(); await page.waitForTimeout(1500);
console.log('after ending:', await page.evaluate(() => { const p = window.__game.profile; return { ending: p.endings, spikes: p.skills.spikes, standing: p.standing, won: p.chaptersWon }; }));
console.log('next button:', await page.textContent('[data-a="next"]').catch(() => null));
await page.screenshot({ path: 'shots/v8-after.png' });
console.log(errs.join('\n') || 'no errors');
await browser.close();
