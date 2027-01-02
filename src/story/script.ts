// The story register: every scene, in the order it is told, what it depends on and what it changes. This is the only place where that is decided.
// The game performs it (main.ts), and the story tool plays it by itself (play.ts). So: no Phaser, no DOM and nothing random in here.
// Each scene is a generator. It hands out one beat at a time, and gets the player's answer back where there is a question.
import { STORY } from '../data/story';
import { AMBER, type RoundStats } from '../data/quests';
import { campLevel } from '../data/ironworks';
import { BLUE_AMBER, FIFTH_BED, FORGE_VISIT, LENS_VISIT, PACT, REBELLION_FAILS, folkById } from '../data/deals';
import { WINTER, nth, type Line, type Voice } from '../data/winter';
import { NIGHT, endingLines } from '../data/midwinter';
import { HAND, talkFor, tookIt, turnedRound, type Talk } from '../data/talks';
import { temper, type Temper } from '../meta/temper';
import {
  noFlowers,
  answerGift, chooseBlue, chooseFire, chooseFolk, choosePact, currentQuest, deed, fireDue, giftDue, keptAll, markSeen, offerDue, pactDue, rebellionFails, seen, talkDue, tellEnding, winterRounds, winterWon,
  type Profile, type RoundSummary,
} from '../meta/profile';
import type { EndingId, FolkId, GiftId, Stance } from '../data/types';

/** Every scene has a name here. The tool warns about a name that no path ever reaches. */
export const SCENES = {
  waking: 'Waking the light', after: 'After the Round', task: 'A new task', quiet: 'After the Round (one of these)',
  pact: 'The Pact', rebellion: 'The rebellion fails', blue: 'The blue amber', forgeVisit: 'Ylva looks in', lensVisit: 'Ylva and the golden amber',
  'folk.halvar': 'Old Halvar’s summer', 'folk.signe': 'Signe’s summer', 'folk.lykt': 'Master Lykt’s summer', 'folk.hild': 'Grandmother Hild’s summer', giveBack: 'Given back after all', fifthBed: 'The fifth bed',
  'arrive.autumn': 'Autumn comes', 'arrive.earlyWinter': 'The village moves in', 'arrive.midwinter': 'Fog',
  names: 'Two hedgehogs called Button', voice: 'The voice in the snow', cough: 'The cough', fire: 'The great fire', truth: 'Tova counts the feathers', later: 'What the fire has turned into',
  'gift.night': 'A gift: One More Night', 'gift.friends': 'A gift: Nobody Is Gone', 'gift.spells': 'A gift: Nothing Runs Out', torkel: 'It knew his name, too', again: 'He asks once more', thawed: 'The watch wakes up', mother: 'Mother Rime comes', stopped: 'The snow stops',
  still: 'He stops the night', nothing: 'Nothing found in the fog', rest: 'He tells some of it himself', 'memory.1': 'Memory: the acorns', 'memory.2': 'Memory: the leaves', 'memory.3': 'Memory: one more night', 'memory.4': 'Memory: let go now, Glim', 'memory.5': 'Memory: the frost gate',
  'talk.1': 'The first talk in the fog', 'talk.2': 'The second talk', 'talk.3': 'The last talk', hand: 'His hand', stand: 'You stand by the tree', turned: 'You go with him', almost: 'Morning almost came', fell: 'It fell, in the last fight',
  broken: 'The crown breaks', goodbye: 'Letting go', 'ending.spring': 'Spring', 'ending.summer': 'The Long Summer', 'ending.winter': 'The Long Winter',
} as const;
export type SceneId = keyof typeof SCENES;
/** A plain string is said by Uggla. */
export type Said = Line;
export interface Card { kicker: string; title: string; art?: string; scale?: number; blue?: boolean; says: string; options: { id: string; label: string; sub: string; voices?: { who: string; text: string }[] }[] }
export type Effect = 'refresh' | 'grove' | 'showGrove' | 'marks' | 'puff' | 'regrow' | 'mother' | 'stopSnow' | 'startSnow' | 'memorySound' | 'beesLeave' | 'beesStay';
export type Beat =
  | { t: 'scene'; id: SceneId }
  | { t: 'say'; lines: Said[] }
  | { t: 'oneOf'; lines: Said[] } // one of these, at random
  | { t: 'choice'; id: string; card: Card } // the answer: the id of an option
  | { t: 'pact' } // 'iron' or 'natural'
  | { t: 'ask'; id: string; ask: Voice; replies: string[] } // the number of the reply
  | { t: 'hand'; temper: Temper } // 'home' or 'hand'
  | { t: 'goodbye'; before: Said[]; ask: Voice; replies: { say: string; then: Said[] }[]; after: Said[]; free: number } // the number of what you said to her
  | { t: 'ending'; id: EndingId; lines: Said[] }
  | { t: 'do'; what: Effect };
