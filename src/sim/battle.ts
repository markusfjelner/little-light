// The battle simulation. Plain TypeScript, no Phaser: the renderer only reads it,
// and tools/bot.ts can run it headless for balancing.
import { ENEMIES } from '../data/enemies';
import { DAMAGE_MATRIX, type BuildingId, type ChapterDef, type DamageType, type EnemyDef, type RunConfig, type UnitId } from '../data/types';
import type { RoundStats } from '../data/quests';

export const WORLD = { w: 720, h: 1280, cx: 360, cy: 640, treeR: 56 };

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
  glimmer: boolean; burnT: number; burnDps: number; markT: number;
  attackT: number; attacking: 'tree' | number | null; facing: number; offset: number;
  flash: number; dead: boolean; fleeing: boolean;
  // boss
  touchT: number; evadeCd: number; dashT: number; dashX: number; dashY: number; summonT: number; phase2: boolean;
}
export interface Unit {
  id: number; type: UnitId; x: number; y: number; hp: number; maxHp: number;
  home: number; target: number | null; attackT: number; from: number; facing: number;
  warmed: boolean; flash: number; dead: boolean; bob: number;
}
export interface Building { id: number; type: BuildingId; x: number; y: number; timer: number; interval: number; alive: number }
export interface DigSpot { id: number; x: number; y: number; progress: number; appearAt: number; expireAt: number; state: 'waiting' | 'open' | 'done' | 'gone' }

export type BattleEvent =
  | { t: 'hit'; x: number; y: number; amount: number; type: DamageType; big?: boolean }
  | { t: 'die'; x: number; y: number; enemy: string; glimmer: boolean; boss: boolean }
  | { t: 'tick'; pulse: boolean }
  | { t: 'banner'; text: string; sub?: string; tone?: 'boss' | 'good' | 'info' }
  | { t: 'unitSpawn'; x: number; y: number; type: UnitId }
  | { t: 'unitDie'; x: number; y: number; type: UnitId }
  | { t: 'treeHit'; amount: number; boss: boolean }
  | { t: 'dig'; x: number; y: number; name: string }
  | { t: 'loot'; x: number; y: number; kind: 'amber' | 'iron' | 'bread'; amount: number }
  | { t: 'shrine'; x: number; y: number; r: number }
  | { t: 'evade'; x: number; y: number }
  | { t: 'shot'; x1: number; y1: number; x2: number; y2: number }
  | { t: 'ignite'; x: number; y: number }
  | { t: 'bossSpawn' };

const PLOT_ANGLES = [-0.55, Math.PI + 0.55, 0.55, Math.PI - 0.55, -Math.PI / 2, Math.PI / 2];
export const plotPos = (i: number) => ({
  x: WORLD.cx + Math.cos(PLOT_ANGLES[i % 6]) * 118,
  y: WORLD.cy + Math.sin(PLOT_ANGLES[i % 6]) * 118,
});

const BUILDING_INTERVAL: Record<BuildingId, number> = { burrow: 15, bakery: 15, sett: 22, shrine: 12, nest: 25 };

export class Battle {
  time = 0;
  readonly rand: () => number;
  tree: { hp: number; max: number };
  circle: { x: number; y: number; tx: number; ty: number; tickT: number; ticks: number; pulseFlash: number };
  enemies: Enemy[] = [];
  units: Unit[] = [];
  buildings: Building[] = [];
  digs: DigSpot[] = [];
  events: BattleEvent[] = [];
  outcome: null | 'win' | 'loss' = null;
  boss: Enemy | null = null;
  bossSpawned = false;
  stats: RoundStats;
  private nextId = 1;
  private spawns: { at: number; enemy: string }[] = [];
  private spawnIdx = 0;
  private bakeryTotal = 0;
  private winT = 0;

