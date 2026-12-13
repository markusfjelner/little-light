// Headless balance check: a bot plays chapter I round after round, learning skills
// between rounds, and prints how long the tree stands each time.
// Run: npx tsx tools/bot.ts [players] [skill 0..1]
import { Battle, WORLD, dist } from '../src/sim/battle';
import { CHAPTERS } from '../src/data/chapters';
import { SKILLS } from '../src/data/skills';
import {
  applyRound, buySkill, compileConfig, currentQuest, level, newProfile, shopItems, skillState, type Profile,
} from '../src/meta/profile';

const players = Number(process.argv[2] ?? 8);
const skill = Number(process.argv[3] ?? 0.7);
const ch = CHAPTERS[0];

function spend(p: Profile) {
  for (;;) {
    const opts = SKILLS.filter((s) => skillState(p, s) === 'available').sort((a, b) => a.cost(level(p, a.id) + 1) - b.cost(level(p, b.id) + 1));
    if (!opts.length || !buySkill(p, opts[0].id)) break;
  }
  const buys: Record<string, number> = {};
  let left = p.offerings;
  for (const it of shopItems(p)) while ((buys[it.id] ?? 0) < it.max && left >= it.cost) { buys[it.id] = (buys[it.id] ?? 0) + 1; left -= it.cost; }
  return buys;
}

function play(p: Profile, seed: number) {
  const b = new Battle(ch, compileConfig(p, spend(p)), seed);
  let think = 0;
  while (!b.outcome && b.time < 400) {
    think -= 1 / 30;
    if (think <= 0) {
      think = 0.2 + (1 - skill) * 0.5;
      const threat = [...b.enemies].filter((e) => !e.fleeing)
        .sort((a, c) => dist(a.x, a.y, WORLD.cx, WORLD.cy) - dist(c.x, c.y, WORLD.cx, WORLD.cy))[0];
      const dig = b.digs.find((s) => s.state === 'open');
      if (dig && (!threat || dist(threat.x, threat.y, WORLD.cx, WORLD.cy) > 200 || currentQuest(p)?.id === 'dig1')) b.setTarget(dig.x, dig.y);
      else if (threat) b.setTarget(threat.x + (Math.random() - 0.5) * 80 * (1 - skill), threat.y + (Math.random() - 0.5) * 80 * (1 - skill));
    }
    b.update(1 / 30);
    b.events.length = 0;
  }
  return applyRound(p, b.stats, b.outcome === 'win');
}

const totals: number[] = [];
for (let i = 0; i < players; i++) {
  const p = newProfile();
  const times: string[] = [];
  let r = 0;
  for (; r < 40; r++) {
    const s = play(p, 77 * i + r);
    times.push(s.won ? 'WIN' : `${Math.round(s.stats.time)}s`);
    if (i === 0) console.log(`r${r + 1} ${s.won ? 'WIN' : Math.round(s.stats.time) + 's'} rings+${s.rings} off ${s.offerings} quest ${s.questDone?.id ?? '-'} kills ${JSON.stringify(s.stats.kills)} skills ${Object.entries(p.skills).map(([k, v]) => k + v).join(' ')}`);
    if (s.won) break;
  }
  totals.push(r + 1);
  console.log(`player ${i}: ${times.join(' ')}`);
}
totals.sort((a, b) => a - b);
console.log('rounds to win — min', totals[0], 'median', totals[totals.length >> 1], 'max', totals[totals.length - 1]);