export type Script<R = void> = Generator<Beat, R, string>;

const scene = (id: SceneId): Beat => ({ t: 'scene', id });
const say = (...lines: Said[]): Beat => ({ t: 'say', lines });
const act = (what: Effect): Beat => ({ t: 'do', what });
/** Lines in quotes are said by somebody else; the rest by Uggla (or by nobody, if `rest` is a picture). */
const by = (who: string, art: string, lines: string[], rest?: string): Said[] => lines.map((t) => (t.startsWith('"') ? { who, art, text: t.replace(/^"|"$/g, '') } : rest ? { who: '', art: rest, text: t } : t));
const unquote = (t: string) => t.replace(/^"|"$/g, '');
const told = (art: string, lines: string[]): Said[] => lines.map((text) => ({ who: '', art, text }));
const once = (p: Profile, k: string) => { if (seen(p, k)) return false; markSeen(p, k); return true; };

/** Everything in the story that is waiting for an answer. It reads the save, so nothing is lost if you close the game. */
export function* evening(p: Profile): Script {
  // One of the Sleepless' last summers lies in your light.
  if (p.folkHeld) {
    // Late in Autumn Ylva looks in, and sees what you are holding.
    if (p.road !== 'none' && (Object.keys(p.folk).length > 0 || (p.chapterRounds.autumn ?? 0) >= 4) && once(p, 'forgeVisit')) {
      yield scene('forgeVisit');
      yield say(...by('Ylva', 'forgemaster', FORGE_VISIT[p.road]), FORGE_VISIT.uggla);
    }
    yield* folkChoice(p, p.folkHeld);
  }
  if (p.chaptersWon.includes('grove') && !p.blue) yield* blueAmber(p);
  if (p.chapter === 'autumn' && !p.folkHeld && p.road !== 'none' && (p.chapterRounds.autumn ?? 0) >= 2 && p.amberKnown.includes('gold') && once(p, 'lensVisit')) {
    yield scene('lensVisit');
    yield say(...by('Ylva', 'forgemaster', [LENS_VISIT[p.road]]), LENS_VISIT.uggla, ...by('Ylva', 'forgemaster', [LENS_VISIT.she]));
    yield act('refresh');
  }
  if (p.chaptersWon.includes('autumn') && !p.folk.hild) {
    yield* folkChoice(p, 'hild');
    yield scene('fifthBed');
    yield say(...told('mound_empty', FIFTH_BED.look), ...FIFTH_BED.uggla, ...told('frostgate', FIFTH_BED.next));
  }
  if (pactDue(p)) {
    yield scene('pact');
    yield say(...PACT.hello.map((text) => ({ who: 'Someone in the bushes', art: 'forgemaster', text })), PACT.worry);
    const road = (yield { t: 'pact' }) as 'iron' | 'natural';
    choosePact(p, road);
    yield act(road === 'iron' ? 'beesLeave' : 'beesStay');
    yield act('refresh');
    yield say(...by(road === 'iron' ? 'Ylva' : 'The Forge-master', 'forgemaster', PACT.after[road]));
  } else if (rebellionFails(p)) {
    markSeen(p, 'rebellionFails');
    yield scene('rebellion');
    yield say(...REBELLION_FAILS);
    yield act('grove');
    return; // enough for one night: the next task waits for tomorrow
  }
  if (p.chapter === 'midwinter') { yield* nightScenes(p); yield act('grove'); return; }
  if (p.chapter === 'earlyWinter' && (yield* winterScenes(p))) return;
  if (!p.chaptersWon.includes(p.chapter)) yield* giveTask(p);
  yield act('grove');
}

