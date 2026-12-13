// The battle simulation. Plain TypeScript, no Phaser: the renderer only reads it, and
// tools/bot.ts runs it headless for balancing.
//
// Everything here lives on the ground plane. The renderer squashes the ground's y by
// PERSP to get the storybook 3/4 view, so the light (a circle on the ground) is drawn
// as an ellipse.
import { ENEMIES } from '../data/enemies';
import { DAMAGE_MATRIX, type ChapterDef, type DamageType, type EnemyDef, type RunConfig } from '../data/types';
import type { RoundStats } from '../data/quests';

export const PERSP = 0.72;
export const WORLD = { w: 720, h: 1778, cx: 360, cy: 972, treeR: 46 };
export const BURROW_POS = { x: WORLD.cx - 118, y: WORLD.cy + 70 };

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Enemy {
  id: number; def: EnemyDef; x: number; y: number; hp: number; maxHp: number;
  burnT: number; burnDps: number; attackT: number; attacking: 'tree' | number | null;
  dir: number; flash: number; dead: boolean; fleeing: boolean; curve: number; walk: number;
  touchT: number; evadeCd: number; dashT: number; dashX: number; dashY: number; summonT: number; phase2: boolean;
}
export interface Unit {
  id: number; x: number; y: number; hp: number; maxHp: number; target: number | null; attackT: number;
  dir: number; flash: number; dead: boolean; fromBurrow: boolean; spot: number; walk: number; warm: boolean;
}
export interface DigSpot { id: number; x: number; y: number; progress: number; appearAt: number; expireAt: number; state: 'waiting' | 'open' | 'done' | 'gone' }

export type BattleEvent =
  | { t: 'hit'; x: number; y: number; type: DamageType; big?: boolean }
  | { t: 'die'; x: number; y: number; enemy: string; boss: boolean }
  | { t: 'tick'; pulse: boolean }
  | { t: 'firstOf'; enemy: string }
  | { t: 'unitSpawn'; x: number; y: number }
  | { t: 'unitDie'; x: number; y: number }
  | { t: 'treeHit'; boss: boolean }
  | { t: 'dig'; x: number; y: number }
  | { t: 'evade'; x: number; y: number }
  | { t: 'ignite'; x: number; y: number }
  | { t: 'bossSpawn' }
  | { t: 'bossBeaten' };

export class Battle {
  time = 0;
  readonly rand: () => number;
  tree: { hp: number; max: number };
  light: { x: number; y: number; tx: number; ty: number; tickT: number; ticks: number; pulse: number };
  enemies: Enemy[] = [];
  units: Unit[] = [];
  digs: DigSpot[] = [];
  events: BattleEvent[] = [];
  outcome: null | 'win' | 'loss' = null;
  boss: Enemy | null = null;
  stats: RoundStats = { time: 0, kills: {}, killsBy: {}, burned: 0, digs: 0, rings: 0, reachedBoss: false, bossKilled: false };
  private nextId = 1;
  private openerIdx = 0;
  private streamAcc: number[];
  private seenTypes = new Set<string>();
  private burrowT = 4;
  private winT = 0;

  constructor(readonly chapter: ChapterDef, readonly cfg: RunConfig, seed = Date.now()) {
    this.rand = rng(seed);
    this.tree = { hp: cfg.tree.maxHp, max: cfg.tree.maxHp };
    this.light = { x: WORLD.cx, y: WORLD.cy - 260, tx: WORLD.cx, ty: WORLD.cy - 260, tickT: 0, ticks: 0, pulse: 0 };
    this.streamAcc = chapter.streams.map(() => 0);
    for (let i = 0; i < cfg.hedgehog.start; i++) this.spawnHedgehog(WORLD.cx + (i - cfg.hedgehog.start / 2) * 30, WORLD.cy + 70, false);
    for (let i = 0; i < cfg.digSpots; i++) {
      const a = this.rand() * Math.PI * 2, r = 290 + this.rand() * 120;
      const appearAt = 5 + this.rand() * 6;
      this.digs.push({
        id: this.nextId++, x: clamp(WORLD.cx + Math.cos(a) * r, 80, WORLD.w - 80), y: clamp(WORLD.cy + Math.sin(a) * r, 330, WORLD.h - 160),
        progress: 0, appearAt, expireAt: appearAt + 40, state: 'waiting',
      });
    }
  }

