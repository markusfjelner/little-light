// Is the story whole? Stops the build if something in the story tool points to words that are gone. `--all` prints every warning.
import { readFileSync, readdirSync } from 'node:fs';
import { whole } from '../src/story/check';
import { THREADS } from '../src/story/threads';
const dir = 'src/data/', files = Object.fromEntries(readdirSync(dir).filter((f) => /^(story|deals|winter|midwinter|talks|logs|quests)\.ts$/.test(f)).map((f) => [dir + f, readFileSync(dir + f, 'utf8')]));
const w = whole(files), notes = readFileSync('docs/STORY.md', 'utf8').split('\n').filter((l) => l.startsWith('#')).join('\n');
for (const t of THREADS) if (t.truth && !notes.includes(t.truth)) w.warnings.push({ kind: 'mark', title: `“${t.title}” points to a heading that is gone in docs/STORY.md`, text: t.truth });
const by = (k: string) => w.warnings.filter((x) => x.kind === k), broken = by('mark');
console.log(`story: ${w.stories.length} paths, ${w.heard} different lines. ` + ['name', 'secret', 'unheard', 'long', 'bubble'].map((k) => `${k} ${by(k).length}`).join(', '));
if (process.argv.includes('--all')) for (const x of w.warnings) console.log(`[${x.kind}] ${x.title}: ${x.text.slice(0, 150)} ${x.where ?? x.scene ?? ''} ${x.code ?? ''}`);
if (broken.length) { for (const b of broken) console.error('✗ ' + b.title + ': ' + b.text); process.exit(1); }
