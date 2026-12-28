// Staged moments of a Round, one picture each (shots/y-*.png): the Sleepless and their big moves, enemies behind the
// tree, Shards, Frostbite, Gathering Light, Hild and the help that comes. Run after `npm run build`.
import { mkdirSync } from 'node:fs';
import { open } from './helpers.mjs';
mkdirSync('shots', { recursive: true });
const { browser, page, errs } = await open();
const tapOwls = async () => { while (await page.$('.owl')) { await page.tap('.owl'); await page.waitForTimeout(60); } };
await page.evaluate(() => window.__game.ui.h.dev('autumn', 'iron')); await page.waitForTimeout(2400); await tapOwls();
await page.tap('[data-a="next"]'); await page.waitForTimeout(1000); await tapOwls();
await page.evaluate(() => { const p = window.__game.profile; p.skills.rebelcamp = 2; p.skills.gather = 3; p.folk = { signe: 'rest' }; p.seen.push('cast:frost'); });
const stage = async (name, wait, f) => {
  await page.evaluate(() => window.__game.ui.h.start()); await page.waitForTimeout(900);
  await page.evaluate(() => { const b = window.__game.scene.battle; b.tree.hp = b.tree.max = 99999; b.enemies.length = 0; });
  await page.evaluate(f); await page.waitForTimeout(wait); await page.screenshot({ path: `shots/y-${name}.png` });
};
const crowd = "const b = window.__game.scene.battle; const men = (x, y, n = 6) => { for (let i = 0; i < n; i++) { const e = b.spawnEnemy('woodcutter', x + (i % 3) * 45 - 45, y + Math.floor(i / 3) * 60 - 30); if (i % 2) e.frost = 0; } }; const who = (id, x, y, calm) => { const e = b.spawnEnemy(id, x, y); e.calm = calm; e.used = false; e.powerCd = 0; b.digs.push({ id: 7000, x: 200, y: 700, progress: 0, appearAt: 0, expireAt: 999, state: 'open', folk: id }); if (calm) e.seek = 7000; return e; };";
await stage('behind', 500, crowd + "men(360, 760, 6); men(330, 850, 3); b.setTarget(560, 1200)");
await stage('halvar', 1000, crowd + "men(230, 1130); who('halvar', 230, 1160, true); b.setTarget(560, 1200)");
await stage('halvar-hit', 1450, crowd + "men(230, 1130); who('halvar', 230, 1160, true); b.setTarget(560, 1200)");
await stage('signe', 1500, crowd + "men(430, 1200); who('signe', 430, 1230, true); b.setTarget(140, 900)");
await stage('lykt', 1900, crowd + "men(430, 1200); who('lykt', 430, 1230, true); b.setTarget(140, 900)");
await stage('waits', 900, crowd + "const e = who('signe', 244, 708, true); e.powerCd = 9; b.setTarget(205, 700)");
await stage('angry', 1400, crowd + "men(500, 1250, 3); who('halvar', 400, 1080, false); b.setTarget(420, 1150)");
await stage('shards', 900, crowd + "for (let i = 0; i < 3; i++) b.shards.push({ id: 9000 + i, x: 200 + i * 90, y: 1240, vx: 0, vy: 0, kind: ['gold', 'green', 'white'][i], t: 14, progress: 0 }); const e = b.spawnEnemy('woodcutter', 480, 1140); e.frost = 0; e.shard = 'gold'; b.spawnEnemy('logger', 560, 1240); b.setTarget(290, 1240)");
await stage('frostbite', 1000, crowd + "men(420, 1200, 9); b.setTarget(420, 1180); setTimeout(() => b.castLasting('frost'), 500)");
await stage('gather', 420, crowd + "b.gathered = 0.6; b.setTarget(500, 1200)");
await stage('hild', 5200, crowd + "b.time = 130; ");
await stage('helped', 2900, crowd + "b.time = 130; b.cfg.folkRest = ['halvar', 'signe', 'lykt']; setTimeout(() => { men(430, 1100); b.boss.x = 420; b.boss.y = 1120; b.tree.hp = 0.2 * b.tree.max; }, 1300)");
await page.evaluate(() => { window.__game.scene.battle.tableT = 9; const b = window.__game.scene.battle; b.setTarget(400, 1050); }); await page.waitForTimeout(600); await page.screenshot({ path: 'shots/y-table.png' });
// Early Winter
await page.evaluate(() => window.__game.ui.h.dev('winter', 'iron rest')); await page.waitForTimeout(2600); await tapOwls();
await page.tap('[data-a="next"]'); await page.waitForTimeout(1300); await tapOwls(); await page.waitForTimeout(400); await page.screenshot({ path: 'shots/w-tree.png' });
await page.evaluate(() => { const p = window.__game.profile; p.chapterRounds.earlyWinter = 5; p.seen.push('cast:frost'); p.gifts = ['night', 'friends', 'spells']; });
const ice = "const b = window.__game.scene.battle; b.boss = null; const put = (id, x, y, n = 1, f = null) => { for (let i = 0; i < n; i++) { const e = b.spawnEnemy(id, x + (i % 4) * 42 - 60, y + Math.floor(i / 4) * 56); if (f !== null) e.frost = f; } };";
await stage('w-cold', 900, ice + "b.coldR = 300; b.hearths[1].burn = 0; b.hearths[2].burn = 6; put('woodcutter', 420, 760, 6); put('woodcutter', 180, 860, 3); put('thrower', 640, 760, 2); put('snuffer', 300, 1330, 3); b.setTarget(560, 900)");
await stage('w-kindle', 1500, ice + "b.coldR = 380; b.hearths[1].burn = 0; b.setTarget(590, 1096); put('villager', 330, 1180, 2)");
await stage('w-villager', 1300, ice + "put('villager', 470, 1200, 2); b.setTarget(440, 1205)");
await stage('w-wall', 3600, ice + "b.time = 131; setTimeout(() => { b.boss.x = 420; b.boss.y = 640; b.boss.splitCd = 0; b.setTarget(150, 1000); }, 200)");
await stage('w-raise', 1900, ice + "b.time = 131; b.coldR = 200; setTimeout(() => { b.boss.x = 420; b.boss.y = 700; b.boss.phase = 1; b.boss.powerCd = 0.6; b.setTarget(150, 1000); for (let i = 0; i < 6; i++) b.fallen.push({ id: 9000 + i, x: 440 + (i % 3) * 70, y: 1180 + (i > 2 ? 80 : 0), t: 14, enemy: 'woodcutter', free: 0 }); }, 200)");
await stage('w-snuff', 2600, ice + "b.time = 131; setTimeout(() => { b.boss.x = 440; b.boss.y = 760; b.boss.phase = 2; b.boss.used = false; b.boss.powerCd = 0.2; b.setTarget(150, 1000); }, 200)");
await stage('w-night', 800, ice + "put('woodcutter', 380, 1050, 8); b.tree.max = 400; b.tree.hp = 0.01; b.hearths.forEach((h) => h.burn = 0); b.coldR = 150");
await page.evaluate(() => { window.__game.profile.fire = 'refused'; });
await stage('w-refused', 900, ice + "b.coldR = 260; put('woodcutter', 420, 1000, 6); b.setTarget(200, 1000)");
await page.evaluate(() => { window.__game.profile.fire = 'fed'; });
await stage('w-fed', 1800, ice + "put('woodcutter', 420, 1050, 8, 0); b.setTarget(400, 1080)");
console.log(errs.join('\n') || 'no errors'); await browser.close();
