// Draws the battle and the calm grove between rounds, in a storybook 3/4 view.
// It reads the simulation and never changes game rules; input only moves the light's target.
import Phaser from 'phaser';
import { Battle, PERSP, WORLD, BURROW_POS, type Enemy } from '../sim/battle';
import { loadArt, makeTextures, ART_SCALE } from './textures';
import { sfx } from './sfx';

const BASE_Y = WORLD.cy * PERSP; // where the trunk meets the ground, on screen
const sy = (gy: number) => gy * PERSP;

interface Ent { body: Phaser.GameObjects.Image; kind: string }

export class GameScene extends Phaser.Scene {
  battle: Battle | null = null;
  paused = false;
  onEnd: ((b: Battle) => void) | null = null;
  onHud: ((b: Battle) => void) | null = null;
  onFirst: ((enemy: string) => void) | null = null;
  onBoss: ((kind: 'spawn' | 'beaten') => void) | null = null;
  onDig: (() => void) | null = null;

  private readyP: Promise<void>;
  private resolveReady!: () => void;
  private trunk!: Phaser.GameObjects.Image;
  private crown!: Phaser.GameObjects.Image;
  private owl!: Phaser.GameObjects.Image;
  private burrow!: Phaser.GameObjects.Image;
  private lightDisc!: Phaser.GameObjects.Image;
  private lightRing!: Phaser.GameObjects.Image;
  private lightGlow!: Phaser.GameObjects.Image;
  private hint!: Phaser.GameObjects.Text;
  private bars!: Phaser.GameObjects.Graphics;
  private digG!: Phaser.GameObjects.Graphics;
  private fx!: Record<'stars' | 'dust' | 'leaves' | 'sparkle' | 'flies' | 'fire', Phaser.GameObjects.Particles.ParticleEmitter>;
  private ents = new Map<number, Ent>();
  private digSprites = new Map<number, Phaser.GameObjects.Image>();
  private dragging = false;
  private dragOffset = { x: 0, y: 0 };
  private everDragged = false;
  private endTimer = -1;
  private ended = false;
  private acc = 0;
  private crownFade = 1;
  private shake = 0;
  private felled = false;

  constructor() {
    super('game');
    this.readyP = new Promise((r) => (this.resolveReady = r));
  }
  whenReady() { return this.readyP; }

  create() {
    makeTextures(this);
    this.cameras.main.setBackgroundColor('#2f5a3f');
    loadArt(this).then(() => this.build());
  }

