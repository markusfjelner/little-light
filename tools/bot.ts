// Headless balance check: a bot plays chapter I until it wins, travels north, and plays
// chapter II, learning skills between rounds. Prints how long the tree stands each round.
// Run: npx tsx tools/bot.ts [players] [skill 0..1]
import { Battle, WORLD, dist } from '../src/sim/battle';
import { chapterById } from '../src/data/chapters';
import { SKILLS } from '../src/data/skills';
import { answerDeal, applyRound, canAfford, buySkill, chooseAutumnEnding, chooseGroveEnding, dueDeal, compileConfig, currentQuest, level, newProfile, skillState, travel, type Profile } from '../src/meta/profile';

const players = Number(process.argv[2] ?? 6);
const skill = Number(process.argv[3] ?? 0.7);

function spend(p: Profile) {
  for (;;) {
    const opts = SKILLS.filter((s) => skillState(p, s) === 'available' && canAfford(p, s))
      .sort((a, b) => (a.currency ? -1000 : a.cost(level(p, a.id) + 1)) - (b.currency ? -1000 : b.cost(level(p, b.id) + 1)));
    if (!opts.length || !buySkill(p, opts[0].id)) break;
  }
}

/** LAZY=1: a player who never chases Carriers or picks up Logs, so the camp grows. */
const LAZY = !!process.env.LAZY;

function play(p: Profile, seed: number) {
  spend(p);
  const b = new Battle(chapterById(p.chapter), compileConfig(p), { seed, digsSoFar: p.digsTotal, amberKnown: p.amberKnown });
  let think = 0;
  const moves: Record<string, number> = {};
  while (!b.outcome && b.time < 400) {
    think -= 1 / 30;
    if (think <= 0) {
      think = 0.2 + (1 - skill) * 0.5;
      const threat = b.enemies.filter((e) => !e.fleeing && !e.carrying && !(e.def.cls === 'helmet' && !b.cfg.light.pierce))
        .sort((a, c) => (dist(a.x, a.y, WORLD.cx, WORLD.cy) - (a.def.thrower ? 200 : 0)) - (dist(c.x, c.y, WORLD.cx, WORLD.cy) - (c.def.thrower ? 200 : 0)))[0];
      const dig = b.digs.find((s) => s.state === 'open');
      const carrier = b.enemies.find((e) => (e.carrying || e.amber) && !e.dead);
      const near = b.enemies.filter((e) => !e.fleeing && dist(e.x, e.y, b.light.x, b.light.y) < 140).length;
      if (b.amber.length && ((near >= 6 && b.tree.hp < b.tree.max * 0.35) || (b.boss && b.boss.state !== 'stagger' && (near >= 6 || b.boss.state === 'stuck' || b.boss.state === 'crows')))) b.castAmber(0);
      const crowd = b.enemies.filter((e) => !e.fleeing && !e.def.boss && dist(e.x, e.y, WORLD.cx, WORLD.cy) < 140).length;
      if (b.boss && b.boss.state !== 'stagger' && crowd < 4 && (b.boss.state === 'stuck' || b.boss.state === 'crows' || b.boss.def.id === 'rimeHag')) b.setTarget(b.boss.x, b.boss.y);
      else if (!LAZY && b.drops.length && (!threat || dist(threat.x, threat.y, WORLD.cx, WORLD.cy) > 170)) b.setTarget(b.drops[0].x, b.drops[0].y);
      else if (!LAZY && carrier && (!threat || dist(threat.x, threat.y, WORLD.cx, WORLD.cy) > 170)) b.setTarget(carrier.x, carrier.y);
      else if (dig && (!threat || dist(threat.x, threat.y, WORLD.cx, WORLD.cy) > 150 || currentQuest(p)?.id === 'dig1')) b.setTarget(dig.x, dig.y);
      else if (threat) b.setTarget(threat.x + (Math.random() - 0.5) * 80 * (1 - skill), threat.y + (Math.random() - 0.5) * 80 * (1 - skill));
    }
    b.update(1 / 30);
    for (const ev of b.events) if (ev.t === 'move') moves[ev.move] = (moves[ev.move] ?? 0) + 1;
    b.events.length = 0;
  }
  if (process.env.DIAG && b.boss && b.outcome === 'loss') console.log(`  ${p.chapter} lost at ${Math.round(b.time)}s boss phase ${b.boss.phase + 1} hp ${Math.round(b.boss.hp)} moves ${JSON.stringify(moves)} tree ${JSON.stringify(Object.fromEntries(Object.entries(b.stats.treeDamage).map(([k, v]) => [k, Math.round(v)])))} units ${b.units.length}`);
  const sum = applyRound(p, b.stats, b.outcome === 'win', b.amber);
  // Deals: DEALS=0 says no to all of them. ENDING=drive|forge|jarl picks how Chapter I ends (default forge).
  if (p.chapter === 'grove' && sum.won && !p.endings.grove) chooseGroveEnding(p, (process.env.ENDING ?? 'forge') as 'forge');
  if (p.chapter === 'autumn' && sum.won && !p.endings.autumn) chooseAutumnEnding(p, 'turn');
  const d = dueDeal(p);
  if (d) answerDeal(p, d.id, process.env.DEALS !== '0');
  return sum;
}

const totals: Record<string, number[]> = { grove: [], autumn: [] };
for (let i = 0; i < players; i++) {
  const p = newProfile();
  for (const ch of ['grove', 'autumn']) {
    if (ch !== 'grove') travel(p, ch);
    const times: string[] = [];
    let r = 0;
    for (; r < 40; r++) {
      const s = play(p, 77 * i + r + (ch === 'grove' ? 0 : 1000));
      times.push(s.won ? 'WIN' : `${Math.round(s.stats.time)}s`);
      if (i === 0) {
        const tot = Object.values(s.stats.damageBy).reduce((a, b) => a + b, 0) || 1;
        console.log(`${ch} r${r + 1} ${s.won ? 'WIN' : Math.round(s.stats.time) + 's'} amber ${s.stats.amberDropped}/${s.stats.amberAway} risen ${s.stats.risenUp} rings+${s.rings} logs ${s.stats.logsPicked}/${s.stats.logsAway} held ${p.logsHeld} camp ${p.logsAway} iron ${p.skills.ironBand ?? 0}/${p.skills.tap ?? 0}/${p.skills.spikes ?? 0} bank ${p.amberBank} digs ${s.stats.digs}/${s.stats.digsSeen} cast ${JSON.stringify(s.stats.amberCast)} dmg ${Object.entries(s.stats.damageBy).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${Math.round((100 * v) / tot)}%`).join(' ')} tree ${JSON.stringify(Object.fromEntries(Object.entries(s.stats.treeDamage).map(([k, v]) => [k, Math.round(v)])))}`);
      }
      if (s.won) break;
    }
    totals[ch].push(r + 1);
    console.log(`player ${i} ${ch}: ${times.join(' ')}  bank ${p.amberBank} amberSkills ${SKILLS.filter((k) => k.currency && level(p, k.id)).map((k) => k.id + level(p, k.id)).join(',')}`);
  }
}
for (const [ch, t] of Object.entries(totals)) { t.sort((a, b) => a - b); console.log(`${ch}: rounds to win — min ${t[0]} median ${t[t.length >> 1]} max ${t[t.length - 1]}`); }
