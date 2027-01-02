// Headless balance check: a bot plays Late Summer until it wins, goes on to Autumn, and learns
// skills between Rounds. Prints how long the tree stands each Round.
// Run: npx tsx tools/bot.ts [players] [skill 0..1]
//   ROAD=iron|natural   the Pact (default iron)       BLUE=took|buried   the blue Amber (default buried)
//   FIRE=fed|refused   the great fire               GIFTS=yes|no       the Winter King
//   STANCE=stand|turned the last choice (default stand)   LENS=1 let the fire into the tree   ONLY=... Chapters
//   FOLK=rest|kept      the Sleepless (default rest)  V=1  one line per Round   MAX=40  give up after this many Rounds
import { Battle, GATE_POS, LAMP_POS, WORLD, dist } from '../src/sim/battle';
import { chapterById } from '../src/data/chapters';
import { SKILLS } from '../src/data/skills';
import { applyRound, buySkill, canAfford, answerGift, chooseBlue, chooseFire, chooseFolk, choosePact, fireDue, giftDue, compileConfig, currentQuest, level, newProfile, offerDue, pactDue, price, skillState, travel, type Profile } from '../src/meta/profile';

const players = Number(process.argv[2] ?? 6);
const skill = Number(process.argv[3] ?? 0.7);
const { ROAD = 'iron', BLUE = 'buried', FOLK = 'rest', FIRE = 'refused', GIFTS = 'no', STANCE = 'stand', V } = process.env;
const MAX = Number(process.env.MAX ?? 40);

function spend(p: Profile, rand: () => number) {
  for (;;) {
    // Amber and Logs first (they buy nothing else), then the cheapest bud, a little at random like a real player.
    // SAVE=oncemore: save Amber for this bud, and buy nothing else for Amber until it is yours.
    const want = SKILLS.find((s) => s.id === process.env.SAVE && skillState(p, s) === 'available');
    const opts = SKILLS.filter((s) => skillState(p, s) === 'available' && canAfford(p, s) && s.id !== process.env.SKIP && !(want && s !== want && price(p, s).amber))
      .map((s) => ({ s, v: s.currency ? (s.deal ? -2000 : -1000) : price(p, s).rings * (0.7 + 0.6 * rand()) })).sort((a, b) => a.v - b.v);
    if (!opts.length || !buySkill(p, opts[0].s.id)) break;
  }
}