  constructor(readonly chapter: ChapterDef, readonly cfg: RunConfig, seed = Date.now(), private digNames: string[] = []) {
    this.rand = rng(seed);
    this.tree = { hp: cfg.tree.maxHp, max: cfg.tree.maxHp };
    this.circle = { x: WORLD.cx, y: WORLD.cy - 190, tx: WORLD.cx, ty: WORLD.cy - 190, tickT: 0, ticks: 0, pulseFlash: 0 };
    this.stats = {
      kills: {}, killsBy: {}, badgerArmoredKills: 0, burned: 0, marked: 0, digs: 0, glimmers: 0,
      bread: 0, xp: 0, amber: 0, iron: 0, reachedBoss: false, bossKilled: false, bossDamageFrac: 0, progress: 0, evadesForced: 0,
    };
    for (const w of chapter.waves) {
      for (let i = 0; i < w.count; i++) this.spawns.push({ at: w.at + (w.count > 1 ? (w.over * i) / (w.count - 1) : 0), enemy: w.enemy });
    }
    this.spawns.sort((a, b) => a.at - b.at);
    cfg.buildings.forEach((type, i) => {
      const p = plotPos(i);
      const interval = BUILDING_INTERVAL[type];
      this.buildings.push({ id: this.nextId++, type, x: p.x, y: p.y, timer: interval * (type === 'bakery' ? 1 : 0.25), interval, alive: 0 });
    });
    (Object.keys(cfg.start) as UnitId[]).forEach((type) => {
      for (let i = 0; i < cfg.start[type]; i++) this.spawnUnit(type, WORLD.cx, WORLD.cy, -1);
    });
    for (let i = 0; i < chapter.digSpotsPerRound; i++) {
      const a = this.rand() * Math.PI * 2, r = 300 + this.rand() * 140;
      const x = clamp(WORLD.cx + Math.cos(a) * r, 70, WORLD.w - 70), y = clamp(WORLD.cy + Math.sin(a) * r, 170, WORLD.h - 120);
      const appearAt = 30 + i * 55 + this.rand() * 15;
      this.digs.push({ id: this.nextId++, x, y, progress: 0, appearAt, expireAt: appearAt + 55, state: 'waiting' });
    }
  }

  setTarget(x: number, y: number) {
    this.circle.tx = clamp(x, 0, WORLD.w);
    this.circle.ty = clamp(y, 0, WORLD.h);
  }

  get progress() {
    if (this.outcome === 'win') return 1;
    const t = Math.min(1, this.time / this.chapter.bossAt) * 0.8;
    return Math.min(0.99, t + (this.boss ? 0.2 * (1 - Math.max(0, this.boss.hp) / this.boss.maxHp) : 0));
  }

  update(dt: number) {
    if (this.outcome) return;
    dt = Math.min(dt, 0.05);
    this.time += dt;
    this.spawnWaves();
    this.moveCircle(dt);
    this.tickCircle(dt);
    this.updateBuildings(dt);
    this.updateUnits(dt);
    this.updateEnemies(dt);
    this.updateDigs(dt);
    if (this.cfg.tree.regen > 0) this.tree.hp = Math.min(this.tree.max, this.tree.hp + this.cfg.tree.regen * dt);
    this.enemies = this.enemies.filter((e) => !e.dead);
    this.units = this.units.filter((u) => !u.dead);
    this.checkEnd(dt);
  }

  // ── Spawning ──
  private edgePoint() {
    const side = this.rand() * (2 * WORLD.w + 2 * WORLD.h);
    const m = 30;
    if (side < WORLD.w) return { x: side, y: -m };
    if (side < 2 * WORLD.w) return { x: side - WORLD.w, y: WORLD.h + m };
    if (side < 2 * WORLD.w + WORLD.h) return { x: -m, y: side - 2 * WORLD.w };
    return { x: WORLD.w + m, y: side - 2 * WORLD.w - WORLD.h };
  }

  spawnEnemy(id: string, x?: number, y?: number, allowGlimmer = true) {
    const def = ENEMIES[id];
    const p = x === undefined ? this.edgePoint() : { x, y: y! };
    const glimmer = allowGlimmer && !def.boss && this.rand() < this.cfg.rewards.glimmerChance;
    const hp = def.hp * (glimmer ? 1.6 : 1);
    const e: Enemy = {
      id: this.nextId++, def, x: p.x, y: p.y, hp, maxHp: hp, glimmer, burnT: 0, burnDps: 0, markT: 0,
      attackT: def.attackInterval * this.rand(), attacking: null, facing: 0, offset: (this.rand() - 0.5) * 0.9, flash: 0, dead: false, fleeing: false,
      touchT: 0, evadeCd: 0, dashT: 0, dashX: 0, dashY: 0, summonT: 6, phase2: false,
    };
    this.enemies.push(e);
    return e;
  }

