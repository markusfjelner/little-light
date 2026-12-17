// Reproduces: does the light still follow the finger after releasing amber?
import { chromium } from 'playwright';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
const page = await ctx.newPage();
const save = { v: 4, rings: 0, digUnlocked: true, amber: ['gold', 'gold'], amberKnown: ['gold'], digsTotal: 1, skills: {}, log: {}, quests: {}, chapter: 'grove', chaptersWon: [], rounds: 3, bestTime: 20, seen: [], sound: false };
await page.goto('file://' + process.cwd() + '/dist/index.html');
await page.evaluate((s) => (localStorage.setItem('little-light-slot-1', JSON.stringify(s)), localStorage.setItem('little-light-active-slot', '1')), save);
await page.reload(); await page.waitForTimeout(2000);
await page.tap('[data-a="go"]'); await page.waitForTimeout(800);
while (await page.$('.owl')) { await page.tap('.owl'); await page.waitForTimeout(150); }
await page.tap('[data-a="start"]');
await page.waitForFunction(() => !window.__game.scene.cameras.main.zoomEffect.isRunning, null, { timeout: 30000 });
const cdp = await ctx.newCDPSession(page);
const box = await page.locator('canvas').boundingBox();
const s = box.width / 720, P = 0.72;
const scr = (gx, gy) => ({ x: box.x + gx * s, y: box.y + gy * P * s });
const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
const light = () => page.evaluate(() => { const b = window.__game.scene.battle; return { x: Math.round(b.light.x), y: Math.round(b.light.y), drag: window.__game.scene.dragging }; });
const amberBtn = async () => { const b = await page.locator('[data-cast="0"]').boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };

// A: drag, release, tap amber, drag again
let l = await light();
await T('touchStart', [{ ...scr(l.x, l.y), id: 1 }]);
await T('touchMove', [{ ...scr(l.x - 120, l.y), id: 1 }]); await page.waitForTimeout(400);
await T('touchEnd', []);
console.log('A after first drag', JSON.stringify(await light()));
const a = await amberBtn();
await T('touchStart', [{ ...a, id: 2 }]); await page.waitForTimeout(80); await T('touchEnd', []);
await page.waitForTimeout(300);
console.log('A amber left', await page.evaluate(() => window.__game.scene.battle.amber.length));
console.log('pointers', JSON.stringify(await page.evaluate(() => { const i = window.__game.scene.input; return [i.pointer1, i.pointer2, i.pointer3].map((p) => p && ({ down: p.isDown, active: p.active, id: p.identifier })); })));
await page.evaluate(() => { window.__downs = 0; window.__game.scene.input.on('pointerdown', () => window.__downs++); });
l = await light();
await T('touchStart', [{ ...scr(l.x, l.y), id: 3 }]);
console.log('downs seen', await page.evaluate(() => window.__downs), 'enabled', await page.evaluate(() => window.__game.scene.input.enabled + ' ' + window.__game.scene.input.manager.enabled));
await T('touchMove', [{ ...scr(l.x + 200, l.y + 100), id: 3 }]); await page.waitForTimeout(500);
console.log('A after drag again', JSON.stringify(await light()));
await T('touchEnd', []);

await page.evaluate(() => { window.__log = []; const i = window.__game.scene.input; for (const ev of ['pointerdown', 'pointerup', 'pointerupoutside']) i.on(ev, (p) => window.__log.push(ev + ':' + p.id + ':' + p.identifier)); });
// B: hold the light with one finger, tap amber with another, keep dragging
l = await light();
await T('touchStart', [{ ...scr(l.x, l.y), id: 4 }]);
await T('touchMove', [{ ...scr(l.x - 100, l.y), id: 4 }]); await page.waitForTimeout(300);
const b2 = await amberBtn();
await T('touchStart', [{ ...scr(l.x - 100, l.y), id: 4 }, { ...b2, id: 5 }]); await page.waitForTimeout(80);
await T('touchEnd', [{ ...b2, id: 5 }]);
await T('touchMove', [{ ...scr(l.x + 150, l.y + 150), id: 4 }]); await page.waitForTimeout(500);
console.log('B after amber while holding', JSON.stringify(await light()), 'amber', await page.evaluate(() => window.__game.scene.battle.amber.length));
await T('touchEnd', []);
console.log(await page.evaluate(() => window.__log.join(' ')));
await browser.close();
