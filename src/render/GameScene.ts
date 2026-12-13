// Draws the battle (and the calm village between rounds). Reads the simulation, never changes
// game rules. Input only moves the light's target.
import Phaser from 'phaser';
import { Battle, WORLD, plotPos, type Enemy, type Unit } from '../sim/battle';
import { makeGround, makeTextures } from './textures';
import { sfx } from './sfx';
import type { BuildingId, ChapterDef } from '../data/types';

interface Ent { body: Phaser.GameObjects.Image; shadow: Phaser.GameObjects.Image; extra?: Phaser.GameObjects.Image; mark?: Phaser.GameObjects.Image }

const UNIT_SCALE: Record<string, number> = { hedgehog: 0.8, badger: 0.78, owl: 0.8 };
const ENEMY_SCALE = 0.78;

export class GameScene extends Phaser.Scene {
  battle: Battle | null = null;
  paused = false;
  onEnd: ((b: Battle) => void) | null = null;
  onHud: ((b: Battle) => void) | null = null;
  onBanner: ((text: string, sub?: string, tone?: string) => void) | null = null;

  private ready!: Promise<void>;
  private resolveReady!: () => void;
  private chapter!: ChapterDef;
  private ground!: Phaser.GameObjects.Image;
  private tree!: Phaser.GameObjects.Image;
  private treeGlow!: Phaser.GameObjects.Image;
  private heart!: Phaser.GameObjects.Image;
  private frost: Phaser.GameObjects.Image[] = [];
  private light!: { glow: Phaser.GameObjects.Image; disk: Phaser.GameObjects.Image; ring: Phaser.GameObjects.Image; runes: Phaser.GameObjects.Image; hint: Phaser.GameObjects.Text };
  private bars!: Phaser.GameObjects.Graphics;
  private fx!: Phaser.GameObjects.Graphics;
  private emit!: Record<'embers' | 'sparks' | 'puff' | 'leaves' | 'fire' | 'gold' | 'ambient' | 'frostPuff', Phaser.GameObjects.Particles.ParticleEmitter>;
  private ents = new Map<number, Ent>();
  private buildingSprites: Phaser.GameObjects.Image[] = [];
  private digSprites = new Map<number, Phaser.GameObjects.Image>();
  private dragging = false;
  private dragOffset = { x: 0, y: 0 };
  private everDragged = false;
  private endTimer = -1;
  private ended = false;
  private acc = 0;
  private treeShake = 0;

  constructor() {
    super('game');
    this.ready = new Promise((r) => (this.resolveReady = r));
  }

  whenReady() { return this.ready; }