  private spawnWaves() {
    while (this.spawnIdx < this.spawns.length && this.spawns[this.spawnIdx].at <= this.time) {
      this.spawnEnemy(this.spawns[this.spawnIdx++].enemy);
    }
    if (!this.bossSpawned && this.time >= this.chapter.bossAt) {
      this.bossSpawned = true;
      this.stats.reachedBoss = true;
      const p = { x: WORLD.cx, y: -50 };
      this.boss = this.spawnEnemy(this.chapter.boss, p.x, p.y, false);
      for (let i = 0; i < 6; i++) this.spawnEnemy('woodcutter', p.x + (i - 2.5) * 50, p.y - 30 - (i % 2) * 30);
      this.events.push({ t: 'bossSpawn' });
      this.events.push({ t: 'banner', text: this.boss.def.name, sub: 'He dodges the light. Strike while he chops.', tone: 'boss' });
    }
  }

  spawnUnit(type: UnitId, x: number, y: number, from: number) {
    const s = this.cfg.units[type];
    const u: Unit = {
      id: this.nextId++, type, x: x + (this.rand() - 0.5) * 10, y: y + (this.rand() - 0.5) * 10, hp: s.hp, maxHp: s.hp,
      home: this.rand() * Math.PI * 2, target: null, attackT: 0, from, facing: 0, warmed: false, flash: 0, dead: false, bob: this.rand() * 6,
    };
    this.units.push(u);
    this.events.push({ t: 'unitSpawn', x: u.x, y: u.y, type });
    return u;
  }

