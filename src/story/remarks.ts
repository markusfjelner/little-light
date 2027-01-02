// What is said during a Round: short, and only once each where it says so. The game asks for a line here, and the story tool lists them all.
import { STORY } from '../data/story';
import { AMBER, WINTER_AMBER } from '../data/quests';
import { CHAPTERS } from '../data/chapters';
import { FOLK, LASTING, folkById } from '../data/deals';
import { WINTER, type Line } from '../data/winter';
import { NIGHT, OWLET } from '../data/midwinter';
import { CALLS, FIRE, LAMPS } from '../data/talks';
import type { AmberKind, FolkId, LastingId } from '../data/types';

/** Whose picture, and what they say. No picture: Uggla. */
export type Remark = [art: string, text: string];
const uggla = (text: string): Remark => ['', text];

export const untried = (id: LastingId): Remark => uggla(`${LASTING[id].name} is ready. It is there, on the right.`);
/** The Jarl, early: you hear him from the camp long before you meet him. */
export const FROM_THE_CAMP: Remark = ['ironJarl0', 'Bring it down! Every last branch!'];

/** Said on the road against the tree, too. The rest is Uggla's side of it. */
const TURNED_TOO = ['owlScreech', 'gather', 'countered', 'stands1', 'stands2'];
export function firstTime(what: string, midwinter: boolean, turned: boolean): Remark | null {
  if (!midwinter) return STORY.first[what] ? uggla(STORY.first[what]) : null;
  return NIGHT.first[what] && (!turned || TURNED_TOO.includes(what)) ? NIGHT.first[what] : null;
}
export function folkRemark(id: FolkId, what: string, before: boolean, asleep = false): Remark {
  const f = folkById(id), name = f.name;
  if (what === 'helps' && asleep) return ['tova0', `${name} got out of bed! In the middle of the night!`]; // Uggla cannot say it
  if (what === 'angry' && asleep) return ['tova0', `${name} is up, and not at all happy! Did you take something?`];
  if (what === 'comes') return uggla(before ? `${name} is out again tonight.` : f.arrives);
  if (what === 'angry') return uggla(before ? `${name} is back for that summer.` : f.back);
  return uggla(what === 'helps' ? `${name}! Out of bed, for us!` : `You have it! ${f.name} will wait in the hill for your answer.`);
}
export function bossRemark(boss: string, what: string): Remark | null {
  if (boss === 'king') return NIGHT.king[what] ?? null;
  if (STORY.mercy[boss]?.[what]) return STORY.mercy[boss][what]; // once he is beaten: what you do then is not a blow
  const t = { spawn: STORY.bossArrives, call: STORY.bossCalls, stagger: STORY.bossStagger }[what]?.[boss];
  return t ? uggla(t) : null;
}
export function digRemark(kind: AmberKind | null, isNew: boolean, known: number, turned: boolean): Remark | null {
  if (turned) return kind ? ['voice', `${WINTER_AMBER[kind].name}. ${WINTER_AMBER[kind].text}`] : null;
  if (!kind) return uggla('Your amber slots are full: rings instead.');
  return uggla(isNew ? (known ? `${STORY.amberNew} ${AMBER[kind].name}!` : STORY.amberFirst) : `${AMBER[kind].name} amber!`);
}

// ── All of it, for the story tool ──
export interface RemarkGroup { id: string; chapter: string; title: string; when: string; lines: { key: string; art: string; text: string }[] }
const list = (r: Record<string, Remark | string>) => Object.entries(r).map(([key, v]) => (typeof v === 'string' ? { key, art: '', text: v } : { key, art: v[0], text: v[1] }));
const lines = (l: Line[], key = 'line') => l.map((x, i) => (typeof x === 'string' ? { key: key + (i + 1), art: '', text: x } : { key: key + (i + 1), art: x.art, text: x.text }));

