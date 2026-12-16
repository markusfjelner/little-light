// v6 checks: amber buds and the amber store, mirror light, sun trail, fire spreading,
// root trap, the boss's big moves, the scrolling results, and the play log.
import { open, load, settle, base, tapBud } from './helpers.mjs';
const { browser, page, errs } = await open();
const skills = { brighter: 5, quick: 4, wider: 3, swift: 2, sunburn: 3, trail: 2, mirror: 1, hedgehogs: 1, family: 3, quills: 2, burrow: 1, busy: 1, hive: 1, swarm: 3, queen: 1, roots: 4, thorns: 2, ironThorns: 1, regrow: 1, keen: 1 };
const save = { ...base, rings: 900, amberBank: 9, rounds: 12, digUnlocked: true, amberKnown: ['gold', 'green', 'white'], digsTotal: 9,
  log: { woodcutter: 300, hound: 90, foreman: 30 }, skills: { ...skills, mirror: 0 }, seen: ['give:drive12', 'give:dig1', 'give:stand45', 'give:amber3', 'give:stand90', 'give:meetJarl', 'give:jarl', 'banked'],
  quests: { drive12: { progress: 12, done: true }, dig1: { progress: 1, done: true }, stand45: { progress: 45, done: true }, amber3: { progress: 3, done: true }, stand90: { progress: 90, done: true }, meetJarl: { progress: 1, done: true } } };
const shot = (n) => page.screenshot({ path: `shots/${n}.png` });
const ev = (f, a) => page.evaluate(f, a);

await load(page, save);
await page.tap('[data-a="go"]'); await settle(page);
await tapBud(page, 'mirror'); await page.waitForTimeout(700);
await shot('f1-mirror-bud');
await page.tap('[data-a="buy"]'); await page.waitForTimeout(300);
console.log('after buy', await ev(() => { const p = JSON.parse(localStorage.getItem('guardian-tree-save-v4')); return { bank: p.amberBank, mirror: p.skills.mirror, chip: document.querySelector('[data-bank]')?.textContent }; }));
await page.tap('[data-a="start"]'); await settle(page);
await ev(() => { const b = window.__game.scene.battle; b.amber = ['green', 'gold', 'white']; b.time = 80; b.tree.hp = b.tree.max = 9000; });
// sweep the light around so the trail shows
await ev(() => { const b = window.__game.scene.battle; let a = 0; window.__bot = setInterval(() => { a += 0.35; b.setTarget(360 + Math.cos(a) * 230, 972 + Math.sin(a) * 260); }, 120); });
await page.waitForTimeout(6000);
await shot('f2-mirror-trail');
console.log('burning', await ev(() => window.__game.scene.battle.enemies.filter((e) => e.sunT > 0).length));
await page.tap('[data-cast="0"]'); await page.waitForTimeout(700);
await shot('f3-roots');
console.log('trapped', await ev(() => window.__game.scene.battle.trapped().length));
await page.waitForTimeout(2500);
await shot('f4-chopping');
// The Jarl, with friends crowding him.
await ev(() => { const b = window.__game.scene.battle; b.time = 119.5; });
await page.waitForFunction(() => window.__game.scene.battle.boss?.y > 560, null, { timeout: 60000 });
await ev(() => { clearInterval(window.__bot); const b = window.__game.scene.battle, j = b.boss; j.moveCd = 0; b.setTarget(360, 1500);
  b.units.filter((u) => u.kind === 'bee').forEach((u, i) => { u.x = j.x + Math.cos(i) * 60; u.y = j.y + Math.sin(i) * 40; }); });
await page.waitForFunction(() => window.__game.scene.battle.boss?.state === 'windup', null, { timeout: 20000 });
await page.waitForTimeout(350); await shot('f5-windup');
await page.waitForFunction(() => window.__game.scene.battle.units.some((u) => u.kT > 0), null, { timeout: 5000 });
await page.waitForTimeout(150); await shot('f6-thrown');
await page.waitForTimeout(600); await shot('f7-dizzy');
await ev(() => { const b = window.__game.scene.battle, j = b.boss; j.moveCd = 0;
  b.units.filter((u) => u.kind !== 'bee').forEach((u, i) => { u.x = j.x + Math.cos(i) * 70; u.y = j.y + Math.sin(i) * 50; u.stunT = 0; }); });
await page.waitForFunction(() => window.__game.scene.battle.boss?.move === 'slam', null, { timeout: 20000 });
await page.waitForTimeout(500); await shot('f8-slam-windup');
await page.waitForTimeout(800); await shot('f9-slam');
await ev(() => { const b = window.__game.scene.battle, j = b.boss; j.phase = 2; j.state = 'walk'; b.damage(j, 99999, 'crush', 'hedgehog'); });
await page.waitForSelector('.card [data-a="tree"]', { timeout: 60000 });
await page.waitForTimeout(500); await shot('f10-results');
console.log('results', await ev(() => { const c = document.querySelector('.card.results'), btn = c.querySelector('[data-a="tree"]').getBoundingClientRect(); return { scrollH: c.scrollHeight, h: c.clientHeight, btnBottom: Math.round(btn.bottom), vh: innerHeight }; }));
console.log('log', await ev(() => JSON.parse(localStorage.getItem('guardian-tree-playlog') ?? '[]').slice(-1)[0]));
console.log(errs.join('\n') || 'no errors');
await browser.close();
