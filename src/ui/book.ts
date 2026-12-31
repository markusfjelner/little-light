// Uggla's Book as an index: Spells, the people you have met, who comes for the tree, and what you have
// learned about one night long ago. It is worked out from the save, so nothing in it can be missed.
import { LOGS, milestoneText } from '../data/logs';
import { AMBER } from '../data/quests';
import { FOLK, LASTING } from '../data/deals';
import { WINTER } from '../data/winter';
import { ENDINGS } from '../data/midwinter';
import { MEMORIES, lastingSpells, level, seen, type Profile } from '../meta/profile';

export interface Page {
  id: string; key: string; // the key changes when the page has something new on it
  section: 'spells' | 'people' | 'enemies' | 'night';
  icon: string; art?: string; title: string; sub: string; text: string[]; count?: string; bar?: number;
}
export const SECTIONS: { id: Page['section']; title: string }[] = [
  { id: 'night', title: 'One night, long ago' }, { id: 'people', title: 'People' }, { id: 'spells', title: 'Spells and amber' }, { id: 'enemies', title: 'Who comes for the tree' },
];
const FORGED = { gold: ['lens', 'Through Ylva\'s lens the beams are wider, and iron does not stop them.'], green: ['barbs', 'With iron thorns in them, the roots hurt whoever they hold.'], white: ['horn', 'Through the horn it lasts longer, and everyone drops what they are carrying.'] } as const;