  setTarget(x: number, y: number) {
    this.light.tx = clamp(x, 0, WORLD.w);
    this.light.ty = clamp(y, 0, WORLD.h);
  }

  update(dt: number) {
    if (this.outcome) return;
    dt = Math.min(dt, 0.05);
    this.time += dt;
    this.spawn(dt);
    this.moveLight(dt);
    this.tickLight(dt);
    this.updateUnits(dt);
    this.updateEnemies(dt);
    this.updateDigs(dt);
    this.enemies = this.enemies.filter((e) => !e.dead);
    this.units = this.units.filter((u) => !u.dead);
    if (this.tree.hp <= 0) { this.tree.hp = 0; this.finish('loss'); }
    else if (this.stats.bossKilled && (this.winT += dt) > 2.5) this.finish('win');
  }

  retreat() { if (!this.outcome) this.finish('loss'); }

  private finish(o: 'win' | 'loss') {
    this.outcome = o;
    this.stats.time = Math.round(this.time * 10) / 10;
    this.stats.rings = Math.round(this.stats.rings + this.time * 0.6 + (o === 'win' ? 50 : 0));
  }

  // ── Spawning ──
  private edgePoint() {
    const m = 40, W = WORLD.w, H = WORLD.h;
    const side = this.rand() * (2 * W + 2 * H);
    if (side < W) return { x: side, y: 220 };
    if (side < 2 * W) return { x: side - W, y: H + m };
    if (side < 2 * W + H) return { x: -m, y: Math.max(260, side - 2 * W) };
    return { x: W + m, y: Math.max(260, side - 2 * W - H) };
  }

  spawnEnemy(id: string, x?: number, y?: number) {
    const def = ENEMIES[id];
    const p = x === undefined ? this.edgePoint() : { x, y: y! };
    const e: Enemy = {
      id: this.nextId++, def, x: p.x, y: p.y, hp: def.hp, maxHp: def.hp, burnT: 0, burnDps: 0,
      attackT: def.attackInterval * this.rand(), attacking: null, dir: 1, flash: 0, dead: false, fleeing: false,
      curve: (this.rand() - 0.5) * 0.8, walk: this.rand() * 10,
      touchT: 0, evadeCd: 0, dashT: 0, dashX: 0, dashY: 0, summonT: 6, phase2: false,
    };
    this.enemies.push(e);
    if (!this.seenTypes.has(id)) { this.seenTypes.add(id); this.events.push({ t: 'firstOf', enemy: id }); }
    return e;
  }

  private spawn(dt: number) {
    const ch = this.chapter;
    while (this.openerIdx < ch.openers.length && ch.openers[this.openerIdx] <= this.time) {
      this.openerIdx++;
      this.spawnEnemy('woodcutter');
    }
    const calm = this.boss ? 0.4 : 1;
    ch.streams.forEach((s, i) => {
      if (this.time < s.from || this.stats.bossKilled) return;
      const rate = Math.min(s.max, s.perSecond + s.growth * (this.time - s.from)) * calm;
      this.streamAcc[i] += rate * dt;
      const pack = s.pack ?? 1;
      while (this.streamAcc[i] >= pack) {
        this.streamAcc[i] -= pack;
        const p = this.edgePoint();
        for (let k = 0; k < pack; k++) this.spawnEnemy(s.enemy, p.x + (this.rand() - 0.5) * 60, p.y + (this.rand() - 0.5) * 60);
      }
    });
    if (!this.boss && this.time >= ch.bossAt) {
      this.stats.reachedBoss = true;
      this.boss = this.spawnEnemy(ch.boss, WORLD.cx, 230);
      this.events.push({ t: 'bossSpawn' });
    }
    if (this.cfg.burrow) {
      this.burrowT -= dt;
      if (this.burrowT <= 0) {
        this.burrowT = 12;
        if (this.units.filter((u) => u.fromBurrow).length < 3) this.spawnHedgehog(BURROW_POS.x, BURROW_POS.y, true);
      }
    }
  }

