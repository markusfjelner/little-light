// Draws the battle and the calm grove between rounds, in a storybook 3/4 view.
// It reads the simulation and never changes game rules; input only moves the light's target.
import Phaser from 'phaser';
import { Battle, PERSP, WORLD, BURROW_POS, HIVE_POS } from '../sim/battle';
import type { AmberKind } from '../data/types';
import { loadArt, makeTextures, ART_SCALE } from './textures';
import { sfx } from './sfx';

const BASE_Y = WORLD.cy * PERSP; // where the trunk meets the ground, on screen
const sy = (gy: number) => gy * PERSP;
const BEE_HEIGHT = 42;
const AMBER_TINT: Record<AmberKind, number> = { gold: 0xffc23a, green: 0x7ad15a, white: 0xf4f8ff };

interface Ent { body: Phaser.GameObjects.Image }

/** A skill bud as the grove shows it on the tree. */
export interface BudView {
  id: string; icon: string; x: number; y: number; level: number; max: number;
  state: 'closed' | 'available' | 'can' | 'owned'; selected: boolean; fresh: boolean;
  from: [number, number]; // where its vine starts
}
const GROVE = { zoom: 1.7, top: 712, bottom: 905 };

export class GameScene extends Phaser.Scene {
  battle: Battle | null = null;
  paused = false;
  onEnd: ((b: Battle) => void) | null = null;
  onHud: ((b: Battle) => void) | null = null;
  onFirst: ((enemy: string) => void) | null = null;
  onBoss: ((kind: 'spawn' | 'beaten' | 'horn') => void) | null = null;
  onDig: ((kind: AmberKind | null, isNew: boolean) => void) | null = null;
  onBud: ((id: string) => void) | null = null;

  private readyP: Promise<void>;
  private resolveReady!: () => void;
  private trunk!: Phaser.GameObjects.Image;
  private crown!: Phaser.GameObjects.Image;
  private face!: Phaser.GameObjects.Image;
  private owl!: Phaser.GameObjects.Image;
  private hive!: Phaser.GameObjects.Image;
  private burrow!: Phaser.GameObjects.Image;
  private light!: { disc: Phaser.GameObjects.Image; ring: Phaser.GameObjects.Image; glow: Phaser.GameObjects.Image; tdisc: Phaser.GameObjects.Image; tring: Phaser.GameObjects.Image };
  private hand!: Phaser.GameObjects.Image;
  private soil!: Phaser.GameObjects.Image;
  private vines!: Phaser.GameObjects.Graphics;
  private buds: Phaser.GameObjects.Container[] = [];
  private budViews: BudView[] = [];
  private grove = false;
  private groveDrag: { y: number; scroll: number; moved: boolean } | null = null;
  private sky!: Phaser.GameObjects.Rectangle;
  private bars!: Phaser.GameObjects.Graphics;
  private ground!: Phaser.GameObjects.Graphics;
  private bossShield!: Phaser.GameObjects.Image;
  private bossHorn!: Phaser.GameObjects.Image;
  private bossLabel!: Phaser.GameObjects.Text;
  private fx!: Record<'stars' | 'dust' | 'leaves' | 'sparkle' | 'flies' | 'steam', Phaser.GameObjects.Particles.ParticleEmitter>;
  private ents = new Map<number, Ent>();
  private digSprites = new Map<number, Phaser.GameObjects.Image>();
  private dragging = false;
  private dragPointer = -1; // which finger holds the light (another finger can tap amber)
  private dragOffset = { x: 0, y: 0 };
  private everDragged = false;
  private endTimer = -1;
  private ended = false;
  private acc = 0;
  private crownFade = 1;
  private shake = 0;
  private felled = false;
  private blinkT = 3;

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
    const T = ART_SCALE * 1.1;
    this.trunk = this.add.image(WORLD.cx, BASE_Y + 14, 'trunk').setOrigin(0.5, 1).setScale(T).setDepth(BASE_Y);
    this.face = this.add.image(WORLD.cx + 4, BASE_Y - 50, 'face_calm').setScale(ART_SCALE * 1.25).setDepth(BASE_Y + 1);
    this.crown = this.add.image(WORLD.cx, BASE_Y - 205, 'crown').setScale(ART_SCALE * 1.15).setDepth(BASE_Y + 2);
    this.hive = this.add.image(WORLD.cx + 92, 592, 'hive').setOrigin(0.5, 0).setScale(ART_SCALE * 1.2).setDepth(BASE_Y + 3).setVisible(false);
    this.owl = this.add.image(WORLD.cx + 70, BASE_Y - 318, 'owl').setOrigin(0.5, 1).setScale(ART_SCALE * 0.7).setDepth(BASE_Y + 3);
    this.burrow = this.add.image(BURROW_POS.x, sy(BURROW_POS.y), 'burrow').setOrigin(0.5, 0.85).setScale(ART_SCALE).setDepth(sy(BURROW_POS.y) - 10).setVisible(false);
    this.light = {
      glow: this.add.image(0, 0, 'glow').setDepth(5000).setBlendMode(Phaser.BlendModes.ADD).setTint(0xffe9a8),
      disc: this.add.image(0, 0, 'lightDisc').setDepth(-500),
      ring: this.add.image(0, 0, 'lightRing').setDepth(-499),
      tdisc: this.add.image(0, 0, 'lightDisc').setDepth(-500),
      tring: this.add.image(0, 0, 'lightRing').setDepth(-499),
    };
    this.hand = this.add.image(0, 0, 'hand').setOrigin(0.35, 0.05).setScale(ART_SCALE * 1.5).setDepth(6000).setVisible(false);
    this.soil = this.add.image(WORLD.cx, BASE_Y + 8, 'soil').setOrigin(0.5, 0).setDepth(-300).setAlpha(0);
    this.vines = this.add.graphics().setDepth(BASE_Y + 5);
    this.sky = this.add.rectangle(360, 640, 760, 1320, 0xffffff, 0).setDepth(7000).setScrollFactor(0);
    this.bars = this.add.graphics().setDepth(5500);
    this.ground = this.add.graphics().setDepth(-480);
    this.bossShield = this.add.image(0, 0, 'shield').setScale(ART_SCALE * 1.6).setDepth(5600).setVisible(false);
    this.bossHorn = this.add.image(0, 0, 'horn').setScale(ART_SCALE * 1.6).setDepth(5600).setVisible(false);
    this.bossLabel = this.add.text(0, 0, '', { fontFamily: 'Georgia, serif', fontSize: '30px', fontStyle: 'bold', color: '#fff3c4', stroke: '#5a2a10', strokeThickness: 7 }).setOrigin(0.5).setDepth(5700);

