// Is what the game said in a browser (tools/tell.ts) the same as what the story register says by itself? npx tsx tools/same.ts told.json
import { readFileSync } from 'node:fs';
import { pathFrom } from '../src/story/paths';
import { playStory } from '../src/story/play';
import { NIGHT } from '../src/data/midwinter';
const told = JSON.parse(readFileSync(process.argv[2], 'utf8')) as Record<string, string[]>;
const flat = (t: string) => t.replace(/\s+/g, ' ').trim().toLowerCase();
let bad = 0;
for (const [code, log] of Object.entries(told)) {
  // What the browser wrote down, without the marks between Rounds, and without what Uggla says only if you wait.
  const real = log.filter((l) => !l.startsWith('-- ') && l !== '(pact)' && l !== '(hand)'), want: { any: string[]; what: string }[] = [];
  for (const stop of playStory(pathFrom(code)).stops) for (const s of stop.scenes) for (const x of s.parts) {
    if (x.t === 'line') { if (s.id === 'waking' && want.length < 1 && (x.line.art === 'hint' || x.line.text.startsWith('Hoo! Wake'))) continue; want.push({ what: s.id, any: [s.id === 'goodbye' ? '(goodbye) ' + x.line.text : `${x.line.who}: ${x.line.text}`] }); }
    if (x.t === 'oneOf') want.push({ what: s.id, any: x.lines.map((l) => `${l.who}: ${l.text}`) });
    if (x.t === 'ask') want.push({ what: s.id, any: [`(ask) ${x.ask.text} [${x.replies.join(' | ')}]`] });
    if (x.t === 'card' && x.id !== 'road') want.push({ what: s.id, any: [`(choice) ${x.card.kicker} ${x.card.title} ${x.card.says} ${x.card.options.map((o) => `${o.label} ${o.sub} ${(o.voices ?? []).map((v) => `“${v.text}” ${v.who}`).join(' ')}`).join(' ')}`] });
    if (x.t === 'led') want.push({ what: s.id, any: ['(led) ' + x.lines.join(' / ')] });
  }
  const waiting = new Set((NIGHT.waiting as string[]).map((t) => '(goodbye) ' + t)), got = real.filter((l) => !waiting.has(l));
  let wrong = 0;
  for (let i = 0; i < Math.max(got.length, want.length) && wrong < 3; i++) if (!want[i]?.any.some((t) => flat(t) === flat(got[i] ?? ''))) { wrong++; console.log(`${code} line ${i} (${want[i]?.what})\n   game: ${got[i]}\n   here: ${want[i]?.any[0]}`); break; }
  bad += wrong ? 1 : 0; console.log(code, wrong ? 'DIFFERENT' : 'the same', got.length, want.length);
}
console.log(bad ? `${bad} paths differ` : 'every path is the same'); process.exit(bad ? 1 : 0);