  private build() {
    this.add.image(360, 640, 'ground').setDepth(-1000);
    this.scenery();
    this.trunk = this.add.image(WORLD.cx, BASE_Y + 14, 'trunk').setOrigin(0.5, 1).setScale(ART_SCALE * 1.1).setDepth(BASE_Y);
    this.crown = this.add.image(WORLD.cx, BASE_Y - 205, 'crown').setScale(ART_SCALE * 1.15).setDepth(BASE_Y + 2);
    this.owl = this.add.image(WORLD.cx + 70, BASE_Y - 318, 'owl').setOrigin(0.5, 1).setScale(ART_SCALE * 0.7).setDepth(BASE_Y + 3);
    this.burrow = this.add.image(BURROW_POS.x, sy(BURROW_POS.y), 'burrow').setOrigin(0.5, 0.85).setScale(ART_SCALE).setDepth(sy(BURROW_POS.y) - 10).setVisible(false);
    this.lightGlow = this.add.image(0, 0, 'glow').setDepth(5000).setBlendMode(Phaser.BlendModes.ADD).setTint(0xffe9a8).setAlpha(0.35);
    this.lightDisc = this.add.image(0, 0, 'lightDisc').setDepth(-500);
    this.lightRing = this.add.image(0, 0, 'lightRing').setDepth(-499);
    this.hint = this.add.text(0, 0, 'Drag the light', {
      fontFamily: 'Georgia, serif', fontSize: '30px', color: '#fffbe8', stroke: '#5a3d22', strokeThickness: 6,
    }).setOrigin(0.5).setDepth(6000);
    this.bars = this.add.graphics().setDepth(5500);
    this.digG = this.add.graphics().setDepth(-480);

    this.fx = {
      stars: this.add.particles(0, 0, 'star', { emitting: false, lifespan: 420, speed: { min: 60, max: 170 }, scale: { start: 0.6, end: 0 }, tint: [0xfff3b0, 0xffd45a, 0xffffff] }).setDepth(5200),
      dust: this.add.particles(0, 0, 'dot', { emitting: false, lifespan: 600, speed: { min: 20, max: 70 }, scale: { start: 1.3, end: 0 }, alpha: { start: 0.6, end: 0 }, tint: 0xe8dcc0 }).setDepth(5100),
      leaves: this.add.particles(0, 0, 'leaf', { emitting: false, lifespan: 1600, speedY: { min: 30, max: 90 }, speedX: { min: -60, max: 60 }, rotate: { min: 0, max: 360 }, alpha: { start: 1, end: 0 }, tint: [0x4f9466, 0x72bd84, 0x3f7f55] }).setDepth(5300),
      sparkle: this.add.particles(WORLD.cx, BASE_Y - 210, 'star', { frequency: 260, lifespan: 1200, scale: { start: 0.45, end: 0 }, alpha: { start: 1, end: 0 }, speedY: { min: -12, max: 4 }, tint: [0xf4fbff, 0xd6f0ff], emitZone: { type: 'random', source: new Phaser.Geom.Ellipse(0, 0, 260, 190) } as never }).setDepth(BASE_Y + 4),
      flies: this.add.particles(0, 0, 'glow', { emitting: false, lifespan: 900, scale: { start: 0.12, end: 0 }, speedY: { min: -40, max: -10 }, speedX: { min: -20, max: 20 }, blendMode: 'ADD', tint: [0xfff6c8, 0xffe08a] }).setDepth(5050),
      fire: this.add.particles(0, 0, 'glow', { emitting: false, lifespan: 500, scale: { start: 0.16, end: 0 }, speedY: { min: -70, max: -30 }, blendMode: 'ADD', tint: [0xff9a3c, 0xffc860] }).setDepth(5060),
    };

    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => this.pointerDown(p));
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => this.pointerMove(p));
    this.input.on('pointerup', () => (this.dragging = false));
    this.input.on('pointerupoutside', () => (this.dragging = false));
    this.showLight(false);
    this.cameras.main.centerOn(WORLD.cx, 847).setZoom(1.25);
    this.resolveReady();
  }

  private scenery() {
    const r = Phaser.Math.RND;
    r.sow(['grove']);
    const place = (key: string, x: number, y: number, s: number) =>
      this.add.image(x, y, key).setOrigin(0.5, 0.96).setScale(ART_SCALE * s).setDepth(y).setFlipX(r.frac() < 0.5);
    for (let x = -30; x < 780; x += 62) place(`ftree${r.between(0, 1)}`, x + r.between(-12, 12), 150 + r.between(0, 46), 1 + r.frac() * 0.3);
    for (let y = 300; y < 1300; y += 120) {
      place(`ftree${r.between(0, 1)}`, -26 + r.between(-10, 10), y + r.between(-20, 20), 1.1);
      place(`ftree${r.between(0, 1)}`, 746 + r.between(-10, 10), y + r.between(-20, 20), 1.1);
    }
    for (let x = 20; x < 760; x += 80) place(`ftree${r.between(0, 1)}`, x + r.between(-10, 10), 1310 + r.between(0, 30), 1.2);
    for (const [x, y] of [[120, 420], [610, 470], [90, 980], [640, 1010], [200, 1150], [540, 1180], [600, 300]]) place('bush', x, y, 1);
  }

  /** The tree is felled: the crown falls away and a stump is left. */
  private fellTree() {
    this.felled = true;
    this.fx.leaves.emitParticleAt(WORLD.cx, BASE_Y - 200, 60);
    this.cameras.main.shake(300, 0.006);
    this.tweens.add({ targets: this.crown, alpha: 0, y: this.crown.y + 60, angle: 25, duration: 700, ease: 'Quad.easeIn' });
    this.tweens.add({ targets: this.owl, alpha: 0, y: this.owl.y - 80, duration: 600 });
    this.tweens.add({ targets: this.trunk, scaleY: ART_SCALE * 1.1 * 0.35, duration: 500, ease: 'Quad.easeIn' });
  }

  /** ...and grows back, a little stronger. */
  regrowTree() {
    this.tweens.killTweensOf([this.crown, this.trunk, this.owl]);
    const s = ART_SCALE * 1.1;
    if (!this.felled) { this.trunk.setScale(s); this.crown.setAlpha(1).setAngle(0).setY(BASE_Y - 205).setScale(ART_SCALE * 1.15); this.owl.setAlpha(1); return; }
    this.felled = false;
    this.trunk.setScale(s, s * 0.35);
    this.crown.setAngle(0).setY(BASE_Y - 205).setAlpha(0).setScale(ART_SCALE * 0.4);
    this.tweens.add({ targets: this.trunk, scaleY: s, duration: 900, ease: 'Back.easeOut', delay: 300 });
    this.tweens.add({ targets: this.crown, alpha: 1, scale: ART_SCALE * 1.15, duration: 1100, ease: 'Back.easeOut', delay: 600 });
    this.tweens.add({ targets: this.owl, alpha: 1, duration: 500, delay: 1500 });
    this.time.delayedCall(900, () => this.fx.sparkle.explode(30));
  }

  showGrove(hasBurrow: boolean, regrow = true) {
    this.clearBattle();
    if (regrow) this.regrowTree();
    this.burrow?.setVisible(hasBurrow);
    this.cameras.main.pan(WORLD.cx, 847, 900, 'Sine.easeInOut', true);
    this.cameras.main.zoomTo(1.25, 900, 'Sine.easeInOut', true);
  }

  startBattle(b: Battle) {
    this.clearBattle();
    this.battle = b;
    this.felled = false; this.regrowTree(); // snap the tree upright
    this.paused = false; this.endTimer = -1; this.ended = false; this.acc = 0;
    this.burrow.setVisible(b.cfg.burrow);
    for (const d of b.digs) this.digSprites.set(d.id, this.add.image(d.x, sy(d.y), 'digspot').setScale(ART_SCALE * 1.4).setDepth(-490).setVisible(false));
    this.cameras.main.pan(WORLD.cx, 640, 500, 'Sine.easeInOut', true);
    this.cameras.main.zoomTo(1, 500, 'Sine.easeInOut', true);
    this.showLight(true);
  }

  private clearBattle() {
    this.battle = null;
    for (const e of this.ents.values()) e.body.destroy();
    this.ents.clear();
    for (const s of this.digSprites.values()) s.destroy();
    this.digSprites.clear();
    this.bars?.clear(); this.digG?.clear();
    if (this.lightDisc) this.showLight(false);
  }

  private showLight(on: boolean) {
    for (const o of [this.lightDisc, this.lightRing, this.lightGlow]) o.setVisible(on);
    this.hint.setVisible(on && !this.everDragged);
  }

  // ── Input: grab the light and drag it ──
  private pointerDown(p: Phaser.Input.Pointer) {
    const b = this.battle; if (!b || this.paused || b.outcome) return;
    const gx = p.worldX, gy = p.worldY / PERSP;
    if (Math.hypot(gx - b.light.x, gy - b.light.y) <= b.cfg.light.radius + 45) {
      this.dragging = true; this.everDragged = true; this.hint.setVisible(false);
      this.dragOffset = { x: b.light.x - gx, y: b.light.y - gy };
      b.setTarget(b.light.x, b.light.y);
    }
  }
  private pointerMove(p: Phaser.Input.Pointer) {
    if (!this.dragging || !this.battle || !p.isDown) return;
    this.battle.setTarget(p.worldX + this.dragOffset.x, p.worldY / PERSP + this.dragOffset.y);
  }

  update(_t: number, deltaMs: number) {
    if (!this.crown) return;
    const t = this.time.now / 1000;
    if (!this.felled && !this.tweens.isTweening(this.owl)) this.owl.y = BASE_Y - 318 + Math.sin(t * 1.4) * 1.5;
    this.crown.rotation = Math.sin(t * 0.7) * 0.006;
    const b = this.battle;
    if (!b) { this.crownFade = 1; this.crown.clearTint(); this.trunk.x = WORLD.cx; this.crown.x = WORLD.cx; return; }
    const dt = Math.min(0.05, deltaMs / 1000);
    if (!this.paused) {
      this.acc += dt * (b.outcome ? 0.35 : 1);
      let n = 0;
      while (this.acc >= 1 / 60 && n < 5) { b.update(1 / 60); this.acc -= 1 / 60; n++; }
      if (n === 5) this.acc = 0;
    }
    this.handleEvents(b);
    this.syncLight(b);
    this.syncEnemies(b);
    this.syncUnits(b);
    this.syncDigs(b);
    this.drawBars(b);
    this.syncTree(b, dt);
    this.onHud?.(b);
    if (b.outcome && this.endTimer < 0) {
      this.endTimer = 1.6;
      if (b.outcome === 'win') sfx.win();
      else { sfx.lose(); this.fellTree(); }
    }
    if (this.endTimer > 0 && !this.ended) {
      this.endTimer -= deltaMs / 1000;
      if (this.endTimer <= 0) { this.ended = true; this.dragging = false; this.onEnd?.(b); }
    }
  }

  private syncTree(b: Battle, dt: number) {
    // Fade the crown when anything is behind it, so nothing hides under the tree.
    let behind = false;
    const check = (x: number, y: number) => {
      const s = sy(y);
      if (s < BASE_Y - 4 && s > BASE_Y - 330 && Math.abs(x - WORLD.cx) < 165) behind = true;
    };
    for (const e of b.enemies) check(e.x, e.y);
    for (const u of b.units) check(u.x, u.y);
    check(b.light.x, b.light.y);
    this.crownFade += ((behind ? 0.42 : 1) - this.crownFade) * Math.min(1, dt * 8);
    if (!this.felled) { this.crown.setAlpha(this.crownFade); this.owl.setAlpha(this.crownFade); }
    // The tree loses colour as it is hurt.
    const f = Math.max(0, b.tree.hp / b.tree.max);
    const c = Phaser.Display.Color.Interpolate.ColorWithColor(
      Phaser.Display.Color.ValueToColor(0xd9c27a), Phaser.Display.Color.ValueToColor(0xffffff), 100, Math.round(f * 100));
    this.crown.setTint(Phaser.Display.Color.GetColor(c.r, c.g, c.b));
    this.shake = Math.max(0, this.shake - dt * 4);
    this.trunk.x = WORLD.cx + (this.shake > 0 ? (Math.random() - 0.5) * 6 * this.shake : 0);
    this.crown.x = this.trunk.x;
  }

  private syncLight(b: Battle) {
    const l = b.light, r = b.cfg.light.radius, x = l.x, y = sy(l.y);
    const beat = 1 + Math.max(0, l.tickT / b.cfg.light.interval) * 0.04 + l.pulse * 0.12;
    this.lightDisc.setPosition(x, y).setScale((2 * r * beat) / 256, (2 * r * PERSP * beat) / 256).setAlpha(this.dragging ? 1 : 0.85);
    this.lightRing.setPosition(x, y).setScale((2 * r * beat) / 512, (2 * r * PERSP * beat) / 512).setRotation(0);
    this.lightGlow.setPosition(x, y - 10).setScale((r * 3.2) / 128, (r * 2.2) / 128).setAlpha(0.22 + l.pulse * 0.3);
    if (Math.random() < 0.5) {
      const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * r;
      this.fx.flies.emitParticleAt(x + Math.cos(a) * d, y + Math.sin(a) * d * PERSP - 6, 1);
    }
    this.hint.setPosition(x, y - r * PERSP - 40).setAlpha(0.65 + Math.sin(this.time.now / 250) * 0.35);
  }

  private ent(id: number, key: string, kind: string) {
    let e = this.ents.get(id);
    if (!e) { e = { body: this.add.image(0, 0, key + '0').setOrigin(0.5, 0.96).setScale(ART_SCALE), kind }; this.ents.set(id, e); }
    return e;
  }

  private syncEnemies(b: Battle) {
    const live = new Set<number>();
    const t = this.time.now / 1000;
    for (const en of b.enemies) {
      live.add(en.id);
      const e = this.ent(en.id, en.def.id, 'enemy');
      const sc = ART_SCALE * (en.def.boss ? 1 : 1.25);
      const frame = en.attacking === null ? Math.floor(en.walk / 12) % 2 : 0;
      const k = en.def.id + frame;
      if (e.body.texture.key !== k) e.body.setTexture(k);
      const s = sy(en.y);
      const swing = en.attacking !== null ? Math.sin(t * (7 / en.def.attackInterval) + en.id) * 0.18 : 0;
      e.body.setPosition(en.x, s).setDepth(s).setFlipX(en.dir < 0).setRotation(swing * en.dir).setScale(sc);
      if (en.flash > 0) e.body.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
      else if (en.burnT > 0) e.body.setTint(0xffb080).setTintMode(Phaser.TintModes.MULTIPLY);
      else e.body.clearTint();
      e.body.setAlpha(en.fleeing ? 0.85 : 1);
      if (en.burnT > 0 && Math.random() < 0.35) this.fx.fire.emitParticleAt(en.x + (Math.random() - 0.5) * 14, s - 20, 1);
      if (en.def.boss && en.dashT > 0 && Math.random() < 0.7) this.fx.dust.emitParticleAt(en.x, s, 1);
    }
    for (const u of b.units) live.add(u.id);
    for (const [id, e] of this.ents) if (!live.has(id)) { e.body.destroy(); this.ents.delete(id); }
  }

  private syncUnits(b: Battle) {
    for (const u of b.units) {
      const e = this.ent(u.id, 'hedgehog', 'unit');
      const k = 'hedgehog' + (Math.floor(u.walk / 8) % 2);
      if (e.body.texture.key !== k) e.body.setTexture(k);
      const s = sy(u.y);
      e.body.setPosition(u.x, s).setDepth(s).setFlipX(u.dir < 0).setScale(ART_SCALE * 1.15);
      if (u.flash > 0) e.body.setTint(0xff8a8a).setTintMode(Phaser.TintModes.FILL); else e.body.clearTint();
      if (u.warm && Math.random() < 0.05) this.fx.flies.emitParticleAt(u.x, s - 16, 1);
    }
  }

  private syncDigs(b: Battle) {
    this.digG.clear();
    const t = this.time.now / 1000;
    for (const d of b.digs) {
      const s = this.digSprites.get(d.id)!;
      const open = d.state === 'open';
      s.setVisible(open);
      if (!open) continue;
      s.setAlpha(0.75 + Math.sin(t * 4) * 0.25);
      if (Math.random() < 0.08) this.fx.stars.emitParticleAt(d.x, sy(d.y), 1);
      if (d.progress > 0) {
        this.digG.lineStyle(6, 0x8a5a2a, 0.9).beginPath();
        this.digG.arc(d.x, sy(d.y), 34, -Math.PI / 2, -Math.PI / 2 + (d.progress / b.cfg.digTime) * Math.PI * 2).strokePath();
        if (Math.random() < 0.3) this.fx.dust.emitParticleAt(d.x, sy(d.y), 1);
      }
    }
  }

  private drawBars(b: Battle) {
    const g = this.bars; g.clear();
    const bar = (x: number, y: number, w: number, f: number, col: number) => {
      g.fillStyle(0x3a2a1e, 0.7).fillRoundedRect(x - w / 2 - 1, y - 1, w + 2, 6, 3);
      g.fillStyle(col, 1).fillRoundedRect(x - w / 2, y, w * Math.max(0, f), 4, 2);
    };
    for (const e of b.enemies) if (!e.def.boss && e.maxHp >= 60 && e.hp < e.maxHp) bar(e.x, sy(e.y) - 66, 34, e.hp / e.maxHp, 0xe0603a);
    for (const u of b.units) if (u.hp < u.maxHp) bar(u.x, sy(u.y) - 30, 24, u.hp / u.maxHp, 0x7cc35a);
  }

  /** A defeated enemy drops its tool and runs off the map. */
  private runner(enemy: string, x: number, gy: number, boss: boolean) {
    const s = sy(gy);
    const dir = x < WORLD.cx ? -1 : 1;
    const img = this.add.image(x, s, enemy + '1').setOrigin(0.5, 0.96).setScale(ART_SCALE * (boss ? 1 : 1.25)).setFlipX(dir < 0).setDepth(s);
    this.tweens.add({ targets: img, x: x + dir * (boss ? 520 : 260), y: s - 30, alpha: 0, duration: boss ? 2200 : 900, ease: 'Quad.easeIn', onComplete: () => img.destroy() });
    this.tweens.add({ targets: img, angle: { from: -6, to: 6 }, duration: 120, yoyo: true, repeat: boss ? 9 : 4 });
  }

  private handleEvents(b: Battle) {
    for (const ev of b.events) {
      switch (ev.t) {
        case 'hit': if (ev.type !== 'light' || Math.random() < 0.3) this.fx.stars.emitParticleAt(ev.x, sy(ev.y) - 20, ev.big ? 5 : 1); if (ev.type !== 'light') sfx.hit(); break;
        case 'die':
          this.fx.dust.emitParticleAt(ev.x, sy(ev.y), ev.boss ? 30 : 6);
          this.fx.stars.emitParticleAt(ev.x, sy(ev.y) - 24, ev.boss ? 30 : 3);
          this.runner(ev.enemy, ev.x, ev.y, ev.boss);
          sfx.die();
          break;
        case 'tick': sfx.tick(ev.pulse); break;
        case 'firstOf': this.onFirst?.(ev.enemy); break;
        case 'unitSpawn': this.fx.stars.emitParticleAt(ev.x, sy(ev.y), 5); sfx.spawn(); break;
        case 'unitDie': this.fx.dust.emitParticleAt(ev.x, sy(ev.y), 10); sfx.unitDie(); break;
        case 'treeHit':
          this.shake = Math.max(this.shake, ev.boss ? 1 : 0.35);
          this.fx.leaves.emitParticleAt(WORLD.cx + (Math.random() - 0.5) * 200, BASE_Y - 200 + (Math.random() - 0.5) * 120, ev.boss ? 8 : 1);
          if (ev.boss) this.cameras.main.shake(160, 0.005);
          sfx.treeHit(ev.boss);
          break;
        case 'dig': this.fx.stars.emitParticleAt(ev.x, sy(ev.y), 40); sfx.dig(); this.onDig?.(); break;
        case 'evade': this.fx.dust.emitParticleAt(ev.x, sy(ev.y), 14); sfx.evade(); break;
        case 'ignite': this.fx.fire.emitParticleAt(ev.x, sy(ev.y) - 20, 4); break;
        case 'bossSpawn': sfx.boss(); this.cameras.main.shake(600, 0.005); this.onBoss?.('spawn'); break;
        case 'bossBeaten': this.cameras.main.shake(500, 0.008); this.onBoss?.('beaten'); break;
      }
    }
    b.events.length = 0;
  }
}

export type { Enemy };
