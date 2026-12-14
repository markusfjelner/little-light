// The battle simulation. Plain TypeScript, no Phaser: the renderer only reads it, and
// tools/bot.ts runs it headless for balancing.
//
// Everything lives on a flat ground plane. The renderer squashes y by PERSP for the
// storybook 3/4 view, so the round light is drawn as an ellipse.
import { ENEMIES } from '../data/enemies';
import { AMBER_MAX } from '../data/quests';
import { DAMAGE_MATRIX, type AmberKind, type ChapterDef, type DamageType, type EnemyDef, type RunConfig, type UnitKind } from '../data/types';
import type { RoundStats } from '../data/quests';
import { amberFor } from '../meta/profile';

export const PERSP = 0.72;
export const WORLD = { w: 720, h: 1778, cx: 360, cy: 972, treeR: 50 };
export const BURROW_POS = { x: WORLD.cx - 118, y: WORLD.cy + 70 };
export const HIVE_POS = { x: WORLD.cx + 92, y: WORLD.cy - 40 }; // ground point under the hive
export const BOSS = { guard: 0.45, swing: 0.8, stuck: 2.4, pull: 0.5, dodgeCd: 2.2, horn: 2 };

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type BossState = 'walk' | 'guard' | 'dash' | 'swing' | 'stuck' | 'pull';

export interface Enemy {
  id: number; def: EnemyDef; x: number; y: number; hp: number; maxHp: number;
  sunT: number; sunDps: number; holdT: number; scareT: number;
  attackT: number; attacking: 'tree' | number | null;
  dir: number; flash: number; dead: boolean; fleeing: boolean; curve: number; walk: number;
  litT: number; jumpCd: number; dashT: number; dashX: number; dashY: number;
  state: BossState; stateT: number; hornT: number; horning: number;
}
export interface Unit {
  id: number; kind: UnitKind; x: number; y: number; hp: number; maxHp: number; target: number | null;
  attackT: number; dir: number; flash: number; dead: boolean; fromBurrow: boolean; spot: number; walk: number; warm: boolean;
}
export interface DigSpot { id: number; x: number; y: number; progress: number; appearAt: number; expireAt: number; state: 'waiting' | 'open' | 'done' | 'gone' }
export interface TrailPatch { x: number; y: number; t: number }

export type BattleEvent =
  | { t: 'hit'; x: number; y: number; type: DamageType; big?: boolean }
  | { t: 'die'; x: number; y: number; enemy: string; boss: boolean }
  | { t: 'tick'; x: number; y: number }
  | { t: 'firstOf'; enemy: string }
  | { t: 'unitSpawn'; x: number; y: number; kind: UnitKind }
  | { t: 'unitDie'; x: number; y: number }
  | { t: 'treeHit'; boss: boolean }
  | { t: 'dig'; x: number; y: number; kind: AmberKind | null; isNew: boolean }
  | { t: 'jump'; x: number; y: number }
  | { t: 'sunburn'; x: number; y: number }
  | { t: 'amber'; kind: AmberKind; x: number; y: number; r: number }
  | { t: 'bossSpawn' } | { t: 'bossBeaten' }
  | { t: 'bossGuard'; x: number; y: number } | { t: 'bossStuck'; x: number; y: number }
  | { t: 'horn' };

export interface BattleOptions { seed?: number; digsSoFar?: number; amberKnown?: AmberKind[] }

export class Battle {
  time = 0;
  readonly rand: () => number;
  tree: { hp: number; max: number };
  light: { x: number; y: number; tx: number; ty: number; tickT: number; trailT: number; twinA: number };
  enemies: Enemy[] = [];
  units: Unit[] = [];
  digs: DigSpot[] = [];
  trail: TrailPatch[] = [];
  amber: AmberKind[];
  events: BattleEvent[] = [];
  outcome: null | 'win' | 'loss' = null;
  boss: Enemy | null = null;
  stats: RoundStats = { time: 0, kills: {}, killsBy: {}, treeDamage: {}, digs: 0, amberUsed: 0, amberFound: [], rings: 0, reachedBoss: false, bossKilled: false };
  private nextId = 1;
  private openerIdx = 0;
  private streamAcc: number[];
  private pending: { at: number; enemy: string; x: number; y: number }[] = [];
  private seenTypes = new Set<string>();
  private burrowT = 2;
  private winT = 0;
  private digsSoFar: number;
  private amberKnown: AmberKind[];

