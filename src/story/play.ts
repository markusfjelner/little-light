// The story played by itself: the same script that the game performs, with a made-up player (paths.ts). No screen needed.
import { PACT } from '../data/deals';
import { ledHere, temper, type Temper } from '../meta/temper';
import { applyRound, currentQuest, giveBack, newProfile, travel, type Profile } from '../meta/profile';
import { afterNight, afterRound, arrive, comeBack, evening, finale, givenBack, handLines, WAKING, type Beat, type Card, type Said, type SceneId, type Script } from './script';
import { answer, emptyStats, stepsFor, type Path } from './paths';

export interface Told { who: string; art: string; text: string }
export type Part =
  | { t: 'line'; line: Told }
  | { t: 'oneOf'; lines: Told[] }
  | { t: 'card'; id: string; card: Card; picked: string } // a question with cards
  | { t: 'ask'; id: string; ask: Told; replies: string[]; picked: number }
  | { t: 'hand'; temper: Temper; lines: Told[]; picked: string }
  | { t: 'led'; lines: string[] };
export interface Played { id: SceneId; n: number; parts: Part[] }
/** One visit to the Tree screen: everything that is said between two Rounds. `before`: the save, as it was when it began. */
export interface Stop { chapter: string; round: number; title: string; scenes: Played[]; before: string; mood: Temper; task?: { name: string; desc: string } }

const NAMES: Record<string, string> = { '': 'Uggla', owl: 'Uggla', ironJarl0: 'The Iron Jarl', jarl_free: 'Torkel', hild0: 'Grandmother Hild', vide0: 'The Captain', tova0: 'Tova', forgemaster: 'Ylva', voice: 'The Winter King', halvar0: 'The old smith', signe0: 'The singer', lykt0: 'The lamplighter', owlet: 'Somebody small', lightling: '', hint: '' };
export const nameOf = (art: string) => NAMES[art] ?? '';
export const tellOf = (l: Said): Told => (typeof l === 'string' ? { who: 'Uggla', art: 'owl', text: l } : { who: l.who, art: l.art, text: l.text });
const PACT_CARD: Card = { kicker: 'A Pact', title: PACT.title, art: 'forgemaster', says: PACT.says, options: [PACT.yes, PACT.no].map((o) => ({ id: o.road, label: o.label, sub: '', voices: [{ who: 'The Forge-master', text: o.she.replace(/^"|"$/g, '') }, { who: 'Uggla', text: o.uggla }] })) };

export function playStory(path: Path): { stops: Stop[]; profile: Profile } {
  const p = newProfile(), stops: Stop[] = [], count: Partial<Record<SceneId, number>> = {}, asked: Record<string, number> = {};
  let stop!: Stop, now: Played | null = null, before = '';
  const open = (title: string) => { before = JSON.stringify(p); stop = { chapter: p.chapter, round: p.chapterRounds[p.chapter] ?? 0, title, scenes: [], before, mood: temper(p) }; now = null; stops.push(stop); };
  const scene = (id: SceneId) => { count[id] = (count[id] ?? 0) + 1; now = { id, n: count[id]!, parts: [] }; stop.scenes.push(now); };
  const add = (x: Part) => now!.parts.push(x);
  const beat = (b: Beat): string => {
    switch (b.t) {
      case 'scene': scene(b.id); return '';
      case 'say': for (const l of b.lines) add({ t: 'line', line: tellOf(l) }); return '';
      case 'oneOf': add({ t: 'oneOf', lines: b.lines.map(tellOf) }); return '';
      case 'choice': { const picked = answer(path, b.id, asked[b.id] ?? 0); asked[b.id] = (asked[b.id] ?? 0) + 1; add({ t: 'card', id: b.id, card: b.card, picked }); return picked; }
      case 'pact': add({ t: 'card', id: 'road', card: PACT_CARD, picked: path.road }); return path.road;
      case 'ask': { const i = Math.min(Number(path[b.id]), b.replies.length - 1); add({ t: 'ask', id: b.id, ask: tellOf(b.ask), replies: b.replies, picked: i }); return String(i); }
      case 'hand': add({ t: 'hand', temper: b.temper, lines: handLines(b.temper).map(tellOf), picked: path.hand }); return path.hand;
      case 'goodbye': { const i = Number(path.say); for (const l of b.before) add({ t: 'line', line: tellOf(l) }); add({ t: 'ask', id: 'say', ask: tellOf(b.ask), replies: b.replies.map((r) => r.say), picked: i }); for (const l of [...b.replies[i].then, ...b.after]) add({ t: 'line', line: tellOf(l) }); return String(i); }
      case 'ending': for (const l of b.lines) add({ t: 'line', line: tellOf(l) }); return '';
      case 'do': return '';
    }
  };
  const perform = (s: Script<unknown>) => { for (let r = s.next(''); !r.done;) r = s.next(beat(r.value)); };
  const close = () => { const q = currentQuest(p); if (q?.name) stop.task = { name: q.name, desc: q.desc }; };

  open('Before the first Round'); scene('waking');
  add({ t: 'line', line: tellOf(WAKING.call) }); add({ t: 'line', line: { who: '', art: 'hint', text: WAKING.touch } });
  for (const l of WAKING.lines) add({ t: 'line', line: tellOf(l) });
  for (const s of stepsFor(path)) {
    if (s.do === 'skills') Object.assign(p.skills, s.skills);
    else if (s.do === 'cut') p.cuts++;
    else if (s.do === 'giveBack') { open('From Uggla’s Book'); giveBack(p, s.id); perform(givenBack(s.id)); close(); }
    else if (s.do === 'travel') { const first = travel(p, s.to); open('On arriving'); perform(first ? arrive(p, s.to) : comeBack(p)); close(); }
    else {
      const stats = { ...emptyStats(), rings: 20, ...structuredClone(s.stats) }, still = s.outcome === 'still';
      const sum = applyRound(p, stats, s.outcome === 'win', s.left ?? [], still);
      open(`After Round ${p.chapterRounds[p.chapter]}${sum.won ? ', won' : ''}`);
      if (p.chapter !== 'midwinter') { const a = afterRound(p, sum, stats); stop.before = JSON.stringify(p); if (a.beat) { scene(a.scene); beat(a.beat); } perform(evening(p)); }
      else if (sum.won) { const id = p.finale; perform(finale(p)); if (id) add({ t: 'led', lines: ledHere(p, id) }); }
      else { perform(afterNight(p, stats.memories, still)); perform(evening(p)); }
      close();
    }
  }
  return { stops, profile: p };
}

/** Every bubble in order, as plain text. For comparing, and for the checks. */
export const linesOf = (s: Played): Told[] => s.parts.flatMap((x) => x.t === 'line' ? [x.line] : x.t === 'oneOf' || x.t === 'hand' ? x.lines : x.t === 'ask' ? [x.ask, ...x.replies.map((text) => ({ who: 'You', art: 'lightling', text }))]
  : x.t === 'card' ? [{ who: '', art: x.card.art ?? '', text: x.card.says }, ...x.card.options.flatMap((o) => [{ who: '', art: '', text: o.label }, { who: '', art: '', text: o.sub }, ...(o.voices ?? []).map((v) => ({ who: v.who, art: '', text: v.text }))])].filter((l) => l.text) : x.lines.map((text) => ({ who: '', art: '', text })));
/** Seconds to read it: what we use for bubbles that go on by themselves, and a moment for every tap. */
export const readTime = (l: Told) => 0.6 + l.text.split(/\s+/).length * 0.26;