export function* giveTask(p: Profile): Script {
  const q = currentQuest(p);
  if (!q || !once(p, 'give:' + q.id) || !q.owlGive) return;
  yield scene('task');
  yield say(q.owlGive);
}

function* folkChoice(p: Profile, id: FolkId): Script {
  const f = folkById(id), art = id + '0';
  yield scene(`folk.${id}`);
  const c = (yield { t: 'choice', id, card: {
    kicker: 'A last summer', title: f.name, art, scale: id === 'hild' ? 0.85 : 1.05, says: unquote(f.plea),
    options: [
      { id: 'rest', label: 'Give it back', sub: id === 'hild' ? 'She can go to bed at last.' : 'The bed is made. The door will close.' },
      { id: 'kept', label: 'Keep it', sub: `${f.spell.name}: ${f.spell.text} Once every Round. ${id === 'hild' ? 'The candle stays lit.' : 'The door will stay open.'}` },
    ],
  } }) as 'rest' | 'kept';
  chooseFolk(p, id, c);
  yield act('refresh');
  // What nobody says out loud is told without a name.
  yield say(...by(f.name, art, c === 'rest' ? f.rest : f.kept, art));
  const reply = c === 'rest' ? f.uggla : f.nervous;
  if (reply) yield say(reply);
  if (c === 'rest') yield act('puff');
}

/** From the Book: you kept a last summer, and think better of it. The profile has been changed already. */
export function* givenBack(id: FolkId): Script {
  const f = folkById(id);
  yield scene('giveBack');
  yield say(...by(f.name, id + '0', f.late, id + '0'), ...(f.uggla ? [f.uggla] : []));
  yield act('grove');
}

function* blueAmber(p: Profile): Script {
  const road = p.road === 'iron' ? 'iron' : 'natural';
  yield scene('blue');
  yield say(...BLUE_AMBER.intro(p.road), ...by('Torkel', 'jarl_free', BLUE_AMBER.jarl));
  const c = (yield { t: 'choice', id: 'blue', card: { kicker: 'The end of Late Summer', title: 'The blue amber', blue: true, says: `Uggla: ${unquote(BLUE_AMBER.uggla)}`, options: BLUE_AMBER.options } }) as 'took' | 'buried';
  chooseBlue(p, c);
  yield act('refresh');
  yield say(BLUE_AMBER.after[c], ...(c === 'buried' ? [BLUE_AMBER.hiding] : []), BLUE_AMBER.leader[road], ...BLUE_AMBER.next);
}

// ── Early Winter ──
/** Uggla tells you that she has been old once before. */
const truthDue = (p: Profile) => !!p.fire && !winterWon(p) && winterRounds(p) - p.fireRound >= 1 && !seen(p, 'truth');

/** One beat at a time. Returns true if that was enough for one night. */
function* winterScenes(p: Profile): Script<boolean> {
  const n = winterRounds(p);
  if (fireDue(p)) {
    const kept = keptAll(p), W = WINTER.fire;
    if (once(p, 'cough')) { yield scene('cough'); yield say(...WINTER.cough(p.road)); }
    yield scene('fire');
    yield say(...WINTER.ask(p.road, kept));
    const voices = (o: { she: string; uggla: string }) => [{ who: 'Ylva', text: o.she }, { who: 'Uggla', text: o.uggla }];
    const c = (yield { t: 'choice', id: 'fire', card: { kicker: W.kicker, title: W.title, art: 'forgemaster', scale: 1.4, says: W.says, options: [
      { id: 'fed', label: W.fed.label, sub: W.fed.sub(kept.length), voices: voices(W.fed) }, { id: 'refused', label: W.refused.label, sub: W.refused.sub(), voices: voices(W.refused) },
    ] } }) as 'fed' | 'refused';
    chooseFire(p, c);
    yield act('refresh');
    if (c === 'fed') yield say(...kept.flatMap((id) => WINTER.burns[id]), ...(kept.length ? [] : WINTER.branch), ...WINTER.afterFed);
    else yield say(...WINTER.afterRefused);
    yield act('grove');
    if (!winterWon(p)) return true;
  }
  if (winterWon(p)) {
    if (seen(p, 'mother')) return false;
    yield scene('thawed');
    yield say(...WINTER.thawed(p.fire));
    yield scene('mother');
    yield act('mother');
    yield say(...WINTER.mother);
    yield act('stopSnow');
    markSeen(p, 'mother');
    yield scene('stopped');
    yield say(...WINTER.stopped);
    yield act('refresh');
    yield say(...WINTER.next);
    yield act('startSnow'); yield act('showGrove'); yield act('grove');
    return true;
  }
  if (n >= 1 && once(p, 'names')) { yield scene('names'); yield say(...WINTER.names); return false; }
  if (n >= 1 && p.fell && once(p, 'voice')) { yield scene('voice'); yield say(...WINTER.voice(nth(deed(p, 'falls')))); yield act('grove'); return true; }
  if (truthDue(p) && once(p, 'truth')) { yield scene('truth'); yield say(...WINTER.truth(deed(p, 'falls'))); yield act('grove'); return true; }
  // He is not the only one who talks to you in the evenings: two gifts, what the fire has turned into, the third gift, Torkel, and then he asks once more.
  const g = giftDue(p), asked = p.giftAsked.length;
  if (p.fire && n - p.fireRound >= 2 && (asked >= 2 || !g) && once(p, 'later')) { yield scene('later'); yield say(...WINTER.later[p.fire]); yield act('grove'); return true; }
  if (asked >= 3 && !p.gifts.length && once(p, 'torkel')) { yield scene('torkel'); yield say(...WINTER.torkel.refused); yield act('grove'); return true; }
  if (g) { yield* gift(p, g); return true; }
  return false;
}