  constructor(readonly chapter: ChapterDef, readonly cfg: RunConfig, opts: BattleOptions = {}) {
    this.rand = rng(opts.seed ?? Date.now());
    this.digsSoFar = opts.digsSoFar ?? 0;
    this.amberKnown = [...(opts.amberKnown ?? [])];
    this.amber = [...cfg.amber];
    this.tree = { hp: cfg.tree.maxHp, max: cfg.tree.maxHp };
    this.light = { x: WORLD.cx, y: WORLD.cy - 260, tx: WORLD.cx, ty: WORLD.cy - 260, tickT: 0, trailT: 0, twinA: 0 };
    this.streamAcc = chapter.streams.map(() => 0);
    for (let i = 0; i < cfg.hedgehog.start; i++) this.spawnUnit('hedgehog', WORLD.cx + (i - cfg.hedgehog.start / 2) * 26, WORLD.cy + 80, false);
    for (let i = 0; i < cfg.bees.count; i++) this.spawnUnit('bee', HIVE_POS.x, HIVE_POS.y, false);
    for (let i = 0; i < cfg.digSpots; i++) {
      const a = this.rand() * Math.PI * 2, r = 280 + this.rand() * 120, appearAt = 5 + this.rand() * 6;
      this.digs.push({
        id: this.nextId++, x: clamp(WORLD.cx + Math.cos(a) * r, 80, WORLD.w - 80), y: clamp(WORLD.cy + Math.sin(a) * r, 330, WORLD.h - 160),
        progress: 0, appearAt, expireAt: appearAt + 35, state: 'waiting',
      });
    }
  }

  setTarget(x: number, y: number) { this.light.tx = clamp(x, 0, WORLD.w); this.light.ty = clamp(y, 0, WORLD.h); }

  /** Where the little sister light is, if there is one. */
  twinPos() {
    const r = this.cfg.light.radius * 1.45;
    return { x: this.light.x + Math.cos(this.light.twinA) * r, y: this.light.y + Math.sin(this.light.twinA) * r };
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
    if (this.cfg.tree.regen) this.tree.hp = Math.min(this.tree.max, this.tree.hp + this.cfg.tree.regen * dt);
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
    const m = 40, W = WORLD.w, H = WORLD.h, side = this.rand() * (2 * W + 2 * H);
    if (side < W) return { x: side, y: 220 };
    if (side < 2 * W) return { x: side - W, y: H + m };
    if (side < 2 * W + H) return { x: -m, y: Math.max(260, side - 2 * W) };
    return { x: W + m, y: Math.max(260, side - 2 * W - H) };
  }

  spawnEnemy(id: string, x?: number, y?: number) {
    const def = ENEMIES[id];
    const p = x === undefined ? this.edgePoint() : { x, y: y! };
    const e: Enemy = {
      id: this.nextId++, def, x: p.x, y: p.y, hp: def.hp, maxHp: def.hp, sunT: 0, sunDps: 0, holdT: 0, scareT: 0,
      attackT: def.attackInterval * this.rand(), attacking: null, dir: 1, flash: 0, dead: false, fleeing: false,
      curve: (this.rand() - 0.5) * 0.8, walk: this.rand() * 10, litT: 0, jumpCd: 0, dashT: 0, dashX: 0, dashY: 0,
      state: 'walk', stateT: 0, hornT: 6, horning: 0,
    };
    this.enemies.push(e);
    if (!this.seenTypes.has(id)) { this.seenTypes.add(id); this.events.push({ t: 'firstOf', enemy: id }); }
    return e;
  }

