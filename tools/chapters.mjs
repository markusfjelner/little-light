// Plays a strong save through: chapter I battle and boss, results, travel north, chapter II battle and boss.
import { open, load, settle, base } from './helpers.mjs';
const { browser, page, errs } = await open();
const all = { brighter: 5, quick: 4, wider: 3, swift: 2, sunburn: 2, trail: 1, mirror: 1, hedgehogs: 1, family: 2, quills: 2, burrow: 1, hive: 1, swarm: 2, roots: 4, thorns: 2, regrow: 1 };
const save = { ...base, rings: 300, rounds: 12, digUnlocked: true, amber: ['gold', 'blue'], amberKnown: ['gold', 'green'], digsTotal: 4,
  log: { woodcutter: 300, hound: 90, foreman: 30, thrower: 12 }, skills: all, seen: ['give:drive12', 'give:dig1', 'give:stand45', 'give:amber3', 'give:stand90', 'give:meetJarl', 'give:jarl'],
  quests: { drive12: { progress: 12, done: true }, dig1: { progress: 1, done: true }, stand45: { progress: 45, done: true }, amber3: { progress: 3, done: true }, stand90: { progress: 90, done: true }, meetJarl: { progress: 1, done: true } } };
const bot = () => page.evaluate(() => {
  const b = window.__game.scene.battle;
  clearInterval(window.__bot);
  window.__bot = setInterval(() => {
    if (b.boss && ['stuck', 'crows', 'cast'].includes(b.boss.state)) { b.setTarget(b.boss.x, b.boss.y); return; }
    const e = b.enemies.filter((e) => !e.fleeing && e.def.cls !== 'helmet').sort((a, c) => Math.hypot(a.x - 360, a.y - 972) - Math.hypot(c.x - 360, c.y - 972))[0];
    if (e) b.setTarget(e.x, e.y);
  }, 250);
});
const shotAt = async (name, cond) => { await page.waitForFunction(cond, null, { timeout: 180000 }); await page.screenshot({ path: `shots/${name}.png` }); };

await load(page, save);
await page.tap('[data-a="go"]'); await settle(page);
await page.screenshot({ path: 'shots/d1-grove.png' });
await page.tap('[data-a="start"]'); await settle(page); await bot();
await shotAt('d2-morning', () => window.__game.scene.battle.time > 14);
await page.evaluate(() => { const b = window.__game.scene.battle; b.time = 95; b.tree.hp = b.tree.max = 9000; });
await shotAt('d3-afternoon', () => window.__game.scene.battle.time > 104);
await page.tap('[data-cast="0"]'); await page.waitForTimeout(500);
await page.screenshot({ path: 'shots/d4-sunbeams.png' });
await shotAt('d5-jarl', () => { const j = window.__game.scene.battle.boss; return j && (j.state === 'stuck' || j.calling > 0); });
await page.evaluate(() => { const j = window.__game.scene.battle.boss; window.__game.scene.battle.damage(j, 99999, 'crush', 'hedgehog'); });
await shotAt('d6-stagger', () => { const j = window.__game.scene.battle.boss; return j && j.state === 'stagger'; });
await page.evaluate(() => { const b = window.__game.scene.battle, j = b.boss; j.phase = 2; j.state = 'walk'; b.damage(j, 99999, 'crush', 'hedgehog'); });
await page.waitForSelector('.card [data-a="tree"]', { timeout: 120000 });
await page.screenshot({ path: 'shots/d7-results.png' });
await page.tap('[data-a="tree"]'); await page.waitForTimeout(600);
while (await page.$('.owl')) { await page.tap('.owl'); await page.waitForTimeout(150); }
await page.tap('[data-a="journey"]'); await page.waitForTimeout(300);
await page.screenshot({ path: 'shots/d8-journey.png' });
await page.tap('[data-travel="frostmarsh"]'); await settle(page); await page.waitForTimeout(400);
await page.screenshot({ path: 'shots/d9-arrive.png' });
while (await page.$('.owl')) { await page.tap('.owl'); await page.waitForTimeout(150); }
await page.waitForTimeout(800); await settle(page);
await page.screenshot({ path: 'shots/e1-marsh-grove.png' });
await page.tap('[data-a="start"]'); await settle(page); await bot();
await page.evaluate(() => { const b = window.__game.scene.battle; b.tree.hp = b.tree.max = 9000; });
await shotAt('e2-marsh', () => window.__game.scene.battle.time > 30);
await page.evaluate(() => { const b = window.__game.scene.battle; b.time = 128; b.tree.hp = b.tree.max = 9000; });
await shotAt('e3-hag', () => { const j = window.__game.scene.battle.boss; return j && j.y > 600; });
await shotAt('e4-crows', () => { const j = window.__game.scene.battle.boss; return j && j.state === 'crows'; });
await page.waitForTimeout(600); await page.screenshot({ path: 'shots/e5-crows2.png' });
console.log(JSON.stringify(await page.evaluate(() => { const b = window.__game.scene.battle, j = b.boss; return { x: j.x, y: j.y, st: j.state, crows: b.crows.length, cam: window.__game.scene.cameras.main.scrollY }; })));
console.log(JSON.stringify(await page.evaluate(() => { const b = window.__game.scene.battle; return { t: b.time, kills: b.stats.kills, dmg: b.stats.treeDamage }; })));
console.log(errs.join('\n') || 'no errors');
await browser.close();
