// Loads a save from mid-chapter and screenshots the grove, a busy battle and the Jarl.
import { chromium } from 'playwright';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
const save = {
  v: 3, rings: 160, digUnlocked: true, amber: ['gold', 'green'], amberKnown: ['gold', 'green'], digsTotal: 3,
  skills: { brighter: 3, quick: 2, wider: 2, swift: 1, sunburn: 1, trail: 1, twin: 1, hedgehogs: 1, family: 1, quills: 1, hive: 1, roots: 3, thorns: 1 },
  quests: { drive12: { progress: 12, done: true }, dig1: { progress: 1, done: true }, stand45: { progress: 45, done: true } },
  chapter: 'grove', chaptersWon: [], rounds: 7, bestTime: 70, seen: ['give:drive12', 'give:dig1', 'give:stand45', 'give:amber3'], sound: false,
};
await page.goto('file://' + process.cwd() + '/dist/index.html');
await page.evaluate((s) => localStorage.setItem('guardian-tree-save-v3', JSON.stringify(s)), save);
await page.reload();
await page.waitForTimeout(2500);
await page.tap('[data-a="go"]'); await page.waitForTimeout(1300);
await page.tap('[data-bud="sunburn"]'); await page.waitForTimeout(200);
await page.screenshot({ path: 'shots/b1-tree.png' });
await page.evaluate(() => { document.querySelector('.body').scrollTop = 9999; });
await page.screenshot({ path: 'shots/b1b-tree-roots.png' });
await page.tap('[data-a="start"]');
await page.waitForFunction(() => !window.__game.scene.cameras.main.zoomEffect.isRunning, null, { timeout: 30000 });
await page.evaluate(() => {
  const b = window.__game.scene.battle;
  window.__bot = setInterval(() => {
    if (b.boss && b.boss.state === 'stuck') { b.setTarget(b.boss.x, b.boss.y); return; }
    const e = b.enemies.filter((e) => !e.fleeing).sort((a, c) => Math.hypot(a.x - 360, a.y - 972) - Math.hypot(c.x - 360, c.y - 972))[0];
    if (e) b.setTarget(e.x, e.y);
  }, 250);
});
await page.waitForFunction(() => window.__game.scene.battle && window.__game.scene.battle.time > 30, null, { timeout: 150000 });
await page.screenshot({ path: 'shots/b2-battle.png' });
// jump to the Jarl
await page.evaluate(() => { const b = window.__game.scene.battle; b.tree.hp = b.tree.max = 5000; b.time = 118; });
await page.waitForFunction(() => { const b = window.__game.scene.battle; return b.boss && b.boss.state === 'stuck'; }, null, { timeout: 150000 });
await page.screenshot({ path: 'shots/b3-boss-stuck.png' });
await page.waitForFunction(() => { const b = window.__game.scene.battle; return b.boss && b.boss.horning > 0; }, null, { timeout: 150000 });
await page.screenshot({ path: 'shots/b4-boss-horn.png' });
await page.evaluate(() => { const b = window.__game.scene.battle; b.boss.hp = 1; b.damage(b.boss, 50, 'crush', 'hedgehog'); });
await page.waitForSelector('.card [data-a="tree"]', { timeout: 120000 });
await page.screenshot({ path: 'shots/b5-win.png' });
console.log(errs.join('\n') || 'no errors');
await browser.close();
