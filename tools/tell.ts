// Plays whole stories through the real game in a browser, with made-up Rounds, and writes down every word. Run after `npm run build`:
//   npx tsx tools/tell.ts out.json [how many paths]
import { writeFileSync } from 'node:fs';
// @ts-expect-error plain script
import { open } from './helpers.mjs';
import { answer, emptyStats, manyPaths, pathCode, pathFrom, stepsFor, type Path } from '../src/story/paths';

const [file = '/tmp/told.json', n = '12', only] = process.argv.slice(2);
const all = manyPaths(), paths: Path[] = only ? only.split(',').map(pathFrom) : all.filter((_, i) => i % Math.max(1, Math.floor(all.length / Number(n))) === 0).slice(0, Number(n));
const { browser, page, errs } = await open();
page.on('pageerror', (e: Error) => console.log('!!', log0.at(-1), e.stack?.split('\n').slice(0, 7).map((l) => l.trim().slice(0, 90)).join(' < ')));
let log0: string[] = [];
const out: Record<string, string[]> = {};
for (const path of paths) {
  const t0 = Date.now(), log: string[] = []; log0 = log;
  errs.length = 0;
  await page.evaluate('localStorage.clear()'); await page.reload(); await page.waitForTimeout(1500);
  await page.evaluate('window.__name = (f) => f'); // tsx wraps named functions in this
  await page.evaluate(() => { const g = (window as any).__game; g.ui.h.newGame(); });
  const steps = stepsFor(path);
  const asked: Record<string, number> = {};
  const talk = async () => {
    for (let quiet = 0; quiet < 4;) {
      // Everything on screen is read and tapped inside the page: quick, and the same in every version of the game.
      const r = await page.evaluate((state: any) => {
        const q = (s: string) => document.querySelector<HTMLElement>(s), text = (s: string) => q(s)?.textContent ?? '', g = (window as any).__game;
        if (q('.owl')) { const l = [] as string[]; while (q('.owl')) { l.push(`${text('.owl .who')}: ${text('.owl p')}`); q('.owl')!.click(); if (l.length > 60) break; } return { said: l }; }
        if (q('[data-pact]')) { q(`[data-road="${state.path.road}"]`)!.click(); return { said: ['(pact)'] }; }
        if (q('[data-ask]')) return { ask: text('[data-ask] p'), replies: [...document.querySelectorAll('.reply')].map((x) => x.textContent) };
        if (q('[data-choice]')) return { choice: text('[data-choice] h2'), says: q('[data-choice]')!.innerText };
        if (g.scene.hand2) { const h = g.scene.hand2; g.scene.endReach(); h.done(state.path.hand); return { said: ['(hand)'] }; }
        if (g.scene.bye) { const b = g.scene.bye; if (b.over) return {}; b.tick(true, 2); return { bye: true }; }
        return {};
      }, { path }) as any;
      if (r.said) { log.push(...r.said); quiet = 0; }
      else if (r.ask) { const k = 1 + log.filter((l) => l.startsWith('(ask)')).length, i = Number(path['talk' + k]); log.push(`(ask) ${r.ask} [${r.replies.join(' | ')}]`); await page.evaluate((i: number) => document.querySelectorAll<HTMLElement>('.reply')[i].click(), i); quiet = 0; }
      else if (r.choice) {
        const h = await page.evaluate(() => { const p = (window as any).__game.profile; return { held: p.folkHeld, chapter: p.chapter, blue: p.blue, won: p.chaptersWon }; }) as any;
        const names: Record<string, string> = { 'One More Night': 'night', 'Nobody Is Gone': 'friends', 'Nothing Runs Out': 'spells', 'The blue amber': 'blue', 'The great fire': 'fire', 'The old smith': 'halvar', 'The singer': 'signe', 'The lamplighter': 'lykt', 'Grandmother Hild': 'hild' };
        const id = names[r.choice] ?? h.held, a = answer(path, id, asked[id] ?? 0); asked[id] = (asked[id] ?? 0) + 1;
        log.push(`(choice) ${r.says.replace(/\s+/g, ' ')}`); await page.evaluate((a: string) => document.querySelector<HTMLElement>(`[data-choice] [data-pick="${a}"]`)!.click(), a); quiet = 0;
      } else if (r.bye) {
        // The goodbye: tap through every line, and then move the light away.
        await page.waitForTimeout(60); const words = () => page.evaluate(() => document.querySelector('.caption')?.querySelector('p')?.textContent ?? '');
        for (let i = 0, last = ''; i < 40; i++) { const asked = await page.evaluate((k: number) => { const a = document.querySelector('[data-ask]'); if (!a) return ''; const t = `(ask) ${a.querySelector('p')!.textContent} [${[...a.querySelectorAll('.reply')].map((x) => x.textContent).join(' | ')}]`; a.querySelectorAll<HTMLElement>('.reply')[k].click(); return t; }, Number(path.say)); if (asked) { log.push(asked); await page.waitForTimeout(280); } const w = await words(); if (w === last) break; last = w; if (w) log.push('(goodbye) ' + w); await page.evaluate(() => { const g = (window as any).__game.scene.bye; g?.tick(true, 0.1); for (const t of ['pointerdown', 'pointerup']) window.dispatchEvent(new PointerEvent(t, { clientX: 9, clientY: 9 })); }); await page.waitForTimeout(270); }
        await page.evaluate(() => { const g = (window as any).__game.scene.bye; g.tick(false, 1); }); await page.waitForSelector('.finalpic', { timeout: 40000, state: 'attached' }); quiet = 0;
      } else { quiet++; await page.waitForTimeout(quiet > 2 ? 120 : 30); }
      if (await page.evaluate(() => !!document.querySelector('.finalpic') && !document.querySelector('.endcard'))) quiet = 0;
      if (await page.evaluate(() => !!document.querySelector('.endcard'))) { log.push('(led) ' + await page.evaluate(() => [...document.querySelectorAll('.led span')].map((x) => x.textContent).join(' / '))); return; }
    }
  };
  let first = true;
  for (const s of steps) {
    if (s.do === 'travel') { log.push('-- travel ' + s.to); await page.evaluate((id: string) => (window as any).__game.ui.h.travel(id), s.to); await talk(); }
    if (s.do === 'giveBack') { log.push('-- giveBack ' + s.id); await page.evaluate((id: string) => (window as any).__game.ui.h.giveBack(id), s.id); await talk(); }
    if (s.do === 'cut') await page.evaluate(() => { const p = (window as any).__game.profile; p.cuts++; });
    if (s.do === 'skills') await page.evaluate((k: any) => Object.assign((window as any).__game.profile.skills, k), s.skills);
    if (s.do !== 'round') continue;
    log.push('-- round');
    if (first) { // the light is woken, and she says who she is
      await page.waitForFunction(() => (window as any).__game.scene.sleeper?.t > 0.3); await page.evaluate(() => { const z = (window as any).__game.scene.sleeper, d = z.done; z.done = null; d(); });
      await page.waitForSelector('.owl'); await talk(); first = false;
    } else await page.evaluate(() => (window as any).__game.ui.h.start());
    await page.waitForFunction(() => !!(window as any).__game.scene.battle, null, { timeout: 15000 });
    await page.evaluate(({ stats, outcome, left }: any) => {
      const s = (window as any).__game.scene, b = s.battle, onEnd = s.onEnd; Object.assign(b.stats, stats); b.stats.rings = 20; b.stats.shardsLeft = 0; b.outcome = outcome; b.amber = left;
      s.endTimer = -1; s.ended = true; onEnd(b);
    }, { stats: { ...emptyStats(), ...s.stats }, outcome: s.outcome, left: s.left ?? [] });
    await page.waitForTimeout(40);
    if (await page.$('[data-a="tree"]')) await page.evaluate(() => document.querySelector<HTMLElement>('[data-a="tree"]')!.click());
    await talk();
  }
  out[pathCode(path)] = log; console.log(pathCode(path), log.length, 'lines', ((Date.now() - t0) / 1000).toFixed(0) + ' s', errs.length ? errs.slice(0, 2).join() : '');
  writeFileSync(file, JSON.stringify(out, null, 1));
}
await browser.close();
