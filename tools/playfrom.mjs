// "Play from here" at every stop where something is said, on two very different paths: the game must open and show it without an error.
import { open } from './helpers.mjs';
const { browser, page, errs } = await open(), base = 'file://' + process.cwd() + '/dist/story.html', every = Number(process.argv[2] ?? 1);
for (const code of ['00000000000000000000', process.argv[3] ?? '10111111111100111110']) {
  await page.goto('about:blank'); await page.goto(base + '#p=' + code); await page.waitForSelector('.tabs');
  const stops = await page.evaluate(() => window.__tool.story().stops.map((s, i) => ({ i, title: s.title, chapter: s.chapter, ids: s.scenes.map((c) => c.id) })).filter((s) => s.ids.length));
  for (const s of stops.filter((_, k) => k % every === 0)) {
    await page.goto('about:blank'); await page.goto(base + '#p=' + code); await page.waitForSelector('.tabs');
    await page.evaluate((c) => document.querySelector(`[data-chapter="${c}"]`)?.click() ?? (document.querySelector('[data-tab="script"]').click(), document.querySelector(`[data-chapter="${c}"]`).click()), s.chapter);
    await page.evaluate((i) => document.querySelector(`[data-play="${i}"]`).click(), s.i); await page.evaluate(() => document.querySelector('[data-go]').click());
    const n = errs.length; await page.waitForTimeout(2600);
    const seen = await page.evaluate(() => (document.querySelector('.owl p, .deal h2, .card h2, h1, h2')?.textContent ?? '').slice(0, 70));
    console.log(code.slice(0, 2), s.chapter, '|', s.title, '|', s.ids.join(' '), '→', seen || 'nothing', errs.length > n ? '!! ' + errs.slice(n).join(' ').slice(0, 200) : '');
  }
}
await browser.close();
