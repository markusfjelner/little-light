// Plays the whole story in a real browser, from "New story" to an Ending, on one road.
// A small bot plays the Rounds (fast-forwarded); everything between them is tapped like a person would.
// Run after `npm run build`: node tools/story.mjs [iron|natural] [rest|kept] [fed|refused] [yes|no] [all|winter|mid] [stand|summer|turned].
// The fourth is the answer to the Winter King's gifts; then where to start (Chapter I, III or IV), and which Ending to go for. Pictures go to shots/.
import { mkdirSync } from 'node:fs';
import { open, tapBud, wakeUp } from './helpers.mjs';
const road = process.argv[2] ?? 'iron', folk = process.argv[3] ?? 'rest', blue = folk === 'rest' ? 'buried' : 'took', fire = process.argv[4] ?? 'refused', gift = process.argv[5] ?? 'no', from = process.argv[6] ?? 'all', late = from !== 'all', wish = process.argv[7] ?? 'stand', stance = wish === 'turned' ? 'turned' : 'stand';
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
    if (await page.$('[data-ask]')) { said.push('(asked) ' + await page.textContent('[data-ask] p')); const r = await page.$$('.reply'); await shot('ask'); said.push('(you) ' + await r[stance === 'turned' ? 0 : r.length - 1].textContent()); await r[stance === 'turned' ? 0 : r.length - 1].tap(); quiet = 0; continue; }
    if (await page.evaluate(() => !!window.__game.scene.hand2)) { await hand(); quiet = 0; continue; }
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
/** His hand: go along, or hold on to Uggla until the light is back. */
async function hand() {
  await page.waitForTimeout(3200); await shot('hand');
  await page.waitForFunction((go) => { const s = window.__game.scene, h = s.hand2; if (!h) return true; if (!go && h.t > 0 && !h.over) { s.dragging = true; h.tx = 384; h.ty = 330; } return false; }, stance === 'turned', { timeout: 60000, polling: 30 });
  if ((await page.evaluate(() => window.__game.profile.stance)) !== stance) errs.push('his hand did not end where it should');
}
/** Run the battle fast with a simple player, until `until` (seconds) or its end. */
const run = (until = 999) => page.evaluate(([until, wish]) => {
  const s = window.__game.scene, b = s.battle, d = (a, x, y) => Math.hypot(a.x - x, a.y - y);
  s.paused = true; let think = 0;
  while (!b.outcome && b.time < until) {
    if (b.fire) { const r = d(b.light, 360, 972) || 1; b.held = wish !== 'summer'; b.setTarget(360 + ((b.light.x - 360) / r) * 420, 972 + ((b.light.y - 972) / r) * 420); b.update(1 / 30); continue; }
    if ((think -= 1 / 30) <= 0) {
      think = 0.25;
      const foes = b.enemies.filter((e) => !e.fleeing && !e.calm && !e.carrying && !e.amber && !e.shard).sort((p, q) => d(p, 360, 972) - d(q, 360, 972));
      const crowd = foes.filter((e) => d(e, 360, 972) < 150).length, red = b.digs.find((o) => o.state === 'open' && o.folk), dig = b.digs.find((o) => o.state === 'open');
      const boss = b.boss && !b.boss.dead && (['stuck', 'sing'].includes(b.boss.state) || b.boss.def.id === 'vide') ? b.boss : null;
      if (window.__game.profile.skills.hedgehogs && b.amber.length && (crowd > 5 || boss)) b.castAmber(0);
      if (crowd > 4) for (const l of b.lasting) if (l.cd <= 0) { b.castLasting(l.id); break; }
      const weak = b.hearths.find((h) => h.burn < b.cfg.hearth.burn * 0.3), busy = b.hearths.find((h) => h.burn > 0 && h.burn < b.cfg.hearth.burn * 0.75 && d(h, b.light.x, b.light.y) < 30);
      const k = b.boss?.def.id === 'king' && !b.boss.dead ? b.boss : null, mem = b.memories[0]; b.held = true;
      if (b.cfg.stance === 'turned' && b.last === null && b.amber.length) b.castAmber(0);
      const friend = b.cfg.stance === 'turned' ? b.units.filter((u) => !['bee', 'engine', 'sapling'].includes(u.kind)).sort((p, q) => d(p, b.light.x, b.light.y) - d(q, b.light.x, b.light.y))[0] : null;
      const wall = foes.find((e) => e.shield > 0), far = foes.find((e) => e.def.thrower && e.attacking === 'throw');
      const go = b.cfg.stance === 'turned' ? (b.last === null && (b.counter ?? b.digs.find((g) => g.state === 'open') ?? friend)) || { x: 360, y: 972 } : k && k.phase === 0 && k.windT > 0 && d(k, b.light.x, b.light.y) < 290 ? { x: b.light.x < k.x ? k.x - 330 : k.x + 330, y: k.y + 60 } : mem && crowd < 7 ? mem : k && k.phase > 0 && crowd < 8 ? k : crowd < 5 && (busy || weak) ? busy || weak : crowd < 5 && wall ? wall : crowd < 4 && b.fallen[0] ? b.fallen[0] : crowd < 3 && far ? far : b.rot > 1 && crowd < 8 ? { x: 360, y: 990 } : crowd < 4 && b.shards[0] ? b.shards[0] : crowd < 4 && b.motes[0] ? b.motes[0] : crowd < 4 && boss ? boss
        : crowd < 3 && b.lamp ? { x: 262, y: 452 } : crowd < 4 && red ? red : crowd < 3 && b.drops[0] ? b.drops[0] : crowd < 2 && dig ? dig : foes[0];
      if (go) b.setTarget(go.x, go.y);
    }
    b.update(1 / 30); if (b.events.length > 400) b.events.splice(0, 300);
  }
  b.events.length = 0; s.paused = false;
  return { time: Math.round(b.time), outcome: b.outcome, memories: b.stats.memories, phase: b.boss?.phase };
}, [until, wish]);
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
/** Cut a branch, when a bud wants Logs and there are none. */
async function cut() {
  if (seen.has('cut')) return;
  const id = await page.evaluate(() => { const v = window.__game.ui.budViews().filter((b) => b.state === 'available'); for (const b of v) { window.__game.ui.select(b.id); if (document.querySelector('[data-a="cut"]')) return b.id; window.__game.ui.select(null); } return null; });
  if (!id) return;
  await shot('cut'); await page.tap('[data-a="cut"]'); await page.waitForTimeout(400); await page.evaluate(() => window.__game.ui.selected && window.__game.ui.select(null)); await page.waitForTimeout(500);
}
/** Put the light beside his with a real finger and lift the finger: it stays. When she has said everything, move it away. */
async function letGo() {
  const cdp = await page.context().newCDPSession(page), T = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [p] : [] });
  const at = (k) => page.evaluate((k) => { const s = window.__game.scene, c = s.cameras.main, r = document.querySelector('canvas').getBoundingClientRect(), g = s.bye, o = k === 'me' ? g : g.glim, z = (c.zoom * r.width) / 720; return { x: r.left + (o.x - c.worldView.x) * z, y: r.top + (o.y - c.worldView.y) * z }; }, k);
  const words = async () => page.evaluate(() => document.querySelector('.caption p, .caption span')?.textContent ?? '');
  await page.waitForFunction(() => window.__game.scene.bye, null, { timeout: 60000 }); await page.waitForTimeout(2200); await shot('goodbye-before');
  const a = await at('me'), z = await at('glim'); await T('touchStart', a);
  for (let i = 1; i <= 14; i++) { await T('touchMove', { x: a.x + ((z.x - a.x) * i) / 14 - 14, y: a.y + ((z.y - a.y) * i) / 14 + 10 }); await page.waitForTimeout(40); }
  await T('touchEnd');
  const drag = async (dx, dy) => { const m = await at('me'); await T('touchStart', m); for (let i = 1; i <= 10; i++) { await T('touchMove', { x: m.x + (dx * i) / 10, y: m.y + (dy * i) / 10 }); await page.waitForTimeout(40); } await T('touchEnd'); };
  let last = '', early = false;
  for (let i = 0; i < 1400; i++) {
    if (await page.$('[data-ask]')) { said.push('(ask) ' + (await page.textContent('[data-ask] p'))); await page.tap('.reply >> nth=1'); await page.waitForTimeout(300); }
    const w = await words(); if (w && w !== last) { said.push('(held) ' + w); last = w; if (w.startsWith('I only wanted')) await shot('goodbye'); }
    if (!early && w.startsWith('Glim. You')) { early = true; await drag(-130, 90); await page.waitForTimeout(1500); said.push('(left too early) ' + (await words())); await drag(130, -90); }
    if (w.startsWith('Whenever you are ready')) { await page.waitForTimeout(9000); if ((await words()) !== w) errs.push('the last scene went on by itself'); for (let k = 0; k < 3; k++) { await page.touchscreen.tap(195, 740); await page.waitForTimeout(400); said.push('(stayed) ' + (await words())); } await shot('goodbye-end'); break; }
    await page.waitForTimeout(400); if (i > 6) await page.touchscreen.tap(195, 740); await page.waitForTimeout(120);
  }
  await drag(-140, 100); await page.waitForTimeout(2200); said.push('(left) ' + (await words())); await page.waitForTimeout(1500); await shot('goodbye-morning');
}
await page.waitForTimeout(1500);
if (late) {
  await page.evaluate((a) => window.__game.ui.h.dev(...a), from === 'mid' ? ['mid', `${road} ${folk} ${fire} search`] : ['winter', `${road} ${folk}`]); await page.waitForTimeout(2600); await talk(); await shot('tree-before'); await learn();
  await page.tap('[data-a="next"]'); await page.waitForTimeout(1300); await talk(); await shot('tree-winter'); await learn(); await cut(); await page.tap('[data-a="start"]');
} else { await shot('title'); await page.tap('[data-a="go"], [data-slot="1"]'); await page.waitForTimeout(1200); await shot('waking'); await wakeUp(page); await shot('intro'); }
while (await page.$('.owl')) { await page.tap('.owl'); await page.waitForTimeout(60); }
let state;
for (let r = late ? 101 : 1; r <= (late ? 135 : 75); r++) {
  await page.waitForFunction(() => window.__game.scene.battle, null, { timeout: 20000 });
  const chap = await page.evaluate(() => window.__game.profile.chapter);
  if (r === 1) { await page.waitForTimeout(900); await shot('round1'); }
  if (chap === 'autumn' && !seen.has('autumn-round')) { await run(13); await page.waitForTimeout(500); await shot('autumn-round'); }
  if (r === 6) { await run(12); }
  if (chap === 'earlyWinter') { const k = await page.evaluate(() => window.__game.profile.chapterRounds.earlyWinter ?? 0); if ([0, 4, 6].includes(k)) { await run(22 + k * 6); await page.waitForTimeout(500); await shot('winter-r' + (k + 1)); } }
  const p0 = await page.evaluate(() => { const b = window.__game.scene.battle; return { angry: b.cfg.angry, folk: b.cfg.folk, lamp: b.cfg.lamp, stance: b.cfg.stance, boss: b.chapter.bossAt }; });
  if (p0.lamp && !seen.has('lamp')) { await run(15); await page.waitForTimeout(500); if (await page.evaluate(() => !!window.__game.scene.battle.lamp)) await shot('lamp'); }
  if (p0.folk && !seen.has('folk-' + p0.folk)) { await run(42); await page.waitForTimeout(600); if (await page.evaluate(() => !!window.__game.scene.battle.stats.folkMet)) await shot('folk-' + p0.folk); }
  if (p0.angry && !seen.has('angry')) { await run(p0.folk ? 68 : 48); await page.waitForTimeout(500); if (await page.evaluate(() => !!window.__game.scene.battle.stats.angryMet)) await shot('angry'); }
  await run(p0.boss + 9); 
  if (await page.evaluate(() => !!window.__game.scene.battle?.boss && !window.__game.scene.battle.outcome)) { await page.waitForTimeout(500); await shot('boss-' + chap); }
  if (chap === 'midwinter') { const st = p0.stance || 'search'; if (!seen.has('night-' + st)) { await run(st === 'search' ? 22 : 30); await page.waitForTimeout(700); await shot('night-' + st); } }
  const res = await run();
  if (chap === 'midwinter' && res.outcome === 'win') { console.log(chap, 'round', r, JSON.stringify(res)); break; }
  await page.waitForSelector('.card.results', { timeout: 30000 });
  state = await page.evaluate(() => { const p = window.__game.profile; return { r: p.rounds, road: p.road, rings: Math.floor(p.rings), skills: Object.entries(p.skills).map(([k, v]) => k + v).join(' '), logs: p.logsHeld, bank: p.amberBank, folk: p.folk, held: p.folkHeld, won: p.chaptersWon }; });
  console.log(chap, 'round', r, JSON.stringify(res), JSON.stringify(state));
  if (r === 1 || res.outcome === 'win' || (chap === 'autumn' && !seen.has('results-autumn'))) await shot(res.outcome === 'win' ? 'win-' + chap : r === 1 ? 'results' : 'results-autumn');
  await page.tap('[data-a="tree"]'); await page.waitForTimeout(500);
  await talk(); await page.waitForTimeout(r === 1 ? 1900 : 500);
  if (r === 1) await shot('tree-first');
  if (chap === 'earlyWinter') await shot('tree-w' + (r % 100));
  await learn(); if (r % 100 > 5) await cut();
  if (r === 5) await shot('tree-r5');
  if (await page.$('[data-a="next"]')) { await shot('tree-end-' + chap); await page.tap('[data-a="next"]'); await page.waitForTimeout(1300); await talk(); await shot('tree-new-' + chap); await learn(); }
  await page.tap('[data-a="start"]');
}
// The end.
if (wish === 'stand') { while (!(await page.evaluate(() => !!window.__game.scene.bye))) { if (await page.$('.owl')) { said.push(await page.textContent('.owl p')); await page.tap('.owl'); } await page.waitForTimeout(200); } await letGo(); }
let pages = 0;
for (let i = 0; i < 300 && !(await page.$('.endcard')); i++) { if (await page.$('.owl')) { said.push('(ending) ' + (await page.textContent('.owl .who')) + ': ' + (await page.textContent('.owl p'))); if ([1, 9].includes(pages++)) await shot('ending-' + pages); await page.tap('.owl'); } await page.waitForTimeout(200); }
if (!(await page.$('.endcard'))) errs.push('no Ending card'); else { await page.waitForTimeout(1500); await shot('endcard'); }
// Closing the game and coming back: the Ending is still there, and so is the choice.
console.log(said.join('\n')); said.length = 0;
await page.evaluate(() => localStorage.setItem('little-light-dev', '1')); await page.reload(); await page.waitForTimeout(2000); await page.tap('[data-a="go"]'); await page.waitForTimeout(1200);
if (!(await page.$('.endcard'))) errs.push('the Ending is gone after a restart');
if (await page.$('[data-a="stay"]')) { await page.tap('[data-a="stay"]'); await page.waitForTimeout(1500); await talk(); await shot('after-spring'); await page.tap('[data-a="journey"]'); await page.waitForTimeout(300); await page.tap('[data-travel="midwinter"]'); await page.waitForTimeout(1200); }
await page.tap('[data-a="backto"]'); await page.waitForTimeout(2500); for (let i = 0; i < 20 && !(await page.$('[data-ask]')); i++) { if (await page.$('.owl')) await page.tap('.owl'); await page.waitForTimeout(150); } if (!(await page.$('[data-ask]'))) errs.push('his question did not come back'); await shot('ask-again');
console.log(said.join('\n'));
console.log(errs.join('\n') || 'no errors');
await browser.close();