  /** A loose group: half from one direction, half from another, arriving over ~1.5 s. */
  private queueGroup(enemy: string[] | string, count: number, split: boolean) {
    const a = this.edgePoint(), b = split ? this.edgePoint() : a;
    for (let k = 0; k < count; k++) {
      const p = k % 2 ? b : a;
      const id = Array.isArray(enemy) ? enemy[k % enemy.length] : enemy;
      this.pending.push({ at: this.time + this.rand() * 1.5, enemy: id, x: p.x + (this.rand() - 0.5) * 140, y: p.y + (this.rand() - 0.5) * 140 });
    }
  }

  private spawn(dt: number) {
    const ch = this.chapter;
    while (this.openerIdx < ch.openers.length && ch.openers[this.openerIdx] <= this.time) { this.openerIdx++; this.spawnEnemy('woodcutter'); }
    // The regular stream stops when the Jarl arrives; from then on he calls his men with the horn.
    if (!this.boss) {
      ch.streams.forEach((s, i) => {
        if (this.time < s.from) return;
        this.streamAcc[i] += Math.min(s.max, s.perSecond + s.growth * (this.time - s.from)) * dt;
        const pack = s.pack ?? 1;
        while (this.streamAcc[i] >= pack) {
          this.streamAcc[i] -= pack;
          if (pack > 1) this.queueGroup(s.enemy, pack, true); else this.spawnEnemy(s.enemy);
        }
      });
    }
    for (let i = this.pending.length - 1; i >= 0; i--) {
      const q = this.pending[i];
      if (q.at <= this.time) { this.pending.splice(i, 1); this.spawnEnemy(q.enemy, q.x, q.y); }
    }
    if (!this.boss && this.time >= ch.bossAt) {
      this.stats.reachedBoss = true;
      this.boss = this.spawnEnemy(ch.boss, WORLD.cx, 230);
      this.events.push({ t: 'bossSpawn' });
    }
    if (this.cfg.burrow) {
      this.burrowT -= dt;
      if (this.burrowT <= 0) {
        this.burrowT = 10;
        if (this.units.filter((u) => u.fromBurrow).length < 4) this.spawnUnit('hedgehog', BURROW_POS.x, BURROW_POS.y, true);
      }
    }
  }

  private spawnUnit(kind: UnitKind, x: number, y: number, fromBurrow: boolean) {
    const hp = kind === 'bee' ? 1 : this.cfg.hedgehog.hp;
    this.units.push({
      id: this.nextId++, kind, x: x + (this.rand() - 0.5) * 20, y: y + (this.rand() - 0.5) * 20, hp, maxHp: hp, target: null, attackT: 0,
      dir: 1, flash: 0, dead: false, fromBurrow, spot: this.rand() * Math.PI * 2, walk: 0, warm: false,
    });
    this.events.push({ t: 'unitSpawn', x, y, kind });
  }

  // ── The light ──
  private moveLight(dt: number) {
    const l = this.light, c = this.cfg.light;
    const dx = l.tx - l.x, dy = l.ty - l.y, d = Math.hypot(dx, dy), step = c.speed * dt;
    if (d <= step) { l.x = l.tx; l.y = l.ty; } else { l.x += (dx / d) * step; l.y += (dy / d) * step; }
    l.twinA += dt * 2.4;
    if (c.trail > 0) {
      for (const p of this.trail) p.t -= dt;
      this.trail = this.trail.filter((p) => p.t > 0);
      l.trailT -= dt;
      const last = this.trail[this.trail.length - 1];
      if (l.trailT <= 0 && (!last || dist(last.x, last.y, l.x, l.y) > c.radius * 0.6)) { l.trailT = 0.08; this.trail.push({ x: l.x, y: l.y, t: c.trail }); }
    }
    if (c.pull > 0) {
      for (const e of this.enemies) {
        if (e.def.boss || e.fleeing || e.dead) continue;
        const dd = dist(e.x, e.y, l.x, l.y);
        if (dd < c.radius * 1.8 && dd > 6) { e.x += ((l.x - e.x) / dd) * c.pull * dt; e.y += ((l.y - e.y) / dd) * c.pull * dt; }
      }
    }
  }