/** The Winter King offers something small, and real. */
function* gift(p: Profile, id: GiftId): Script {
  const g = WINTER.gifts[id], again = p.giftAsked.includes(id);
  yield scene(again ? 'again' : `gift.${id}`);
  yield act('stopSnow');
  yield say(...(again ? WINTER.giftAgain : g.offer(p.fire)));
  const c = yield { t: 'choice', id: again ? 'again' : id, card: { kicker: 'A gift', title: g.name, art: 'voice', scale: 1.25, says: WINTER.giftSays, options: [
    { id: 'yes', label: 'Take it', sub: g.text }, { id: 'no', label: 'No', sub: 'You manage without it.' },
  ] } };
  answerGift(p, id, c === 'yes');
  yield act('refresh');
  yield say(...(c === 'yes' ? [WINTER.giftYes[Math.min(p.gifts.length, WINTER.giftYes.length) - 1]] : [WINTER.giftNo[again ? 3 : Math.min(2, p.giftAsked.length - p.gifts.length - 1)]]));
  yield act('startSnow'); yield act('showGrove');
  if (c === 'yes') {
    yield say(...g.noticed);
    if (once(p, 'torkel')) { yield scene('torkel'); yield say(...WINTER.torkel.took); }
    else if (Object.values(p.folk).includes('rest') && once(p, 'stirs')) yield say(...WINTER.stirs);
  } else if (once(p, 'giftNo')) yield say(...WINTER.giftNoAfter);
  yield act('grove');
}

