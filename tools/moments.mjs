// The moments you play between the fights: waking the light, Uggla by the stump, the gentle end of each Boss, "Stop.".
// Run after `npm run build`: node tools/moments.mjs
import { open, tapWorld, wakeUp } from './helpers.mjs';
const { browser, page, errs } = await open(), wait = (ms) => page.waitForTimeout(ms), shot = (n) => page.screenshot({ path: `shots/m-${n}.png` });
const cdp = await page.context().newCDPSession(page), T = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [p] : [] });
const at = (x, y) => page.evaluate(([x, y]) => { const c = window.__game.scene.cameras.main, r = document.querySelector('canvas').getBoundingClientRect(), z = (c.zoom * r.width) / 720; return { x: r.left + (x - c.worldView.x) * z, y: r.top + (y - c.worldView.y) * z }; }, [x, y]);
const said = async () => page.evaluate(() => document.querySelector('.say span')?.textContent ?? '');
const owls = async (print) => { for (let q = 0; q < 5;) { if (await page.$('.owl')) { if (print) console.log(`  ${(await page.textContent('.owl .who')) || '—'}: ${await page.textContent('.owl p')}`); await page.tap('.owl'); await wait(70); q = 0; } else if (await page.$('[data-pact]')) { await page.tap('[data-road="iron"]'); q = 0; } else if (await page.$('[data-choice]')) return; else { q++; await wait(130); } } };
await wait(1500); await page.tap('[data-a="go"], [data-slot="1"]'); await wait(1300); await shot('wake1'); await wait(3200); await shot('wake2'); await wakeUp(page); await shot('wake3'); await owls(true); await wait(900); await shot('wake4');
await page.evaluate(() => { const b = window.__game.scene.battle; b.tree.hp = 0.001; b.tree.hp = 0; }); await wait(1500); await shot('fell'); await page.waitForSelector('.card.results', { timeout: 20000 }); await page.tap('[data-a="tree"]'); await wait(600); await shot('stump');
while (await page.$('.owl')) { console.log('  ' + (await page.textContent('.owl p'))); await page.tap('.owl'); await wait(60); } await wait(520); await shot('mend1'); await wait(700); await shot('mend2'); await wait(1600); await shot('mend3'); await owls();
/** Drag the light with a real finger, from where it is, to a place in the Grove. */
async function carry(x, y, ms = 500) {
  const l = await page.evaluate(() => { const l = window.__game.scene.battle.light; return [l.x, l.y * 0.72]; }), a = await at(...l), z = await at(x, y * 0.72); await T('touchStart', a);
  for (let i = 1; i <= 10; i++) { await T('touchMove', { x: a.x + ((z.x - a.x) * i) / 10, y: a.y + ((z.y - a.y) * i) / 10 }); await wait(ms / 10); } await T('touchEnd');
}
async function boss(id, dev) {
  console.log('==', id);
  if (dev) { await page.evaluate((a) => window.__game.ui.h.dev(...a), dev); await wait(2600); await owls(); await page.tap('[data-a="next"]'); await wait(1300); await owls(); }
  await page.tap('[data-a="start"]'); await wait(700);
  await page.evaluate(() => { const b = window.__game.scene.battle; b.time = b.chapter.bossAt - 0.2; }); await wait(1300);
  await page.evaluate(() => { const b = window.__game.scene.battle; b.tree.hp = b.tree.max; b.kill(b.boss, 'light'); }); await wait(1600); console.log(await said()); await shot(id + '1');
  let last = '', t0 = Date.now(), m;
  const m0 = async () => page.evaluate(() => { const b = window.__game.scene.battle, m = b?.mercy; return m && { kind: m.kind, x: m.x, y: m.y, p: m.p, done: m.done, men: m.men }; });
  for (let i = 0; i < 60 && (m = await m0()) && !m.done; i++) {
    if (m.kind === 'thaw') { if (!i) await carry(m.x, m.y + 10); }
    else if (m.kind === 'lead') { const d = Math.hypot(360 - m.x, 1628 - m.y) || 1; await carry(m.x + ((360 - m.x) / d) * 150, m.y + ((1628 - m.y) / d) * 150, 200); }
    else { const o = m.men.find((o) => o.p < 1); if (o) await carry(o.x, o.y, 300); }
    if (m.p > 0.45 && !last.includes('mid')) { last += 'mid'; await shot(id + '2'); }
    const w = await said(); if (w && !last.includes(w)) { last += w; console.log('  ' + w); } await wait(450);
  }
  await wait(700); console.log('  ' + (await said()), '| took', ((Date.now() - t0) / 1000).toFixed(1), 's'); await shot(id + '3');
  await page.waitForSelector('.card.results', { timeout: 15000 }); console.log('  outcome', await page.textContent('.card.results h2')); await page.tap('[data-a="tree"]'); await wait(500); await owls(true); await wait(300); await shot(id + '4');
}
await boss('jarl'); await boss('hild', ['autumn', 'iron']); await boss('vide', ['winter', 'iron rest']);
await page.evaluate(() => window.__game.ui.h.dev('mid', 'iron rest refused search')); await wait(2600); await owls(); await page.tap('[data-a="next"]'); await wait(1300); await owls(); await page.tap('[data-a="start"]'); await wait(900);
await page.evaluate(() => { const b = window.__game.scene.battle; b.tree.hp = 0.1; }); await wait(900); await shot('stop');
console.log(errs.join('\n') || 'no errors'); await browser.close();