    this.fx = {
      stars: this.add.particles(0, 0, 'star', { emitting: false, lifespan: 420, speed: { min: 60, max: 170 }, scale: { start: 0.6, end: 0 }, tint: [0xfff3b0, 0xffd45a, 0xffffff] }).setDepth(5200),
      dust: this.add.particles(0, 0, 'dot', { emitting: false, lifespan: 600, speed: { min: 20, max: 70 }, scale: { start: 1.3, end: 0 }, alpha: { start: 0.6, end: 0 }, tint: 0xe8dcc0 }).setDepth(5100),
      leaves: this.add.particles(0, 0, 'leaf', { emitting: false, lifespan: 1600, speedY: { min: 30, max: 90 }, speedX: { min: -60, max: 60 }, rotate: { min: 0, max: 360 }, alpha: { start: 1, end: 0 }, tint: [0x4f9466, 0x72bd84, 0x3f7f55] }).setDepth(5300),
      sparkle: this.add.particles(WORLD.cx, BASE_Y - 210, 'star', { frequency: 260, lifespan: 1200, scale: { start: 0.45, end: 0 }, alpha: { start: 1, end: 0 }, speedY: { min: -12, max: 4 }, tint: [0xf4fbff, 0xd6f0ff], emitZone: { type: 'random', source: new Phaser.Geom.Ellipse(0, 0, 260, 190) } as never }).setDepth(BASE_Y + 4),
      flies: this.add.particles(0, 0, 'glow', { emitting: false, lifespan: 900, scale: { start: 0.12, end: 0 }, speedY: { min: -40, max: -10 }, speedX: { min: -20, max: 20 }, blendMode: 'ADD', tint: [0xfff6c8, 0xffe08a] }).setDepth(5050),
      steam: this.add.particles(0, 0, 'dot', { emitting: false, lifespan: 700, scale: { start: 0.7, end: 0 }, speedY: { min: -60, max: -30 }, speedX: { min: -10, max: 10 }, alpha: { start: 0.8, end: 0 }, tint: 0xffffff }).setDepth(5060),
    };

    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => this.pointerDown(p));
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => this.pointerMove(p));
    this.input.on('pointerup', (p: Phaser.Input.Pointer) => this.pointerUp(p));
    this.input.on('pointerupoutside', (p: Phaser.Input.Pointer) => { if (p.id === this.dragPointer) this.dragging = false; this.groveDrag = null; });
    this.showLight(false);
    this.cameras.main.centerOn(WORLD.cx, GROVE.top).setZoom(GROVE.zoom);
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

  // ── The tree falls, and grows back ──
  private fellTree() {
    this.felled = true;
    this.fx.leaves.emitParticleAt(WORLD.cx, BASE_Y - 200, 60);
    this.cameras.main.shake(300, 0.006);
    this.face.setVisible(false);
    this.tweens.add({ targets: [this.crown, this.hive], alpha: 0, y: '+=60', angle: 25, duration: 700, ease: 'Quad.easeIn' });
    this.tweens.add({ targets: this.owl, alpha: 0, y: this.owl.y - 80, duration: 600 });
    this.tweens.add({ targets: this.trunk, scaleY: ART_SCALE * 1.1 * 0.35, duration: 500, ease: 'Quad.easeIn' });
  }

  regrowTree() {
    this.tweens.killTweensOf([this.crown, this.trunk, this.owl, this.hive]);
    const s = ART_SCALE * 1.1;
    const reset = () => { this.crown.setAngle(0).setY(BASE_Y - 205); this.hive.setAngle(0).setY(592); };
    if (!this.felled) {
      this.trunk.setScale(s); reset(); this.crown.setAlpha(1).setScale(ART_SCALE * 1.15); this.hive.setAlpha(1); this.owl.setAlpha(1); this.face.setVisible(true);
      return;
    }
    this.felled = false;
    reset();
    this.trunk.setScale(s, s * 0.35);
    this.crown.setAlpha(0).setScale(ART_SCALE * 0.4);
    this.hive.setAlpha(0);
    this.tweens.add({ targets: this.trunk, scaleY: s, duration: 900, ease: 'Back.easeOut', delay: 300, onComplete: () => this.face.setVisible(true).setTexture('face_happy') });
    this.tweens.add({ targets: this.crown, alpha: 1, scale: ART_SCALE * 1.15, duration: 1100, ease: 'Back.easeOut', delay: 600 });
    this.tweens.add({ targets: [this.owl, this.hive], alpha: 1, duration: 500, delay: 1500 });
    this.time.delayedCall(900, () => this.fx.sparkle.explode(30));
  }

  showGrove(o: { burrow: boolean; hive: boolean }, regrow = true) {
    this.clearBattle();
    if (regrow) this.regrowTree();
    this.burrow?.setVisible(o.burrow);
    this.hive?.setVisible(o.hive);
    this.face?.setTexture('face_happy');
    this.sky?.setFillStyle(0xffffff, 0);
    this.grove = true;
    this.tweens.add({ targets: this.soil, alpha: 1, duration: 600 });
    this.cameras.main.pan(WORLD.cx, GROVE.top, 900, 'Sine.easeInOut', true);
    this.cameras.main.zoomTo(GROVE.zoom, 900, 'Sine.easeInOut', true);
  }

  /** Burrow and hive appear as soon as they are learned. */
  setLook(o: { burrow: boolean; hive: boolean }) {
    if (o.burrow && !this.burrow.visible) { this.burrow.setVisible(true).setScale(0); this.tweens.add({ targets: this.burrow, scale: ART_SCALE, duration: 500, ease: 'Back.easeOut' }); }
    if (o.hive && !this.hive.visible) { this.hive.setVisible(true).setAlpha(1).setScale(0); this.tweens.add({ targets: this.hive, scale: ART_SCALE * 1.2, duration: 500, ease: 'Back.easeOut' }); }
  }

  /** Draw the skill buds on the tree. */
  setBuds(views: BudView[]) {
    this.budViews = views;
    for (const b of this.buds) b.destroy();
    this.buds = [];
    const v = this.vines; v.clear();
    if (!this.grove) return;
    for (const b of views) {
      v.lineStyle(b.state === 'closed' ? 3 : 5, b.state === 'owned' ? 0xf2c04a : 0xe8f5c8, b.state === 'closed' ? 0.6 : 0.9);
      const [fx, fy] = b.from, mx = (fx + b.x) / 2, my = Math.max(fy, b.y) - 6;
      v.beginPath(); v.moveTo(fx, fy);
      const steps = 12;
      for (let i = 1; i <= steps; i++) {
        const t = i / steps, x = (1 - t) * (1 - t) * fx + 2 * (1 - t) * t * mx + t * t * b.x, y = (1 - t) * (1 - t) * fy + 2 * (1 - t) * t * my + t * t * b.y;
        v.lineTo(x, y);
      }
      v.strokePath();
    }
    for (const b of views) {
      const c = this.add.container(b.x, b.y).setDepth(BASE_Y + 6);
      const g = this.add.graphics();
      if (b.state === 'closed') {
        g.fillStyle(0xa9c48a, 1).lineStyle(2.5, 0x4a6a3a, 1);
        g.fillEllipse(0, 0, 18, 24).strokeEllipse(0, 0, 18, 24);
        c.add(g); this.buds.push(c); continue;
      }
      const r = b.selected ? 25 : 21;
      if (b.state === 'can') { g.fillStyle(0xd6f0b0, 0.55).fillCircle(0, 0, r + 8); }
      if (b.selected) { g.lineStyle(5, 0xf2c04a, 1).strokeCircle(0, 0, r + 5); }
      g.fillStyle(b.state === 'owned' ? 0xffe9a8 : b.state === 'can' ? 0xeef8de : 0xfbf3df, 1).fillCircle(0, 0, r);
      g.lineStyle(3, 0x3a2a1e, 1).strokeCircle(0, 0, r);
      c.add(g);
      c.add(this.add.text(0, 1, b.icon, { fontSize: `${Math.round(r * 0.95)}px`, color: '#3a2a1e', fontFamily: 'Georgia, serif' }).setOrigin(0.5));
      if (b.max > 1) {
        const pip = this.add.graphics();
        for (let i = 0; i < b.max; i++) {
          const x = (i - (b.max - 1) / 2) * 8;
          pip.fillStyle(i < b.level ? 0xf2c04a : 0xfbf3df, 1).fillCircle(x, r + 6, 3.2).lineStyle(1.5, 0x3a2a1e, 1).strokeCircle(x, r + 6, 3.2);
        }
        c.add(pip);
      }
      if (b.fresh) {
        const dot = this.add.graphics().fillStyle(0xc0392b, 1).fillCircle(r * 0.75, -r * 0.75, 6).lineStyle(2, 0xfbf3df, 1).strokeCircle(r * 0.75, -r * 0.75, 6);
        c.add(dot);
      }
      if (b.state === 'can') this.tweens.add({ targets: c, scale: 1.08, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.buds.push(c);
    }
  }

  /** Scroll the grove view to a bud (e.g. the roots). */
  focusGrove(y: number) {
    const cam = this.cameras.main, v = cam.worldView;
    if (y > v.y + 50 && y < v.y + v.height * 0.68) return; // already in view above the panel
    const target = Phaser.Math.Clamp(y + 90, GROVE.top, GROVE.bottom);
    cam.pan(WORLD.cx, target, 500, 'Sine.easeInOut', true);
  }

  startBattle(b: Battle) {
    this.clearBattle();
    this.battle = b;
    this.felled = false; this.regrowTree();
    this.grove = false; this.setBuds([]);
    this.tweens.killTweensOf(this.soil); this.soil.setAlpha(0);
    this.paused = false; this.endTimer = -1; this.ended = false; this.acc = 0;
    this.burrow.setVisible(b.cfg.burrow);
    this.hive.setVisible(b.cfg.bees.count > 0);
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
    this.bars?.clear(); this.ground?.clear();
    this.bossShield?.setVisible(false); this.bossHorn?.setVisible(false); this.bossLabel?.setText('');
    if (this.light) this.showLight(false);
  }

  private showLight(on: boolean) {
    for (const o of Object.values(this.light)) o.setVisible(on);
    this.hand.setVisible(on && !this.everDragged);
  }

  // ── Input: grab the light and drag it ──
  private pointerDown(p: Phaser.Input.Pointer) {
    if (this.grove && !this.battle) { this.groveDrag = { y: p.y, scroll: this.cameras.main.scrollY, moved: false }; return; }
    const b = this.battle; if (!b || this.paused || b.outcome) return;
    const gx = p.worldX, gy = p.worldY / PERSP;
    if (Math.hypot(gx - b.light.x, gy - b.light.y) <= b.cfg.light.radius + 50) {
      this.dragging = true; this.dragPointer = p.id; this.everDragged = true; this.hand.setVisible(false);
      this.dragOffset = { x: b.light.x - gx, y: b.light.y - gy };
      b.setTarget(b.light.x, b.light.y);
    }
  }
  private pointerUp(p: Phaser.Input.Pointer) {
    if (p.id === this.dragPointer) this.dragging = false;
    const g = this.groveDrag; this.groveDrag = null;
    if (!g || g.moved || !this.grove) return;
    let best: BudView | null = null, bd = 34;
    for (const b of this.budViews) { const d = Math.hypot(b.x - p.worldX, b.y - p.worldY); if (d < bd) { bd = d; best = b; } }
    if (best) this.onBud?.(best.id);
  }

  private pointerMove(p: Phaser.Input.Pointer) {
    if (this.groveDrag && p.isDown) {
      const g = this.groveDrag, dy = p.y - g.y;
      if (Math.abs(dy) > 8) g.moved = true;
      if (g.moved) {
        const cam = this.cameras.main;
        cam.panEffect.reset();
        cam.scrollY = Phaser.Math.Clamp(g.scroll - dy / cam.zoom, GROVE.top - cam.height / 2, GROVE.bottom - cam.height / 2);
      }
      return;
    }
    if (!this.dragging || !this.battle || !p.isDown || p.id !== this.dragPointer) return;
    this.battle.setTarget(p.worldX + this.dragOffset.x, p.worldY / PERSP + this.dragOffset.y);
  }

  update(_t: number, deltaMs: number) {
    if (!this.crown) return;
    const t = this.time.now / 1000;
    const dt = Math.min(0.05, deltaMs / 1000);
    if (!this.felled && !this.tweens.isTweening(this.owl)) this.owl.y = BASE_Y - 318 + Math.sin(t * 1.4) * 1.5;
    this.crown.rotation = Math.sin(t * 0.7) * 0.006;
    this.hive.rotation = Math.sin(t * 1.3) * 0.04;
    const b = this.battle;
    if (!b) { this.crownFade = 1; this.crown.clearTint(); this.trunk.x = this.crown.x = WORLD.cx; this.blink(dt, 'face_happy'); return; }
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
    this.syncGround(b);
    this.syncBoss(b);
    this.drawBars(b);
    this.syncTree(b, dt);
    this.syncSky(b);
    this.onHud?.(b);
    if (b.outcome && this.endTimer < 0) {
      this.endTimer = 1.6;
      if (b.outcome === 'win') sfx.win(); else { sfx.lose(); this.fellTree(); }
    }
    if (this.endTimer > 0 && !this.ended) {
      this.endTimer -= deltaMs / 1000;
      if (this.endTimer <= 0) { this.ended = true; this.dragging = false; this.onEnd?.(b); }
    }
  }

  private blink(dt: number, base: string) {
    this.blinkT -= dt;
    if (this.blinkT < 0) { this.face.setTexture('face_blink'); if (this.blinkT < -0.12) this.blinkT = 2.5 + Math.random() * 3; }
    else this.face.setTexture(base);
  }

  private syncTree(b: Battle, dt: number) {
    // See-through crown when anything is behind it.
    let behind = false;
    const check = (x: number, y: number) => { const s = sy(y); if (s < BASE_Y - 4 && s > BASE_Y - 330 && Math.abs(x - WORLD.cx) < 165) behind = true; };
    for (const e of b.enemies) check(e.x, e.y);
    for (const u of b.units) if (u.kind === 'hedgehog') check(u.x, u.y);
    this.crownFade += ((behind ? 0.42 : 1) - this.crownFade) * Math.min(1, dt * 8);
    if (!this.felled) { this.crown.setAlpha(this.crownFade); this.owl.setAlpha(this.crownFade); this.hive.setAlpha(this.crownFade); }
    const f = Math.max(0, b.tree.hp / b.tree.max);
    const c = Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.ValueToColor(0xd9c27a), Phaser.Display.Color.ValueToColor(0xffffff), 100, Math.round(f * 100));
    this.crown.setTint(Phaser.Display.Color.GetColor(c.r, c.g, c.b));
    if (!this.felled) this.blink(dt, b.stats.bossKilled ? 'face_happy' : f < 0.3 ? 'face_scared' : f < 0.65 ? 'face_worried' : 'face_calm');
    this.shake = Math.max(0, this.shake - dt * 4);
    const sx = this.shake > 0 ? (Math.random() - 0.5) * 6 * this.shake : 0;
    this.trunk.x = this.crown.x = WORLD.cx + sx;
    this.face.x = WORLD.cx + 4 + sx;
  }

  /** The sky is the clock: morning, a golden afternoon, and sunset when the Jarl comes. */
  private syncSky(b: Battle) {
    const p = Math.min(1, b.time / b.chapter.bossAt);
    let col = 0xfff4d0, a = 0;
    if (p < 0.12) { col = 0xd8ecff; a = 0.1 * (1 - p / 0.12); }
    else if (p > 0.5) { const k = (p - 0.5) / 0.5; col = Phaser.Display.Color.GetColor(255, Math.round(214 - 80 * k), Math.round(140 - 70 * k)); a = 0.05 + 0.17 * k; }
    if (b.boss) { col = 0xff7a50; a = 0.22; }
    this.sky.setFillStyle(col, a);
  }

  private syncLight(b: Battle) {
    const l = b.light, c = b.cfg.light, r = c.radius, x = l.x, y = sy(l.y);
    const beat = 1 + Math.max(0, l.tickT / c.interval) * 0.05;
    const L = this.light;
    L.disc.setPosition(x, y).setScale((2 * r * beat) / 256, (2 * r * PERSP * beat) / 256).setAlpha(this.dragging ? 1 : 0.85);
    L.ring.setPosition(x, y).setScale((2 * r * beat) / 512, (2 * r * PERSP * beat) / 512);
    L.glow.setPosition(x, y - 10).setScale((r * 3.2) / 128, (r * 2.2) / 128).setAlpha(0.26);
    const twin = c.twin > 0;
    L.tdisc.setVisible(twin); L.tring.setVisible(twin);
    if (twin) {
      const tp = b.twinPos(), tr = r * c.twin;
      L.tdisc.setPosition(tp.x, sy(tp.y)).setScale((2 * tr) / 256, (2 * tr * PERSP) / 256).setAlpha(0.8);
      L.tring.setPosition(tp.x, sy(tp.y)).setScale((2 * tr) / 512, (2 * tr * PERSP) / 512);
    }
    if (Math.random() < 0.5) {
      const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * r;
      this.fx.flies.emitParticleAt(x + Math.cos(a) * d, y + Math.sin(a) * d * PERSP - 6, 1);
    }
    if (this.hand.visible) {
      const k = (this.time.now / 1600) % 1, e = k < 0.15 ? 0 : k > 0.75 ? 1 : (k - 0.15) / 0.6;
      this.hand.setPosition(x + 6 + e * 110, y + 4 - e * 30).setAlpha(k > 0.85 ? (1 - k) / 0.15 : 1);
    }
  }

  private ent(id: number, key: string) {
    let e = this.ents.get(id);
    if (!e) { e = { body: this.add.image(0, 0, key).setOrigin(0.5, 0.96).setScale(ART_SCALE) }; this.ents.set(id, e); }
    return e;
  }

  private syncEnemies(b: Battle) {
    const live = new Set<number>();
    const t = this.time.now / 1000;
    for (const en of b.enemies) {
      live.add(en.id);
      const boss = !!en.def.boss;
      const e = this.ent(en.id, en.def.id + '0');
      const moving = boss ? en.state === 'walk' || en.state === 'dash' : en.attacking === null && en.holdT <= 0;
      const k = en.def.id + (moving ? Math.floor(en.walk / 12) % 2 : 0);
      if (e.body.texture.key !== k) e.body.setTexture(k);
      const s = sy(en.y);
      let rot = 0;
      if (boss) rot = en.state === 'swing' ? -0.25 * (1 - en.stateT / 0.8) : en.state === 'stuck' ? 0.32 : en.state === 'pull' ? 0.15 : 0;
      else if (en.attacking !== null) rot = Math.sin(t * (7 / en.def.attackInterval) + en.id) * 0.18;
      if (en.scareT > 0 || en.fleeing) rot = Math.sin(t * 30) * 0.12;
      e.body.setPosition(en.x, s).setDepth(s).setFlipX(en.dir < 0).setRotation(rot * en.dir).setScale(ART_SCALE * (boss ? 1 : 1.25));
      if (en.flash > 0) e.body.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
      else if (en.holdT > 0) e.body.setTint(0xa8e08a).setTintMode(Phaser.TintModes.MULTIPLY);
      else if (en.sunT > 0) e.body.setTint(0xff9080).setTintMode(Phaser.TintModes.MULTIPLY);
      else if (boss && en.state === 'stuck') e.body.setTint(0xfff0a0).setTintMode(Phaser.TintModes.MULTIPLY);
      else e.body.clearTint();
      if (en.sunT > 0 && Math.random() < 0.12) this.fx.steam.emitParticleAt(en.x + (Math.random() - 0.5) * 16, s - 40, 1);
      if (en.holdT > 0 && Math.random() < 0.05) this.fx.leaves.emitParticleAt(en.x, s - 10, 1);
    }
    for (const u of b.units) live.add(u.id);
    for (const [id, e] of this.ents) if (!live.has(id)) { e.body.destroy(); this.ents.delete(id); }
  }

  private syncUnits(b: Battle) {
    const t = this.time.now / 1000;
    for (const u of b.units) {
      if (u.kind === 'bee') {
        const e = this.ent(u.id, 'bee0');
        const k = 'bee' + (Math.floor(t * 18 + u.id) % 2);
        if (e.body.texture.key !== k) e.body.setTexture(k);
        const s = sy(u.y) - BEE_HEIGHT + Math.sin(t * 9 + u.id) * 3;
        e.body.setPosition(u.x, s).setDepth(5400).setFlipX(u.dir < 0).setScale(ART_SCALE * 1.6);
        continue;
      }
      const e = this.ent(u.id, 'hedgehog0');
      const k = 'hedgehog' + (Math.floor(u.walk / 8) % 2);
      if (e.body.texture.key !== k) e.body.setTexture(k);
      const s = sy(u.y);
      e.body.setPosition(u.x, s).setDepth(s).setFlipX(u.dir < 0).setScale(ART_SCALE * 1.15);
      if (u.flash > 0) e.body.setTint(0xff8a8a).setTintMode(Phaser.TintModes.FILL); else e.body.clearTint();
    }
  }

  /** Things painted on the ground: dig spots, the sun trail. */
  private syncGround(b: Battle) {
    const g = this.ground; g.clear();
    const t = this.time.now / 1000;
    if (b.cfg.light.trail > 0) {
      for (const p of b.trail) {
        const a = Math.max(0, p.t / b.cfg.light.trail);
        g.fillStyle(0xfff0b0, 0.45 * a).fillEllipse(p.x, sy(p.y), b.cfg.light.radius * 0.9, b.cfg.light.radius * 0.9 * PERSP);
      }
    }
    for (const d of b.digs) {
      const s = this.digSprites.get(d.id)!;
      const open = d.state === 'open';
      s.setVisible(open);
      if (!open) continue;
      s.setAlpha(0.75 + Math.sin(t * 4) * 0.25);
      if (Math.random() < 0.08) this.fx.stars.emitParticleAt(d.x, sy(d.y), 1);
      if (d.progress > 0) {
        g.lineStyle(6, 0x8a5a2a, 0.9).beginPath();
        g.arc(d.x, sy(d.y), 34, -Math.PI / 2, -Math.PI / 2 + (d.progress / b.cfg.digTime) * Math.PI * 2).strokePath();
        if (Math.random() < 0.3) this.fx.dust.emitParticleAt(d.x, sy(d.y), 1);
      }
    }
  }

  /** The Jarl's rules, shown: a shield when he is about to dodge, "Stuck!" when he can't. */
  private syncBoss(b: Battle) {
    const j = b.boss;
    if (!j || j.dead) { this.bossShield.setVisible(false); this.bossHorn.setVisible(false); this.bossLabel.setText(''); return; }
    const t = this.time.now / 1000, x = j.x, top = sy(j.y) - 140;
    const guard = j.state === 'guard';
    this.bossShield.setVisible(guard).setPosition(x + (b.light.x > x ? 34 : -34), sy(j.y) - 70).setScale(ART_SCALE * (1.5 + Math.sin(t * 30) * 0.1));
    this.bossHorn.setVisible(j.horning > 0).setPosition(x, top - 10).setRotation(Math.sin(t * 12) * 0.1);
    this.bossLabel.setPosition(x, top + (j.horning > 0 ? -60 : 0));
    if (j.state === 'stuck') this.bossLabel.setText('Stuck!').setColor('#fff3c4').setScale(1 + Math.sin(t * 10) * 0.06);
    else if (guard) this.bossLabel.setText('Shield!').setColor('#dbe6ee').setScale(1);
    else this.bossLabel.setText('');
  }

  private drawBars(b: Battle) {
    const g = this.bars; g.clear();
    const bar = (x: number, y: number, w: number, f: number, col: number) => {
      g.fillStyle(0x3a2a1e, 0.7).fillRoundedRect(x - w / 2 - 1, y - 1, w + 2, 6, 3);
      g.fillStyle(col, 1).fillRoundedRect(x - w / 2, y, w * Math.max(0, f), 4, 2);
    };
    for (const e of b.enemies) if (!e.def.boss && e.maxHp >= 60 && e.hp < e.maxHp) bar(e.x, sy(e.y) - 70, 34, e.hp / e.maxHp, 0xe0603a);
    for (const u of b.units) if (u.kind === 'hedgehog' && u.hp < u.maxHp) bar(u.x, sy(u.y) - 30, 24, u.hp / u.maxHp, 0x7cc35a);
  }

  /** A defeated enemy drops everything and runs off the map. */
  private runner(enemy: string, x: number, gy: number, boss: boolean) {
    const s = sy(gy), dir = x < WORLD.cx ? -1 : 1;
    const img = this.add.image(x, s, enemy + '1').setOrigin(0.5, 0.96).setScale(ART_SCALE * (boss ? 1 : 1.25)).setFlipX(dir < 0).setDepth(s);
    this.tweens.add({ targets: img, x: x + dir * (boss ? 520 : 260), y: s - 30, alpha: 0, duration: boss ? 2200 : 900, ease: 'Quad.easeIn', onComplete: () => img.destroy() });
    this.tweens.add({ targets: img, angle: { from: -6, to: 6 }, duration: 120, yoyo: true, repeat: boss ? 9 : 4 });
  }

  private burst(x: number, y: number, r: number, tint: number) {
    const ring = this.add.image(x, y, 'lightRing').setTint(tint).setDepth(5450).setScale(0.05, 0.05 * PERSP);
    this.tweens.add({ targets: ring, scaleX: (2 * r) / 512, scaleY: (2 * r * PERSP) / 512, alpha: 0, duration: 650, ease: 'Cubic.easeOut', onComplete: () => ring.destroy() });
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
        case 'tick': sfx.tick(false); break;
        case 'firstOf': this.onFirst?.(ev.enemy); break;
        case 'unitSpawn': this.fx.stars.emitParticleAt(ev.x, sy(ev.y), 4); if (ev.kind === 'hedgehog') sfx.spawn(); break;
        case 'unitDie': this.fx.dust.emitParticleAt(ev.x, sy(ev.y), 10); sfx.unitDie(); break;
        case 'treeHit':
          this.shake = Math.max(this.shake, ev.boss ? 1.2 : 0.35);
          this.fx.leaves.emitParticleAt(WORLD.cx + (Math.random() - 0.5) * 200, BASE_Y - 200 + (Math.random() - 0.5) * 120, ev.boss ? 10 : 1);
          if (ev.boss) this.cameras.main.shake(160, 0.006);
          sfx.treeHit(ev.boss);
          break;
        case 'dig': this.fx.stars.emitParticleAt(ev.x, sy(ev.y), 40); if (ev.kind) this.burst(ev.x, sy(ev.y), 80, AMBER_TINT[ev.kind]); sfx.dig(); this.onDig?.(ev.kind, ev.isNew); break;
        case 'jump': this.fx.dust.emitParticleAt(ev.x, sy(ev.y), 5); break;
        case 'sunburn': this.fx.steam.emitParticleAt(ev.x, sy(ev.y) - 40, 3); break;
        case 'amber':
          this.burst(ev.x, sy(ev.y), Math.min(ev.r, 700), AMBER_TINT[ev.kind]);
          if (ev.kind === 'gold') { this.fx.stars.emitParticleAt(ev.x, sy(ev.y), 50); this.cameras.main.shake(250, 0.006); }
          if (ev.kind === 'green') this.fx.leaves.emitParticleAt(ev.x, sy(ev.y), 40);
          if (ev.kind === 'white') this.cameras.main.flash(250, 255, 255, 255);
          sfx.amber();
          break;
        case 'bossSpawn': sfx.boss(); this.cameras.main.shake(600, 0.005); this.onBoss?.('spawn'); break;
        case 'bossBeaten': this.cameras.main.shake(500, 0.008); this.onBoss?.('beaten'); break;
        case 'bossGuard': sfx.evade(); break;
        case 'bossStuck': this.fx.stars.emitParticleAt(ev.x, sy(ev.y) - 60, 10); break;
        case 'horn': sfx.boss(); this.onBoss?.('horn'); break;
      }
    }
    b.events.length = 0;
  }
}