// ── Midwinter ──
/** What you found in the fog, told one memory at a time; then a talk; and when you know all of it, his hand. */
function* nightScenes(p: Profile): Script {
  const first = [0, 1, 2, 3, 4].find((k) => k < p.memories && !seen(p, `told:${k + 1}`));
  if (first !== undefined) for (let k = first; k < p.memories; k++) {
    if (k === p.foundOwn) { yield scene('rest'); yield say(...NIGHT.rest); } // the ones you did not find, he tells you himself
    markSeen(p, `told:${k + 1}`);
    yield scene(`memory.${(k + 1) as 1 | 2 | 3 | 4 | 5}`);
    yield act('memorySound');
    yield say(...NIGHT.memories[k]);
    if (NIGHT.afterMemory[k + 1]) yield say(...NIGHT.afterMemory[k + 1]);
  }
  for (let n = talkDue(p); n; n = talkDue(p)) {
    const T = talkNow(p, n);
    yield scene(`talk.${n}`);
    if (!T.by) yield act('stopSnow'); // the snow stands still for him, not for Ylva
    yield say(...T.lines);
    const r = T.replies[Number(yield { t: 'ask', id: 'talk' + n, ask: T.ask, replies: T.replies.map((x) => x.say) })];
    p.talks.push(r.is); markSeen(p, `talk:${n}`);
    yield say(...r.then);
    yield act('startSnow');
  }
  if (!offerDue(p)) return;
  // His hand. No card, and no question: your light goes, or you pull it back.
  const was = temper(p);
  yield scene('hand');
  const side = yield { t: 'hand', temper: was };
  p.stance = side === 'hand' ? 'turned' : 'stand'; p.tries = 0; noFlowers(p);
  yield act('showGrove'); yield act('marks');
  if (side === 'home') { yield scene('stand'); yield say(...turnedRound(was), ...NIGHT.stand({ fed: p.fire === 'fed', iron: p.road === 'iron' })); }
  else { yield scene('turned'); yield say(...tookIt(was), ...NIGHT.turned.slice(0, 2)); yield act('refresh'); yield act('puff'); yield say(...NIGHT.turned.slice(2)); }
  yield act('refresh');
}
/** One talk after each of the first nights, and the last one when you know all of it. Who he mentions depends on what you did with them. */
function talkNow(p: Profile, n: 1 | 2 | 3): Talk {
  const was = (w: string) => (Object.keys(p.folk) as FolkId[]).filter((id) => p.folk[id] === w), one = (ids: FolkId[]) => (ids.length ? folkById(ids[(p.rounds + n) % ids.length]).name : undefined);
  return talkFor(n, { temper: temper(p), kept: one(was('kept')), rest: one(was('rest')), burnt: one(was('burnt')), gifts: p.gifts.length, fed: p.fire === 'fed', stone: p.blue === 'took', blamed: p.fire === 'fed' && p.giftAsked.includes('night') });
}
/** What is said while he holds out his hand, and how hard it is to hear. */
export const handLines = (t: Temper) => HAND[t];

/** The last fight is won. What is left is not a fight. */
export function* finale(p: Profile): Script {
  const id = p.finale as EndingId, f = Object.values(p.folk), n = (k: string) => f.filter((v) => v === k).length;
  let honest = false;
  if (id === 'spring') {
    yield scene('broken'); yield act('showGrove'); yield act('marks');
    yield say(...NIGHT.broken);
    yield scene('goodbye');
    honest = (yield { t: 'goodbye', free: NIGHT.free, ...NIGHT.goodbye({ n: deed(p, 'falls'), rest: n('rest'), burnt: n('burnt'), gifts: p.gifts.length, iron: p.road === 'iron' }) }) === '1';
  }
  yield scene(`ending.${id}`);
  yield { t: 'ending', id, lines: endingLines(id, { fed: p.fire === 'fed', iron: p.road === 'iron', rest: n('rest'), kept: n('kept'), burnt: n('burnt'), gifts: p.gifts.length, cuts: p.cuts, stone: p.blue === 'took', honest }) };
  tellEnding(p);
}

// ── After a Round ──
/** What is said on the Tree screen straight after a Round, before the evening. Worked out when the Round ends (and marked as said then);
 *  `quiet`: nothing important, so the result screen offers to go straight on. */