export function bookPages(p: Profile): Page[] {
  const out: Page[] = [];
  // What you have learned about that night: told by those you gave their summer back to (and by Hild in any case).
  const night = FOLK.filter((f) => p.folk[f.id] === 'rest' || (f.id === 'hild' && p.folk.hild));
  if (night.length) out.push({ id: 'night', key: `page:night:${night.length}`, section: 'night', icon: '☾', title: 'What we know', sub: `${night.length} of 4 have told their part`, text: night.map((f) => f.learned) });
  // People.
  if (p.road !== 'none') {
    out.push({ id: 'forge', key: 'page:forge', section: 'people', icon: '', art: 'forgemaster', title: 'Ylva, the Forge-master', sub: p.fire === 'fed' ? 'Her fire burns on the hill' : p.fire ? 'She cannot forgive it yet' : p.road === 'iron' ? 'Her iron is on our tree' : 'She went up the hill', text: [
      p.road === 'iron' ? 'When her lamp is lit by the camp, hold your light there until it is done. One of her people comes to help.' : 'She tried without us. She has not forgotten.', '"The hammer was my great-great-grandfather’s. He went to work one evening, they say, and nobody knows what became of him."'] });
  }
  if (p.rounds >= 2) out.push({ id: 'jarl', key: `page:jarl:${p.blue ? 1 : 0}`, section: 'people', icon: '', art: p.blue ? 'jarl_free' : 'ironJarl0', title: p.blue ? 'Torkel, once the Iron Jarl' : 'The Iron Jarl', sub: p.blue ? 'He can feel his hands again' : 'He used to say good morning', text: p.blue ? ['Someone gave him a blue stone and promised that the frost would spare his people. All he had to do was cut down one tree.'] : ['When his axe is stuck in the trunk he cannot dodge. That is when to shine on him.'] });
  if (p.visited.includes('earlyWinter')) {
    out.push({ id: 'tova', key: 'page:tova', section: 'people', icon: '', art: 'tova0', title: 'Tova', sub: 'Ylva\'s daughter, and Torkel\'s niece', text: ['She lives under the tree now, with her pillow, and has given all the hedgehogs the same name.', 'She sleeps in her coat. She coughs.'] });
    out.push({ id: 'village', key: 'page:village', section: 'people', icon: '', art: 'villager0', title: 'The village', sub: 'They come for firewood', text: ['Yellow scarves and sleds. They never fight, and neither your light nor your friends can hurt them.', 'Hold your light on one, and they go home warm. Leave them be, and they take a Log from the tree to the hearth that needs it most.'] });
    out.push({ id: 'hearths', key: `page:hearths:${p.fire}`, section: 'spells', icon: '♨', title: 'The hearths', sub: 'They keep the cold away', text: ['Hold your light on a cold hearth until it catches. While it burns, the ground around it is warm: friends heal there, and frozen men thaw.', 'The more hearths burn, the further the cold draws back. On frozen ground friends are slow, and thawed men freeze again. If it reaches the tree, the tree suffers.', p.fire === 'refused' ? 'The tree is a hearth of its own now. It never goes out. And Uggla is awake: when things look bad she screeches, once a round.' : p.fire === 'fed' ? 'The great fire keeps the hearths burning longer. Your light sets fire to things. The village fights beside you.' : ''].filter(Boolean) });
  }
  if (seen(p, 'voice')) out.push({ id: 'king', key: `page:king:${p.gifts.length}`, section: 'people', icon: '', art: 'voice', title: 'A voice in the snow', sub: p.gifts.length ? `You have taken ${p.gifts.length} of his gifts` : 'You have taken nothing from him', text: ['He speaks when the tree has fallen and Uggla is asleep. He is always kind.', ...(p.gifts.length ? ['Your light is paler for every gift. Hearths take longer to catch, and burn out sooner.'] : [])] });
  if (seen(p, 'boss:earlyWinter')) out.push({ id: 'vide', key: `page:vide:${p.chaptersWon.includes('earlyWinter') ? 1 : 0}`, section: 'people', icon: '', art: 'vide0', title: 'Captain Ture Vide', sub: p.chaptersWon.includes('earlyWinter') ? 'Awake, and calling his men by name' : 'He has never lost a man', text: ['He led the night watch. One winter his men were freezing to death, and he begged somebody for help.', 'First, melt the shields of ice. Then, warm the men who fall in the snow, before he raises them. When he puts out the hearths, light them: warmth is the one thing he cannot stand against.'] });
  for (const f of FOLK) {
    const now = p.folk[f.id];
    if (!now && !seen(p, 'met:' + f.id) && !(f.id === 'hild' && seen(p, 'boss:autumn'))) continue;
    out.push({ id: 'folk:' + f.id, key: `page:folk:${f.id}:${now ?? ''}`, section: 'people', icon: '', art: f.id + '0', title: f.name, sub: now === 'rest' ? 'Asleep' : now === 'burnt' ? 'Has forgotten what was lost' : now === 'kept' ? (f.id === 'hild' ? 'Still sitting up' : 'Awake, and wants it back') : 'Cannot sleep', text: [
      f.who, f.move,
      now === 'rest' ? 'Asleep in the hill. You gave the summer back.' : now === 'burnt' ? 'The summer burned on the great fire. Nobody comes to ask for it any more. That is the worst part.' : now === 'kept' ? `You kept it: ${f.spell.name}. ${f.id === 'hild' ? 'She is still sitting up.' : `${f.id === 'signe' ? 'She comes' : 'He comes'} to get it, night after night.`} You can still give it back. Then the Spell goes with it.`
        : f.id === 'hild' ? 'When she sings, she stands still. If there is rot on the trunk, hold your light there and burn it off.' : 'Neither friend nor foe, and nobody can hurt them. The ground over the red glow is frozen. Only your light can open it.',
    ] });
  }
  if (p.memories) out.push({ id: 'memories', key: `page:memories:${p.memories}`, section: 'night', icon: '', art: 'memory', title: 'What she dropped in the fog', sub: `${p.memories} of ${MEMORIES} memories`, text: ['An owl and a light were best friends. He cheated at acorns.', 'She was old, and one autumn she fell off her branch.', 'He held on to the night, so that she would not die. Only one more, he said. She ate a whole breakfast.', 'She asked him to let go. He said no, for a hundred years\' worth of nights.', 'She asked him out to look at the snow, and had the gate closed behind him. Then she planted an acorn.'].slice(0, p.memories) });
  if (p.endings.length) out.push({ id: 'endings', key: `page:endings:${p.endings.length}`, section: 'night', icon: '☼', title: 'How it ends', sub: `${p.endings.length} of 3 Endings`, text: p.endings.map((e) => `${ENDINGS[e].title}. ${ENDINGS[e].short}`) });
  // Spells.
  for (const k of p.amberKnown) {
    const [id, more] = FORGED[k], forged = level(p, id) > 0;
    out.push({ id: 'amber:' + k, key: `page:amber:${k}:${forged ? 1 : 0}`, section: 'spells', icon: `<i class="dot ${k}"></i>`, title: AMBER[k].name, sub: forged ? 'Forged' : 'Amber you dig up', text: [AMBER[k].text, ...(forged ? [more] : [])] });
  }
  for (const id of lastingSpells(p)) out.push({ id: 'last:' + id, key: 'page:last:' + id, section: 'spells', icon: LASTING[id].icon, title: LASTING[id].name, sub: id === 'frost' ? 'The blue amber' : 'A last summer you kept', text: [LASTING[id].text, id === 'frost' ? 'Ready again after a while. Your light pales a little each time.' : 'Once every Round.'] });
  for (const g of p.gifts) out.push({ id: 'gift:' + g, key: 'page:gift:' + g, section: 'spells', icon: WINTER.gifts[g].icon, title: WINTER.gifts[g].name, sub: 'A gift from the snow', text: [WINTER.gifts[g].text] });
  if (p.visited.includes('autumn')) out.push({ id: 'shards', key: 'page:shards', section: 'spells', icon: '◈', title: 'Shards', sub: 'Three make one', text: ['If a frost digger gets to the amber first, he runs north with the big piece and three Shards fly off.', 'Rest your light on a Shard to pick it up, one at a time. Three make one amber. Foxes fetch them too.', 'What gets north comes back as a glowing foreman. Three Shards make one of those as well.'] });
  // Who comes for the tree.
  for (const lg of LOGS) {
    const n = p.log[lg.enemy] ?? 0;
    if (!n) continue;
    const next = lg.milestones.find((m) => m.count > n), pages = lg.milestones.filter((m) => m.page && n >= m.count);
    out.push({ id: 'enemy:' + lg.enemy, key: `page:enemy:${lg.enemy}:${pages.length}`, section: 'enemies', icon: '', art: lg.enemy + '0', title: lg.name, sub: `${n} driven off`,
      count: next ? `${n} / ${next.count}: ${milestoneText(next)}` : `${n} driven off`, bar: next ? n / next.count : undefined, text: [lg.about, ...pages.map((m) => `"${m.page}"`)] });
  }
  return out;
}
