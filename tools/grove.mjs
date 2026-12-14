// Screenshots the tree-as-skill-tree at a few stages of growth.
import { open, load, settle, tapBud, base } from './helpers.mjs';
const { browser, page, errs } = await open();
const seen = ['give:drive12', 'give:dig1', 'give:stand45', 'give:amber3'];
const stages = {
  early: { ...base, rings: 30, rounds: 1, skills: {}, seen, select: 'brighter' },
  mid: { ...base, rings: 160, rounds: 7, digUnlocked: true, log: { woodcutter: 120, hound: 14, foreman: 6 }, quests: { drive12: { progress: 12, done: true }, dig1: { progress: 1, done: true } },
    skills: { brighter: 3, quick: 2, wider: 2, swift: 1, sunburn: 1, hedgehogs: 1, family: 1, quills: 1, roots: 3, thorns: 1 }, seen, select: 'hive' },
  late: { ...base, rings: 400, rounds: 12, digUnlocked: true, log: { woodcutter: 300, hound: 90, foreman: 30 },
    skills: { brighter: 5, quick: 4, wider: 3, swift: 3, sunburn: 2, pull: 1, twin: 1, trail: 1, hedgehogs: 1, family: 2, quills: 2, burrow: 1, hive: 1, swarm: 1, march: 1, roots: 4, thorns: 2, regrow: 1 }, seen, select: 'regrow' },
};
for (const [name, save] of Object.entries(stages)) {
  await load(page, save);
  await page.tap('[data-a="go"]'); await settle(page); await page.waitForTimeout(300);
  await tapBud(page, save.select); await page.waitForTimeout(700); await settle(page);
  await page.screenshot({ path: `shots/c-${name}.png` });
}
await page.tap('[data-a="log"]'); await page.waitForTimeout(300);
await page.screenshot({ path: 'shots/c-log.png' });
console.log(errs.join('\n') || 'no errors');
await browser.close();
