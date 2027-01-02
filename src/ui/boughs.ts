// How the buds are arranged: a few boughs, and on each of them what grows from what. Plus the heart, which remembers what you have decided.
import type { SkillDef } from '../data/skills';
import { folkById } from '../data/deals';
import type { FolkId } from '../data/types';
import type { Profile } from '../meta/profile';

export type BoughId = 'light' | 'friends' | 'cold' | 'trunk' | 'roots' | 'heart' | 'frost';
export interface Bough { id: BoughId; name: string; says: string; at: [number, number]; down?: boolean }

/** `at` is where it sits on the tree (world coordinates), `says` what Uggla would tell you about it. */
export const BOUGHS: Bough[] = [
  { id: 'light', name: 'Your light', says: 'What your own light can do.', at: [196, 440] },
  { id: 'cold', name: 'Warmth', says: 'What keeps us all going in the cold.', at: [360, 300] },
  { id: 'friends', name: 'Friends', says: 'Those who live here with us.', at: [524, 440] },
  { id: 'heart', name: 'The heart', says: 'What you have decided. The tree remembers it.', at: [360, 520] },
  { id: 'trunk', name: 'The trunk', says: 'What you can build with Logs.', at: [186, 676] },
  { id: 'roots', name: 'The roots', says: 'What holds the tree up, down in the dark.', at: [360, 868], down: true },
  { id: 'frost', name: 'Frost Flowers', says: 'He leaves one for you every night. Choose.', at: [360, 470] },
];
export const boughById = (id: BoughId) => BOUGHS.find((b) => b.id === id)!;
export const boughOf = (s: SkillDef): BoughId => (s.turned ? 'frost' : s.deal || s.fire ? 'heart' : s.branch === 'winter' ? 'cold' : s.branch === 'iron' || s.branch === 'wood' ? 'trunk' : s.branch);

/** Column (0–3) and row (0 = where the bough begins) of every bud. */
export const AT: Record<string, [number, number]> = {
  brighter: [1.5, 0], quick: [0.6, 1], wider: [2.4, 1], gather: [0.5, 2], swift: [1.75, 2], pull: [3, 2], steady: [0, 3], mirror: [1, 3], trail: [2.2, 3], mirrordig: [1, 4], loop: [2.2, 4],
  hedgehogs: [1, 0], family: [0, 1], quills: [1, 1], burrow: [0, 2], stout: [1, 2], busy: [0, 3], roll: [1, 3],
  wake: [2, 1], fox: [3, 1], hive: [2.5, 2.1], swarm: [2.5, 3.1], honey: [2, 4.1], queen: [3, 4.1], helmets: [2.2, 1], dent: [2.2, 2],
  warmth: [0, 0], coats: [0, 1], kindling: [1, 0], embers: [1, 1], wide: [2, 1], axeGuard: [2, 0], hearth3: [3, 0], woodpile: [3, 1], lantern: [1.5, 0], recall: [1.5, 1],
  ironBand: [1.5, 0], rebelcamp: [0, 1], lens: [1, 1], barbs: [2, 1], horn: [3, 1], hammers: [0, 2], shift: [1, 2], engine: [0, 3],
  oldwood: [1.5, 0], grasp: [0.5, 1], saplings: [2.5, 1],
  roots: [1.5, 0], regrow: [0, 1], bramble: [1, 1], keen: [2, 1], fastdig: [3, 1],
  moresnow: [0.5, 0], coldhands: [2.5, 0], longnight: [1.5, 1],
};
/** What Ylva forges for you hangs higher up on the natural road. */
export const placeOf = (id: string, p: Profile): [number, number] => (p.road !== 'iron' && ['lens', 'barbs', 'horn'].includes(id) ? [{ lens: 0.3, barbs: 1.5, horn: 2.7 }[id]!, 2] : AT[id] ?? [1.5, 0]);

/** What you have decided so far, in the order it happened: somebody's picture, one sentence, and the buds that grew from it. */
export interface Decision { id: string; art: string; text: string; buds: string[]; bough?: BoughId; after?: string } // after: what came of it, if it was not a bud
const and = (l: string[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`);
export function decisions(p: Profile): Decision[] {
  const out: Decision[] = [], who = (c: string) => (Object.keys(p.folk) as FolkId[]).filter((id) => p.folk[id] === c).map((id) => folkById(id).name);
  if (p.road !== 'none') out.push({ id: 'road', art: 'forgemaster', bough: 'trunk', buds: [], text: p.road === 'iron' ? 'You let Ylva put iron on the tree.' : 'You said no to Ylva’s iron.' });
  if (p.blue) out.push({ id: 'blue', art: 'blue', buds: p.blue === 'took' ? ['rime'] : [], after: p.blue === 'buried' ? 'Uggla shows you where she used to hide things.' : undefined, text: p.blue === 'took' ? 'You kept the blue stone.' : 'You buried the blue stone under the roots.' });
  const kept = who('kept'), rest = who('rest'), burnt = who('burnt');
  if (rest.length) out.push({ id: 'rest', art: 'hild0', buds: ['putdown', 'hersong', 'lampleft', 'table'].filter((id, i) => p.folk[(['halvar', 'signe', 'lykt', 'hild'] as FolkId[])[i]] === 'rest'), text: `You gave ${and(rest)} their summer back.`.replace(/^You gave ([^,]+?) their summer/, (m, n: string) => (n.includes(' and ') ? m : `You gave ${n} ${n === 'Signe' || n.includes('Hild') ? 'her' : 'his'} summer`)) });
  if (kept.length) out.push({ id: 'kept', art: 'hild0', buds: ['oncemore'], text: `You kept the last summer of ${and(kept)}.` });
  if (p.fire) out.push({ id: 'fire', art: 'tova0', buds: p.fire === 'fed' ? ['sunfire', 'wildfire'] : ['heartwood', 'shelter'], text: p.fire === 'fed' ? `You fed the great fire${burnt.length ? `, and the last summer of ${and(burnt)} burned on it` : ''}.` : 'You kept the tree whole, and let the great fire go out.' });
  if (p.gifts.length) out.push({ id: 'gifts', art: 'king0', buds: ['pale'], text: `You took ${['', 'a gift', 'two gifts', 'three gifts'][p.gifts.length]} from the Winter King.` });
  else if (p.giftAsked.length) out.push({ id: 'gifts', art: 'king0', buds: ['nicewarm'], text: p.giftAsked.length > 1 ? 'You have said no to the Winter King, every time.' : 'You said no to the Winter King.' });
  if (p.stance === 'stand') out.push({ id: 'hand', art: 'jarl_free', buds: [], text: 'You let go of his hand. Torkel stands by the tree tonight.' });
  return out;
}