function play(p: Profile, seed: number) {
  let r = seed * 7919 + 13;
  const rand = () => ((r = (r * 16807) % 2147483647) - 1) / 2147483646;
  spend(p, rand);
  const b = new Battle(chapterById(p.chapter), compileConfig(p), { seed, digsSoFar: p.digsTotal, amberKnown: p.amberKnown });
  let think = 0, calm = 0;
  const T = (e: { x: number; y: number }) => dist(e.x, e.y, WORLD.cx, WORLD.cy);
  while (!b.outcome && b.time < 420) {
    if (b.fire) { // carry it out, or let it be (LENS=1)
      const d = T(b.light) || 1; b.held = !process.env.LENS;
      b.setTarget(WORLD.cx + ((b.light.x - WORLD.cx) / d) * 420, WORLD.cy + ((b.light.y - WORLD.cy) / d) * 420); b.update(1 / 30); b.events.length = 0; continue;
    }
    think -= 1 / 30;
    if (think <= 0) {
      think = 0.2 + (1 - skill) * 0.5;
      const foes = b.enemies.filter((e) => !e.fleeing && !e.calm && !e.carrying && !e.amber && !e.shard);
      const threat = [...foes].sort((a, c) => (T(a) - (a.def.thrower ? 130 : 0)) - (T(c) - (c.def.thrower ? 130 : 0)))[0];
      const near = foes.filter((e) => dist(e.x, e.y, b.light.x, b.light.y) < 140).length;
      const crowd = foes.filter((e) => !e.def.boss && T(e) < 150).length;
      const hp = b.tree.hp / b.tree.max, boss = b.boss && !b.boss.dead ? b.boss : null;
      const red = b.digs.find((s) => s.state === 'open' && s.folk), dig = red ?? b.digs.find((s) => s.state === 'open');
      const thief = b.enemies.find((e) => (e.carrying || e.amber || e.shard) && !e.calm && !e.dead && dist(e.x, e.y, GATE_POS.x, GATE_POS.y) > 90);
      const far = threat ? T(threat) : 999;
      // Spells in a crowd, or against the Boss.
      const keep = !level(p, 'hedgehogs'); // the first piece is for the hedgehog
      if (!keep && b.amber.length && ((crowd >= 6 && hp < 0.5) || (boss && boss.state !== 'stagger' && (near >= 5 || boss.state === 'stuck')))) b.castAmber(0);
      // Frostbite is ready again and again. The last summers are not: one at a time, when the tree is in trouble or the Boss is here.
      if (crowd >= 5 || (boss && near >= 3 && b.cfg.stance !== 'turned')) {
        const ready = b.lasting.filter((l) => l.cd <= 0), sum = ready.filter((l) => l.id !== 'frost'), frost = ready.find((l) => l.id === 'frost');
        if (sum.length && b.time > calm && (hp < 0.5 || (boss && hp < 0.85))) { b.castLasting((hp < 0.5 ? sum.find((l) => l.id === 'hild') ?? sum[0] : sum[0]).id); calm = b.time + 6; } else if (frost) b.castLasting('frost');
      }
      const shard = [...b.shards].sort((x, y) => dist(x.x, x.y, b.light.x, b.light.y) - dist(y.x, y.y, b.light.x, b.light.y))[0], mote = b.motes.sort((x, y) => dist(x.x, x.y, b.light.x, b.light.y) - dist(y.x, y.y, b.light.x, b.light.y))[0];
      const go = (e: { x: number; y: number }, j = 0) => b.setTarget(e.x + (rand() - 0.5) * j, e.y + (rand() - 0.5) * j);
      const weak = b.hearths.filter((h) => h.burn < b.cfg.hearth.burn * 0.3).sort((x, y) => dist(x.x, x.y, b.light.x, b.light.y) - dist(y.x, y.y, b.light.x, b.light.y))[0];
      const busy = b.hearths.find((h) => h.burn > 0 && h.burn < b.cfg.hearth.burn * 0.8 && dist(h.x, h.y, b.light.x, b.light.y) < 30);
      const lying = b.fallen[0], wall = foes.find((e) => e.shield > 0), far2 = foes.find((e) => e.def.thrower && e.attacking === 'throw');
      const mem = b.memories[0], king = boss?.def.id === 'king' ? boss : null;
      if (b.cfg.stance === 'turned') {
        b.held = true;
        if (b.amber.length && b.last === null) b.castAmber(0);
        const dig = b.digs.find((d) => d.state === 'open');
        const u = b.units.filter((o) => !['bee', 'engine', 'sapling'].includes(o.kind)).sort((x, y) => dist(x.x, x.y, b.light.x, b.light.y) - dist(y.x, y.y, b.light.x, b.light.y))[0];
        go(b.last !== null ? { x: WORLD.cx, y: WORLD.cy } : b.counter && skill > 0.3 ? b.counter : dig && rand() < 0.9 ? dig : u ?? { x: WORLD.cx, y: WORLD.cy }, b.last !== null ? 0 : 40 * (1 - skill));
      }
      else if (king && king.phase === 0 && king.windT > 0 && dist(king.x, king.y, b.light.x, b.light.y) < 290 && rand() < skill) { const a = Math.atan2(b.light.y - king.y, b.light.x - king.x); go({ x: king.x + Math.cos(a) * 330, y: king.y + Math.sin(a) * 330 }); }
      else if (mem && crowd < 7) go(mem);
      else if (king && king.phase >= 1 && crowd < 8) go(king);
      else if ((busy || weak) && crowd < 5) go((busy ?? weak)!);
      else if (wall && crowd < 5) go(wall);
      else if (lying && crowd < 4) go(lying);
      else if (far2 && crowd < 3) go(far2);
      else if (b.rot >= 2 && crowd < 8) go({ x: WORLD.cx, y: WORLD.cy + 40 });
      else if (shard && crowd < 4) go(shard);
      else if (mote && crowd < 4) go(mote);
      else if (boss && crowd < 4 && ['stuck', 'sing', 'crows'].includes(boss.state)) go(boss);
      else if (b.lamp && crowd < 3) go(LAMP_POS);
      else if (red && crowd < 4) go(red);
      else if (b.drops.length && far > 150) go(b.drops[0]);
      else if (thief && far > 150) go(thief);
      else if (dig && (far > 140 || currentQuest(p)?.id === 'dig1' || (b.cfg.digSure && crowd < 4))) go(dig);
      else if (boss && ['hild', 'vide'].includes(b.boss!.def.id) && crowd < 3) go(boss);
      else if (threat) go(threat, 80 * (1 - skill));
    }
    b.update(1 / 30);
    b.events.length = 0;
  }
  const sum = applyRound(p, b.stats, b.outcome === 'win', b.amber, b.outcome === 'still');
  if (p.chapter === 'earlyWinter' && !p.seen.includes('voice') && p.fell && (p.chapterRounds.earlyWinter ?? 0) >= 5) p.seen.push('voice'); // as in the story: first the fire and the feathers, then his gifts
  if (offerDue(p)) p.stance = STANCE as 'stand';
  if (pactDue(p)) choosePact(p, ROAD as 'iron');
  if (fireDue(p)) chooseFire(p, FIRE as 'fed');
  const g = giftDue(p); if (g) answerGift(p, g, GIFTS === 'yes');
  if (p.folkHeld) chooseFolk(p, p.folkHeld, FOLK as 'rest');
  if (sum.chapterWon && p.chapter === 'grove') chooseBlue(p, BLUE as 'took');
  if (sum.chapterWon && p.chapter === 'autumn') chooseFolk(p, 'hild', FOLK as 'rest');
  return { sum, phase: b.boss ? b.boss.phase + 1 : 0 };
}

