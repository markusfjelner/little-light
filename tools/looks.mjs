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
await page.evaluate(() => { const p = window.__game.profile; p.chapterRounds.earlyWinter = 5; p.skills.hearth3 = 1; p.seen.push('cast:frost'); p.gifts = ['night', 'friends', 'spells']; });
const ice = "const b = window.__game.scene.battle; b.boss = null; const put = (id, x, y, n = 1, f = null) => { for (let i = 0; i < n; i++) { const e = b.spawnEnemy(id, x + (i % 4) * 42 - 60, y + Math.floor(i / 4) * 56); if (f !== null) e.frost = f; } };";
await stage('w-cold', 900, ice + "b.coldR = 300; b.hearths[1].burn = 0; b.hearths[2].burn = 6; put('woodcutter', 420, 760, 6); put('woodcutter', 180, 860, 3); put('thrower', 640, 760, 2); put('snuffer', 300, 1330, 3); b.setTarget(560, 900)");
await stage('w-kindle', 1500, ice + "b.coldR = 380; b.hearths[1].burn = 0; b.setTarget(590, 1096); put('villager', 330, 1180, 2)");
await stage('w-villager', 1300, ice + "put('villager', 470, 1200, 2); b.setTarget(440, 1205)");
await stage('w-wall', 3600, ice + "b.time = 131; setTimeout(() => { b.boss.x = 420; b.boss.y = 640; b.boss.splitCd = 0; b.setTarget(150, 1000); }, 200)");
await stage('w-ice', 1200, ice + "b.hearths[1].burn = 0; b.hearths[1].ice = 1; b.hearths[2].burn = 0; b.hearths[2].ice = 0.5; b.setTarget(200, 900)");
await stage('w-raise', 1900, ice + "b.time = 131; b.coldR = 200; setTimeout(() => { b.boss.x = 420; b.boss.y = 700; b.boss.phase = 1; b.boss.powerCd = 0.6; b.setTarget(150, 1000); for (let i = 0; i < 6; i++) b.fallen.push({ id: 9000 + i, x: 440 + (i % 3) * 70, y: 1180 + (i > 2 ? 80 : 0), t: 14, enemy: 'woodcutter', free: 0 }); }, 200)");
await stage('w-snuff', 2600, ice + "b.time = 131; setTimeout(() => { b.boss.x = 440; b.boss.y = 760; b.boss.phase = 2; b.boss.used = false; b.boss.powerCd = 0.2; b.setTarget(150, 1000); }, 200)");
await stage('w-night', 800, ice + "put('woodcutter', 380, 1050, 8); b.tree.max = 400; b.tree.hp = 0.01; b.hearths.forEach((h) => h.burn = 0); b.coldR = 150");
await page.evaluate(() => { window.__game.profile.fire = 'refused'; });
await stage('w-refused', 900, ice + "b.coldR = 260; put('woodcutter', 420, 1000, 6); b.setTarget(200, 1000)");
await page.evaluate(() => { window.__game.profile.fire = 'fed'; });
await stage('w-fed', 1800, ice + "put('woodcutter', 420, 1050, 8, 0); b.setTarget(400, 1080)");
// Late Autumn: the new skills
if (process.argv[2] !== 'night') {
await page.evaluate(() => window.__game.ui.h.dev('mid', 'natural rest refused search')); await page.waitForTimeout(2600); await tapOwls();
await page.evaluate(() => { const p = window.__game.profile; p.chapter = 'autumn'; p.skills.roll = 2; p.skills.trail = 3; p.skills.loop = 3; p.skills.fox = 2; window.__game.scene.setChapter({ ...window.__game.scene.chapter, id: 'x' }); });
await stage('n-ribbon', 900, "const b = window.__game.scene.battle; b.gathered = 1; for (let i = 0; i < 10; i++) b.spawnEnemy('woodcutter', 330 + (i % 5) * 40, 1190 + Math.floor(i / 5) * 60).frost = 0; b.spawnEnemy('thrower', 640, 760); window.__path = setInterval(() => { const t = b.time * 5; b.setTarget(400 + Math.cos(t) * 150, 1210 + Math.sin(t) * 150); }, 16)");
await page.evaluate(() => clearInterval(window.__path));
}
await page.evaluate(() => window.__game.ui.h.dev('mid', 'iron kept fed search')); await page.waitForTimeout(2600); await tapOwls();
await page.tap('[data-a="next"]'); await page.waitForTimeout(1300); await tapOwls(); await page.waitForTimeout(500); await page.screenshot({ path: 'shots/n-tree.png' });
const nb = "const b = window.__game.scene.battle; ";
await stage('n-fog', 5200, nb + "b.time = 20; b.fogNow = 1; b.memoryT = 0; b.setTarget(480, 1200); for (let i = 0; i < 6; i++) b.spawnEnemy('snowman', 200 + i * 70, 760 + (i % 2) * 60); b.spawnEnemy('giant', 560, 1150); b.spawnEnemy('wisp', 420, 1240)");
await stage('n-topsy', 900, nb + "b.time = 20; b.fogNow = 0.5; b.setTarget(360, 1180); const e = b.spawnEnemy('topsy', 400, 1130); e.powerCd = 0.3; b.spawnEnemy('topsy', 250, 1050)");
await stage('n-camp', 900, nb + "b.fogNow = 0; b.cfg.fog = false; b.setTarget(360, 1180)");
await stage('n-found', 2600, nb + "b.time = 20; b.fogNow = 1; b.memoryT = 0; setTimeout(() => { const m = b.memories[0]; b.light.x = m.x - 20; b.light.y = m.y; b.setTarget(m.x, m.y); }, 700)");
await page.evaluate(() => window.__game.ui.h.dev('mid', 'iron kept fed stand')); await page.waitForTimeout(2600); await tapOwls();
const kg = nb + "b.time = 104.9; setTimeout(() => { const k = b.boss; b.tree.hp = b.tree.max; ";
await stage('n-king1', 2300, kg + "k.x = 470; k.y = 800; k.powerCd = 0.3; b.setTarget(560, 980); }, 300)");
await stage('n-king2', 2000, kg + "k.x = 520; k.y = 900; k.phase = 1; b.setTarget(420, 1150); }, 300)");
await stage('n-king3', 1900, kg + "k.x = 360; k.y = 940; k.phase = 2; b.showT = 0; b.setTarget(420, 1200); }, 300)");
await stage('n-midsummer', 2900, kg + "b.boss.phase = 2; b.lightLens(); }, 900)");
await page.evaluate(() => window.__game.ui.h.dev('mid', 'natural rest refused turned')); await page.waitForTimeout(2600); await tapOwls(); await page.screenshot({ path: 'shots/n-turned-tree.png' });
await stage('n-turned', 2500, nb + "for (let i = 0; i < 12; i++) b.spawnEnemy('snowman', 200 + (i % 6) * 60, 700 + Math.floor(i / 6) * 60); b.setTarget(300, 900)");
await stage('n-counter', 1300, nb + "for (let i = 0; i < 8; i++) b.spawnEnemy('snowman', 240 + (i % 4) * 60, 1180 + Math.floor(i / 4) * 60); b.treeSpellT = 0; b.amber = ['gold', 'green', 'white']; setTimeout(() => b.counter && b.setTarget(b.counter.x, b.counter.y), 500)");
await stage('n-blackice', 700, nb + "for (let i = 0; i < 8; i++) b.spawnEnemy('snowman', 240 + (i % 4) * 60, 1180 + Math.floor(i / 4) * 60); b.amber = ['green', 'gold']; b.setTarget(420, 1000); setTimeout(() => { b.castAmber(0); b.castAmber(0); }, 150)");
await stage('n-last', 2300, nb + "for (let i = 0; i < 9; i++) b.spawnEnemy('snowman', 240 + (i % 5) * 60, 860 + Math.floor(i / 5) * 260); b.tree.hp = 1; b.last = 0.4; b.setTarget(360, 990)");
for (const [id, w] of [['spring', 1], ['summer', 1], ['winter', 1]]) { await page.evaluate((id) => { window.__game.ui.ending(id, ['...'], () => {}); }, id); await page.waitForTimeout(6000); await page.screenshot({ path: `shots/n-end-${id}.png` }); }
await page.evaluate(() => window.__game.ui.ended('spring', 1, { rounds: 41, falls: 37 }, { back() {}, stay() {}, title() {} })); await page.waitForTimeout(2200); await page.screenshot({ path: 'shots/n-card.png' });
console.log(errs.join('\n') || 'no errors'); await browser.close();