  private tickLight(dt: number) {
    const l = this.light, c = this.cfg.light;
    l.tickT -= dt;
    if (l.tickT > 0) return;
    l.tickT += c.interval;
    this.events.push({ t: 'tick', x: l.x, y: l.y });
    const zap = (x: number, y: number, r: number, mul: number) => {
      for (const e of this.enemies) {
        if (e.dead || e.fleeing || dist(e.x, e.y, x, y) > r + e.def.radius * 0.5) continue;
        if (c.sunburnChance > 0 && this.rand() < c.sunburnChance) this.sunburn(e, c.sunburnDps, 3);
        this.damage(e, c.damage * mul, 'light', 'light');
      }
    };
    zap(l.x, l.y, c.radius, 1);
    if (c.twin > 0) { const t = this.twinPos(); zap(t.x, t.y, c.radius * c.twin, 0.6); }
    if (c.trail > 0) {
      const hit = new Set<number>();
      for (const p of this.trail) for (const e of this.enemies) {
        if (hit.has(e.id) || e.dead || e.fleeing || dist(e.x, e.y, p.x, p.y) > c.radius * 0.45) continue;
        if (dist(e.x, e.y, l.x, l.y) < c.radius) continue; // already lit
        hit.add(e.id);
        this.damage(e, c.damage * 0.4, 'light', 'light');
      }
    }
  }

  castAmber(index: number) {
    const kind = this.amber[index];
    if (!kind || this.outcome) return;
    this.amber.splice(index, 1);
    this.stats.amberUsed++;
    const l = this.light, r = this.cfg.light.radius * 2.6;
    this.events.push({ t: 'amber', kind, x: l.x, y: l.y, r: kind === 'white' ? 2000 : r });
    for (const e of this.enemies) {
      if (e.dead || e.fleeing) continue;
      const near = dist(e.x, e.y, l.x, l.y) < r + e.def.radius;
      if (kind === 'gold' && near) { this.sunburn(e, 8, 4); this.damage(e, 60, 'light', 'amber', true); }
      if (kind === 'green' && near) e.holdT = e.def.boss ? 2 : 4;
      if (kind === 'white') e.scareT = e.def.boss ? 1 : 2.5;
    }
  }

  // ── Damage ──
  sunburn(e: Enemy, dps: number, dur: number) {
    if (e.dead) return;
    if (e.sunT <= 0) this.events.push({ t: 'sunburn', x: e.x, y: e.y });
    e.sunT = Math.max(e.sunT, dur);
    e.sunDps = Math.max(e.sunDps, dps);
  }

  /** How much the Jarl takes right now: little behind his shield, double while his axe is stuck. */
  bossTakes(e: Enemy) { return e.state === 'stuck' ? 2 : e.state === 'guard' ? 0.2 : 1; }

  damage(e: Enemy, amount: number, type: DamageType, source: string, big = false) {
    if (e.dead) return;
    let m = DAMAGE_MATRIX[type][e.def.cls];
    if (e.def.boss) m *= this.bossTakes(e);
    e.hp -= amount * m;
    if (source !== 'sunburn') { e.flash = 0.1; this.events.push({ t: 'hit', x: e.x, y: e.y, type, big }); } // slow burns do not flash
    if (e.hp <= 0) this.kill(e, source);
  }

  private kill(e: Enemy, source: string) {
    e.dead = true;
    const s = this.stats;
    s.kills[e.def.id] = (s.kills[e.def.id] ?? 0) + 1;
    s.killsBy[source] = (s.killsBy[source] ?? 0) + 1;
    s.rings += e.def.rings;
    this.events.push({ t: 'die', x: e.x, y: e.y, enemy: e.def.id, boss: !!e.def.boss });
    if (e.def.boss) {
      s.bossKilled = true;
      this.events.push({ t: 'bossBeaten' });
      this.pending = [];
      for (const o of this.enemies) if (!o.dead) { o.fleeing = true; o.sunT = 0; }
    }
  }

  // ── Friends ──
  private updateUnits(dt: number) {
    const l = this.light;
    for (const u of this.units) {
      u.flash = Math.max(0, u.flash - dt);
      u.attackT -= dt;
      u.warm = dist(u.x, u.y, l.x, l.y) < this.cfg.light.radius;
      if (u.kind === 'bee') this.bee(u, dt); else this.hedgehog(u, dt);
    }
  }