const pct = (r: Record<string, number>) => { const t = Object.values(r).reduce((a, b) => a + b, 0) || 1; return Object.entries(r).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${Math.round((100 * v) / t)}%`).join(' '); };
const totals: Record<string, number[]> = { grove: [], autumn: [], earlyWinter: [], midwinter: [] };
const at: Record<string, number[]> = {};
for (let i = 0; i < players; i++) {
  const p = newProfile();
  for (const ch of (process.env.ONLY ?? 'grove,autumn,earlyWinter,midwinter').split(',')) {
    if (ch !== 'grove') travel(p, ch);
    const times: string[] = [];
    let r = 0;
    for (; r < MAX; r++) {
      const had = p.road !== 'none', hog = level(p, 'hedgehogs');
      const { sum, phase } = play(p, 77 * i + r + (ch === 'grove' ? 0 : ch === 'autumn' ? 1000 : ch === 'earlyWinter' ? 2000 : 3000)), s = sum.stats;
      if (!had && p.road !== 'none') (at.pact ??= []).push(r + 1);
      if (!hog && level(p, 'hedgehogs')) (at.hedgehog ??= []).push(r + 1);
      times.push(sum.won ? `WIN@${Math.round(s.time)}` : `${Math.round(s.time)}${phase ? '*' + phase : ''}`);
      if (V && i === 0) console.log(`${ch} r${r + 1} ${sum.won ? 'WIN' : 'loss'} ${Math.round(s.time)}s boss ${phase} | rings+${sum.rings} logs ${s.logsPicked}/${s.logsAway} held ${p.logsHeld} lamps ${s.lamps} | digs ${s.digs}/${s.digsSeen} lost ${s.amberLost} (${Math.round(100 * s.amberLost / Math.max(1, s.amberLost + s.digs))}%) mem ${s.memories}/${s.shown} heavy ${s.heavy} back ${s.amberDropped} away ${s.amberAway} shards ${s.shards}/${s.shardsLost} folk ${s.folkMet ?? '-'}/${s.folkAmber ?? '-'} angry ${s.angryMet ?? '-'} helped ${s.helped.join() || '-'} lit ${s.kindled}/${s.hearthsOut} all ${Math.round(s.allLit)}s warm ${s.warmed} wood ${s.woodGiven} freed ${s.freed}/${s.raised} gifts ${JSON.stringify(s.giftsUsed)} bank ${p.amberBank} rings ${Math.round(p.rings)} | ${pct(s.damageBy)} | tree ${pct(s.treeDamage)} heal ${s.treeHealed} | ${Object.entries(p.skills).map(([k, v]) => k + v).join(' ')}`);
      if (sum.won) break;
    }
    totals[ch].push(r + 1);
    if (i < 4) console.log(`player ${i} ${ch}: ${times.join(' ')}  bank ${p.amberBank} logs ${p.logsHeld} folk ${JSON.stringify(p.folk)}`);
    if (r >= MAX) break;
  }
}
const med = (t: number[]) => [...t].sort((a, b) => a - b)[t.length >> 1];
for (const [ch, t] of Object.entries(totals)) if (t.length) console.log(`${ROAD} ${FOLK} ${BLUE} ${FIRE} gifts:${GIFTS} ${ch}: rounds to win — min ${Math.min(...t)} median ${med(t)} max ${Math.max(...t)}`);
for (const [k, t] of Object.entries(at)) console.log(`${k} after round: median ${med(t)} (${Math.min(...t)}–${Math.max(...t)})`);