export function afterRound(p: Profile, sum: RoundSummary, stats: RoundStats): { scene: SceneId; beat: Beat | null; quiet: boolean } {
  // What Uggla needs to say: never more than three lines at a time. What does not fit is in her Book, or waits for next time.
  const lines: { text: string; weight: number; key?: string }[] = [];
  const add = (weight: number, text: string, key?: string) => { if (text && !(key && seen(p, key))) lines.push({ text, weight, key }); };
  if (p.rounds === 1) for (const t of STORY.afterFirst) add(9, t);
  if (p.rounds === 2) for (const t of STORY.jarlShouts) add(6, t);
  // Frostbite: she sees what it does to you.
  const used = stats.lasting.frost ?? 0;
  for (const n of [1, 4, 10]) if (p.frostUses >= n && p.frostUses - used < n) add(10, STORY.paler[n]);
  for (const q of sum.questsDone) add(8, q.owlDone);
  if (stats.helped.length) add(9, STORY.helped, 'said:helped');
  if (stats.astray) add(7, STORY.warmTip, 'said:warm');
  if (stats.angryMet) add(5, STORY.angry, 'said:angry');
  if (p.rounds >= 3 && p.road === 'none') add(5, STORY.beeArrives, 'bee');
  if (p.road === 'natural' && (p.skills.hedgehogs ?? 0) > 0 && !p.skills.fox && deed(p, 'foreman') >= 4) add(7.5, STORY.fox, 'said:fox');
  if (p.rounds >= 6 && p.chapter === 'grove' && !sum.chapterWon) add(6.5, STORY.flake, 'said:flake');
  // A new kind of Amber is explained after the Round, when there is time to read (not the first: Uggla's task does that).
  for (const k of sum.newAmber) if (k !== 'gold') add(4, STORY.amberLearn(AMBER[k].name, AMBER[k].text.replace(/^[A-Z][a-z]+ amber: /, '')));
  if (sum.campGrew) add(4, STORY.campGrew[campLevel(p.logsAway)] ?? '');
  if (sum.banked) add(3, STORY.banked, 'banked');
  for (const l of sum.logs) if (l.page) add(2, l.page);
  const next = currentQuest(p);
  // Won: the scenes at the end of the Chapter say what there is to say.
  if (next && !sum.won && !p.folkHeld && !pactDue(p)) add(8.5, next.owlGive, 'give:' + next.id);
  const winter = p.chapter === 'earlyWinter', waitingW = winter && (sum.chapterWon || fireDue(p) || truthDue(p) || !!giftDue(p));
  // A scene is waiting: then only what belongs to the task you have just finished, because it is never said again.
  const done = sum.questsDone.map((q) => q.owlDone), short = waitingW && !sum.chapterWon;
  const three = [...(short ? lines.filter((l) => done.includes(l.text)) : lines)].sort((x, y) => y.weight - x.weight).slice(0, rebellionFails(p) || sum.chapterWon || waitingW ? 1 : winter ? 2 : 3);
  const important = lines.filter((l) => three.includes(l)).map((l) => { if (l.key) markSeen(p, l.key); return l.text; });
  const waiting = !!p.folkHeld || pactDue(p) || rebellionFails(p) || sum.chapterWon, quiet = important.length === 0 && !waiting && !winter;
  const oneOf = (l: Said[]) => ({ scene: 'quiet' as const, beat: { t: 'oneOf', lines: l } as Beat, quiet });
  if (winter && winterWon(p)) return sum.chapterWon ? { scene: 'after', beat: null, quiet } : oneOf(WINTER.asleep);
  if (important.length) return { scene: 'after', beat: say(...important), quiet };
  if (waiting || waitingW) return { scene: 'after', beat: null, quiet };
  if (winter && !sum.won && !sum.newBest) return oneOf(p.fire === 'fed' ? WINTER.lossFed : WINTER.loss[p.fire]);
  return oneOf(sum.newBest ? STORY.better : sum.won ? STORY.won : p.chapter === 'autumn' ? STORY.lossAutumn : STORY.loss);
}

/** The same in Midwinter, where somebody else has to say it. */
export function* afterNight(p: Profile, memories: number, still: boolean): Script {
  if (p.stance === 'turned') { const l = NIGHT.almost[Math.min(p.tries, NIGHT.almost.length) - 1]; if (l) { yield scene('almost'); yield say(...l); } return; }
  if (!still) { yield scene('fell'); yield { t: 'oneOf', lines: NIGHT.fell }; return; }
  if (!memories) { yield scene('nothing'); yield { t: 'oneOf', lines: NIGHT.nothing }; }
  const why = NIGHT.stops(p.fire === 'fed')[(p.chapterRounds.midwinter ?? 1) - 1];
  if (why) { yield scene('still'); yield say(...why); }
}

/** A Chapter for the first time. */
export function* arrive(p: Profile, id: string): Script {
  const lines: Said[] = id === 'midwinter' ? NIGHT.arrive : id === 'earlyWinter' ? WINTER.arrive(p.road) : STORY.arrive[id] ?? [];
  if (!lines.length) return;
  yield scene(`arrive.${id}` as SceneId);
  yield say(...lines);
}
/** You come back to a Chapter you have been in. */
export function* comeBack(p: Profile): Script { if (p.chapter === 'midwinter') yield* nightScenes(p); else yield* giveTask(p); }

/** The very first thing: she calls, and you put your finger on the light. The last thing in the story is to take it away. */
export const WAKING = { call: STORY.wake, touch: STORY.touch, lines: STORY.intro as Said[] };
export type { Stance };
