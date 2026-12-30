// How the Ending is decided: the talks, his hand and the fire, for a wintry, a steady and a burning light.
// Run after `npm run build`: node tools/ends.mjs [wintry|steady|burning] [go|home]
import { open } from './helpers.mjs';
const who = process.argv[2] ?? 'wintry', way = process.argv[3] ?? 'home';
const { browser, page, errs } = await open();
const cdp = await page.context().newCDPSession(page), T = (type, p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [p] : [] });
const shot = (n) => page.screenshot({ path: `shots/ends-${who}-${way}-${n}.png` }), wait = (ms) => page.waitForTimeout(ms);
await wait(1500);
await page.evaluate((a) => window.__game.ui.h.dev('mid', a), { wintry: 'iron kept refused search', steady: 'natural rest refused search', burning: 'iron kept fed search' }[who]); await wait(2600);
let row = 0;
async function talk() {
  for (let quiet = 0; quiet < 6;) {
    if (await page.evaluate(() => !!window.__game.scene.hand2)) return;
    if (await page.$('[data-ask]')) { console.log(`? ${await page.textContent('[data-ask] p')}  [${(await page.$$eval('.reply', (r) => r.map((x) => x.textContent))).join(' | ')}]`); await wait(300); await shot('ask' + ++row); await page.tap(`[data-reply="${way === 'go' ? 0 : 1}"]`); quiet = 0; continue; }
    if (await page.$('.owl')) { console.log(`${(await page.textContent('.owl .who')) || '—'}: ${await page.textContent('.owl p')}`); await page.tap('.owl'); await wait(50); quiet = 0; continue; }
    quiet++; await wait(140);
  }
}
await talk(); await page.tap('[data-a="next"]'); await wait(1200); await talk();
await page.evaluate((who) => { const p = window.__game.profile; if (who === 'wintry') { p.gifts = ['night', 'friends', 'spells']; p.giftAsked = [...p.gifts]; } if (who === 'burning') { p.skills.wildfire = 3; p.gifts = []; } }, who);
for (let r = 0; r < 6 && !(await page.evaluate(() => !!window.__game.scene.hand2)); r++) {
  await page.tap('[data-a="start"]'); await wait(400);
  await page.evaluate(() => { const b = window.__game.scene.battle; b.stats.memories = 2; b.tree.hp = 0.1; }); await page.waitForSelector('.card.results', { timeout: 20000 }); await page.tap('[data-a="tree"]'); await wait(500); console.log(`-- after night ${r + 1}`); await talk();
}
const at = (x, y) => page.evaluate(([x, y]) => { const c = window.__game.scene.cameras.main, r = document.querySelector('canvas').getBoundingClientRect(), z = (c.zoom * r.width) / 720; return { x: r.left + (x - c.worldView.x) * z, y: r.top + (y - c.worldView.y) * z }; }, [x, y]);
const pos = () => page.evaluate(() => { const h = window.__game.scene.hand2; return h && { x: h.x, y: h.y, t: h.t, pull: h.pull, over: h.over }; });
const words = async () => page.evaluate(() => { const c = document.querySelector('.caption'); return c ? `${c.querySelector('.who')?.textContent ?? '—'}: ${c.querySelector('p')?.textContent}` : ''; });
await wait(1700); let p = await pos(), last = '', t0 = Date.now(); console.log('pull', p.pull.toFixed(2)); await shot('hand');
if (way === 'home') { await wait(1200); p = await pos(); const a = await at(p.x, p.y), z = await at(384, 330); await T('touchStart', a); for (let i = 1; i <= 8; i++) { await T('touchMove', { x: a.x + ((z.x - a.x) * i) / 8, y: a.y + ((z.y - a.y) * i) / 8 }); await wait(30); } }
for (let i = 0, s = 0; i < 400 && (p = await pos()); i++) { const w = await words(); if (w && w !== last) { last = w; console.log('   ' + w); } if (++s === 14) await shot('hand-mid'); await wait(100); }
if (way === 'home') await T('touchEnd');
console.log('over after', ((Date.now() - t0) / 1000).toFixed(1), 's'); await talk(); console.log('stance', await page.evaluate(() => window.__game.profile.stance)); await wait(1200); await shot('after');
if (way === 'home') {
  await page.tap('[data-a="start"]'); await wait(900);
  await page.evaluate(() => { const g = window.__game, b = g.scene.battle; g.scene.speed = 1; b.time = b.chapter.bossAt - 0.5; }); await wait(1500);
  await page.evaluate(() => { const b = window.__game.scene.battle; b.boss.phase = 2; b.tree.hp = b.tree.max * 0.5; b.lightLens(); }); await wait(1500); await shot('fire');
  const f = () => page.evaluate(() => { const b = window.__game.scene.battle; return { fire: b.fire && { ...b.fire }, x: b.light.x, y: b.light.y, burning: b.burningT, out: b.stats.fireOut }; });
  let s = await f(); console.log('fire', JSON.stringify(s)); t0 = Date.now();
  const burn = who === 'burning';
  if (!burn) { const a = await at(s.x, s.y * 0.72), z = await at(s.x, (s.y < 972 ? 500 : 1420) * 0.72); await T('touchStart', a); for (let i = 1; i <= 8; i++) { await T('touchMove', { x: a.x + ((z.x - a.x) * i) / 8, y: a.y + ((z.y - a.y) * i) / 8 }); await wait(30); } }
  await wait(1500); await shot('fire-mid');
  for (let i = 0; i < 200 && (s = await f()).fire; i++) await wait(100);
  if (!burn) await T('touchEnd'); console.log('fire over after', ((Date.now() - t0) / 1000).toFixed(1), JSON.stringify(s), await page.evaluate(() => document.querySelector('.say span')?.textContent)); await wait(700); await shot('fire-end');
  if (!burn) await page.evaluate(() => { const b = window.__game.scene.battle; b.boss.hp = 1; b.boss.phase = 2; b.damage(b.boss, 1e6, 'light', 'light'); });
}
else { await page.tap('[data-a="start"]'); await wait(600); await page.evaluate(() => { const b = window.__game.scene.battle; b.stats.bossKilled = true; b.finish('win'); }); }
// The Ending card says what led there.
await page.waitForFunction(() => window.__game.profile.finale, null, { timeout: 20000 }); const id = await page.evaluate(() => window.__game.profile.finale); console.log('Ending:', id);
if (id === 'spring') { await page.evaluate(() => { const p = window.__game.profile; p.endings = ['spring']; p.finale = ''; localStorage.setItem('x', '1'); }); await page.evaluate(() => { window.__game.ui.clear(); }); }
else { for (let i = 0; i < 300 && !(await page.$('.endcard')); i++) { if (await page.$('.owl')) await page.tap('.owl'); await wait(150); } await wait(1600); await shot('card'); console.log(await page.$$eval('.led span', (s) => s.map((x) => x.textContent).join(' / ')), '|', await page.$$eval('.endbtns button', (s) => s.map((x) => x.textContent).join(' / '))); await page.tap(id === 'summer' ? '[data-a="backfight"]' : '[data-a="backto"]'); await wait(1500); await shot('back'); console.log('back:', await page.evaluate(() => [window.__game.profile.stance, !!document.querySelector('[data-a="start"]'), document.querySelector('.owl p')?.textContent].join(' '))); }
console.log(errs.join('\n') || 'no errors'); await browser.close();
