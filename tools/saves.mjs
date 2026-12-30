// Saves: an older story begins again (and is kept aside), a choice you left unanswered comes back,
// the Chapter II shortcuts in the dev menu work, and no card can start a Round by mistake.
import { open } from './helpers.mjs';
const { browser, page, errs } = await open();
const set = async (o) => { await page.evaluate((o) => { localStorage.clear(); for (const k in o) localStorage.setItem(k, typeof o[k] === 'string' ? o[k] : JSON.stringify(o[k])); }, o); await page.reload(); await page.waitForTimeout(1800); };
await set({ 'little-light-slot-1': { v: 4, rounds: 23, chapter: 'autumn', skills: { sunburn: 3 } }, 'little-light-active-slot': '1' });
console.log('old save:', (await page.textContent('.slot.active')).replace(/\s+/g, ' '), '| kept aside:', await page.evaluate(() => !!localStorage.getItem('little-light-old-1')));
await page.tap('[data-a="go"]'); await page.waitForTimeout(500);
console.log('starts with:', await page.textContent('.owl p'));
// A finished v10 story: the names change, Iron Spikes come back as Logs, nothing is lost.
await set({ 'little-light-active-slot': '1', 'little-light-slot-1': { v: 5, rings: 900, digUnlocked: true, amberBank: 3, logsHeld: 4, logsAway: 5, amberKnown: ['gold', 'rose', 'green', 'white'], digsTotal: 30, skills: { brighter: 5, hedgehogs: 1, ironBand: 4, spikes: 3, warmth: 1, mirror: 1 }, log: { woodcutter: 900, digger: 40 }, deeds: { lamps: 6 }, quests: { queen: { progress: 1, done: true } }, chapter: 'autumn', chaptersWon: ['grove', 'autumn'], visited: ['grove', 'autumn'], rounds: 24, chapterRounds: { grove: 11, autumn: 13 }, seen: ['met:smith', 'met:mourner', 'boss:autumn'], road: 'iron', roadRound: 4, blue: 'took', frostUses: 5, folk: { smith: 'kept', mourner: 'rest', lamplighter: 'rest', queen: 'kept' } } });
await page.tap('[data-a="go"]'); await page.waitForTimeout(1500); await page.screenshot({ path: 'shots/x-migrated.png' });
console.log('v10 save:', await page.evaluate(() => { const p = window.__game.profile; return JSON.stringify({ folk: p.folk, skills: p.skills, logs: p.logsHeld, rings: p.rings, known: p.amberKnown, seen: p.seen.slice(0, 4) }); }));
while (await page.$('.owl')) { await page.tap('.owl'); await page.waitForTimeout(80); }
await page.tap('[data-a="log"]'); await page.waitForTimeout(300); await page.screenshot({ path: 'shots/x-book.png' });
await page.tap('[data-page="folk:halvar"]'); await page.waitForTimeout(300); await page.screenshot({ path: 'shots/x-page.png' });
await page.tap('[data-a="giveback"]'); await page.waitForTimeout(400); await page.screenshot({ path: 'shots/x-late.png' });
while (await page.$('.owl')) { await page.tap('.owl'); await page.waitForTimeout(80); }
console.log('given back:', await page.evaluate(() => JSON.stringify(window.__game.profile.folk)));
for (const road of ['iron', 'natural']) {
  await set({ 'little-light-dev': '1' });
  await page.evaluate((r) => window.__game.ui.h.dev('autumn', r), road); await page.waitForTimeout(2500);
  while (await page.$('.owl')) { await page.tap('.owl'); await page.waitForTimeout(80); }
  await page.tap('[data-a="next"]'); await page.waitForTimeout(1200);
  while (await page.$('.owl')) { await page.tap('.owl'); await page.waitForTimeout(80); }
  await page.tap('[data-a="start"]'); await page.waitForTimeout(1500);
  console.log(road, await page.evaluate(() => { const b = window.__game.scene.battle; return JSON.stringify({ chapter: b.chapter.id, friends: b.units.map((u) => u.kind).join(' '), spells: b.lasting.map((l) => l.id), frosted: b.enemies.every((e) => e.frost > 0) }); }));
  if (road === 'iron') {
    // Real time: frost, Shards, and the lasting Spell, as you see them.
    await page.evaluate(() => { const b = window.__game.scene.battle; for (let i = 0; i < 6; i++) b.spawnEnemy('woodcutter', 300 + i * 25, 1150); for (let i = 0; i < 3; i++) b.shards.push({ id: 9000 + i, x: 250 + i * 110, y: 1230, vx: 0, vy: 0, kind: ['gold', 'green', 'white'][i], t: 14, progress: 0 }); b.setTarget(360, 1120); });
    await page.waitForTimeout(900); await page.screenshot({ path: 'shots/x-shards.png' });
    await page.tap('[data-last="frost"]', { force: true }); await page.waitForTimeout(250); await page.screenshot({ path: 'shots/x-frostbite.png' });
    console.log('frost used:', await page.evaluate(() => window.__game.scene.battle.stats.lasting.frost));
    await page.evaluate(() => { const b = window.__game.scene.battle; b.tree.hp = b.tree.max = 99999; b.time = 124; });
    await page.waitForTimeout(6000);
    await page.evaluate(() => { const b = window.__game.scene.battle; b.boss.phase = 1; b.rot = 3; b.moteT = 0; });
    await page.waitForTimeout(1500); await page.screenshot({ path: 'shots/x-hild.png' });
  }
}
// A story that finished Autumn before Early Winter existed can walk straight on.
const owls = async () => { while (await page.$('.owl')) { await page.tap('.owl'); await page.waitForTimeout(80); } };
for (const arg of ['iron rest', 'natural kept']) {
  await set({ 'little-light-dev': '1' });
  await page.evaluate((a) => window.__game.ui.h.dev('winter', a), arg); await page.waitForTimeout(2500); await owls();
  // Take away every field that a v11 save does not have.
  await page.evaluate(() => { const p = JSON.parse(JSON.stringify(window.__game.profile)); for (const k of ['fire', 'fireRound', 'branch', 'gifts', 'giftAsked', 'giftRound', 'fell']) delete p[k]; localStorage.setItem('little-light-slot-test', JSON.stringify(p)); });
  await page.reload(); await page.waitForTimeout(1800); await page.tap('[data-a="go"]'); await page.waitForTimeout(1500); await owls();
  await page.tap('[data-a="next"]'); await page.waitForTimeout(1300); await owls(); await page.tap('[data-a="start"]'); await page.waitForTimeout(1500);
  console.log('v11 save,', arg, await page.evaluate(() => { const b = window.__game.scene.battle; return JSON.stringify({ chapter: b.chapter.id, hearths: b.hearths.length, gifts: window.__game.profile.gifts, spells: b.lasting.map((l) => l.id) }); }));
}
// A finished v12 story: skills that end sooner or belong to the other road are paid back, and Chapter IV can begin.
await set({ 'little-light-dev': '1' });
await page.evaluate(() => window.__game.ui.h.dev('mid', 'iron kept fed search')); await page.waitForTimeout(2500); await owls();
await page.evaluate(() => { const p = JSON.parse(JSON.stringify(window.__game.profile)); Object.assign(p.skills, { family: 9, gather: 9, fox: 2, wildfire: 1, rebelcamp: 6 }); delete p.skills.sunfire; p.seen = p.seen.filter((k) => k !== 'v13'); p.rings = 0; p.logsHeld = 0; p.amberBank = 0; for (const k of ['cutNow', 'cuts', 'stills', 'memories', 'stance', 'tries', 'finale', 'endings']) delete p[k]; localStorage.setItem('little-light-slot-test', JSON.stringify(p)); });
await page.reload(); await page.waitForTimeout(1800); await page.tap('[data-a="go"]'); await page.waitForTimeout(1500); await owls();
console.log('v12 save:', await page.evaluate(() => { const p = window.__game.profile, s = p.skills; return JSON.stringify({ family: s.family, gather: s.gather, fox: s.fox, rebelcamp: s.rebelcamp, sunfire: s.sunfire, hearth3: s.hearth3, rings: p.rings, logs: p.logsHeld, amber: p.amberBank, next: !!document.querySelector('[data-a="next"]') }); }));
// Closing the game in the middle of a choice.
await page.evaluate(() => { const g = window.__game; g.profile.folkHeld = 'halvar'; localStorage.setItem('little-light-slot-test', JSON.stringify(g.profile)); });
await page.reload(); await page.waitForTimeout(1800); await page.tap('[data-a="go"]'); await page.waitForTimeout(1800);
console.log('choice came back:', await page.textContent('[data-choice] h2'));
await page.tap('[data-pick="kept"]'); await page.waitForTimeout(400); await page.screenshot({ path: 'shots/x-kept.png' });
while (await page.$('.owl')) { await page.tap('.owl'); await page.waitForTimeout(80); }
console.log(errs.join('\n') || 'no errors');
await browser.close();
