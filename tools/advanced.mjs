// Loads a save from mid-chapter and screenshots the grove and a busy battle.
import { chromium } from 'playwright';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
const save = {
  v: 2, rings: 140, offerings: 22, income: 3, offeringsUnlocked: true, digUnlocked: true, discoveries: ['burrow'],
  skills: { brighter: 3, wider: 2, roots: 3, swift: 1, kindling: 1, hedgehogs: 1, family: 1, burrow: 1, spines: 1 },
  quests: { drive12: { progress: 12, done: true }, stand30: { progress: 30, done: true }, dig1: { progress: 1, done: true } },
  chapter: 'grove', chaptersWon: [], rounds: 6, bestTime: 58, seen: ['give:drive12', 'give:stand30', 'give:dig1', 'give:hounds20'], sound: false,
};
await page.goto('file://' + process.cwd() + '/dist/index.html');
await page.evaluate((s) => localStorage.setItem('guardian-tree-save-v2', JSON.stringify(s)), save);
await page.reload();
await page.waitForTimeout(2500);
await page.tap('[data-a="go"]'); await page.waitForTimeout(1200);
await page.screenshot({ path: 'shots/b1-grove-skills.png' });
await page.tap('[data-tab="supplies"]'); await page.waitForTimeout(300);
await page.tap('[data-add="milk"]'); await page.tap('[data-add="hedgehog"]');
await page.screenshot({ path: 'shots/b2-grove-offerings.png' });
await page.tap('[data-a="start"]');
await page.waitForFunction(() => !window.__game.scene.cameras.main.zoomEffect.isRunning, null, { timeout: 30000 });
// bot steers the light toward threats
await page.evaluate(() => {
  const b = window.__game.scene.battle;
  window.__bot = setInterval(() => {
    const e = b.enemies.filter((e) => !e.fleeing).sort((a, c) => Math.hypot(a.x - 360, a.y - 972) - Math.hypot(c.x - 360, c.y - 972))[0];
    if (e) b.setTarget(e.x, e.y);
  }, 250);
});
await page.waitForFunction(() => window.__game.scene.battle && window.__game.scene.battle.time > 32, null, { timeout: 150000 });
await page.screenshot({ path: 'shots/b3-battle.png' });
console.log(JSON.stringify(await page.evaluate(() => { const b = window.__game.scene.battle; return { t: b.time, hp: b.tree.hp, units: b.units.length, enemies: b.enemies.length, digs: b.digs.map((d) => d.state) }; })));
console.log(errs.join('\n') || 'no errors');
await browser.close();
