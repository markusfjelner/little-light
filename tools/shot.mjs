// A picture of a local page: node tools/shot.mjs page.html out.png [width] [height]
import { chromium } from 'playwright';
const [, , page_, out, w = 1080, h = 700] = process.argv, b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }), p = await b.newPage({ viewport: { width: +w, height: +h } });
await p.goto('file://' + page_); await p.screenshot({ path: out }); await b.close();
