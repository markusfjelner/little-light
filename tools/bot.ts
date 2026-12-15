// Headless balance check: a bot plays chapter I until it wins, travels north, and plays
// chapter II, learning skills between rounds. Prints how long the tree stands each round.
// Run: npx tsx tools/bot.ts [players] [skill 0..1]
import { Battle, WORLD, dist } from '../src/sim/battle';
import { chapterById } from '../src/data/chapters';
import { SKILLS } from '../src/data/skills';
import { applyRound, buySkill, compileConfig, currentQuest, level, newProfile, skillState, travel, type Profile } from '../src/meta/profile';

const players = Number(process.argv[2] ?? 6);
const skill = Number(process.argv[3] ?? 0.7);

function spend(p: Profile) {
  for (;;) {
    const opts = SKILLS.filter((s) => skillState(p, s) === 'available').sort((a, b) => a.cost(level(p, a.id) + 1) - b.cost(level(p, b.id) + 1));
    if (!opts.length || !buySkill(p, opts[0].id)) break;
  }
}

function play(p: Profile, seed: number) {
  spend(p);
  const b = new Battle(chapterById(p.chapter), compileConfig(p), { seed, digsSoFar: p.digsTotal, amberKnown: p.amberKnown });
  let think = 0;
  while (!b.outcome && b.time < 400) {
    think -= 1 / 30;
    if (think <= 0) {
      think = 0.2 + (1 - skill) * 0.5;
      const threat = b.enemies.filter((e) => !e.fleeing && !(e.def.cls === 'helmet' && !b.cfg.light.pierce))
        .sort((a, c) => (dist(a.x, a.y, WORLD.cx, WORLD.cy) - (a.def.thrower ? 200 : 0)) - (dist(c.x, c.y, WORLD.cx, WORLD.cy) - (c.def.thrower ? 200 : 0)))[0];
      const dig = b.digs.find((s) => s.state === 'open');
      const near = b.enemies.filter((e) => !e.fleeing && dist(e.x, e.y, b.light.x, b.light.y) < 140).length;
      if (b.amber.length && (near >= 6 || (b.boss && (b.boss.state === 'stuck' || b.boss.state === 'crows')))) b.castAmber(0);
      const crowd = b.enemies.filter((e) => !e.fleeing && !e.def.boss && dist(e.x, e.y, WORLD.cx, WORLD.cy) < 140).length;
      if (b.boss && b.boss.state !== 'stagger' && crowd < 4 && (b.boss.state === 'stuck' || b.boss.state === 'crows' || b.boss.def.id === 'rimeHag')) b.setTarget(b.boss.x, b.boss.y);
      else if (dig && (!threat || dist(threat.x, threat.y, WORLD.cx, WORLD.cy) > 200 || currentQuest(p)?.id === 'dig1')) b.setTarget(dig.x, dig.y);
      else if (threat) b.setTarget(threat.x + (Math.random() - 0.5) * 80 * (1 - skill), threat.y + (Math.random() - 0.5) * 80 * (1 - skill));
    }
    b.update(1 / 30);
    b.events.length = 0;
  }
  return applyRound(p, b.stats, b.outcome === 'win', b.amber);
}

const totals: Record<string, number[]> = { grove: [], frostmarsh: [] };
for (let i = 0; i < players; i++) {
  const p = newProfile();
  for (const ch of ['grove', 'frostmarsh']) {
    if (ch !== 'grove') travel(p, ch);
    const times: string[] = [];
    let r = 0;
    for (; r < 40; r++) {
      const s = play(p, 77 * i + r + (ch === 'grove' ? 0 : 1000));
      times.push(s.won ? 'WIN' : `${Math.round(s.stats.time)}s`);
      if (i === 0) console.log(`${ch} r${r + 1} ${s.won ? 'WIN' : Math.round(s.stats.time) + 's'} rings+${s.rings} kills ${JSON.stringify(s.stats.kills)} dmg ${JSON.stringify(Object.fromEntries(Object.entries(s.stats.damageBy).map(([k, v]) => [k, Math.round(v)])))}`);
      if (s.won) break;
    }
    totals[ch].push(r + 1);
    console.log(`player ${i} ${ch}: ${times.join(' ')}`);
  }
}
for (const [ch, t] of Object.entries(totals)) { t.sort((a, b) => a - b); console.log(`${ch}: rounds to win — min ${t[0]} median ${t[t.length >> 1]} max ${t[t.length - 1]}`); }