  private liveTarget(u: Unit) {
    return u.target !== null ? this.enemies.find((e) => e.id === u.target && !e.dead && !e.fleeing) : undefined;
  }

  private hedgehog(u: Unit, dt: number) {
    const s = this.cfg.hedgehog, l = this.light, guard = 240, radius = 12;
    let tgt = this.liveTarget(u);
    if (!tgt || dist(tgt.x, tgt.y, WORLD.cx, WORLD.cy) > guard + 40) {
      tgt = undefined; let best = Infinity;
      for (const e of this.enemies) {
        if (e.dead || e.fleeing || dist(e.x, e.y, WORLD.cx, WORLD.cy) > guard) continue;
        const score = dist(e.x, e.y, u.x, u.y) + dist(e.x, e.y, WORLD.cx, WORLD.cy) * 0.6 - (e.def.cls === 'armored' ? 80 : 0);
        if (score < best) { best = score; tgt = e; }
      }
      u.target = tgt ? tgt.id : null;
    }
    if (tgt) {
      if (dist(tgt.x, tgt.y, u.x, u.y) > radius + tgt.def.radius + 4) this.step(u, tgt.x, tgt.y, s.speed, dt);
      else {
        u.dir = tgt.x >= u.x ? 1 : -1;
        if (u.attackT <= 0) { u.attackT = s.interval; this.damage(tgt, s.damage * (u.warm ? 1.25 : 1), 'crush', 'hedgehog'); }
      }
    } else {
      const pull = s.followLight ? 1 : 0.3;
      const hx = WORLD.cx + (l.x - WORLD.cx) * pull + Math.cos(u.spot) * (s.followLight ? 30 : 70);
      const hy = WORLD.cy + (l.y - WORLD.cy) * pull + Math.sin(u.spot) * (s.followLight ? 30 : 70);
      this.step(u, hx, hy, s.speed * 0.6, dt);
    }
  }

