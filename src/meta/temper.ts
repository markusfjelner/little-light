// Who the Little Light has become. Never shown as a number: you hear it in the talks, and feel it in your finger.
import { folkById } from '../data/deals';
import type { FolkId } from '../data/types';
import type { Profile } from './profile';

/** What you answered the Winter King after a night in the fog. */
export type Answer = 'cold' | 'warm' | 'fire';
/** wintry: you think that he is right. burning: you want it over, whatever it costs. steady: you let go of things. torn: a little of everything. */
export type Temper = 'wintry' | 'burning' | 'steady' | 'torn';

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const folk = (p: Profile, was: string) => (['halvar', 'signe', 'lykt', 'hild'] as FolkId[]).filter((id) => p.folk[id] === was);
const said = (p: Profile, a: Answer) => p.talks.filter((t) => t === a).length;

/** How hard the Winter King's hand pulls: his gifts, the last summers you kept (and made last: Only Once More), Frostbite, and what you have told him. */
export const coldness = (p: Profile) => clamp(0.05 + 0.2 * p.gifts.length + 0.09 * folk(p, 'kept').length + 0.05 * (p.skills.oncemore ?? 0) + 0.01 * Math.min(12, p.frostUses) - 0.05 * folk(p, 'rest').length + 0.08 * said(p, 'cold') - 0.08 * said(p, 'warm'));
/** How hard the fire pulls: the great fire, the summers that burned on it, and everything of yours that sets fire to things. */
export const heat = (p: Profile) => clamp(0.06 + (p.fire === 'fed' ? 0.34 : 0) + 0.04 * folk(p, 'burnt').length + 0.08 * (p.skills.sunfire ?? 0) + 0.07 * (p.skills.wildfire ?? 0) + 0.05 * (p.skills.lens ?? 0) + 0.012 * Math.min(20, p.deeds.sunbeams ?? 0) + 0.08 * said(p, 'fire'));

export function temper(p: Profile): Temper {
  const c = coldness(p), h = heat(p);
  if (c >= 0.4 && c >= h - 0.15) return 'wintry';
  if (h >= 0.5) return 'burning';
  return c <= 0.12 ? 'steady' : 'torn';
}
export const lampsHome = (p: Profile) => folk(p, 'rest');
export const keptBy = (p: Profile) => folk(p, 'kept');

const names = (ids: FolkId[]) => { const n = ids.map((id) => folkById(id).name); return n.length > 1 ? `${n.slice(0, -1).join(', ')} and ${n[n.length - 1]}` : n[0]; };
/** On the last page: what led there, in the order it happened. */
export function ledHere(p: Profile, id: 'spring' | 'summer' | 'winter'): string[] {
  const kept = folk(p, 'kept'), rest = folk(p, 'rest'), burnt = folk(p, 'burnt'), g = p.gifts.length, no = p.giftAsked.length - g, out: string[] = [];
  if (id === 'winter') {
    if (kept.length) out.push(kept.length > 2 ? 'You kept last summers that were not yours.' : `You kept the last summer of ${names(kept)}.`);
    if (g) out.push(g > 1 ? `You took ${g} gifts from the voice in the snow.` : 'You took a gift from the voice in the snow.');
    if (said(p, 'cold')) out.push('You sat with him, and found that you agreed.');
    out.push('He held out his hand, and you went.');
  } else if (id === 'summer') {
    if (p.fire === 'fed') out.push('You fed the great fire.');
    if (burnt.length) out.push(burnt.length > 2 ? 'Everybody\'s last summer burned on it.' : `The last summer of ${names(burnt)} burned on it.`);
    if ((p.skills.wildfire ?? 0) + (p.skills.sunfire ?? 0) > 0) out.push('You let everything catch fire.');
    out.push('When the fire came down through you, it went into the tree.');
  } else {
    if (rest.length) out.push(rest.length > 2 ? 'You let them go to bed, up in the hill.' : `You let ${names(rest)} go to bed.`);
    if (g) out.push('You took what he gave you, and still you turned round.'); else if (no) out.push(no > 1 ? `You said no to the voice in the snow ${no} times.` : 'You said no to the voice in the snow.');
    out.push('You carried the fire out into the snow.', 'And you let go.');
  }
  return out;
}