export function remarkGroups(): RemarkGroup[] {
  const out: RemarkGroup[] = [], amber = Object.keys(AMBER) as AmberKind[];
  out.push({ id: 'camp', chapter: 'grove', title: 'A voice from the camp', when: 'In the second Round', lines: list({ shout: FROM_THE_CAMP }) });
  for (const c of CHAPTERS) {
    const b = c.boss, what = ['spawn', 'call', 'stagger'].map((k) => [k, bossRemark(b, k)] as const).filter((x) => x[1]) as [string, Remark][];
    if (b !== 'king' && what.length) out.push({ id: 'boss.' + c.id, chapter: c.id, title: 'The Boss', when: 'He or she arrives, calls, and staggers', lines: list(Object.fromEntries(what)) });
    if (STORY.mercy[b]) out.push({ id: 'mercy.' + c.id, chapter: c.id, title: 'The gentle end', when: 'After the Boss is beaten, step by step', lines: list(STORY.mercy[b]) });
  }
  out.push({ id: 'first', chapter: 'any', title: 'The first time you see something', when: 'Once each, in any Chapter before Midwinter', lines: list(STORY.first) });
  out.push({ id: 'amber', chapter: 'any', title: 'Digging up Amber', when: 'Every time', lines: [...list({ first: digRemark('gold', true, 0, false)!, full: digRemark(null, false, 0, false)! }), ...amber.flatMap((k) => list({ [k + '.new']: digRemark(k, true, 1, false)!, [k]: digRemark(k, false, 1, false)! }))] });
  out.push({ id: 'lasting', chapter: 'any', title: 'A lasting Spell you have not tried', when: 'Until you use it', lines: list(Object.fromEntries((Object.keys(LASTING) as LastingId[]).map((id) => [id, untried(id)]))) });
  out.push({ id: 'folk', chapter: 'autumn', title: 'The Sleepless', when: 'They come, they come back, they help', lines: FOLK.filter((f) => f.id !== 'hild').flatMap((f) => list({ [f.id]: folkRemark(f.id, 'comes', false), [f.id + '.again']: folkRemark(f.id, 'comes', true), [f.id + '.found']: folkRemark(f.id, 'found', false), [f.id + '.angry']: folkRemark(f.id, 'angry', false), [f.id + '.angry again']: folkRemark(f.id, 'angry', true), [f.id + '.helps']: folkRemark(f.id, 'helps', false) })) });
  out.push({ id: 'sleepy', chapter: 'earlyWinter', title: 'Half awake', when: 'Put in front of what Uggla says, once you have fed the fire', lines: lines(WINTER.sleepy, 'sleepy') });
  out.push({ id: 'cut', chapter: 'any', title: 'You cut a branch yourself', when: 'On the Tree screen', lines: list({ first: STORY.cutFirst, ...Object.fromEntries(STORY.cutAgain.map((t, i) => ['again' + (i + 1), t])) }) });
  out.push({ id: 'onceMore', chapter: 'any', title: 'Only Once More', when: 'On the Tree screen, when you take it', lines: list(Object.fromEntries(STORY.onceMore.map((t, i) => ['level' + (i + 1), t]))) });
  out.push({ id: 'night', chapter: 'midwinter', title: 'The first time, in Midwinter', when: 'Somebody else has to say it: Uggla is asleep', lines: list(NIGHT.first) });
  out.push({ id: 'king', chapter: 'midwinter', title: 'The Winter King', when: 'In the last fight, by the tree', lines: list(NIGHT.king) });
  out.push({ id: 'fire', chapter: 'midwinter', title: 'The fire', when: 'It comes through the great lens. How it sounds depends on how much fire there is in you', lines: Object.entries(FIRE).flatMap(([k, f]) => list({ [k + '.lit']: f.lit, [k + '.then']: f.then, [k + '.out']: f.out })) });
  out.push({ id: 'calls', chapter: 'midwinter', title: 'While his hand pulls: those whose summers you kept', when: 'You are on your way back to Uggla', lines: Object.entries(CALLS).map(([id, text]) => ({ key: id, art: id + '0', text })) });
  out.push({ id: 'lamps', chapter: 'midwinter', title: 'While his hand pulls: those you let sleep', when: 'They stand along the way with lamps', lines: Object.entries(LAMPS).map(([id, text]) => ({ key: id, art: id + '0', text })) });
  out.push({ id: 'against', chapter: 'midwinter', title: 'Against the tree: Uggla helps it', when: 'By how much of the tree is left', lines: NIGHT.against.map(([at, text]) => ({ key: Math.round(at * 100) + ' %', art: '', text })) });
  out.push({ id: 'last', chapter: 'midwinter', title: 'Against the tree: the last strike', when: 'By how long your light has been on the trunk', lines: NIGHT.last.map(([at, text]) => ({ key: Math.round(at * 100) + ' %', art: '', text })) });
  out.push({ id: 'winterAmber', chapter: 'midwinter', title: 'Against the tree: winter Spells', when: 'When you dig', lines: amber.flatMap((k) => list({ [k]: digRemark(k, false, 1, true)! })) });
  out.push({ id: 'letgo', chapter: 'midwinter', title: 'Letting go: while you stay', when: 'Too early, or for as long as you like', lines: [{ key: 'hold', art: 'hint', text: NIGHT.hold }, { key: 'not yet', art: '', text: NIGHT.notYet as string }, { key: 'away', art: 'hint', text: NIGHT.away }, ...lines(NIGHT.waiting, 'waiting'), { key: 'let', art: '', text: NIGHT.let as string }] });
  out.push({ id: 'owlet', chapter: 'midwinter', title: 'After Spring', when: 'If you stay under the tree, somebody small answers instead of Uggla', lines: OWLET.map((text, i) => ({ key: 'owlet' + (i + 1), art: 'owlet', text })) });
  return out;
}