  create() {
    makeTextures(this);
    this.cameras.main.centerOn(WORLD.cx, WORLD.cy + 330).setZoom(1.3);
    this.bars = this.add.graphics().setDepth(40);
    this.fx = this.add.graphics().setDepth(32).setBlendMode(Phaser.BlendModes.ADD);
    const add = (key: string, depth: number, blend = false) => {
      const i = this.add.image(WORLD.cx, WORLD.cy, key).setDepth(depth);
      if (blend) i.setBlendMode(Phaser.BlendModes.ADD);
      return i;
    };
    this.ground = add('glow', 0); // replaced by setChapter
    this.treeGlow = add('glow', 1, true).setTint(0xff8a2a);
    this.tree = add('tree', 20).setScale(0.62);
    this.heart = add('glow', 19, true).setTint(0xffb050).setScale(0.5);
    this.light = {
      glow: add('glow', 2, true).setTint(0xffa040).setAlpha(0.5),
      disk: add('disk', 30, true).setTint(0xffc070),
      ring: add('ring', 31, true).setTint(0xffd890),
      runes: add('runes', 31, true).setTint(0xffe3a8).setAlpha(0.55),
      hint: this.add.text(0, 0, 'Drag the light', { fontFamily: 'Georgia, serif', fontSize: '30px', color: '#fff1d0', stroke: '#2a1608', strokeThickness: 6 }).setOrigin(0.5).setDepth(60),
    };
    for (const k of ['frost1', 'frost2', 'frost3']) this.frost.push(add(k, 50).setScale(2).setAlpha(0));

    const ember = { lifespan: { min: 1400, max: 2600 }, speedY: { min: -40, max: -15 }, speedX: { min: -14, max: 14 }, scale: { start: 0.55, end: 0 }, alpha: { start: 1, end: 0 }, blendMode: 'ADD', tint: [0xffd27a, 0xffa040, 0xff7a2a] };
    this.emit = {
      embers: this.add.particles(WORLD.cx, WORLD.cy, 'spark', { ...ember, frequency: 70, emitZone: { type: 'random', source: new Phaser.Geom.Circle(0, 0, 60) } as never }).setDepth(22),
      sparks: this.add.particles(0, 0, 'spark', { emitting: false, lifespan: 380, speed: { min: 60, max: 200 }, scale: { start: 0.6, end: 0 }, blendMode: 'ADD', tint: [0xffe2a0, 0xffb347] }).setDepth(33),
      puff: this.add.particles(0, 0, 'dot', { emitting: false, lifespan: 600, speed: { min: 20, max: 80 }, scale: { start: 1.2, end: 0 }, alpha: { start: 0.5, end: 0 }, tint: 0xcfc6b8 }).setDepth(12),
      leaves: this.add.particles(0, 0, 'leaf', { emitting: false, lifespan: 1400, speed: { min: 30, max: 120 }, rotate: { min: 0, max: 360 }, scale: { start: 1, end: 0.6 }, alpha: { start: 1, end: 0 }, tint: [0xc8571b, 0xe08a2c, 0xd9b13b] }).setDepth(12),
      fire: this.add.particles(0, 0, 'spark', { emitting: false, lifespan: 500, speedY: { min: -70, max: -30 }, speedX: { min: -15, max: 15 }, scale: { start: 0.7, end: 0 }, blendMode: 'ADD', tint: [0xff9a3c, 0xff5a1a, 0xffd27a] }).setDepth(34),
      gold: this.add.particles(0, 0, 'spark', { emitting: false, lifespan: 900, speed: { min: 40, max: 160 }, scale: { start: 0.8, end: 0 }, blendMode: 'ADD', tint: [0xfff1a0, 0xffcf3a, 0xffffff] }).setDepth(35),
      ambient: this.add.particles(0, 0, 'leaf', { frequency: 420, lifespan: 9000, speedY: { min: 25, max: 55 }, speedX: { min: -25, max: 25 }, rotate: { start: 0, end: 540 }, alpha: { start: 0.9, end: 0.2 }, scale: { min: 0.8, max: 1.3 }, tint: [0xc8571b, 0xe08a2c, 0xd9b13b, 0xa8331c], emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(-40, -60, WORLD.w + 80, 40) } as never }).setDepth(45),
      frostPuff: this.add.particles(0, 0, 'spark', { emitting: false, lifespan: 700, speed: { min: 20, max: 90 }, scale: { start: 0.9, end: 0 }, tint: [0xe8f8ff, 0xbfe9ff], blendMode: 'ADD' }).setDepth(51),
    };

