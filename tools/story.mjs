// Plays the whole story in a real browser, from "New story" to the end of Early Winter, on one road.
// A small bot plays the Rounds (fast-forwarded); everything between them is tapped like a person would.
// Run after `npm run build`: node tools/story.mjs [iron|natural] [rest|kept] [fed|refused] [yes|no] [winter].
// The fourth is the answer to the Winter King; `winter` starts at Chapter III. Pictures go to shots/.
import { mkdirSync } from 'node:fs';
import { open, tapBud } from './helpers.mjs';
const road = process.argv[2] ?? 'iron', folk = process.argv[3] ?? 'rest', blue = folk === 'rest' ? 'buried' : 'took', fire = process.argv[4] ?? 'refused', gift = process.argv[5] ?? 'no', late = process.argv[6] === 'winter';
mkdirSync('shots', { recursive: true });
const { browser, page, errs } = await open();
let n = 0; const seen = new Set();
const shot = async (name) => { if (seen.has(name)) return; seen.add(name); await page.waitForTimeout(350); await page.screenshot({ path: `shots/${road}-${String(++n).padStart(2, '0')}-${name}.png` }); };
const said = [];
/** Tap through speech, Pacts and choices until the Tree screen is quiet. */
async function talk() {
  let row = 0;
  for (let quiet = 0; quiet < 4;) {
    if (await page.$('[data-pact]')) { await shot('pact'); await page.tap(`[data-road="${road}"]`); quiet = 0; continue; }
    if (await page.$('[data-choice]')) {
      const t = await page.textContent('[data-choice] h2'); row = 0; await shot('choice-' + t.replace(/\W+/g, '-'));
      await page.tap(`[data-pick="${t.includes('amber') ? blue : t.includes('fire') ? fire : await page.$('[data-pick="yes"]') ? gift : folk}"]`); quiet = 0; continue;
    }
    if (await page.$('.owl')) {
      const who = await page.textContent('.owl .who'), text = await page.textContent('.owl p'); said.push(`${who || '—'}: ${text}`); row = who === 'Uggla' ? row + 1 : 0; if (row > 3) errs.push('more than three lines from Uggla: ' + text);
      const box = await page.evaluate(() => { const b = document.querySelector('.bubble').getBoundingClientRect(); return b.top; });
      if (box < 0) errs.push('speech bubble off the screen: ' + text);
      if (who !== 'Uggla') await shot('says-' + (who || 'scene').replace(/\W+/g, '-'));
      await page.tap('.owl'); quiet = 0; await page.waitForTimeout(60); continue;
    }
    quiet++; await page.waitForTimeout(140);
  }
}
/** Run the battle fast with a simple player, until `until` (seconds) or its end. */
const run = (until = 999) => page.evaluate((until) => {
  const s = window.__game.scene, b = s.battle, d = (a, x, y) => Math.hypot(a.x - x, a.y - y);
  s.paused = true; let think = 0;
  while (!b.outcome && b.time < until) {
    if ((think -= 1 / 30) <= 0) {
      think = 0.25;
      const foes = b.enemies.filter((e) => !e.fleeing && !e.calm && !e.carrying && !e.amber && !e.shard).sort((p, q) => d(p, 360, 972) - d(q, 360, 972));
      const crowd = foes.filter((e) => d(e, 360, 972) < 150).length, red = b.digs.find((o) => o.state === 'open' && o.folk), dig = b.digs.find((o) => o.state === 'open');
      const boss = b.boss && !b.boss.dead && (['stuck', 'sing'].includes(b.boss.state) || b.boss.def.id === 'vide') ? b.boss : null;
      if (window.__game.profile.skills.hedgehogs && b.amber.length && (crowd > 5 || boss)) b.castAmber(0);
      if (crowd > 4) for (const l of b.lasting) if (l.cd <= 0) { b.castLasting(l.id); break; }
      const weak = b.hearths.find((h) => h.burn < b.cfg.hearth.burn * 0.3), busy = b.hearths.find((h) => h.burn > 0 && h.burn < b.cfg.hearth.burn * 0.75 && d(h, b.light.x, b.light.y) < 30);
      const wall = foes.find((e) => e.shield > 0), far = foes.find((e) => e.def.thrower && e.attacking === 'throw');
      const go = crowd < 5 && (busy || weak) ? busy || weak : crowd < 5 && wall ? wall : crowd < 4 && b.fallen[0] ? b.fallen[0] : crowd < 3 && far ? far : b.rot > 1 && crowd < 8 ? { x: 360, y: 990 } : crowd < 4 && b.shards[0] ? b.shards[0] : crowd < 4 && b.motes[0] ? b.motes[0] : crowd < 4 && boss ? boss
        : crowd < 3 && b.lamp ? { x: 262, y: 452 } : crowd < 4 && red ? red : crowd < 3 && b.drops[0] ? b.drops[0] : crowd < 2 && dig ? dig : foes[0];
      if (go) b.setTarget(go.x, go.y);
    }
    b.update(1 / 30); if (b.events.length > 400) b.events.splice(0, 300);
  }
  b.events.length = 0; s.paused = false;
  return { time: Math.round(b.time), outcome: b.outcome };
}, until);
/** Learn whatever can be learned, by tapping buds. */
async function learn() {
  for (let i = 0; i < 14; i++) {
    const id = await page.evaluate(() => { const v = window.__game.ui.budViews().filter((b) => b.state === 'can'); return v.length ? v[0].id : null; });
    if (!id) break;
    await page.evaluate(() => window.__game.ui.selected && window.__game.ui.select(null));
    await page.evaluate((id) => window.__game.ui.select(id), id); await page.waitForTimeout(60);
    if (await page.$('[data-a="start"]')) errs.push('Defend is on screen while a card is open');
    if (i === 0) await shot('card');
    const before = await page.evaluate(() => { const p = window.__game.profile; return [p.rings, p.amberBank, p.logsHeld].map(Math.floor).join(); });
    await page.tap('[data-a="buy"]'); await page.waitForTimeout(40);
    const [ui, real] = await page.evaluate(() => { const p = window.__game.profile, g = (k) => document.querySelector(`[data-${k}]`)?.textContent; return [[g('rings'), g('bank') ?? Math.floor(p.amberBank), g('logs') ?? p.logsHeld].join(), [p.rings, p.amberBank, p.logsHeld].map(Math.floor).join()]; });
    if (ui !== real) errs.push(`the currencies on screen (${ui}) are not what you have (${real}), before: ${before}`);
  }
  await page.evaluate(() => window.__game.ui.selected && window.__game.ui.select(null));
  await page.waitForTimeout(500);
}
await page.waitForTimeout(1500);
if (late) {
  await page.evaluate((a) => window.__game.ui.h.dev('winter', a), `${road} ${folk}`); await page.waitForTimeout(2600); await talk(); await shot('tree-before'); await learn();
  await page.tap('[data-a="next"]'); await page.waitForTimeout(1300); await talk(); await shot('tree-winter'); await learn(); await page.tap('[data-a="start"]');
} else { await shot('title'); await page.tap('[data-a="go"], [data-slot="1"]'); await page.waitForTimeout(600); await shot('intro'); }
while (await page.$('.owl')) { await page.tap('.owl'); await page.waitForTimeout(60); }
let state;
for (let r = late ? 101 : 1; r <= (late ? 135 : 75); r++) {
  await page.waitForFunction(() => window.__game.scene.battle, null, { timeout: 20000 });
  const chap = await page.evaluate(() => window.__game.profile.chapter);
  if (r === 1) { await page.waitForTimeout(900); await shot('round1'); }
  if (chap === 'autumn' && !seen.has('autumn-round')) { await run(13); await page.waitForTimeout(500); await shot('autumn-round'); }
  if (r === 6) { await run(12); }
  if (chap === 'earlyWinter') { const k = await page.evaluate(() => window.__game.profile.chapterRounds.earlyWinter ?? 0); if ([0, 4, 6].includes(k)) { await run(22 + k * 6); await page.waitForTimeout(500); await shot('winter-r' + (k + 1)); } }
  const p0 = await page.evaluate(() => { const b = window.__game.scene.battle; return { angry: b.cfg.angry, folk: b.cfg.folk, lamp: b.cfg.lamp, boss: b.chapter.bossAt }; });
  if (p0.lamp && !seen.has('lamp')) { await run(15); await page.waitForTimeout(500); if (await page.evaluate(() => !!window.__game.scene.battle.lamp)) await shot('lamp'); }
  if (p0.folk && !seen.has('folk-' + p0.folk)) { await run(42); await page.waitForTimeout(600); if (await page.evaluate(() => !!window.__game.scene.battle.stats.folkMet)) await shot('folk-' + p0.folk); }
  if (p0.angry && !seen.has('angry')) { await run(p0.folk ? 68 : 48); await page.waitForTimeout(500); if (await page.evaluate(() => !!window.__game.scene.battle.stats.angryMet)) await shot('angry'); }
  await run(p0.boss + 9); 
  if (await page.evaluate(() => !!window.__game.scene.battle?.boss && !window.__game.scene.battle.outcome)) { await page.waitForTimeout(500); await shot('boss-' + chap); }
  const res = await run();
  await page.waitForSelector('.card.results', { timeout: 30000 });
  state = await page.evaluate(() => { const p = window.__game.profile; return { r: p.rounds, road: p.road, rings: Math.floor(p.rings), skills: Object.entries(p.skills).map(([k, v]) => k + v).join(' '), logs: p.logsHeld, bank: p.amberBank, folk: p.folk, held: p.folkHeld, won: p.chaptersWon }; });
  console.log(chap, 'round', r, JSON.stringify(res), JSON.stringify(state));
  if (r === 1 || res.outcome === 'win' || (chap === 'autumn' && !seen.has('results-autumn'))) await shot(res.outcome === 'win' ? 'win-' + chap : r === 1 ? 'results' : 'results-autumn');
  await page.tap('[data-a="tree"]'); await page.waitForTimeout(500);
  await talk(); await page.waitForTimeout(r === 1 ? 1900 : 500);
  if (r === 1) await shot('tree-first');
  if (state.won.includes('earlyWinter')) break;
  if (chap === 'earlyWinter') await shot('tree-w' + (r % 100));
  await learn();
  if (r === 5) await shot('tree-r5');
  if (await page.$('[data-a="next"]')) { await shot('tree-end-' + chap); await page.tap('[data-a="next"]'); await page.waitForTimeout(1300); await talk(); await shot('tree-new-' + chap); await learn(); }
  await page.tap('[data-a="start"]');
}
await page.waitForTimeout(1200); await shot('after-all');
console.log(said.join('\n'));
console.log(errs.join('\n') || 'no errors');
await browser.close();
