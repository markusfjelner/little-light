// Headless balance check: a bot plays chapter I again and again, buying upgrades between
// rounds, and reports how many rounds it takes to beat the Iron Jarl.
// Run: npx tsx tools/bot.ts [players] [skill 0..1]
import { Battle, WORLD, dist } from '../src/sim/battle';
import { CHAPTERS } from '../src/data/chapters';
import { SKILLS } from '../src/data/skills';
import { SHOP } from '../src/data/shop';
import { DISCOVERIES } from '../src/data/quests';
import { applyRound, buySkill, compileConfig, newProfile, nextDiscovery, shopAvailable, skillState, level, type Profile } from '../src/meta/profile';

const players = Number(process.argv[2] ?? 12);
const skill = Number(process.argv[3] ?? 0.7); // 1 = sharp player, 0 = sloppy
const ch = CHAPTERS[0];

const PRIORITY = ['brighter', 'bark', 'moreHedgehogs', 'wider', 'quills', 'kindling', 'burrow', 'elders', 'swift', 'hide',
  'warmHearts', 'badgers', 'bakery', 'owls', 'badgerJaws', 'pulse', 'bramble', 'shrine', 'fireQuills', 'keenEyes', 'diggers', 'wildfire',
  'amberLens', 'amberSap', 'amberCharm', 'smithy'];

function spend(p: Profile) {
  let bought = true;
  while (bought) {
    bought = false;
    // cheapest affordable in priority order (people buy what they can afford)
    const options = PRIORITY.map((id) => SKILLS.find((s) => s.id === id)!)
      .filter((s) => skillState(p, s) === 'available')
      .map((s) => ({ s, c: s.cost(level(p, s.id) + 1) }));
    options.sort((a, b) => (a.c.xp ?? 0) - (b.c.xp ?? 0));
    for (const o of options) if (buySkill(p, o.s.id)) { bought = true; break; }
  }
  const buys: Record<string, number> = {};
  let bread = p.bread;
  for (const id of ['stew', 'salve', 'oil', 'badger', 'hedgehog', 'owl', 'honey', 'hedgehog', 'hedgehog']) {
    const item = SHOP.find((s) => s.id === id)!;
    if (!shopAvailable(p, item)) continue;
    while ((buys[id] ?? 0) < item.max && bread >= item.cost) { buys[id] = (buys[id] ?? 0) + 1; bread -= item.cost; if (item.max === 1) break; }
  }
  return buys;
}

function playRound(p: Profile, seed: number) {
  const buys = spend(p);
  const cfg = compileConfig(p, buys);
  const names: string[] = [];
  const d = nextDiscovery(p); if (d) names.push(DISCOVERIES[d].name);
  const b = new Battle(ch, cfg, seed, names);
  let think = 0;
  const r = Math.random;
  while (!b.outcome && b.time < 600) {
    think -= 1 / 30;
    if (think <= 0) {
      think = 0.25 + (1 - skill) * 0.5;
      const threat = [...b.enemies].sort((a, c) =>
        (dist(a.x, a.y, WORLD.cx, WORLD.cy) - (a.def.boss ? 60 : 0)) - (dist(c.x, c.y, WORLD.cx, WORLD.cy) - (c.def.boss ? 60 : 0)))[0];
      const dig = b.digs.find((s) => s.state === 'open');
      const calm = !threat || dist(threat.x, threat.y, WORLD.cx, WORLD.cy) > 260;
      if (dig && (calm || r() < skill * 0.15)) b.setTarget(dig.x, dig.y);
      else if (threat) b.setTarget(threat.x + (r() - 0.5) * 60 * (1 - skill), threat.y + (r() - 0.5) * 60 * (1 - skill));
    }
    b.update(1 / 30);
    b.events.length = 0;
  }
  return { sum: applyRound(p, b.stats, b.outcome === 'win'), time: b.time };
}

const results: number[] = [];
for (let i = 0; i < players; i++) {
  const p = newProfile();
  const log: string[] = [];
  let round = 0;
  while (round < 40) {
    round++;
    const { sum, time } = playRound(p, 1000 * i + round);
    log.push(`${(sum.stats.progress * 100).toFixed(0)}%`);
    if (i === 0) console.log(`r${round} ${sum.won ? 'WIN ' : 'loss'} t=${time.toFixed(0)}s prog=${(sum.stats.progress * 100).toFixed(0)}% xp+${sum.xp} bread ${sum.bread} amber ${sum.amber} digs ${sum.stats.digs} quests ${sum.questsDone.map((q) => q.name).join(',')} skills=${Object.entries(p.skills).map(([k, v]) => k + v).join(' ')}`);
    if (sum.won) break;
  }
  results.push(round);
  console.log(`player ${i}: ${round} rounds  [${log.join(' ')}]`);
}
results.sort((a, b) => a - b);
console.log('rounds to win — min', results[0], 'median', results[Math.floor(results.length / 2)], 'max', results[results.length - 1]);