  private spawnHedgehog(x: number, y: number, fromBurrow: boolean) {
    const s = this.cfg.hedgehog;
    this.units.push({
      id: this.nextId++, x, y, hp: s.hp, maxHp: s.hp, target: null, attackT: 0, dir: 1, flash: 0, dead: false,
      fromBurrow, spot: this.rand() * Math.PI * 2, walk: 0, warm: false,
    });
    this.events.push({ t: 'unitSpawn', x, y });
  }

  // ── The light ──
  private moveLight(dt: number) {
    const l = this.light;
    const dx = l.tx - l.x, dy = l.ty - l.y, d = Math.hypot(dx, dy), step = this.cfg.light.speed * dt;
    if (d <= step) { l.x = l.tx; l.y = l.ty; } else { l.x += (dx / d) * step; l.y += (dy / d) * step; }
    l.pulse = Math.max(0, l.pulse - dt * 3);
  }

  private tickLight(dt: number) {
    const l = this.light, c = this.cfg.light;
    if (this.boss && !this.boss.dead) this.bossVsLight(this.boss, dt);
    l.tickT -= dt;
    if (l.tickT > 0) return;
    l.tickT += c.interval;
    l.ticks++;
    const pulse = c.pulseEvery > 0 && l.ticks % c.pulseEvery === 0;
    if (pulse) l.pulse = 1;
    this.events.push({ t: 'tick', pulse });
    for (const e of this.enemies) {
      if (e.dead || e.fleeing || dist(e.x, e.y, l.x, l.y) > c.radius + e.def.radius * 0.5) continue;
      if (c.burnChance > 0 && this.rand() < c.burnChance) this.ignite(e, c.burnDps, 3);
      this.damage(e, c.damage * (pulse ? 3 : 1), 'light', 'light', pulse);
    }
  }

  private bossVsLight(b: Enemy, dt: number) {
    const l = this.light;
    const chopping = b.attacking === 'tree';
    const touching = dist(b.x, b.y, l.x, l.y) < this.cfg.light.radius + b.def.radius * 0.6;
    b.evadeCd -= dt;
    if (touching && !chopping && b.evadeCd <= 0 && b.dashT <= 0) {
      b.touchT += dt;
      if (b.touchT > 0.35) {
        const ax = b.x - l.x, ay = b.y - l.y, al = Math.hypot(ax, ay) || 1;
        const tx = WORLD.cx - b.x, ty = WORLD.cy - b.y, tl = Math.hypot(tx, ty) || 1;
        let dx = (ax / al) * 0.8 + (tx / tl) * 0.35, dy = (ay / al) * 0.8 + (ty / tl) * 0.35;
        const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
        b.dashX = dx; b.dashY = dy; b.dashT = 0.45; b.touchT = 0; b.evadeCd = b.phase2 ? 2 : 2.8;
        this.events.push({ t: 'evade', x: b.x, y: b.y });
      }
    } else if (!touching) b.touchT = Math.max(0, b.touchT - dt);
  }

  // ── Damage ──
  ignite(e: Enemy, dps: number, dur: number) {
    if (e.dead) return;
    if (e.burnT <= 0) { this.stats.burned++; this.events.push({ t: 'ignite', x: e.x, y: e.y }); }
    e.burnT = Math.max(e.burnT, dur);
    e.burnDps = Math.max(e.burnDps, dps);
  }

  damage(e: Enemy, amount: number, type: DamageType, source: string, big = false) {
    if (e.dead) return;
    let m = DAMAGE_MATRIX[type][e.def.cls];
    if (e.def.boss && e.attacking === 'tree') m *= type === 'light' ? 1.6 : 1.3; // he cannot dodge while chopping
    e.hp -= amount * m;
    e.flash = 0.1;
    this.events.push({ t: 'hit', x: e.x, y: e.y, type, big });
    if (e.hp <= 0) this.kill(e, source);
  }

