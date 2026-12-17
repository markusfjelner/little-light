// v7 checks: the Ironworks camp, Carriers with Logs, dropped Logs, picking up, chips and results.
import { open, load, settle, base } from './helpers.mjs';
const { browser, page, errs } = await open();
const shot = (n) => page.screenshot({ path: `shots/${n}.png` });
const ev = (f, a) => page.evaluate(f, a);
await load(page, { ...base, rings: 50, rounds: 6, logsHeld: 3, logsAway: 16, skills: { brighter: 2, roots: 2 },
  seen: ['give:drive12', 'give:dig1', 'first:logCut', 'first:logPick', 'first:logAway'], quests: { drive12: { progress: 12, done: true } } });
await page.tap('[data-a="go"]'); await settle(page);
while (await page.$('.owl')) { await page.tap('.owl'); await page.waitForTimeout(150); }
await shot('h1-tree-screen');
await page.tap('[data-a="camp"]'); await page.waitForTimeout(400); await shot('h2-camp-say');
await page.tap('[data-a="start"]'); await settle(page);
await ev(() => { const b = window.__game.scene.battle; b.tree.hp = b.tree.max = 9000; b.setTarget(600, 1400);
  for (let i = 0; i < 4; i++) { const e = b.spawnEnemy('woodcutter', 360 + Math.cos(i * 1.6) * 60, 972 + Math.sin(i * 1.6) * 50); e.chops = 1; } });
await page.waitForFunction(() => window.__game.scene.battle.enemies.filter((e) => e.carrying).length >= 2, null, { timeout: 15000 });
await page.waitForTimeout(1500);
await shot('h3-carriers');
const c = await ev(() => { const e = window.__game.scene.battle.enemies.find((x) => x.carrying && !x.dead); return { x: e.x, y: e.y, id: e.id }; });
await ev((c) => { const b = window.__game.scene.battle; const e = b.enemies.find((x) => x.id === c.id); b.damage(e, 999, 'light', 'light'); }, c);
await page.waitForTimeout(300); await shot('h4-drop');
await ev((c) => window.__game.scene.battle.setTarget(c.x, c.y), c);
await page.waitForFunction(() => window.__game.scene.battle.stats.logsPicked > 0, null, { timeout: 8000 });
await page.waitForTimeout(200); await shot('h5-picked');
// let the rest walk home
await ev(() => window.__game.scene.battle.setTarget(650, 1600));
await page.waitForFunction(() => window.__game.scene.battle.stats.logsAway > 0, null, { timeout: 30000 });
await ev(() => { const b = window.__game.scene.cameras.main; }); await shot('h6-camp');
await ev(() => { const b = window.__game.scene.battle; b.tree.hp = 1; b.hitTree?.call(b, null, 5, 'woodcutter'); });
await page.waitForSelector('.card [data-a="tree"]', { timeout: 20000 });
await page.waitForTimeout(400); await shot('h7-results');
console.log(await ev(() => { const p = window.__game.profile; return { held: p.logsHeld, away: p.logsAway }; }));
console.log(errs.join('\n') || 'no errors');
await browser.close();