    if (this.renderer.type === Phaser.WEBGL) {
      try {
        Phaser.Actions.AddEffectBloom(this.cameras.main, { threshold: 0.8, blurRadius: 3, blurSteps: 3, blendAmount: 0.55 });
        this.cameras.main.filters.external.addVignette(0.5, 0.5, 0.95, 0.3);
      } catch (err) { console.warn('filters unavailable', err); }
    }

    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => this.pointerDown(p));
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => this.pointerMove(p));
    this.input.on('pointerup', () => (this.dragging = false));
    this.input.on('pointerupoutside', () => (this.dragging = false));
    this.showLight(false);
    this.resolveReady();
  }

  setChapter(ch: ChapterDef) {
    this.chapter = ch;
    makeGround(this, ch);
    this.ground.setTexture('ground').setDepth(0).setBlendMode(Phaser.BlendModes.NORMAL).clearTint().setAlpha(1);
  }

  /** The village between rounds: tree, buildings, falling leaves. */
  showVillage(buildings: BuildingId[]) {
    this.clearBattle();
    this.placeBuildings(buildings);
    this.cameras.main.pan(WORLD.cx, WORLD.cy + 330, 900, 'Sine.easeInOut', true);
    this.cameras.main.zoomTo(1.3, 900, 'Sine.easeInOut', true);
    this.updateTreeVisuals(1);
  }

  startBattle(b: Battle) {
    this.clearBattle();
    this.battle = b;
    this.paused = false;
    this.endTimer = -1;
    this.ended = false;
    this.acc = 0;
    this.placeBuildings(b.cfg.buildings);
    for (const d of b.digs) {
      this.digSprites.set(d.id, this.add.image(d.x, d.y, 'digspot').setDepth(3).setBlendMode(Phaser.BlendModes.ADD).setVisible(false));
    }
    this.cameras.main.pan(WORLD.cx, WORLD.cy, 700, 'Sine.easeInOut', true);
    this.cameras.main.zoomTo(1, 700, 'Sine.easeInOut', true);
    this.showLight(true);
  }

  private clearBattle() {
    this.battle = null;
    for (const e of this.ents.values()) { e.body.destroy(); e.shadow.destroy(); e.extra?.destroy(); e.mark?.destroy(); }
    this.ents.clear();
    for (const s of this.digSprites.values()) s.destroy();
    this.digSprites.clear();
    this.bars.clear(); this.fx.clear();
    this.showLight(false);
    for (const f of this.frost) f.setAlpha(0);
  }

  private placeBuildings(list: BuildingId[]) {
    for (const s of this.buildingSprites) s.destroy();
    this.buildingSprites = list.map((t, i) => {
      const p = plotPos(i);
      return this.add.image(p.x, p.y, 'b_' + t).setDepth(5).setScale(0.62);
    });
  }

  private showLight(on: boolean) {
    for (const o of [this.light.glow, this.light.disk, this.light.ring, this.light.runes]) o.setVisible(on);
    this.light.hint.setVisible(on && !this.everDragged);
  }

  // ── Input: grab the light and drag it ──
  private pointerDown(p: Phaser.Input.Pointer) {
    const b = this.battle; if (!b || this.paused || b.outcome) return;
    const c = b.circle;
    const d = Math.hypot(p.worldX - c.x, p.worldY - c.y);
    if (d <= b.cfg.circle.radius + 36) {
      this.dragging = true;
      this.everDragged = true;
      this.light.hint.setVisible(false);
      this.dragOffset = { x: c.x - p.worldX, y: c.y - p.worldY };
      b.setTarget(c.x, c.y);
    }
  }
  private pointerMove(p: Phaser.Input.Pointer) {
    if (!this.dragging || !this.battle || !p.isDown) return;
    this.battle.setTarget(p.worldX + this.dragOffset.x, p.worldY + this.dragOffset.y);
  }

  update(_t: number, deltaMs: number) {
    const dt = Math.min(0.05, deltaMs / 1000);
    const b = this.battle;
    this.tree.rotation = Math.sin(this.time.now / 2400) * 0.015;
    if (!b) {
      this.updateTreeVisuals(1);
      return;
    }
    if (!this.paused) {
      const slow = b.outcome ? 0.35 : 1;
      this.acc += dt * slow;
      const step = 1 / 60;
      let n = 0;
      while (this.acc >= step && n < 5) { b.update(step); this.acc -= step; n++; }
      if (n === 5) this.acc = 0;
    }
    this.handleEvents(b);
    this.syncLight(b, dt);
    this.syncEnemies(b);
    this.syncUnits(b);
    this.syncDigs(b);
    this.drawBars(b);
    this.updateTreeVisuals(b.tree.hp / b.tree.max);
    this.onHud?.(b);
    if (b.outcome && this.endTimer < 0) {
      this.endTimer = 1.6;
      if (b.outcome === 'win') sfx.win(); else sfx.lose();
    }
    if (this.endTimer > 0 && !this.ended) {
      this.endTimer -= deltaMs / 1000;
      if (this.endTimer <= 0) { this.ended = true; this.dragging = false; this.onEnd?.(b); }
    }
  }

  private updateTreeVisuals(frac: number) {
    const t = this.time.now / 1000;
    const shake = this.treeShake > 0 ? (Math.random() - 0.5) * 6 * this.treeShake : 0;
    this.treeShake = Math.max(0, this.treeShake - 0.05);
    this.tree.setPosition(WORLD.cx + shake, WORLD.cy);
    this.treeGlow.setScale(1.8 + 2.6 * frac + Math.sin(t * 1.3) * 0.08).setAlpha(0.1 + 0.22 * frac);
    this.heart.setScale(1.1 + 0.15 * Math.sin(t * 2.2)).setAlpha(0.15 + 0.3 * frac);
    this.emit.embers.frequency = frac > 0.05 ? 50 + (1 - frac) * 250 : -1;
    // Frost creeps in as warmth fades.
    const lerp = (from: number, to: number) => Phaser.Math.Clamp((from - frac) / (from - to), 0, 1);
    this.frost[0].setAlpha(0.55 * lerp(0.85, 0.55));
    this.frost[1].setAlpha(0.6 * lerp(0.55, 0.3));
    this.frost[2].setAlpha(0.7 * lerp(0.3, 0.05));
  }

  private syncLight(b: Battle, dt: number) {
    const c = b.circle, r = b.cfg.circle.radius;
    const t = this.time.now / 1000;
    const tickPhase = Math.max(0, c.tickT / b.cfg.circle.tickInterval); // 1 right after a tick
    const pulse = 1 + tickPhase * 0.05 + c.pulseFlash * 0.15;
    this.light.glow.setPosition(c.x, c.y).setScale((r * 5.2) / 256).setAlpha(0.45 + c.pulseFlash * 0.3);
    this.light.disk.setPosition(c.x, c.y).setScale(((r * 2) / 256) * pulse).setAlpha(this.dragging ? 0.95 : 0.75);
    this.light.ring.setPosition(c.x, c.y).setScale(((r * 2) / 496) * pulse).setAlpha(0.7 + tickPhase * 0.3);
    this.light.runes.setPosition(c.x, c.y).setScale((r * 2.1) / 512).setRotation(t * 0.4).setAlpha(this.dragging ? 0.8 : 0.45);
    this.light.hint.setPosition(c.x, c.y - r - 34).setAlpha(0.6 + Math.sin(t * 4) * 0.4);
    void dt;
  }

  private ent(id: number, key: string, scale: number, flying = false): Ent {
    let e = this.ents.get(id);
    if (!e) {
      e = {
        shadow: this.add.image(0, 0, 'shadow').setDepth(flying ? 9 : 8).setAlpha(flying ? 0.35 : 0.6),
        body: this.add.image(0, 0, key).setDepth(flying ? 26 : 10).setScale(scale),
      };
      this.ents.set(id, e);
    }
    return e;
  }

  private syncEnemies(b: Battle) {
    const seen = new Set<number>();
    const t = this.time.now / 1000;
    for (const en of b.enemies) {
      seen.add(en.id);
      const boss = !!en.def.boss;
      const e = this.ent(en.id, en.def.id, ENEMY_SCALE);
      const walk = en.attacking === null ? Math.sin(t * 10 + en.id) * 0.06 : 0;
      const chop = en.attacking !== null ? Math.sin(t * (6 / en.def.attackInterval)) * 0.18 : 0;
      e.body.setPosition(en.x, en.y).setRotation(en.facing + chop).setScale(ENEMY_SCALE * (1 + walk), ENEMY_SCALE * (1 - walk));
      e.shadow.setPosition(en.x + 4, en.y + 8).setScale((en.def.radius * 3.8) / 64);
      if (en.flash > 0) e.body.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
      else if (en.glimmer) e.body.setTint(0xffe07a).setTintMode(Phaser.TintModes.MULTIPLY);
      else e.body.clearTint();
      if (en.fleeing) e.body.setAlpha(0.8);
      if (en.glimmer && !e.extra) e.extra = this.add.image(0, 0, 'glow').setBlendMode(Phaser.BlendModes.ADD).setTint(0xffd84a).setDepth(9);
      if (e.extra) e.extra.setPosition(en.x, en.y).setScale(0.35 + Math.sin(t * 6) * 0.05).setAlpha(0.7);
      if (en.glimmer && Math.random() < 0.08) this.emit.gold.emitParticleAt(en.x, en.y, 1);
      if (en.burnT > 0 && Math.random() < 0.35) this.emit.fire.emitParticleAt(en.x + (Math.random() - 0.5) * 14, en.y, 1);
      if (en.markT > 0) {
        if (!e.mark) e.mark = this.add.image(0, 0, 'mark').setDepth(27).setBlendMode(Phaser.BlendModes.ADD);
        e.mark.setVisible(true).setPosition(en.x, en.y).setRotation(t * 2).setScale((en.def.radius * 2.4) / 32).setAlpha(0.6);
      } else e.mark?.setVisible(false);
      if (boss && en.dashT > 0 && Math.random() < 0.6) this.emit.puff.emitParticleAt(en.x, en.y, 1);
    }
    this.cull(seen, (id) => b.units.some((u) => u.id === id));
  }

  private syncUnits(b: Battle) {
    const t = this.time.now / 1000;
    for (const u of b.units) {
      const flying = u.type === 'owl';
      const e = this.ent(u.id, u.type, UNIT_SCALE[u.type], flying);
      const hop = u.target !== null ? Math.abs(Math.sin(u.bob)) * 0.08 : 0;
      const s = UNIT_SCALE[u.type];
      e.body.setPosition(u.x, u.y - (flying ? 10 + Math.sin(t * 3 + u.id) * 3 : 0)).setRotation(u.facing).setScale(s * (1 + hop));
      e.shadow.setPosition(u.x + (flying ? 10 : 2), u.y + (flying ? 16 : 5)).setScale((b.cfg.units[u.type].radius * 3.6) / 64);
      if (u.flash > 0) e.body.setTint(0xff9090).setTintMode(Phaser.TintModes.FILL);
      else if (u.warmed) e.body.setTint(0x40240c).setTintMode(Phaser.TintModes.ADD);
      else e.body.clearTint();
      if (u.warmed && Math.random() < 0.04) this.emit.fire.emitParticleAt(u.x, u.y, 1);
    }
  }

  private cull(seenEnemies: Set<number>, isUnit: (id: number) => boolean) {
    for (const [id, e] of this.ents) {
      if (seenEnemies.has(id) || isUnit(id)) continue;
      e.body.destroy(); e.shadow.destroy(); e.extra?.destroy(); e.mark?.destroy();
      this.ents.delete(id);
    }
  }

  private syncDigs(b: Battle) {
    const t = this.time.now / 1000;
    this.fx.clear();
    for (const d of b.digs) {
      const s = this.digSprites.get(d.id)!;
      const open = d.state === 'open';
      s.setVisible(open);
      if (!open) continue;
      const left = d.expireAt - b.time;
      s.setScale(0.9 + Math.sin(t * 3) * 0.08).setAlpha(left < 8 ? 0.4 + 0.4 * Math.abs(Math.sin(t * 8)) : 0.9);
      if (d.progress > 0) {
        const f = d.progress / b.cfg.rewards.digTime;
        this.fx.lineStyle(6, 0xfff1a0, 0.95);
        this.fx.beginPath();
        this.fx.arc(d.x, d.y, 40, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2);
        this.fx.strokePath();
        if (Math.random() < 0.3) this.emit.puff.emitParticleAt(d.x + (Math.random() - 0.5) * 30, d.y + (Math.random() - 0.5) * 30, 1);
      }
    }
  }

  private drawBars(b: Battle) {
    const g = this.bars; g.clear();
    for (const e of b.enemies) {
      if (e.def.boss || e.maxHp < 100 || e.hp >= e.maxHp) continue;
      const w = 36, x = e.x - w / 2, y = e.y - e.def.radius - 12;
      g.fillStyle(0x000000, 0.5).fillRect(x - 1, y - 1, w + 2, 6);
      g.fillStyle(0xff6a3a, 1).fillRect(x, y, w * Math.max(0, e.hp / e.maxHp), 4);
    }
    for (const u of b.units) {
      if (u.hp >= u.maxHp) continue;
      const w = 22, x = u.x - w / 2, y = u.y - 20;
      g.fillStyle(0x000000, 0.5).fillRect(x - 1, y - 1, w + 2, 5);
      g.fillStyle(0x9be36a, 1).fillRect(x, y, w * Math.max(0, u.hp / u.maxHp), 3);
    }
  }

  private pop(x: number, y: number, text: string, color: string, size = 26) {
    const t = this.add.text(x, y, text, { fontFamily: 'Georgia, serif', fontSize: `${size}px`, color, stroke: '#1a0e05', strokeThickness: 5, fontStyle: 'bold' })
      .setOrigin(0.5).setDepth(55);
    this.tweens.add({ targets: t, y: y - 60, alpha: 0, duration: 1300, ease: 'Cubic.easeOut', onComplete: () => t.destroy() });
  }

  private handleEvents(b: Battle) {
    for (const ev of b.events) {
      switch (ev.t) {
        case 'hit':
          if (ev.type !== 'warmth' || Math.random() < 0.35) this.emit.sparks.emitParticleAt(ev.x, ev.y, ev.big ? 6 : 2);
          if (ev.big) this.pop(ev.x, ev.y - 10, String(Math.round(ev.amount)), '#ffe08a', 22);
          if (ev.type !== 'warmth') sfx.hit();
          break;
        case 'die':
          this.emit.puff.emitParticleAt(ev.x, ev.y, ev.boss ? 40 : 8);
          this.emit.leaves.emitParticleAt(ev.x, ev.y, ev.boss ? 30 : 4);
          if (ev.glimmer) this.emit.gold.emitParticleAt(ev.x, ev.y, 24);
          if (ev.boss) { this.cameras.main.shake(600, 0.012); this.emit.gold.emitParticleAt(ev.x, ev.y, 60); }
          sfx.die();
          break;
        case 'tick': sfx.tick(ev.pulse); if (ev.pulse) this.cameras.main.shake(80, 0.002); break;
        case 'banner': this.onBanner?.(ev.text, ev.sub, ev.tone); break;
        case 'unitSpawn': this.emit.gold.emitParticleAt(ev.x, ev.y, 6); sfx.spawn(); break;
        case 'unitDie': this.emit.puff.emitParticleAt(ev.x, ev.y, 10); sfx.unitDie(); break;
        case 'treeHit':
          this.treeShake = ev.boss ? 1 : Math.max(this.treeShake, 0.25);
          this.emit.leaves.emitParticleAt(WORLD.cx + (Math.random() - 0.5) * 60, WORLD.cy + (Math.random() - 0.5) * 60, ev.boss ? 8 : 1);
          if (ev.boss) this.cameras.main.shake(180, 0.006);
          sfx.treeHit(ev.boss);
          break;
        case 'dig': this.emit.gold.emitParticleAt(ev.x, ev.y, 50); this.pop(ev.x, ev.y - 30, ev.name, '#fff1b0', 28); sfx.dig(); break;
        case 'loot':
          if (ev.kind === 'amber') { this.pop(ev.x, ev.y - 20, '+1 Amber', '#ffcf3a'); sfx.amber(); }
          else if (ev.kind === 'iron') this.pop(ev.x, ev.y - 50, `+${ev.amount} Iron`, '#d6dde6', 32);
          else this.pop(ev.x, ev.y - 30, `+${Math.round(ev.amount)} 🍞`, '#ffe3b0', 22);
          break;
        case 'shrine': {
          const ring = this.add.image(ev.x, ev.y, 'ring').setBlendMode(Phaser.BlendModes.ADD).setTint(0xff9a3c).setDepth(31).setScale(0.1);
          this.tweens.add({ targets: ring, scale: (ev.r * 2) / 496, alpha: 0, duration: 700, ease: 'Cubic.easeOut', onComplete: () => ring.destroy() });
          break;
        }
        case 'evade': this.emit.puff.emitParticleAt(ev.x, ev.y, 14); sfx.evade(); break;
        case 'shot': {
          const g = this.add.graphics().setDepth(28).setBlendMode(Phaser.BlendModes.ADD);
          g.lineStyle(2, 0xd9b8ff, 0.9).lineBetween(ev.x1, ev.y1 - 10, ev.x2, ev.y2);
          this.tweens.add({ targets: g, alpha: 0, duration: 220, onComplete: () => g.destroy() });
          break;
        }
        case 'ignite': this.emit.fire.emitParticleAt(ev.x, ev.y, 5); break;
        case 'bossSpawn': sfx.boss(); this.cameras.main.shake(700, 0.006); break;
      }
    }
    b.events.length = 0;
  }
}

export type { Enemy, Unit };