  private kill(e: Enemy, source: string) {
    e.dead = true;
    const s = this.stats;
    s.kills[e.def.id] = (s.kills[e.def.id] ?? 0) + 1;
    s.killsBy[source] = (s.killsBy[source] ?? 0) + 1;
    s.rings += e.def.rings;
    this.events.push({ t: 'die', x: e.x, y: e.y, enemy: e.def.id, boss: !!e.def.boss });
    if (e.burnT > 0 && this.cfg.light.wildfire) {
      for (const o of this.enemies) if (!o.dead && dist(o.x, o.y, e.x, e.y) < 90) this.ignite(o, e.burnDps, 3);
    }
    if (e.def.boss) {
      s.bossKilled = true;
      this.events.push({ t: 'bossBeaten' });
      for (const o of this.enemies) if (!o.dead) { o.fleeing = true; o.burnT = 0; }
    }
  }

  // ── Hedgehogs: their own minds, drawn a little toward the light ──
  private updateUnits(dt: number) {
    const s = this.cfg.hedgehog, l = this.light;
    for (const u of this.units) {
      u.flash = Math.max(0, u.flash - dt);
      u.attackT -= dt;
      u.warm = dist(u.x, u.y, l.x, l.y) < this.cfg.light.radius;
      let tgt = u.target !== null ? this.enemies.find((e) => e.id === u.target && !e.dead && !e.fleeing) : undefined;
      if (!tgt || dist(tgt.x, tgt.y, WORLD.cx, WORLD.cy) > s.guard + 40) {
        tgt = undefined; let best = Infinity;
        for (const e of this.enemies) {
          if (e.dead || e.fleeing || dist(e.x, e.y, WORLD.cx, WORLD.cy) > s.guard) continue;
          // prefer enemies close to the tree, then close to me
          const score = dist(e.x, e.y, u.x, u.y) + dist(e.x, e.y, WORLD.cx, WORLD.cy) * 0.6;
          if (score < best) { best = score; tgt = e; }
        }
        u.target = tgt ? tgt.id : null;
      }
      if (tgt) {
        const reach = s.radius + tgt.def.radius + 4;
        if (dist(tgt.x, tgt.y, u.x, u.y) > reach) this.step(u, tgt.x, tgt.y, s.speed, dt);
        else {
          u.dir = tgt.x >= u.x ? 1 : -1;
          if (u.attackT <= 0) {
            u.attackT = s.attackInterval;
            this.damage(tgt, s.damage * (u.warm ? 1.25 : 1), s.damageType, 'hedgehog');
          }
        }
      } else {
        // Idle: wander a little toward the light, but stay near the tree.
        const pull = 0.3;
        const hx = WORLD.cx + (l.x - WORLD.cx) * pull + Math.cos(u.spot) * 70;
        const hy = WORLD.cy + (l.y - WORLD.cy) * pull + Math.sin(u.spot) * 70;
        this.step(u, hx, hy, s.speed * 0.5, dt);
      }
    }
  }

  private step(o: { x: number; y: number; dir: number; walk: number }, x: number, y: number, speed: number, dt: number) {
    const dx = x - o.x, dy = y - o.y, d = Math.hypot(dx, dy);
    if (d < 2) return;
    const st = Math.min(d, speed * dt);
    o.x += (dx / d) * st; o.y += (dy / d) * st;
    if (Math.abs(dx) > 1) o.dir = dx > 0 ? 1 : -1;
    o.walk += st;
  }

  private hurtUnit(u: Unit, amount: number) {
    u.hp -= amount; u.flash = 0.12;
    if (u.hp <= 0 && !u.dead) { u.dead = true; this.events.push({ t: 'unitDie', x: u.x, y: u.y }); }
  }