  // ── The light ──
  private moveCircle(dt: number) {
    const c = this.circle;
    const dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy);
    const step = this.cfg.circle.speed * dt;
    if (d <= step) { c.x = c.tx; c.y = c.ty; } else { c.x += (dx / d) * step; c.y += (dy / d) * step; }
    c.pulseFlash = Math.max(0, c.pulseFlash - dt * 3);
  }

  private tickCircle(dt: number) {
    const c = this.circle, cc = this.cfg.circle;
    c.tickT -= dt;
    // Boss reacts to the light continuously, not only on ticks.
    const b = this.boss;
    if (b && !b.dead) this.bossVsLight(b, dt);
    if (c.tickT > 0) return;
    c.tickT += cc.tickInterval;
    c.ticks++;
    const pulse = cc.pulseEvery > 0 && c.ticks % cc.pulseEvery === 0;
    if (pulse) c.pulseFlash = 1;
    this.events.push({ t: 'tick', pulse });
    const dmg = cc.tickDamage * (pulse ? 3 : 1);
    for (const e of this.enemies) {
      if (e.dead) continue;
      if (dist(e.x, e.y, c.x, c.y) > cc.radius + e.def.radius * 0.5) continue;
      if (cc.burnChance > 0 && this.rand() < cc.burnChance) this.ignite(e, cc.burnDps, cc.burnDuration);
      this.damage(e, dmg, 'warmth', 'light', pulse);
    }
  }

  private bossVsLight(b: Enemy, dt: number) {
    const c = this.circle;
    const chopping = b.attacking === 'tree';
    const touching = dist(b.x, b.y, c.x, c.y) < this.cfg.circle.radius + b.def.radius * 0.6;
    b.evadeCd -= dt;
    if (touching && !chopping && b.evadeCd <= 0 && b.dashT <= 0) {
      b.touchT += dt;
      if (b.touchT > 0.35) {
        // Dash sideways, away from the light, still roughly toward the tree.
        const ax = b.x - c.x, ay = b.y - c.y, al = Math.hypot(ax, ay) || 1;
        const tx = WORLD.cx - b.x, ty = WORLD.cy - b.y, tl = Math.hypot(tx, ty) || 1;
        let dx = ax / al * 0.8 + tx / tl * 0.35, dy = ay / al * 0.8 + ty / tl * 0.35;
        const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
        b.dashX = dx; b.dashY = dy; b.dashT = 0.45; b.touchT = 0;
        b.evadeCd = b.phase2 ? 2.0 : 2.8;
        this.stats.evadesForced++;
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
    if (e.markT > 0) m *= 1 + this.cfg.markBonus;
    if (e.def.boss && e.attacking === 'tree') m *= type === 'crush' ? 2 : type === 'warmth' ? 0.6 : 1; // braced
    const dmg = amount * m;
    e.hp -= dmg;
    e.flash = 0.12;
    this.events.push({ t: 'hit', x: e.x, y: e.y, amount: dmg, type, big });
    if (e.def.boss && this.boss) this.stats.bossDamageFrac = Math.min(1, 1 - Math.max(0, e.hp) / e.maxHp);
    if (e.hp <= 0) this.kill(e, source);
  }

  private kill(e: Enemy, source: string) {
    e.dead = true;
    const s = this.stats;
    s.kills[e.def.id] = (s.kills[e.def.id] ?? 0) + 1;
    s.killsBy[source] = (s.killsBy[source] ?? 0) + 1;
    if (source === 'badger' && e.def.cls === 'armored') s.badgerArmoredKills++;
    s.xp += e.def.xp * this.cfg.rewards.xpMul * (e.glimmer ? 3 : 1);
    s.bread += e.def.bread * this.cfg.rewards.breadMul;
    if (e.glimmer) {
      s.glimmers++; s.amber += 1;
      this.events.push({ t: 'loot', x: e.x, y: e.y, kind: 'amber', amount: 1 });
    }
    if (e.def.boss) {
      s.bossKilled = true; s.iron += 5;
      this.events.push({ t: 'loot', x: e.x, y: e.y, kind: 'iron', amount: 5 });
      this.events.push({ t: 'banner', text: 'The Jarl is beaten!', sub: 'His men drop their axes and run.', tone: 'good' });
      for (const o of this.enemies) if (!o.dead) { o.fleeing = true; o.burnT = 0; }
      this.spawnIdx = this.spawns.length;
    }
    this.events.push({ t: 'die', x: e.x, y: e.y, enemy: e.def.id, glimmer: e.glimmer, boss: !!e.def.boss });
    if (e.burnT > 0 && this.cfg.circle.wildfire) {
      for (const o of this.enemies) if (!o.dead && dist(o.x, o.y, e.x, e.y) < 80) this.ignite(o, e.burnDps, this.cfg.circle.burnDuration);
    }
  }

  // ── Buildings ──
  private updateBuildings(dt: number) {
    for (const b of this.buildings) {
      b.timer -= dt;
      if (b.timer > 0) continue;
      b.timer += b.interval;
      switch (b.type) {
        case 'burrow': if (b.alive < 4) { b.alive++; this.spawnUnit('hedgehog', b.x, b.y, b.id); } break;
        case 'sett': if (b.alive < 2) { b.alive++; this.spawnUnit('badger', b.x, b.y, b.id); } break;
        case 'nest': if (b.alive < 2) { b.alive++; this.spawnUnit('owl', b.x, b.y, b.id); } break;
        case 'bakery': {
          const n = this.cfg.bakeryBread * this.cfg.rewards.breadMul;
          this.stats.bread += n; this.bakeryTotal += n;
          this.events.push({ t: 'loot', x: b.x, y: b.y, kind: 'bread', amount: n });
          break;
        }
        case 'shrine': {
          const r = 230;
          this.events.push({ t: 'shrine', x: b.x, y: b.y, r });
          for (const e of this.enemies) {
            if (e.dead || dist(e.x, e.y, b.x, b.y) > r) continue;
            this.ignite(e, Math.max(5, this.cfg.circle.burnDps), 3);
            this.damage(e, this.cfg.shrineDamage, 'warmth', 'shrine');
          }
          break;
        }
      }
    }
  }

  // ── Animals ──
  private updateUnits(dt: number) {
    const c = this.circle;
    for (const u of this.units) {
      const s = this.cfg.units[u.type];
      u.flash = Math.max(0, u.flash - dt);
      u.bob += dt * 8;
      u.warmed = dist(u.x, u.y, c.x, c.y) < this.cfg.circle.radius;
      u.attackT -= dt;
      let tgt = u.target !== null ? this.enemies.find((e) => e.id === u.target && !e.dead) : undefined;
      const findRange = u.type === 'owl' ? s.range + 40 : Infinity;
      if (!tgt || (u.type !== 'owl' && dist(tgt.x, tgt.y, WORLD.cx, WORLD.cy) > s.guard + 40)) {
        tgt = undefined; let best = Infinity;
        for (const e of this.enemies) {
          if (e.dead || e.fleeing) continue;
          if (u.type !== 'owl' && dist(e.x, e.y, WORLD.cx, WORLD.cy) > s.guard) continue;
          const d = dist(e.x, e.y, u.x, u.y);
          if (d < best && d < findRange) { best = d; tgt = e; }
        }
        u.target = tgt ? tgt.id : null;
      }
      if (u.type === 'owl') {
        // Owls circle the light and shoot what is near.
        const a = this.time * 1.6 + u.home;
        this.moveToward(u, c.x + Math.cos(a) * 46, c.y + Math.sin(a) * 46, s.speed, dt);
        if (tgt && dist(tgt.x, tgt.y, u.x, u.y) < s.range && u.attackT <= 0) {
          u.attackT = s.attackInterval;
          this.events.push({ t: 'shot', x1: u.x, y1: u.y, x2: tgt.x, y2: tgt.y });
          if (tgt.markT <= 0) this.stats.marked++;
          tgt.markT = 4;
          this.damage(tgt, s.damage * (u.warmed ? 1 + this.cfg.warmBonus : 1), s.damageType, 'owl');
        }
        continue;
      }
      if (tgt) {
        const reach = s.radius + tgt.def.radius + s.range;
        const d = dist(tgt.x, tgt.y, u.x, u.y);
        u.facing = Math.atan2(tgt.y - u.y, tgt.x - u.x);
        if (d > reach) this.moveToward(u, tgt.x, tgt.y, s.speed, dt);
        else if (u.attackT <= 0) {
          u.attackT = s.attackInterval;
          const mul = u.warmed ? 1 + this.cfg.warmBonus : 1;
          if (this.cfg.fireQuills && u.type === 'hedgehog' && u.warmed) this.ignite(tgt, Math.max(4, this.cfg.circle.burnDps), 3);
          this.damage(tgt, s.damage * mul, s.damageType, u.type);
        }
      } else {
        const r = WORLD.treeR + 34 + (u.type === 'badger' ? 18 : 0);
        this.moveToward(u, WORLD.cx + Math.cos(u.home) * r, WORLD.cy + Math.sin(u.home) * r, s.speed * 0.6, dt);
      }
    }
  }

  private moveToward(o: { x: number; y: number; facing: number }, x: number, y: number, speed: number, dt: number) {
    const dx = x - o.x, dy = y - o.y, d = Math.hypot(dx, dy);
    if (d < 1) return;
    const step = Math.min(d, speed * dt);
    o.x += (dx / d) * step; o.y += (dy / d) * step;
    o.facing = Math.atan2(dy, dx);
  }

  damageUnit(u: Unit, amount: number) {
    u.hp -= amount; u.flash = 0.12;
    if (u.hp <= 0 && !u.dead) {
      u.dead = true;
      const b = this.buildings.find((b) => b.id === u.from);
      if (b) b.alive--;
      this.events.push({ t: 'unitDie', x: u.x, y: u.y, type: u.type });
    }
  }

  // ── Enemies ──
  private updateEnemies(dt: number) {
    const cx = WORLD.cx, cy = WORLD.cy;
    for (const e of this.enemies) {
      if (e.dead) continue;
      e.flash = Math.max(0, e.flash - dt);
      if (e.markT > 0) e.markT -= dt;
      if (e.burnT > 0) {
        e.burnT -= dt;
        this.damage(e, e.burnDps * dt, 'warmth', 'burn');
        if (e.dead) continue;
      }
      if (e.fleeing) {
        const a = Math.atan2(e.y - cy, e.x - cx);
        e.x += Math.cos(a) * e.def.speed * 2.2 * dt; e.y += Math.sin(a) * e.def.speed * 2.2 * dt;
        e.facing = a; e.attacking = null;
        if (e.x < -60 || e.x > WORLD.w + 60 || e.y < -60 || e.y > WORLD.h + 60) e.dead = true;
        continue;
      }
      if (e.def.boss) this.bossBrain(e, dt);
      if (e.dashT > 0) {
        e.dashT -= dt;
        e.x += e.dashX * 380 * dt; e.y += e.dashY * 380 * dt;
        e.attacking = null;
        continue;
      }
      // Blocked by an animal?
      let blocker: Unit | undefined;
      for (const u of this.units) {
        if (u.dead || u.type === 'owl') continue;
        if (dist(u.x, u.y, e.x, e.y) < e.def.radius + this.cfg.units[u.type].radius + 3) { blocker = u; break; }
      }
      const dTree = dist(e.x, e.y, cx, cy);
      const reach = WORLD.treeR + e.def.radius - 4;
      if (blocker) {
        e.attacking = blocker.id;
        e.facing = Math.atan2(blocker.y - e.y, blocker.x - e.x);
      } else if (dTree <= reach) {
        e.attacking = 'tree';
        e.facing = Math.atan2(cy - e.y, cx - e.x);
      } else {
        e.attacking = null;
        // Walk toward the tree with a gentle curve so they do not all arrive in a line.
        const a = Math.atan2(cy - e.y, cx - e.x) + e.offset * Math.min(1, (dTree - reach) / 400);
        const slow = this.cfg.bramble > 0 && dTree < 230 ? 1 - this.cfg.bramble : 1;
        const sp = e.def.speed * slow * (e.def.boss && e.phase2 ? 1.25 : 1);
        e.x += Math.cos(a) * sp * dt; e.y += Math.sin(a) * sp * dt;
        e.facing = a;
      }
      if (e.attacking !== null) {
        e.attackT -= dt;
        if (e.attackT <= 0) {
          e.attackT = e.def.attackInterval;
          if (e.attacking === 'tree') {
            this.tree.hp -= e.def.damage;
            this.events.push({ t: 'treeHit', amount: e.def.damage, boss: !!e.def.boss });
          } else if (blocker) this.damageUnit(blocker, e.def.damage);
        }
      }
    }
    // Keep enemies from stacking on top of each other.
    const es = this.enemies;
    for (let i = 0; i < es.length; i++) {
      const a = es[i]; if (a.dead) continue;
      for (let j = i + 1; j < es.length; j++) {
        const b = es[j]; if (b.dead) continue;
        const dx = b.x - a.x, dy = b.y - a.y, min = (a.def.radius + b.def.radius) * 0.9;
        const d2 = dx * dx + dy * dy;
        if (d2 >= min * min || d2 === 0) continue;
        const d = Math.sqrt(d2), push = (min - d) / 2;
        const wa = a.def.boss ? 0.1 : 1, wb = b.def.boss ? 0.1 : 1;
        a.x -= (dx / d) * push * wa; a.y -= (dy / d) * push * wa;
        b.x += (dx / d) * push * wb; b.y += (dy / d) * push * wb;
      }
    }
  }

  private bossBrain(b: Enemy, dt: number) {
    if (!b.phase2 && b.hp < b.maxHp * 0.5) {
      b.phase2 = true;
      this.events.push({ t: 'banner', text: 'The Jarl calls his hounds!', tone: 'boss' });
    }
    if (b.phase2) {
      b.summonT -= dt;
      if (b.summonT <= 0) {
        b.summonT = 9;
        for (let i = 0; i < 4; i++) {
          const a = this.rand() * Math.PI * 2;
          this.spawnEnemy('hound', b.x + Math.cos(a) * 50, b.y + Math.sin(a) * 50);
        }
      }
    }
  }

  // ── Dig spots ──
  private updateDigs(dt: number) {
    const c = this.circle;
    for (const s of this.digs) {
      if (s.state === 'waiting' && this.time >= s.appearAt) s.state = 'open';
      if (s.state !== 'open') continue;
      if (this.time > s.expireAt) { s.state = 'gone'; continue; }
      if (dist(s.x, s.y, c.x, c.y) < this.cfg.circle.radius * 0.7) s.progress += dt;
      else s.progress = Math.max(0, s.progress - dt * 0.25);
      if (s.progress >= this.cfg.rewards.digTime) {
        s.state = 'done';
        const name = this.digNames[this.stats.digs] ?? 'Buried treasure';
        this.stats.digs++;
        this.events.push({ t: 'dig', x: s.x, y: s.y, name });
        this.events.push({ t: 'banner', text: name, sub: 'Dug up from the moss', tone: 'good' });
      }
    }
  }

  private checkEnd(dt: number) {
    if (this.tree.hp <= 0) {
      this.tree.hp = 0;
      this.finish('loss');
    } else if (this.stats.bossKilled) {
      this.winT += dt;
      if (this.winT > 2.5 || this.enemies.length === 0) this.finish('win');
    }
  }

  retreat() { if (!this.outcome) this.finish('loss'); }

  private finish(o: 'win' | 'loss') {
    this.outcome = o;
    const s = this.stats;
    s.progress = this.progress;
    s.xp = Math.round(s.xp + (10 + 40 * s.progress) * this.cfg.rewards.xpMul + (o === 'win' ? 100 : 0));
    s.bread = Math.floor(s.bread + 6);
  }
}

export const dist = (x1: number, y1: number, x2: number, y2: number) => Math.hypot(x2 - x1, y2 - y1);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