  private bee(u: Unit, dt: number) {
    const b = this.cfg.bees, l = this.light;
    let tgt = this.liveTarget(u);
    if (!tgt) {
      let best = Infinity;
      for (const e of this.enemies) {
        if (e.dead || e.fleeing || dist(e.x, e.y, WORLD.cx, WORLD.cy) > 560) continue;
        // bees love fast things; otherwise whatever is close to the tree
        const score = dist(e.x, e.y, u.x, u.y) * 0.5 + dist(e.x, e.y, WORLD.cx, WORLD.cy) - (e.def.skittish ? 400 : 0) + (e.def.cls === 'armored' ? 300 : 0);
        if (score < best) { best = score; tgt = e; }
      }
      u.target = tgt ? tgt.id : null;
    }
    if (tgt) {
      if (dist(tgt.x, tgt.y, u.x, u.y) > tgt.def.radius + 6) this.step(u, tgt.x, tgt.y, 250, dt);
      else if (u.attackT <= 0) { u.attackT = 0.45; this.damage(tgt, b.damage, 'sting', 'bee'); }
    } else {
      const home = b.followLight ? l : HIVE_POS;
      const a = this.time * 3 + u.spot;
      this.step(u, home.x + Math.cos(a) * 30, home.y + Math.sin(a) * 30, 200, dt);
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
    const cx = WORLD.cx, cy = WORLD.cy, l = this.light, c = this.cfg.light;
    for (const e of this.enemies) {
      if (e.dead) continue;
      e.flash = Math.max(0, e.flash - dt);
      e.jumpCd -= dt;
      if (e.sunT > 0) { e.sunT -= dt; this.damage(e, e.sunDps * dt, 'light', 'sunburn'); if (e.dead) continue; }
      if (e.fleeing || e.scareT > 0) {
        e.scareT -= dt;
        const a = Math.atan2(e.y - cy, e.x - cx);
        this.step(e, e.x + Math.cos(a) * 100, e.y + Math.sin(a) * 100, e.def.speed * 2.2, dt);
        e.attacking = null;
        if (e.fleeing && (e.x < -80 || e.x > WORLD.w + 80 || e.y < 120 || e.y > WORLD.h + 80)) e.dead = true;
        continue;
      }
      if (e.holdT > 0) { e.holdT -= dt; e.attacking = null; continue; }
      if (e.def.boss) { this.bossBrain(e, dt); continue; }
      if (e.dashT > 0) { e.dashT -= dt; e.x += e.dashX * 420 * dt; e.y += e.dashY * 420 * dt; e.attacking = null; continue; }
      // Skittish: after a moment in the light, jump out of it.
      if (e.def.skittish) {
        const dl = dist(e.x, e.y, l.x, l.y);
        if (dl < c.radius + e.def.radius) e.litT += dt; else e.litT = 0;
        if (e.litT > 0.15 && e.jumpCd <= 0) {
          const ax = (e.x - l.x) / (dl || 1), ay = (e.y - l.y) / (dl || 1);
          const side = this.rand() < 0.5 ? 1 : -1;
          let dx = ax + -ay * side * 0.8, dy = ay + ax * side * 0.8;
          const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n;
          e.dashX = dx; e.dashY = dy; e.dashT = 0.3; e.jumpCd = 1.1; e.litT = 0;
          this.events.push({ t: 'jump', x: e.x, y: e.y });
          continue;
        }
      }
      const blocker = this.blocker(e);
      const dTree = dist(e.x, e.y, cx, cy);
      if (blocker) { e.attacking = blocker.id; e.dir = blocker.x >= e.x ? 1 : -1; }
      else if (dTree <= WORLD.treeR + e.def.radius) { e.attacking = 'tree'; e.dir = cx >= e.x ? 1 : -1; }
      else {
        e.attacking = null;
        const a = Math.atan2(cy - e.y, cx - e.x) + e.curve * Math.min(1, (dTree - WORLD.treeR) / 500);
        const slow = this.cfg.tree.bramble && dTree < 220 ? 1 - this.cfg.tree.bramble : 1;
        this.step(e, e.x + Math.cos(a) * 50, e.y + Math.sin(a) * 50, e.def.speed * slow, dt);
      }
      if (e.attacking !== null) {
        e.attackT -= dt;
        if (e.attackT <= 0) {
          e.attackT = e.def.attackInterval;
          if (e.attacking === 'tree') this.hitTree(e);
          else if (blocker) { this.hurtUnit(blocker, e.def.damage * e.def.vsHedgehog); }
        }
      }
    }
    this.separate();
  }

  private blocker(e: Enemy) {
    for (const u of this.units) if (!u.dead && u.kind === 'hedgehog' && dist(u.x, u.y, e.x, e.y) < e.def.radius + 15) return u;
    return undefined;
  }

  private hitTree(e: Enemy) {
    this.tree.hp -= e.def.damage;
    this.stats.treeDamage[e.def.id] = (this.stats.treeDamage[e.def.id] ?? 0) + e.def.damage;
    this.events.push({ t: 'treeHit', boss: !!e.def.boss });
    if (this.cfg.tree.thorns > 0) this.damage(e, this.cfg.tree.thorns, 'cut', 'thorns');
  }

  private separate() {
    const es = this.enemies;
    for (let i = 0; i < es.length; i++) {
      const a = es[i]; if (a.dead) continue;
      for (let j = i + 1; j < es.length; j++) {
        const b = es[j]; if (b.dead) continue;
        const dx = b.x - a.x, dy = b.y - a.y, min = (a.def.radius + b.def.radius) * 0.85, d2 = dx * dx + dy * dy;
        if (d2 >= min * min || d2 === 0) continue;
        const d = Math.sqrt(d2), push = (min - d) / 2, wa = a.def.boss ? 0.05 : 1, wb = b.def.boss ? 0.05 : 1;
        a.x -= (dx / d) * push * wa; a.y -= (dy / d) * push * wa;
        b.x += (dx / d) * push * wb; b.y += (dy / d) * push * wb;
      }
    }
  }

  // ── The Iron Jarl: every rule has a visible state ──
  private bossBrain(b: Enemy, dt: number) {
    const l = this.light, cx = WORLD.cx, cy = WORLD.cy;
    b.stateT -= dt;
    // The horn: 2 s of blowing (shown), then a group arrives.
    if (b.horning > 0) {
      b.horning -= dt;
      if (b.horning <= 0) this.queueGroup(this.chapter.horn.group, this.chapter.horn.group.length, false);
    } else {
      b.hornT -= dt;
      if (b.hornT <= 0 && b.state !== 'stuck') { b.hornT = this.chapter.horn.every; b.horning = BOSS.horn; this.events.push({ t: 'horn' }); }
    }
    const touching = dist(b.x, b.y, l.x, l.y) < this.cfg.light.radius + b.def.radius * 0.6;
    switch (b.state) {
      case 'walk': {
        if (touching && b.jumpCd <= 0) { b.state = 'guard'; b.stateT = BOSS.guard; this.events.push({ t: 'bossGuard', x: b.x, y: b.y }); return; }
        if (dist(b.x, b.y, cx, cy) <= WORLD.treeR + b.def.radius) { b.state = 'swing'; b.stateT = BOSS.swing; b.dir = cx >= b.x ? 1 : -1; return; }
        if (b.horning <= 0) this.step(b, cx, cy, b.def.speed, dt);
        return;
      }
      case 'guard':
        if (b.stateT <= 0) {
          const ax = b.x - l.x, ay = b.y - l.y, al = Math.hypot(ax, ay) || 1;
          const tx = cx - b.x, ty = cy - b.y, tl = Math.hypot(tx, ty) || 1;
          let dx = (ax / al) * 0.8 + (tx / tl) * 0.4, dy = (ay / al) * 0.8 + (ty / tl) * 0.4;
          const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n;
          b.dashX = dx; b.dashY = dy; b.state = 'dash'; b.stateT = 0.4; b.jumpCd = BOSS.dodgeCd;
        }
        return;
      case 'dash':
        b.x += b.dashX * 420 * dt; b.y += b.dashY * 420 * dt;
        if (b.stateT <= 0) b.state = 'walk';
        return;
      case 'swing':
        if (b.stateT <= 0) { this.hitTree(b); b.state = 'stuck'; b.stateT = BOSS.stuck; this.events.push({ t: 'bossStuck', x: b.x, y: b.y }); }
        return;
      case 'stuck':
        if (b.stateT <= 0) { b.state = 'pull'; b.stateT = BOSS.pull; }
        return;
      case 'pull':
        if (b.stateT <= 0) {
          if (touching && b.jumpCd <= 0) { b.state = 'guard'; b.stateT = BOSS.guard; this.events.push({ t: 'bossGuard', x: b.x, y: b.y }); }
          else { b.state = 'swing'; b.stateT = BOSS.swing; }
        }
        return;
    }
  }

  // ── Dig spots ──
  private updateDigs(dt: number) {
    const l = this.light;
    for (const s of this.digs) {
      if (s.state === 'waiting' && this.time >= s.appearAt) s.state = 'open';
      if (s.state !== 'open') continue;
      if (this.time > s.expireAt) { s.state = 'gone'; continue; }
      if (dist(s.x, s.y, l.x, l.y) < this.cfg.light.radius * 0.8) s.progress += dt;
      else s.progress = Math.max(0, s.progress - dt * 0.3);
      if (s.progress >= this.cfg.digTime) {
        s.state = 'done';
        this.stats.digs++;
        const kind = amberFor(this.digsSoFar + this.stats.digs, this.amberKnown, this.rand);
        const isNew = !this.amberKnown.includes(kind);
        if (isNew) this.amberKnown.push(kind);
        if (this.amber.length < AMBER_MAX || isNew) {
          if (this.amber.length >= AMBER_MAX) this.amber.shift();
          this.amber.push(kind);
          this.stats.amberFound.push(kind);
          this.events.push({ t: 'dig', x: s.x, y: s.y, kind, isNew });
        } else {
          this.stats.rings += 15;
          this.events.push({ t: 'dig', x: s.x, y: s.y, kind: null, isNew: false });
        }
      }
    }
  }
}

export const dist = (x1: number, y1: number, x2: number, y2: number) => Math.hypot(x2 - x1, y2 - y1);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
