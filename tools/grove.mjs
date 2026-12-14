// Screenshots the skill tree at a few stages of growth.
import { chromium } from 'playwright';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
const page = await ctx.newPage();
const base = { v: 3, digUnlocked: true, amber: [], amberKnown: [], digsTotal: 0, quests: { drive12: { progress: 12, done: true } }, chapter: 'grove', chaptersWon: [], bestTime: 40, seen: ['give:drive12', 'give:dig1'], sound: false };
const stages = {
  early: { ...base, rings: 30, rounds: 2, skills: { roots: 1 } },
  mid: { ...base, rings: 160, rounds: 7, skills: { brighter: 3, quick: 2, wider: 2, swift: 1, sunburn: 1, trail: 1, twin: 1, hedgehogs: 1, family: 1, quills: 1, hive: 1, roots: 3, thorns: 1 } },
};
await page.goto('file://' + process.cwd() + '/dist/index.html');
for (const [name, save] of Object.entries(stages)) {
  await page.evaluate((s) => localStorage.setItem('guardian-tree-save-v3', JSON.stringify(s)), save);
  await page.reload(); await page.waitForTimeout(2200);
  await page.tap('[data-a="go"]'); await page.waitForTimeout(1300);
  await page.tap(name === 'early' ? '[data-bud="brighter"]' : '[data-bud="sunburn"]'); await page.waitForTimeout(200);
  await page.screenshot({ path: `shots/c-${name}.png` });
}
await browser.close();
