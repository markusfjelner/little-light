// Shared helpers for the browser checks.
import { chromium } from 'playwright';

export async function open() {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto('file://' + process.cwd() + '/dist/index.html');
  return { browser, ctx, page, errs };
}

export async function load(page, save) {
  await page.evaluate((s) => (localStorage.setItem('little-light-slot-1', JSON.stringify(s)), localStorage.setItem('little-light-active-slot', '1')), save);
  await page.reload(); await page.waitForTimeout(2200);
}

export const settle = (page) => page.waitForFunction(() => { const c = window.__game.scene.cameras.main; return !c.zoomEffect.isRunning && !c.panEffect.isRunning; }, null, { timeout: 30000 });

/** Tap a scene point (world coordinates) through the camera. */
export async function tapWorld(page, x, y) {
  const p = await page.evaluate(([x, y]) => {
    const cam = window.__game.scene.cameras.main, r = document.querySelector('canvas').getBoundingClientRect();
    const k = r.width / 720;
    return { x: r.left + (x - cam.worldView.x) * cam.zoom * k, y: r.top + (y - cam.worldView.y) * cam.zoom * k };
  }, [x, y]);
  await page.touchscreen.tap(p.x, p.y);
}

/** Open the bough a bud sits on, and tap the bud. */
export const tapBud = async (page, id) => {
  const b = await page.evaluate((id) => window.__game.ui.budViews().find((v) => v.id === id).bough, id);
  if (await page.$('.bview')) { await page.tap('[data-a="whole"]'); await page.waitForTimeout(600); }
  await page.tap(`.boughs [data-bough="${b}"]`); await page.waitForTimeout(500); await page.tap(`[data-bud="${id}"]`);
};

export const base = {
  v: 4, rings: 0, digUnlocked: false, amber: [], amberKnown: [], digsTotal: 0, skills: {}, log: {}, quests: {},
  chapter: 'grove', chaptersWon: [], rounds: 0, bestTime: 0, seen: [], sound: false,
};

/** The very first thing in the story: put a finger on the light. */
export async function wakeUp(page) {
  await page.waitForFunction(() => window.__game.scene.sleeper?.t > 0.6, null, { timeout: 15000 });
  const z = await page.evaluate(() => ({ x: window.__game.scene.sleeper.x, y: window.__game.scene.sleeper.y })); await tapWorld(page, z.x, z.y); await page.waitForSelector('.owl', { timeout: 15000 });
}
