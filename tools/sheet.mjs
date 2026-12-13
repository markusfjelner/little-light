import { chromium } from 'playwright';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const p = await b.newPage({ viewport: { width: 900, height: 700 } });
await p.goto('file:///home/claude/hearth/shots/sheet.html');
await p.screenshot({ path: '/home/claude/hearth/shots/sheet.png', fullPage: true });
await b.close();