  // ── Enemies ──
  private updateEnemies(dt: number) {
    const cx = WORLD.cx, cy = WORLD.cy;
    for (const e of this.enemies) {
      if (e.dead) continue;
      e.flash = Math.max(0, e.flash - dt);
      if (e.burnT > 0) {
        e.burnT -= dt;
        this.damage(e, e.burnDps * dt, 'light', 'burn');
        if (e.dead) continue;
      }
      if (e.fleeing) {
        const a = Math.atan2(e.y - cy, e.x - cx);
        this.step(e, e.x + Math.cos(a) * 100, e.y + Math.sin(a) * 100, e.def.speed * 2.2, dt);
        if (e.x < -80 || e.x > WORLD.w + 80 || e.y < 120 || e.y > WORLD.h + 80) e.dead = true;
        continue;
      }
      if (e.def.boss) this.bossBrain(e, dt);
      if (e.dashT > 0) {
        e.dashT -= dt; e.attacking = null;
        e.x += e.dashX * 400 * dt; e.y += e.dashY * 400 * dt;
        continue;
      }
      let blocker: Unit | undefined;
      for (const u of this.units) {
        if (!u.dead && dist(u.x, u.y, e.x, e.y) < e.def.radius + this.cfg.hedgehog.radius + 3) { blocker = u; break; }
      }
      const dTree = dist(e.x, e.y, cx, cy);
      if (blocker) { e.attacking = blocker.id; e.dir = blocker.x >= e.x ? 1 : -1; }
      else if (dTree <= WORLD.treeR + e.def.radius) { e.attacking = 'tree'; e.dir = cx >= e.x ? 1 : -1; }
      else {
        e.attacking = null;
        const a = Math.atan2(cy - e.y, cx - e.x) + e.curve * Math.min(1, (dTree - WORLD.treeR) / 500);
        const sp = e.def.speed * (e.def.boss && e.phase2 ? 1.25 : 1);
        this.step(e, e.x + Math.cos(a) * 50, e.y + Math.sin(a) * 50, sp, dt);
      }
      if (e.attacking !== null) {
        e.attackT -= dt;
        if (e.attackT <= 0) {
          e.attackT = e.def.attackInterval;
          if (e.attacking === 'tree') {
            this.tree.hp -= e.def.damage;
            this.events.push({ t: 'treeHit', boss: !!e.def.boss });
            if (this.cfg.tree.thorns > 0) this.damage(e, this.cfg.tree.thorns, 'cut', 'thorns');
          } else if (blocker) {
            this.hurtUnit(blocker, e.def.damage * e.def.vsHedgehog);
            this.damage(e, this.cfg.hedgehog.thorns, 'cut', 'hedgehog');
          }
        }
      }
    }
    // Keep enemies from standing on top of each other.
    const es = this.enemies;
    for (let i = 0; i < es.length; i++) {
      const a = es[i]; if (a.dead) continue;
      for (let j = i + 1; j < es.length; j++) {
        const b = es[j]; if (b.dead) continue;
        const dx = b.x - a.x, dy = b.y - a.y, min = (a.def.radius + b.def.radius) * 0.85, d2 = dx * dx + dy * dy;
        if (d2 >= min * min || d2 === 0) continue;
        const d = Math.sqrt(d2), push = (min - d) / 2, wa = a.def.boss ? 0.1 : 1, wb = b.def.boss ? 0.1 : 1;
        a.x -= (dx / d) * push * wa; a.y -= (dy / d) * push * wa;
        b.x += (dx / d) * push * wb; b.y += (dy / d) * push * wb;
      }
    }
  }

  private bossBrain(b: Enemy, dt: number) {
    if (!b.phase2 && b.hp < b.maxHp * 0.5) b.phase2 = true;
    if (!b.phase2) return;
    b.summonT -= dt;
    if (b.summonT <= 0) {
      b.summonT = 9;
      for (let i = 0; i < 4; i++) { const a = this.rand() * 6.28; this.spawnEnemy('hound', b.x + Math.cos(a) * 50, b.y + Math.sin(a) * 50); }
    }
  }

  // ── Dig spots ──
  private updateDigs(dt: number) {
    const l = this.light;
    for (const s of this.digs) {
      if (s.state === 'waiting' && this.time >= s.appearAt) s.state = 'open';
      if (s.state !== 'open') continue;
      if (this.time > s.expireAt) { s.state = 'gone'; continue; }
      if (dist(s.x, s.y, l.x, l.y) < this.cfg.light.radius * 0.7) s.progress += dt;
      else s.progress = Math.max(0, s.progress - dt * 0.3);
      if (s.progress >= this.cfg.digTime) {
        s.state = 'done';
        this.stats.digs++;
        this.events.push({ t: 'dig', x: s.x, y: s.y });
      }
    }
  }
}

export const dist = (x1: number, y1: number, x2: number, y2: number) => Math.hypot(x2 - x1, y2 - y1);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
