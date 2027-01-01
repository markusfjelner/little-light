// What the story tool knows about the story as a whole: which lines nobody ever hears, what depends on which choice, names that come too early,
// secrets that are never let out, and how long there is to read. All of it is worked out by playing the story many times.
import { bookPages } from '../ui/book';
import { CHOICES, choiceById, manyPaths, pathCode, type Path } from './paths';
import { linesOf, playStory, readTime, type Played, type Stop, type Told } from './play';
import { remarkGroups } from './remarks';
import { NAMES, THREADS, type Role } from './threads';
import { SCENES, type SceneId } from './script';

export interface Story { path: Path; code: string; stops: Stop[] }
export const tell = (path: Path): Story => ({ path, code: pathCode(path), stops: playStory(path).stops });
/** Curly and straight quotes, and a name put in by the game: compare words only. */
export function plain(t: string) {
  let p = seen.get(t);
  if (p === undefined) { p = t.replace(/[“”]/g, '"').replace(/[’‘]/g, "'").replace(/\s+/g, ' '); seen.set(t, p); }
  return p;
}
const seen = new Map<string, string>();
const has = (t: string, part: string) => plain(t).includes(plain(part));

// ── Where a line is written ──
export interface Written { file: string; line: number; text: string; parts: string[]; label: boolean }
/** Labels, names and explanations: they are on buttons and cards, and nobody says them. */
const LABELS = /\b(name|desc|text|title|sub|short|kicker|label|who|move|about|icon|art|learned|says)(: |\??: )$/;
/** Every sentence in the data files. `${...}` in a line can be anything. */
export function written(files: Record<string, string>): Written[] {
  const out: Written[] = [];
  for (const [path, src] of Object.entries(files)) {
    const file = path.replace(/^.*\/(?=src\/|data\/|story\/)/, '').replace(/^(data|story)\//, 'src/$1/');
    let i = 0, line = 1;
    while (i < src.length) {
      const c = src[i];
      if (c === '\n') { line++; i++; continue; }
      if (c === '/' && src[i + 1] === '/') { while (i < src.length && src[i] !== '\n') i++; continue; }
      if (c === '/' && src[i + 1] === '*') { const j = src.indexOf('*/', i); line += src.slice(i, j).split('\n').length - 1; i = j + 2; continue; }
      if (c === '/' && /[(,=]\s*$/.test(src.slice(Math.max(0, i - 3), i))) { i++; while (src[i] !== '/') i += src[i] === '\\' ? 2 : 1; i++; continue; } // a regular expression
      if (c !== "'" && c !== '`' && c !== '"') { i++; continue; }
      const at = line, parts = [''], i0 = i; let j = i + 1;
      while (src[j] !== c) {
        if (src[j] === '\\') { parts[parts.length - 1] += src[j + 1] === 'n' ? '\n' : src[j + 1]; j += 2; continue; }
        if (c === '`' && src[j] === '$' && src[j + 1] === '{') { let d = 1; j += 2; while (d) { if (src[j] === '{') d++; if (src[j] === '}') d--; j++; } parts.push(''); continue; }
        if (src[j] === '\n') line++;
        parts[parts.length - 1] += src[j++];
      }
      i = j + 1;
      const text = parts.join('…').replace(/^"|"$/g, '');
      if (/[a-z]/i.test(text) && (/\s/.test(text) || /[.!?]$/.test(text))) out.push({ file, line: at, text, parts: parts.map((p) => plain(p.replace(/^"|"$/g, ''))).filter((p) => p.trim().length > 1), label: LABELS.test(src.slice(Math.max(0, i0 - 12), i0)) || !/[.!?…—"]$/.test(text) });
    }
  }
  return out;
}
export const fits = (w: Written, text: string) => { let at = 0; const t = plain(text); return w.parts.length > 0 && w.parts.every((p) => { const k = t.indexOf(p, at); at = k + p.length; return k >= 0; }); };
/** Where this line is written: the longest sentence in the data that fits. */
export function whereIs(all: Written[], text: string): Written | undefined {
  const size = (w: Written) => w.parts.reduce((n, p) => n + p.length, 0);
  return all.filter((w) => fits(w, text)).sort((a, b) => size(b) - size(a))[0];
}

// ── The whole story ──
export interface Influence { choice: string; how: 'only' | 'changes' }
export interface Warning { kind: 'name' | 'secret' | 'unheard' | 'long' | 'bubble' | 'mark'; title: string; text: string; code?: string; scene?: string; where?: string }
export interface Whole { stories: Story[]; influence: Record<string, string[]>; order: { chapter: string; id: SceneId }[]; warnings: Warning[]; said: Set<string>; heard: number }

const key = (s: Played) => s.id, body = (s: Played) => linesOf(s).map((l) => l.text).join('\n');
/** Scenes by name, with everything that is said in them. */
const scenesOf = (s: Story) => { const m = new Map<string, string>(); for (const st of s.stops) for (const c of st.scenes) m.set(key(c), (m.get(key(c)) ?? '') + '\n' + body(c)); return m; };

export function whole(files: Record<string, string> | null): Whole {
  const stories = manyPaths().map(tell), byCode = new Map(stories.map((s) => [s.code, s])), maps = new Map(stories.map((s) => [s.code, scenesOf(s)]));
  // What each choice changes: two stories that differ in that one answer.
  const influence: Record<string, Set<string>> = {};
  for (const s of stories) for (const c of CHOICES) for (const o of c.options) {
    const t = byCode.get(pathCode({ ...s.path, [c.id]: o.id })); if (!t || t === s) continue;
    const a = maps.get(s.code)!, b = maps.get(t.code)!;
    for (const id of new Set([...a.keys(), ...b.keys()])) if (!['after', 'quiet', 'task', 'goodbye'].includes(id) && a.get(id) !== b.get(id)) (influence[id] ??= new Set()).add(c.id);
  }
  // The order in which scenes come, over all paths.
  const place = new Map<string, { chapter: string; sum: number; n: number }>();
  for (const s of stories) s.stops.forEach((st, i) => st.scenes.forEach((c, k) => { const q = place.get(c.id) ?? { chapter: st.chapter, sum: 0, n: 0 }; if (!q.n || c.n === 1) { q.sum += i + k / 50; q.n++; } place.set(c.id, q); }));
  const order = [...place].filter(([id]) => !['after', 'quiet', 'task', 'giveBack'].includes(id)).sort((a, b) => a[1].sum / a[1].n - b[1].sum / b[1].n).map(([id, q]) => ({ id: id as SceneId, chapter: q.chapter }));

  const warnings: Warning[] = [], said = new Set<string>();
  const rounds = remarkGroups().flatMap((g) => g.lines.map((l) => l.text)); rounds.forEach((t) => said.add(t));
  const first = new Map<string, Warning>(), warn = (k: string, w: Warning) => { if (!first.has(k)) { first.set(k, w); warnings.push(w); } };
  for (const s of stories) {
    let at = 0; const lines: (Told & { at: number; scene: string })[] = [];
    for (const st of s.stops) {
      let t = 0;
      for (const c of st.scenes) for (const l of linesOf(c)) { lines.push({ ...l, at: at++, scene: c.id }); said.add(l.text); }
      for (const c of st.scenes) for (const x of c.parts) t += x.t === 'line' ? readTime(x.line) : x.t === 'oneOf' ? readTime(x.lines[0]) : x.t === 'ask' ? readTime(x.ask) : 0;
      if (t > LONG && !st.scenes.some((c) => c.id.startsWith('ending') || c.id === 'goodbye')) warn('long:' + st.scenes.map((c) => c.id).join(), { kind: 'long', title: `${Math.round(t)} seconds to read`, text: st.scenes.filter((c) => c.id !== 'after').map((c) => SCENES[c.id]).join(', '), code: s.code, scene: st.scenes[st.scenes.length - 1].id });
    }
    const last = s.stops[s.stops.length - 1]; for (const st of s.stops) if (st === last || st.title.includes('won')) for (const g of bookPages(JSON.parse(st.before))) for (const t of [g.sub, ...g.text]) said.add(t);
    for (const N of NAMES) {
      const re = new RegExp(`\\b${N.name}\\b`), told = lines.find((l) => N.told.some((t) => has(l.text, t)))?.at ?? Infinity;
      const early = lines.find((l) => l.at < told && (re.test(l.text) || re.test(l.who)) && !(N.slip && has(l.text, N.slip)));
      if (early) warn(`name:${N.name}:${early.scene}`, { kind: 'name', title: `${N.name}, before you know the name`, text: `${early.who || 'Nobody'}: ${early.text}`, code: s.code, scene: early.scene });
    }
    for (const T of THREADS) {
      const marks = marksIn(s, T.marks), out = marks.find((m) => m.role === 'reveal'), before = marks.some((m) => m.role !== 'reveal' && out && m.at < out.at), planted = marks.find((m) => m.role === 'plant' || m.role === 'hint');
      if (out && !before && T.marks.some((m) => m[0] === 'plant')) warn(`secret:${T.id}:0`, { kind: 'secret', title: T.title, text: 'Revealed on this path without a hint before it.', code: s.code, scene: out.scene });
      if (!out && planted && !T.open && T.marks.some((m) => m[0] === 'reveal')) warn(`secret:${T.id}:1`, { kind: 'secret', title: T.title, text: 'Hinted at on this path, but never revealed.', code: s.code, scene: planted.scene });
    }
  }
  for (const t of said) if (t.length > BUBBLE) warnings.push({ kind: 'bubble', title: `${t.length} characters in one bubble`, text: t });
  for (const T of THREADS) for (const [, part] of T.marks) if (![...said].some((t) => has(t, part))) warnings.push({ kind: 'mark', title: `“${T.title}” points to words that are gone`, text: part });
  for (const N of NAMES) for (const part of N.told) if (![...said].some((t) => has(t, part))) warnings.push({ kind: 'mark', title: `${N.name}: the words that tell you the name are gone`, text: part });
  if (files) { const all = [...said]; for (const w of written(files)) if (!w.label && !all.some((t) => fits(w, t))) warnings.push({ kind: 'unheard', title: 'Nobody ever hears this', text: w.text, where: `${w.file}:${w.line}` }); }
  return { stories, influence: Object.fromEntries(Object.entries(influence).map(([k, v]) => [k, CHOICES.filter((c) => v.has(c.id)).map((c) => c.id)])), order, warnings, said, heard: said.size };
}
/** More than this to read between two Rounds, and a bubble longer than this, is worth a look. */
export const LONG = 100, BUBBLE = 215;

export interface Mark { role: Role; part: string; text: string; who: string; at: number; scene: string; n: number; stop: number }
export function marksIn(s: Story, marks: [Role, string][]): Mark[] {
  const out: Mark[] = []; let at = 0;
  s.stops.forEach((st, stop) => st.scenes.forEach((c) => linesOf(c).forEach((l) => { at++; for (const [role, part] of marks) if (has(l.text, part) && !out.some((m) => m.part === part)) out.push({ role, part, text: l.text, who: l.who, at, scene: c.id, n: c.n, stop }); })));
  return out.sort((a, b) => a.at - b.at);
}
export const choiceTitle = (id: string) => choiceById(id).title;
