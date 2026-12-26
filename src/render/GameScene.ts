// Draws the battle and the calm grove between rounds, in a storybook 3/4 view.
// It reads the simulation and never changes game rules; input only moves the light's target.
import Phaser from 'phaser';
import { Battle, PERSP, WORLD, BURROW_POS, HIVE_POS, CAMP_POS, BEDS_POS, GATE_POS, LAMP, LAMP_POS, LOG, MOVES, POWER, RACE, HILD, SUNBEAMS, dist } from '../sim/battle';
import type { ChapterDef } from '../data/types';
import type { AmberKind, FolkId, LastingId } from '../data/types';
import { LASTING } from '../data/deals';
import { loadArt, makeTextures, makeMarsh, ART_SCALE } from './textures';
import { sfx } from './sfx';

const BASE_Y = WORLD.cy * PERSP; // where the trunk meets the ground, on screen
const sy = (gy: number) => gy * PERSP;
const BEE_HEIGHT = 42;
const AMBER_TINT: Record<AmberKind, number> = { gold: 0xffc23a, green: 0x7ad15a, white: 0xf4f8ff };
const LASTING_TINT: Record<LastingId, number> = { frost: 0x7fc8ff, halvar: 0xffa050, signe: 0xc8d4e4, lykt: 0xffe28a, hild: 0xffc890 };
/** The doors in the hill, left to right: the four beds of the Sleepless, and the small fifth one, high up. */
const MOUNDS: { id: FolkId | null; x: number; y: number; s: number }[] = [
  { id: 'halvar', x: 96, y: 1132, s: 1.0 }, { id: 'signe', x: 222, y: 1150, s: 0.92 }, { id: 'hild', x: 366, y: 1158, s: 1.3 }, { id: 'lykt', x: 516, y: 1146, s: 0.98 }, { id: null, x: 630, y: 1100, s: 0.66 },
];
/** What the story has done to the Grove. */
export interface GroveMarks { band: number; camp: number; fire: boolean; grey: number; frost: number; rest: FolkId[]; empty: boolean }

interface Ent { line?: Phaser.GameObjects.Image; body: Phaser.GameObjects.Image; shadow: Phaser.GameObjects.Image; over?: Phaser.GameObjects.Image; carry?: Phaser.GameObjects.Image }

/** A skill bud as the grove shows it on the tree. */
export interface BudView {
  id: string; icon: string; x: number; y: number; level: number; max: number;
  state: 'closed' | 'available' | 'can' | 'owned'; selected: boolean; fresh: boolean;
  amber?: boolean; // bought with amber: a golden ring and a small diamond
  from: [number, number]; // where its vine starts
}
const GROVE = { zoom: 1.7, home: 666, top: 520, bottom: 905 };

export class GameScene extends Phaser.Scene {
  battle: Battle | null = null;
  paused = false;
  onEnd: ((b: Battle) => void) | null = null;
  onHud: ((b: Battle) => void) | null = null;
  onFirst: ((enemy: string) => void) | null = null;
  onBoss: ((kind: 'spawn' | 'beaten' | 'call' | 'stagger') => void) | null = null;
  onFolk: ((id: FolkId, what: 'comes' | 'found' | 'angry' | 'helps') => void) | null = null;
  onDig: ((kind: AmberKind | null, isNew: boolean) => void) | null = null;
  onBud: ((id: string | null) => void) | null = null;

  private readyP: Promise<void>;
  private resolveReady!: () => void;
  private trunk!: Phaser.GameObjects.Image;
  private crown!: Phaser.GameObjects.Image;
  private face!: Phaser.GameObjects.Image;
  private owl!: Phaser.GameObjects.Image;
  private hive!: Phaser.GameObjects.Image;
  private burrow!: Phaser.GameObjects.Image;
  private camp!: Phaser.GameObjects.Image;
  private mounds: Phaser.GameObjects.Image[] = [];
  private gate!: Phaser.GameObjects.Image;
  private lampImg!: Phaser.GameObjects.Image;
  private rots: Phaser.GameObjects.Image[] = [];
  private shardImgs = new Map<number, Phaser.GameObjects.Image>();
  /** Marks of the story on the tree: iron bands, the rebels' tent, a fire on the hill. */
  private marks: { band: Phaser.GameObjects.Image[]; camp: Phaser.GameObjects.Image; fire: Phaser.GameObjects.Image } | null = null;
  private look: GroveMarks = { band: 0, camp: 0, fire: false, grey: 0, frost: 0, rest: [], empty: false };
  private campSmoke = 0;
  private dropImgs = new Map<number, Phaser.GameObjects.Image>();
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
  /** Above the fog: columns of light over Dig spots, so they can be found in the Frostmarsh. */
  private beacons!: Phaser.GameObjects.Graphics;
  private bossShield!: Phaser.GameObjects.Image;
  private bossHorn!: Phaser.GameObjects.Image;
  private bossLabel!: Phaser.GameObjects.Text;
  private fx!: Record<'stars' | 'dust' | 'leaves' | 'sparkle' | 'flies' | 'steam' | 'sparks', Phaser.GameObjects.Particles.ParticleEmitter>;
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
  private chapter: ChapterDef | null = null;
  private groundImg!: Phaser.GameObjects.Image;
  private sceneryObjs: Phaser.GameObjects.Image[] = [];
  private fog!: Phaser.GameObjects.Image;
  private snowcap!: Phaser.GameObjects.Image;
  private treeShadow!: Phaser.GameObjects.Image;
  private sun = { dx: 0, len: 6 };
  private axeImgs: Phaser.GameObjects.Image[] = [];
  private crowImgs = new Map<number, Phaser.GameObjects.Image>();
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
    this.groundImg = this.add.image(360, 640, 'ground_grove').setDepth(-1000);
    this.treeShadow = this.add.image(WORLD.cx, BASE_Y + 6, 'shadow').setDepth(-450).setAlpha(0.7);
    this.scenery('grove');
    const T = ART_SCALE * 1.1;
    this.trunk = this.add.image(WORLD.cx, BASE_Y + 14, 'trunk').setOrigin(0.5, 1).setScale(T).setDepth(BASE_Y);
    this.face = this.add.image(WORLD.cx + 4, BASE_Y - 50, 'face_calm').setScale(ART_SCALE * 1.25).setDepth(BASE_Y + 1);
    this.crown = this.add.image(WORLD.cx, BASE_Y - 205, 'crown').setScale(ART_SCALE * 1.15).setDepth(BASE_Y + 2);
    this.snowcap = this.add.image(WORLD.cx, BASE_Y - 205, 'snowcap').setScale(ART_SCALE * 1.15).setDepth(BASE_Y + 2.5).setVisible(false);
    this.fog = this.add.image(360, 640, 'fog').setScale(2.05).setDepth(6400).setVisible(false);
    this.hive = this.add.image(WORLD.cx + 92, 592, 'hive').setOrigin(0.5, 0).setScale(ART_SCALE * 1.2).setDepth(BASE_Y + 3).setVisible(false);
    this.owl = this.add.image(WORLD.cx + 70, BASE_Y - 318, 'owl0').setOrigin(0.5, 1).setScale(ART_SCALE * 0.7).setDepth(BASE_Y + 3);
    // The Ironworks camp: the Faction's Home at the edge of the Grove.
    this.camp = this.add.image(CAMP_POS.x + 10, sy(CAMP_POS.y) + 20, 'camp0').setOrigin(0.5, 0.9).setScale(ART_SCALE * 1.3).setDepth(sy(CAMP_POS.y));
    // The hill along the bottom edge, and the frost gate far off in the north. Both stand above the fog: landmarks.
    this.mounds = MOUNDS.map((m) => this.add.image(m.x, m.y, 'mound_open').setOrigin(0.5, 0.92).setScale(ART_SCALE * m.s * 1.25).setDepth(m.y - 20).setVisible(false));
    this.gate = this.add.image(GATE_POS.x, sy(GATE_POS.y) + 16, 'frostgate').setOrigin(0.5, 0.94).setScale(ART_SCALE * 1.3).setDepth(sy(GATE_POS.y) - 4).setVisible(false);
    this.lampImg = this.add.image(LAMP_POS.x, sy(LAMP_POS.y) + 8, 'lamp0').setOrigin(0.3, 0.97).setScale(ART_SCALE * 1.7).setDepth(sy(LAMP_POS.y)).setVisible(false);
    this.rots = [[-20, -34], [18, -58], [-12, -92], [22, -112]].map(([dx, dy]) => this.add.image(WORLD.cx + dx, BASE_Y + dy, 'rot').setScale(ART_SCALE * 1.25).setDepth(BASE_Y + 1.8).setVisible(false));
    this.marks = {
      band: [-18, -86, -52].map((dy) => this.add.image(WORLD.cx, BASE_Y + dy, 'ironband').setScale(ART_SCALE * (dy < -60 ? 1.0 : dy < -30 ? 1.12 : 1.35)).setDepth(BASE_Y + (dy === -52 ? 0.6 : 1.5)).setVisible(false)),
      camp: this.add.image(WORLD.cx + 118, BASE_Y + 26, 'rebeltent').setOrigin(0.5, 0.95).setScale(ART_SCALE * 1.25).setDepth(BASE_Y + 26).setVisible(false),
      fire: this.add.image(470, 176, 'glow').setScale(1.5, 1.1).setDepth(140).setTint(0xff8a3a).setBlendMode(Phaser.BlendModes.ADD).setVisible(false),
    };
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
    this.sky = this.add.rectangle(360, 640, 900, 1500, 0xffffff, 1).setDepth(7000).setBlendMode(Phaser.BlendModes.MULTIPLY);
    this.bars = this.add.graphics().setDepth(5500);
    this.ground = this.add.graphics().setDepth(-480);
    this.beacons = this.add.graphics().setDepth(6450);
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
      sparks: this.add.particles(0, 0, 'glow', { emitting: false, lifespan: 550, scale: { start: 0.16, end: 0 }, speedY: { min: -90, max: -40 }, speedX: { min: -25, max: 25 }, blendMode: 'ADD', tint: [0xff7a2a, 0xffb040, 0xffe080] }).setDepth(5465),
    };

    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => this.pointerDown(p));
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => this.pointerMove(p));
    this.input.on('pointerup', (p: Phaser.Input.Pointer) => this.pointerUp(p));
    this.input.on('pointerupoutside', (p: Phaser.Input.Pointer) => { if (p.id === this.dragPointer) this.dragging = false; this.groveDrag = null; });
    this.showLight(false);
    this.cameras.main.centerOn(WORLD.cx, GROVE.home).setZoom(GROVE.zoom);
    this.resolveReady();
  }

  private scenery(chapter: string) {
    for (const o of this.sceneryObjs) o.destroy();
    this.sceneryObjs = [];
    const r = Phaser.Math.RND;
    r.sow([chapter]);
    const marsh = chapter === 'frostmarsh';
    const tree = () => (marsh ? `pine${r.between(0, 1)}` : `ftree${r.between(0, 1)}`);
    const place = (key: string, x: number, y: number, s: number) => {
      const o = this.add.image(x, y, key).setOrigin(0.5, 0.96).setScale(ART_SCALE * s).setDepth(y).setFlipX(r.frac() < 0.5);
      if (chapter === 'autumn' && key.startsWith('ftree')) o.setTint([0xffb060, 0xe88a4a, 0xf2c870][r.between(0, 2)]);
      this.sceneryObjs.push(o);
    };
    for (let x = -30; x < 780; x += marsh ? 52 : 62) place(tree(), x + r.between(-12, 12), 150 + r.between(0, 46), 1 + r.frac() * 0.3);
    for (let y = 300; y < 1300; y += 120) {
      place(tree(), -26 + r.between(-10, 10), y + r.between(-20, 20), 1.1);
      place(tree(), 746 + r.between(-10, 10), y + r.between(-20, 20), 1.1);
    }
    for (let x = 20; x < 760; x += 80) place(tree(), x + r.between(-10, 10), 1310 + r.between(0, 30), 1.2);
    const small = [[120, 420], [610, 470], [90, 980], [640, 1010], [200, 1150], [540, 1180], [600, 300]];
    for (const [x, y] of small) place(marsh ? 'reeds' : 'bush', x, y, marsh ? 1.3 : 1);
    if (marsh) for (let i = 0; i < 10; i++) place('reeds', r.between(60, 660), r.between(320, 1220), 1.1);
  }

  /** Switch the map, trees and weather to a chapter. */
  private campLevel = 0;
  /** Dev: how fast rounds run (1 or 2). */
  speed = 1;
  /** Show the Ironworks camp at its current size. */
  setCamp(level: number, gone = false) {
    this.campLevel = level;
    this.camp?.setTexture('camp' + level).setVisible(!gone);
  }

  /** What your choices have left on the Grove: iron on the tree, doors closed in the hill, a greyer Uggla, a paler light. */
  setMarks(o: GroveMarks) {
    this.look = o;
    this.owl?.setTexture('owl' + o.grey);
    this.syncHomes();
    this.tintCrown();
  }
  private syncHomes() {
    const autumn = this.chapter?.home === 'beds';
    this.mounds.forEach((m, i) => {
      const d = MOUNDS[i];
      m.setVisible(autumn && (!!d.id || this.look.empty)).setTexture(!d.id ? 'mound_empty' : this.look.rest.includes(d.id) ? 'mound_rest' : 'mound_open');
    });
    this.gate?.setVisible(autumn);
  }
  private tintCrown() {
    if (!this.crown) return;
    const key = this.chapter?.autumn ? 'crown_autumn' : 'crown';
    if (this.crown.texture.key !== key) this.crown.setTexture(key);
    this.crown.clearTint();
  }
  private syncMarks() {
    if (!this.marks) return;
    const standing = this.trunk.scaleY > ART_SCALE * 1.1 * 0.95 && this.trunk.visible;
    const m = this.marks, o = this.look, x = this.trunk.x;
    m.band.forEach((b, i) => b.setVisible(standing && o.band > i).setX(x));
    m.camp.setVisible(o.camp > 0);
    m.fire.setVisible(o.fire).setAlpha(0.75 + 0.2 * Math.sin(this.time.now / 230) + 0.05 * Math.sin(this.time.now / 70));
    this.rots.forEach((r, i) => r.setVisible(standing && !!this.battle && this.battle.rot > i));
  }

  setChapter(ch: ChapterDef) {
    if (this.chapter?.id === ch.id) return;
    this.chapter = ch;
    if (ch.id === 'frostmarsh' && !this.textures.exists('ground_frostmarsh')) makeMarsh(this, ch.channels ?? [], PERSP);
    this.groundImg.setTexture(this.textures.exists('ground_' + ch.id) ? 'ground_' + ch.id : 'ground_grove');
    this.syncHomes();
    this.fx?.leaves.setParticleTint(ch.autumn ? 0xe08a3a : 0x5fa070);
    this.tintCrown();
    this.scenery(ch.id);
    this.snowcap.setVisible(ch.id === 'frostmarsh');
    this.cameras.main.setBackgroundColor(ch.id === 'frostmarsh' ? '#3d5a5e' : ch.autumn ? '#4a4a2c' : '#2f5a3f');
  }

  // ── The tree falls, and grows back ──
  private fellTree() {
    this.felled = true;
    this.fx.leaves.emitParticleAt(WORLD.cx, BASE_Y - 200, 60);
    this.cameras.main.shake(300, 0.006);
    this.face.setVisible(false);
    this.tweens.add({ targets: [this.crown, this.hive, this.snowcap], alpha: 0, y: '+=60', angle: 25, duration: 700, ease: 'Quad.easeIn' });
    this.tweens.add({ targets: this.owl, alpha: 0, y: this.owl.y - 80, duration: 600 });
    this.tweens.add({ targets: this.trunk, scaleY: ART_SCALE * 1.1 * 0.35, duration: 500, ease: 'Quad.easeIn' });
  }

  regrowTree() {
    this.tweens.killTweensOf([this.crown, this.trunk, this.owl, this.hive, this.snowcap]);
    const s = ART_SCALE * 1.1;
    const reset = () => { this.crown.setAngle(0).setY(BASE_Y - 205); this.snowcap.setAngle(0).setY(BASE_Y - 205); this.hive.setAngle(0).setY(592); };
    if (!this.felled) {
      this.trunk.setScale(s); reset(); this.crown.setAlpha(1).setScale(ART_SCALE * 1.15); this.snowcap.setAlpha(1).setScale(ART_SCALE * 1.15); this.hive.setAlpha(1); this.owl.setAlpha(1); this.face.setVisible(true);
      return;
    }
    this.felled = false;
    reset();
    this.trunk.setScale(s, s * 0.35);
    this.crown.setAlpha(0).setScale(ART_SCALE * 0.4);
    this.hive.setAlpha(0);
    this.tweens.add({ targets: this.trunk, scaleY: s, duration: 900, ease: 'Back.easeOut', delay: 300, onComplete: () => this.face.setVisible(true).setTexture('face_happy') });
    this.snowcap.setAlpha(0).setScale(ART_SCALE * 0.4);
    this.tweens.add({ targets: [this.crown, this.snowcap], alpha: 1, scale: ART_SCALE * 1.15, duration: 1100, ease: 'Back.easeOut', delay: 600 });
    this.tweens.add({ targets: [this.owl, this.hive], alpha: 1, duration: 500, delay: 1500 });
    this.time.delayedCall(900, () => this.fx.sparkle.explode(30));
  }

  showGrove(o: { burrow: boolean; hive: boolean }, regrow = true) {
    this.clearBattle();
    if (regrow) this.regrowTree();
    this.burrow?.setVisible(o.burrow);
    this.hive?.setVisible(o.hive);
    this.face?.setTexture('face_happy');
    this.grove = true;
    this.tweens.add({ targets: this.soil, alpha: 1, duration: 600 });
    this.fog.setVisible(false);
    this.sky.setFillStyle(this.chapter?.id === 'frostmarsh' ? 0xeef4ff : 0xffffff, 1);
    this.setSun(0.45);
    this.cameras.main.pan(WORLD.cx, this.chapter?.id === 'frostmarsh' ? GROVE.home - 50 : GROVE.home, 900, 'Sine.easeInOut', true);
    this.cameras.main.zoomTo(GROVE.zoom, 900, 'Sine.easeInOut', true);
  }

  /** Burrow and hive appear as soon as they are learned. */
  setLook(o: { burrow: boolean; hive: boolean }) {
    if (o.burrow && !this.burrow.visible) { this.burrow.setVisible(true).setScale(0); this.tweens.add({ targets: this.burrow, scale: ART_SCALE, duration: 500, ease: 'Back.easeOut' }); }
    if (o.hive && !this.hive.visible) { this.hive.setVisible(true).setAlpha(1).setScale(0); this.tweens.add({ targets: this.hive, scale: ART_SCALE * 1.2, duration: 500, ease: 'Back.easeOut' }); }
  }

  /** The bees leave the iron tree: a little cloud of them, out over the hill. */
  dropBees(leave: boolean) {
    if (!leave || !this.hive.visible) return;
    this.tweens.add({ targets: this.hive, alpha: 0, duration: 900, onComplete: () => this.hive.setVisible(false).setAlpha(1) });
    for (let i = 0; i < 9; i++) {
      const bee = this.add.image(this.hive.x, this.hive.y + 30, 'bee0').setScale(ART_SCALE * 1.4).setDepth(5400);
      this.tweens.add({ targets: bee, x: this.hive.x + 260 + Math.random() * 120, y: this.hive.y - 160 - Math.random() * 160, delay: i * 130, duration: 2200, ease: 'Sine.easeIn', onComplete: () => bee.destroy() });
    }
  }
  /** A few feathers fall from the crown: Uggla has faded a little. */
  puff() { for (let i = 0; i < 5; i++) this.time.delayedCall(i * 160, () => this.fx.leaves.emitParticleAt(this.owl.x + (Math.random() - 0.5) * 30, this.owl.y - 30, 1)); }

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
      if (b.amber) {
        g.lineStyle(3, 0xd89a2a, 1).strokeCircle(0, 0, r - 5);
        g.fillStyle(0xd89a2a, 1).lineStyle(2, 0x3a2a1e, 1);
        g.beginPath(); g.moveTo(r * 0.72, -r * 0.98); g.lineTo(r * 0.9, -r * 0.72); g.lineTo(r * 0.72, -r * 0.46); g.lineTo(r * 0.54, -r * 0.72); g.closePath(); g.fillPath(); g.strokePath();
      }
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
    this.burrow.setVisible(b.cfg.burrow > 0);
    this.hive.setVisible(b.cfg.bees.count > 0);
    this.fog.setVisible(b.cfg.fog).setAlpha(0).setTint(b.chapter.autumn ? 0xf2ead8 : 0xffffff);
    this.cameras.main.pan(WORLD.cx, 640, 500, 'Sine.easeInOut', true);
    this.cameras.main.zoomTo(1, 500, 'Sine.easeInOut', true);
    this.showLight(true);
  }

  private clearBattle() {
    this.battle = null;
    for (const e of this.ents.values()) { e.body.destroy(); e.shadow.destroy(); e.over?.destroy(); e.carry?.destroy(); e.line?.destroy(); }
    this.ents.clear();
    for (const a of this.axeImgs) a.destroy();
    this.axeImgs = [];
    for (const c of this.crowImgs.values()) c.destroy();
    this.crowImgs.clear();
    for (const s of this.digSprites.values()) s.destroy();
    this.digSprites.clear();
    for (const d of this.dropImgs.values()) d.destroy();
    this.dropImgs.clear();
    for (const d of this.shardImgs.values()) d.destroy();
    this.shardImgs.clear();
    this.lampImg?.setVisible(false);
    this.bars?.clear(); this.ground?.clear(); this.beacons?.clear();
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
    let best: BudView | null = null, bd = 42;
    for (const b of this.budViews) { const d = Math.hypot(b.x - p.worldX, b.y - p.worldY); if (d < bd) { bd = d; best = b; } }
    this.onBud?.(best ? best.id : null);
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
    this.syncMarks();
    if (this.chapter?.autumn && Math.random() < 0.12) {
      const v = this.cameras.main.worldView;
      this.fx.leaves.emitParticleAt(v.x + Math.random() * v.width, v.y + Math.random() * v.height * 0.4, 1);
    }
    if (!this.felled && !this.tweens.isTweening(this.owl)) this.owl.y = BASE_Y - 318 + Math.sin(t * 1.4) * 1.5;
    this.crown.rotation = Math.sin(t * 0.7) * 0.006;
    this.hive.rotation = Math.sin(t * 1.3) * 0.04;
    // Smoke from the camp: the campfire, and the chimney once it is the works.
    if ((this.campSmoke -= dt) <= 0) {
      this.campSmoke = 0.35;
      const lvl = this.campLevel, cx = this.camp.x, cy = this.camp.y;
      this.fx.steam.emitParticleAt(cx + 1, cy - 30, 1);
      if (lvl >= 3) this.fx.steam.emitParticleAt(cx - 49, cy - 120, 2);
    }
    const b = this.battle;
    if (!b) { this.crownFade = 1; this.tintCrown(); this.trunk.x = this.crown.x = this.snowcap.x = WORLD.cx; this.blink(dt, 'face_happy'); return; }
    if (!this.paused) {
      this.acc += dt * (b.outcome ? 0.35 : this.speed);
      let n = 0;
      const most = 5 * this.speed;
      while (this.acc >= 1 / 60 && n < most) { b.update(1 / 60); this.acc -= 1 / 60; n++; }
      if (n === most) this.acc = 0;
    }
    this.handleEvents(b);
    this.syncGround(b);
    this.syncLight(b);
    this.syncEnemies(b);
    this.syncUnits(b);
    this.syncBoss(b);
    if (b.cfg.fog) this.fog.setAlpha(b.fogNow * 0.85);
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
    for (const e of b.enemies) if (!e.fleeing) check(e.x, e.y);
    for (const u of b.units) if (u.kind === 'hedgehog') check(u.x, u.y);
    this.crownFade += ((behind ? 0.3 : 1) - this.crownFade) * Math.min(1, dt * 8);
    if (!this.felled) { this.crown.setAlpha(this.crownFade); this.snowcap.setAlpha(this.crownFade); this.owl.setAlpha(this.crownFade); this.hive.setAlpha(this.crownFade); this.trunk.setAlpha(0.45 + 0.55 * this.crownFade); }
    const f = Math.max(0, b.tree.hp / b.tree.max);
    // A hurt tree's leaves fade towards dry yellow, starting from its Season's colour.
    const c = Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.ValueToColor(0xd9c27a), Phaser.Display.Color.ValueToColor(0xffffff), 100, Math.round(f * 100));
    this.crown.setTint(Phaser.Display.Color.GetColor(c.r, c.g, c.b));
    if (!this.felled) this.blink(dt, b.stats.bossKilled ? 'face_happy' : f < 0.3 ? 'face_scared' : f < 0.65 ? 'face_worried' : 'face_calm');
    this.shake = Math.max(0, this.shake - dt * 4);
    const sx = this.shake > 0 ? (Math.random() - 0.5) * 6 * this.shake : 0;
    this.trunk.x = this.crown.x = this.snowcap.x = WORLD.cx + sx;
    this.face.x = WORLD.cx + 4 + sx;
  }

  /** Time of day lights the whole map: cool morning, bright noon, golden afternoon, sunset. */
  private syncSky(b: Battle) {
    const p = Math.min(1, b.time / b.chapter.bossAt);
    const stops: [number, number, number, number][] = [ // [at, r, g, b]
      [0, 212, 226, 248], [0.25, 255, 255, 255], [0.6, 255, 240, 212], [0.85, 255, 214, 175], [1, 250, 200, 170],
    ];
    let i = 0; while (i < stops.length - 2 && p > stops[i + 1][0]) i++;
    const [a0, r0, g0, b0] = stops[i], [a1, r1, g1, b1] = stops[i + 1], k = Math.min(1, Math.max(0, (p - a0) / (a1 - a0)));
    let r = r0 + (r1 - r0) * k, g = g0 + (g1 - g0) * k, bl = b0 + (b1 - b0) * k;
    if (b.chapter.id === 'frostmarsh') { r *= 0.94; g *= 0.97; }
    if (b.chapter.autumn) { g *= 0.96; bl *= 0.9; }
    if (b.boss) { [r, g, bl] = b.chapter.id === 'frostmarsh' ? [214, 222, 246] : [250, 205, 180]; }
    this.sky.setFillStyle(Phaser.Display.Color.GetColor(Math.round(r), Math.round(g), Math.round(bl)), 1);
    this.setSun(p);
  }

  /** Shadows point away from the sun: long to the left in the morning, long to the right at sunset. */
  private setSun(p: number) {
    const side = 2 * p - 1; // -1 morning (sun in the east, on the right), +1 evening
    this.sun = { dx: side, len: 6 + 34 * Math.abs(side) };
    this.treeShadow.setPosition(WORLD.cx + side * (40 + 90 * Math.abs(side)), BASE_Y + 8).setScale(4.2 + 4 * Math.abs(side), 3.2);
  }

  private placeShadow(sh: Phaser.GameObjects.Image, x: number, y: number, size: number, lift = 0) {
    const L = this.sun.len * (size / 28);
    sh.setPosition(x + this.sun.dx * L * 0.6, y + 2 + lift * 0.15).setScale((size / 32) * (1 + Math.abs(this.sun.dx) * 0.9), size / 64).setDepth(-460);
  }

  private syncLight(b: Battle) {
    const l = b.light, c = b.cfg.light, r = c.radius, x = l.x, y = sy(l.y);
    const beat = 1 + Math.max(0, l.tickT / c.interval) * 0.05;
    const L = this.light;
    L.disc.setPosition(x, y).setScale((2 * r * beat) / 256, (2 * r * PERSP * beat) / 256).setAlpha(this.dragging ? 1 : 0.85);
    L.ring.setPosition(x, y).setScale((2 * r * beat) / 512, (2 * r * PERSP * beat) / 512);
    // Golden as candlelight at the Long Table; paler and bluer the more you have used Frostbite; brighter as it gathers strength.
    const pale = Math.min(1, (this.look.frost + (b.stats.lasting.frost ?? 0)) / 14), mix = (a: number, z: number) => Math.round(a + (z - a) * pale);
    const feast = b.tableT > 0, tint = feast ? 0xffc070 : Phaser.Display.Color.GetColor(mix(255, 176), mix(255, 220), 255), full = c.gather > 0 && b.gathered > 0.95;
    L.disc.setTint(tint); L.ring.setTint(feast ? 0xffb050 : full ? 0xfff0a0 : tint); L.glow.setTint(feast ? 0xffc890 : pale > 0.15 ? tint : 0xffe9a8);
    // Signe's song: the light goes quiet.
    if (b.hushT > 0) { L.disc.setAlpha(0.2); L.ring.setAlpha(0.35); } else L.ring.setAlpha(1);
    if (c.gather > 0) {
      // Gathering Light: the rim fills as the light moves, and glows when it is full.
      const g = this.ground, f = b.gathered, R = r + 9;
      if (f > 0.04) { g.lineStyle(full ? 9 : 6, full ? 0xffd23a : 0xffe58a, full ? 1 : 0.85).beginPath(); for (let i = 0; i <= 40; i++) { const an = -Math.PI / 2 + (i / 40) * f * Math.PI * 2, px = x + Math.cos(an) * R, py = y + Math.sin(an) * R * PERSP; if (i) g.lineTo(px, py); else g.moveTo(px, py); } g.strokePath(); }
      if (full && Math.random() < 0.5) this.fx.flies.emitParticleAt(x + (Math.random() - 0.5) * r * 1.6, y + (Math.random() - 0.5) * r, 1);
    }
    L.glow.setPosition(x, y - 10).setScale((r * 3.2) / 128, (r * 2.2) / 128).setAlpha(0.26);
    // The mirror light: on the far side of the tree, a cooler, paler light.
    const mirror = c.mirror > 0;
    L.tdisc.setVisible(mirror); L.tring.setVisible(mirror);
    if (mirror) {
      const mp = b.mirrorPos(), mr = r * c.mirror * beat;
      L.tdisc.setPosition(mp.x, sy(mp.y)).setScale((2 * mr) / 256, (2 * mr * PERSP) / 256).setAlpha(1).setTint(0xe4efff);
      L.tring.setPosition(mp.x, sy(mp.y)).setScale((2 * mr) / 512, (2 * mr * PERSP) / 512).setTint(0x8fc0ff).setAlpha(1);
      if (Math.random() < 0.3) this.fx.sparkle.emitParticleAt(mp.x + (Math.random() - 0.5) * mr, sy(mp.y) - 6, 1);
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
    if (!e) {
      e = { body: this.add.image(0, 0, key).setOrigin(0.5, 0.96).setScale(ART_SCALE), shadow: this.add.image(0, 0, 'shadow') };
      this.ents.set(id, e);
    }
    return e;
  }

  /** Is this spot behind the tree, where the crown would hide whoever stands there? */
  private hidden(x: number, y: number) { const s = sy(y); return s < BASE_Y - 4 && s > BASE_Y - 330 && Math.abs(x - WORLD.cx) < 160; }

  /** The outline of a picture, drawn once and kept: it shows over the crown for enemies behind the tree. */
  private outline(key: string) {
    const o = key + '_line';
    if (!this.textures.exists(o)) {
      const src = this.textures.get(key).getSourceImage() as HTMLCanvasElement, p = 8, c = document.createElement('canvas');
      c.width = src.width + 2 * p; c.height = src.height + 2 * p;
      const x = c.getContext('2d')!;
      for (let i = 0; i < 16; i++) x.drawImage(src, p + Math.cos((i / 16) * 6.283) * 6, p + Math.sin((i / 16) * 6.283) * 6);
      x.globalCompositeOperation = 'source-in'; x.fillStyle = '#ffffff'; x.fillRect(0, 0, c.width, c.height);
      x.globalCompositeOperation = 'destination-out'; x.drawImage(src, p, p);
      this.textures.addCanvas(o, c);
    }
    return o;
  }

  private overlay(e: Ent, key: string | null) {
    if (!key) { e.over?.setVisible(false); return null; }
    if (!e.over) e.over = this.add.image(0, 0, key);
    if (e.over.texture.key !== key) e.over.setTexture(key);
    return e.over.setVisible(true);
  }

  private syncEnemies(b: Battle) {
    const live = new Set<number>();
    const t = this.time.now / 1000, l = b.light, fog = b.fogNow > 0.4;
    for (const en of b.enemies) {
      live.add(en.id);
      const boss = !!en.def.boss, id = en.def.id;
      const crowForm = id === 'rimeHag' && en.state === 'crows';
      const e = this.ent(en.id, id + '0');
      const moving = boss ? ['walk', 'dash', 'stagger', 'crows'].includes(en.state) : en.attacking === null && en.holdT <= 0 && en.iceT <= 0 && en.windT <= 0 && !en.waits;
      const k = crowForm ? 'crow' + (Math.floor(t * 8) % 2) : id + (moving || en.def.floats ? Math.floor((en.def.floats ? t * 4 : en.walk / 12)) % 2 : 0);
      if (e.body.texture.key !== k) e.body.setTexture(k);
      let lift = crowForm ? 60 : en.def.floats ? 14 + Math.sin(t * 3 + en.id) * 5 : 0;
      const s = sy(en.y);
      let rot = 0;
      if (id === 'ironJarl') rot = en.state === 'swing' ? -0.25 * (1 - en.stateT / 0.8) : en.state === 'stuck' ? 0.32 : en.state === 'pull' ? 0.15 : en.state === 'stagger' ? -0.2 : 0;
      else if (en.attacking === 'throw') rot = Math.sin(t * (6 / en.def.attackInterval) + en.id) * 0.25;
      else if (en.attacking !== null && !boss) rot = Math.sin(t * (7 / en.def.attackInterval) + en.id) * 0.18;
      else if (en.digT > 0) rot = Math.sin(t * 9 + en.id) * 0.22; // a frost digger digging
      if (id === 'hild' && en.state === 'sing') rot = Math.sin(t * 2) * 0.08;
      if (en.windT > 0) rot = -0.22 * (1 - en.windT / POWER.windup);
      if (en.kT > 0) rot = t * 14;
      if (en.scareT > 0 || en.fleeing) rot = Math.sin(t * 30) * 0.12;
      const scale = ART_SCALE * (boss ? (crowForm ? 1.6 : 1) : en.def.folk ? 1.3 : id === 'machine' ? 1.2 : en.glow ? 1.42 : 1.25);
      if (en.kT > 0) lift = Math.sin((en.kT / 0.45) * Math.PI) * 60;
      e.body.setPosition(en.x, s - lift).setDepth(crowForm ? 5450 : s).setFlipX(en.dir < 0).setRotation(rot * en.dir).setScale(scale);
      this.placeShadow(e.shadow, en.x, s, en.def.radius * 2.2, lift);
      // Fog hides what is far from the tree, unless your light is near.
      let alpha = en.fleeing ? 0.85 : 1;
      if (fog && !boss && !en.def.folk) {
        const seen = dist(en.x, en.y, WORLD.cx, WORLD.cy) < 330 || dist(en.x, en.y, l.x, l.y) < b.cfg.light.radius * b.cfg.light.reveal;
        alpha = seen ? alpha : 1 - 0.9 * b.fogNow;
      }
      e.body.setAlpha(alpha); e.shadow.setAlpha(alpha);
      if (en.flash > 0) e.body.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
      else if (en.iceT > 0) e.body.setTint(0x8ecbff).setTintMode(Phaser.TintModes.MULTIPLY);
      else if (en.glow) e.body.setTint(AMBER_TINT[en.glow]).setTintMode(Phaser.TintModes.MULTIPLY);
      else if (en.frost > 0) e.body.setTint(0xb4d8f4).setTintMode(Phaser.TintModes.MULTIPLY);
      else if (en.lureT > 0) e.body.setTint(0xf0f4a0).setTintMode(Phaser.TintModes.MULTIPLY); // following Master Lykt
      else if (en.rootHp > 0) e.body.setTint(0xa8e08a).setTintMode(Phaser.TintModes.MULTIPLY);
      else if (en.slowT > 0) e.body.setTint(0x9fd8ff).setTintMode(Phaser.TintModes.MULTIPLY);
      else if (en.sunT > 0) e.body.setTint(0xffb98a).setTintMode(Phaser.TintModes.MULTIPLY); // a warm flush, not red
      else if (id === 'ironJarl' && en.state === 'stuck') e.body.setTint(0xfff0a0).setTintMode(Phaser.TintModes.MULTIPLY);
      else e.body.clearTint();
      // Trapped by roots: the snare at their feet. Burning: only a warm flush and now and then a faint spark.
      const icy = en.frost > 0, solid = en.iceT > 0, ov = this.overlay(e, solid ? 'ice' : en.rootHp > 0 ? 'snare' : icy ? 'rime' : null);
      if (ov && solid) ov.setPosition(en.x, s - (boss ? 60 : 30)).setScale(ART_SCALE * (boss ? 3.2 : en.def.radius > 20 ? 2.1 : 1.6)).setDepth(s + 1).setAlpha(0.92);
      else
      if (ov && en.rootHp > 0) ov.setPosition(en.x, s - 8).setScale(ART_SCALE * 1.5).setDepth(s + 1).setAlpha(1);
      else if (ov) {
        // The ice shrinks and thins as your light melts it.
        const k = en.frost / en.frostMax, w = id === 'foreman' ? 1.35 : id === 'hound' ? 1.15 : 1.1, h = id === 'foreman' ? 1.5 : id === 'hound' ? 0.75 : 1.25;
        ov.setPosition(en.x, s - 32 * h).setScale(ART_SCALE * w * (0.8 + 0.2 * k), ART_SCALE * h * (0.8 + 0.2 * k)).setDepth(s + 0.5).setAlpha(alpha * (0.35 + 0.65 * k));
      }
      if (en.glow && alpha > 0.5) { const gl = this.ground; gl.fillStyle(AMBER_TINT[en.glow], 0.4 + 0.15 * Math.sin(t * 6)).fillEllipse(en.x, s, en.def.radius * 3.4, en.def.radius * 3.4 * PERSP); if (Math.random() < 0.08) this.fx.stars.emitParticleAt(en.x, s - 30, 1); }
      if (en.sunT > 0 && alpha > 0.5 && Math.random() < 0.06) this.fx.sparks.emitParticleAt(en.x + (Math.random() - 0.5) * 18, s - 20 - Math.random() * 30, 1);
      // Behind the tree: a bright outline over the crown.
      if (this.hidden(en.x, en.y) && !en.fleeing && !crowForm) {
        const key = this.outline(k);
        if (!e.line) e.line = this.add.image(0, 0, key).setDepth(BASE_Y + 60);
        if (e.line.texture.key !== key) e.line.setTexture(key);
        // The outline has a rim of 8 pixels, so its foot sits that much lower.
        const h = e.body.height, oh = e.line.height;
        e.line.setVisible(true).setOrigin(0.5, (h * 0.96 + 8) / oh).setPosition(en.x, s - lift).setScale(scale).setFlipX(en.dir < 0).setRotation(rot * en.dir).setTint(en.calm ? 0xfff3c4 : en.frost > 0 ? 0xc4e6ff : 0xffb09a);
      } else e.line?.setVisible(false);
      // The Sleepless: a warm ring while they walk; a red one when they have come to take back what is theirs.
      if (en.def.folk && !boss) this.ground.lineStyle(4, en.calm ? 0xffe9a8 : 0xe0482a, 0.55 + 0.25 * Math.sin(t * 4)).strokeEllipse(en.x, s, 64, 64 * PERSP);
      if (en.windT > 0) {
        const P = POWER[en.def.folk as 'halvar'], f = 1 - en.windT / POWER.windup, R = P.reach * (en.helper ? 1.9 : 1), col = LASTING_TINT[en.def.folk!];
        this.ground.fillStyle(col, 0.2 * f).fillEllipse(en.x, s, 2 * R, 2 * R * PERSP);
        this.ground.lineStyle(6, col, 0.5 + 0.5 * f).strokeEllipse(en.x, s, 2 * R * f, 2 * R * f * PERSP);
      }
      if (en.waits && Math.random() < 0.03) this.fx.steam.emitParticleAt(en.x, s - 70, 1);
      // A Carrier has a Log on his shoulder; a frost digger carries Amber.
      if (en.carrying || en.amber || en.shard) {
        const key = en.amberOf ? 'amber_red' : en.amber ? 'amber_' + en.amber : en.shard ? 'shard_' + en.shard : 'logitem';
        if (!e.carry) e.carry = this.add.image(0, 0, key).setScale(ART_SCALE * 1.15);
        if (e.carry.texture.key !== key) e.carry.setTexture(key);
        e.carry.setVisible(true).setPosition(en.x - en.dir * 2, s - 40 + Math.sin(en.walk / 6) * 1.5).setDepth(s + 1).setFlipX(en.dir < 0).setRotation(-0.25 * en.dir).setAlpha(alpha);
      } else e.carry?.setVisible(false);
    }
    for (const u of b.units) live.add(u.id);
    for (const [id, e] of this.ents) if (!live.has(id)) { e.body.destroy(); e.shadow.destroy(); e.over?.destroy(); e.carry?.destroy(); e.line?.destroy(); this.ents.delete(id); }
  }

  private syncUnits(b: Battle) {
    const t = this.time.now / 1000;
    for (const u of b.units) {
      if (u.kind === 'bee') {
        const e = this.ent(u.id, 'bee0');
        const k = 'bee' + (Math.floor(t * 18 + u.id) % 2);
        if (e.body.texture.key !== k) e.body.setTexture(k);
        const s = sy(u.y) - BEE_HEIGHT + Math.sin(t * 9 + u.id) * 3;
        e.body.setPosition(u.x, s).setDepth(5400).setFlipX(u.dir < 0).setScale(ART_SCALE * (u.queen ? 2.6 : 1.6)).setRotation(u.kT > 0 ? t * 20 : 0);
        if (u.queen) e.body.setTint(0xffd36a).setTintMode(Phaser.TintModes.MULTIPLY);
        this.placeShadow(e.shadow, u.x, sy(u.y), u.queen ? 16 : 10, BEE_HEIGHT);
        e.shadow.setAlpha(0.5);
        const dz = this.overlay(e, u.stunT > 0 && u.kT <= 0 ? 'dizzy' : null);
        if (dz) dz.setPosition(u.x, s - 16).setScale(ART_SCALE * 1.1).setDepth(5401).setRotation(Math.sin(t * 6) * 0.2);
        continue;
      }
      const base = u.kind;
      const e = this.ent(u.id, base + '0');
      const k = base + (u.freezeT > 0 ? 0 : Math.floor(u.walk / (u.kind === 'fox' ? 12 : 8)) % 2);
      if (e.body.texture.key !== k) e.body.setTexture(k);
      const s = sy(u.y);
      // Thrown by a boss: tumbling through the air.
      const air = u.kT > 0 ? Math.sin((u.kT / 0.5) * Math.PI) * 50 : 0;
      e.body.setPosition(u.x, s - air).setDepth(u.kT > 0 ? 5440 : s).setFlipX(u.dir < 0).setScale(ART_SCALE * (u.kind === 'fox' ? 1.1 : u.kind === 'rebel' ? 1.25 : 1.15)).setRotation(u.kT > 0 ? t * 16 : 0);
      this.placeShadow(e.shadow, u.x, s, u.kind === 'fox' ? 30 : 24);
      if (u.flash > 0) e.body.setTint(0xff8a8a).setTintMode(Phaser.TintModes.FILL);
      else if (u.freezeT > 0) e.body.setTint(0xbfe8ff).setTintMode(Phaser.TintModes.MULTIPLY);
      else if (u.lureT > 0) e.body.setTint(0xf0f4a0).setTintMode(Phaser.TintModes.MULTIPLY); // following Master Lykt
      else e.body.clearTint();
      const ice = this.overlay(e, u.freezeT > 0 ? 'ice' : u.stunT > 0 && u.kT <= 0 ? 'dizzy' : null);
      if (ice && u.freezeT > 0) ice.setPosition(u.x, s - 14).setScale(ART_SCALE * 1.3).setDepth(s + 1).setAlpha(0.85).setRotation(0);
      else if (ice) ice.setPosition(u.x, s - 44).setScale(ART_SCALE * 1.3).setDepth(5401).setAlpha(1).setRotation(Math.sin(t * 6) * 0.2);
    }
  }

  /** Things painted on the ground: dig spots, the sun trail. */
  private syncGround(b: Battle) {
    const g = this.ground; g.clear();
    const t = this.time.now / 1000;
    // Thrown axes, spinning on an arc toward the tree.
    while (this.axeImgs.length < b.axes.length) this.axeImgs.push(this.add.image(0, 0, 'axe').setScale(ART_SCALE * 1.6).setDepth(5480));
    this.axeImgs.forEach((img, i) => {
      const a = b.axes[i];
      img.setVisible(!!a);
      if (a) { const k = a.from === 'machine' ? 'ironball' : 'axe'; if (img.texture.key !== k) img.setTexture(k); }
      if (a) { const k = a.t / a.dur; img.setPosition(a.x, sy(a.y) - 30 - Math.sin(k * Math.PI) * 90).setRotation(t * 14); }
    });
    // The Rime Hag's decoy crows: no shadow.
    const seenCrows = new Set<number>();
    for (const c of b.crows) {
      seenCrows.add(c.id);
      let img = this.crowImgs.get(c.id);
      if (!img) { img = this.add.image(c.x, sy(c.y), 'crow0').setScale(ART_SCALE * 1.6).setDepth(5450); this.crowImgs.set(c.id, img); }
      img.setTexture('crow' + (Math.floor(t * 8 + c.id) % 2)).setPosition(c.x, sy(c.y) - 60).setFlipX(Math.cos(c.a) < 0);
    }
    for (const [id, img] of this.crowImgs) if (!seenCrows.has(id)) { img.destroy(); this.crowImgs.delete(id); }
    if (b.cfg.light.trail > 0) {
      for (const p of b.trail) {
        const a = Math.max(0, p.t / b.cfg.light.trail);
        g.fillStyle(0xfff0b0, 0.35 * a).fillEllipse(p.x, sy(p.y), b.cfg.light.radius * 1.6, b.cfg.light.radius * 1.6 * PERSP);
      }
    }
    // A boss winding up a big move: a red ring on the ground shows how far it reaches.
    const j = b.boss;
    if (j && !j.dead && j.state === 'windup' && j.move) {
      const m = MOVES[j.move], k = 1 - Math.max(0, j.stateT) / m.windup;
      g.lineStyle(5, 0xd8402a, 0.5 + 0.4 * k).strokeEllipse(j.x, sy(j.y), 2 * m.reach * k, 2 * m.reach * k * PERSP);
      g.fillStyle(0xd8402a, 0.12 * k).fillEllipse(j.x, sy(j.y), 2 * m.reach, 2 * m.reach * PERSP);
    }
    // Dropped Logs: hold the Light over one to pick it up.
    const liveDrops = new Set<number>();
    for (const d of b.drops) {
      liveDrops.add(d.id);
      let img = this.dropImgs.get(d.id);
      if (!img) { img = this.add.image(d.x, sy(d.y), d.folk ? 'amber_red' : d.amber ? 'amber_' + d.amber : 'logitem').setScale(ART_SCALE * (d.amber ? 1.6 : 1.3)).setDepth(sy(d.y) - 2); this.dropImgs.set(d.id, img); }
      img.setAlpha(d.t < 3 ? 0.4 + 0.6 * Math.abs(Math.sin(t * 6)) : 1);
      g.lineStyle(3, 0xffe9a8, 0.5 + 0.3 * Math.sin(t * 5)).strokeEllipse(d.x, sy(d.y), 58, 58 * PERSP);
      if (d.progress > 0) {
        g.lineStyle(6, 0xf2c04a, 0.95).beginPath();
        g.arc(d.x, sy(d.y), 30, -Math.PI / 2, -Math.PI / 2 + (d.progress / LOG.pickup) * Math.PI * 2).strokePath();
      }
    }
    for (const [id, img] of this.dropImgs) if (!liveDrops.has(id)) { img.destroy(); this.dropImgs.delete(id); }
    const bc = this.beacons; bc.clear();
    // Shards: small bright splinters, all of them waiting to be picked up, one at a time.
    const liveShards = new Set<number>();
    const splinter = (id: number, x: number, y: number, key: string, fade: number, size: number) => {
      liveShards.add(id);
      let img = this.shardImgs.get(id);
      if (!img) { img = this.add.image(x, sy(y), key).setScale(ART_SCALE * size).setDepth(6440); this.shardImgs.set(id, img); }
      img.setPosition(x, sy(y) - 10 + Math.sin(t * 5 + id) * 4).setRotation(Math.sin(t * 3 + id) * 0.4).setAlpha(fade);
      g.fillStyle(0xfff0b0, 0.45 * fade).fillEllipse(x, sy(y), 44, 44 * PERSP);
    };
    for (const o of b.shards) {
      if (o.progress > 0) { bc.lineStyle(6, 0xf2c04a, 1).beginPath(); bc.arc(o.x, sy(o.y) - 8, 24, -Math.PI / 2, -Math.PI / 2 + (o.progress / RACE.pickup) * Math.PI * 2).strokePath(); }
      splinter(o.id, o.x, o.y, 'shard_' + o.kind, o.t < 2.5 ? 0.45 + 0.55 * Math.abs(Math.sin(t * 8)) : 1, 1.9);
    }
    for (const o of b.motes) { splinter(o.id, o.x, o.y, 'shard_gold', 1, 2.1); if (b.boss && Math.random() < 0.12) this.fx.stars.emitParticleAt(o.x, sy(o.y) - 10, 1); }
    for (const [id, img] of this.shardImgs) if (!liveShards.has(id)) { img.destroy(); this.shardImgs.delete(id); }
    // Rot on the trunk: a ring shows where to stand, and how far the next patch has burnt.
    if (b.rot > 0) {
      const R = HILD.burnReach;
      g.lineStyle(4, 0xa07cc0, 0.55 + 0.3 * Math.sin(t * 5)).strokeEllipse(WORLD.cx, sy(WORLD.cy), 2 * R, 2 * R * PERSP);
      if (b.rotBurn > 0) { bc.lineStyle(7, 0xf2c04a, 0.95).beginPath(); bc.arc(WORLD.cx, BASE_Y - 60, 44, -Math.PI / 2, -Math.PI / 2 + b.rotBurn * Math.PI * 2).strokePath(); }
    }
    // The Forge-master's lamp.
    this.lampImg.setVisible(b.cfg.lamp).setTexture(b.lamp ? 'lamp1' : 'lamp0');
    if (b.lamp) {
      const lx = LAMP_POS.x, ly = sy(LAMP_POS.y), pulse = 0.75 + Math.sin(t * 5) * 0.25;
      g.fillStyle(0xffd45a, 0.22 * pulse).fillEllipse(lx, ly, 130, 130 * PERSP);
      bc.lineStyle(5, 0xffc83a, 0.9 * pulse).strokeEllipse(lx, ly, 96, 96 * PERSP);
      if (b.lamp.progress > 0) { bc.lineStyle(8, 0xf28a2a, 1).beginPath(); bc.arc(lx, ly, 42, -Math.PI / 2, -Math.PI / 2 + (b.lamp.progress / LAMP.hold) * Math.PI * 2).strokePath(); }
      if (Math.random() < 0.15) this.fx.sparks.emitParticleAt(lx + 12, ly - 50, 1);
    }
    for (const d of b.digs) {
      // In fog, a soft column of light rises over every open Dig spot. The Sleepless' Amber always shows, and glows red.
      if ((b.fogNow > 0.4 || d.folk) && d.state === 'open') {
        const col = d.folk ? 0xff7a4a : 0xfff0b8, rim = d.folk ? 0xe8502a : 0xffd86a;
        const x = d.x, gy = sy(d.y), pulse = 0.75 + Math.sin(t * 3 + d.id) * 0.25;
        for (let i = 0; i < 6; i++) bc.fillStyle(col, 0.17 * pulse * (1 - i / 6)).fillRect(x - 14 + i * 2, gy - 220 + i * 6, 28 - i * 4, 220 - i * 6);
        bc.lineStyle(5, rim, 0.85 * pulse).strokeEllipse(x, gy, 70, 70 * PERSP);
      }
      let s = this.digSprites.get(d.id);
      if (!s) { s = this.add.image(d.x, sy(d.y), 'digspot').setScale(ART_SCALE * (d.folk ? 1.9 : 1.4)).setDepth(-490).setVisible(false); if (d.folk) s.setTint(0xff8a5a); this.digSprites.set(d.id, s); }
      const open = d.state === 'open';
      s.setVisible(open);
      if (!open) continue;
      s.setAlpha(0.75 + Math.sin(t * 4) * 0.25);
      if (Math.random() < 0.08) this.fx.stars.emitParticleAt(d.x, sy(d.y), 1);
      if (d.progress > 0) {
        g.lineStyle(6, 0x8a5a2a, 0.9).beginPath();
        g.arc(d.x, sy(d.y), 34, -Math.PI / 2, -Math.PI / 2 + (d.progress / b.digNeeds(d)) * Math.PI * 2).strokePath();
        if (Math.random() < 0.3) this.fx.dust.emitParticleAt(d.x, sy(d.y), 1);
      }
    }
  }

  /** The bosses' rules, shown: shield before a dodge, "Stuck!", a horn or a wail before a wave. */
  private syncBoss(b: Battle) {
    const j = b.boss;
    if (!j || j.dead) { this.bossShield.setVisible(false); this.bossHorn.setVisible(false); this.bossLabel.setText(''); return; }
    const t = this.time.now / 1000, x = j.x, top = sy(j.y) - (j.def.id === 'rimeHag' || j.def.id === 'hild' ? 150 : 140);
    const guard = j.state === 'guard';
    this.bossShield.setVisible(guard).setPosition(x + (b.light.x > x ? 34 : -34), sy(j.y) - 70).setScale(ART_SCALE * (1.5 + Math.sin(t * 30) * 0.1));
    const calling = j.calling > 0;
    this.bossHorn.setVisible(calling && j.def.id === 'ironJarl').setPosition(x, top - 10).setRotation(Math.sin(t * 12) * 0.1);
    this.bossLabel.setPosition(x, top + (calling ? -60 : 0)).setScale(1);
    if (j.state === 'windup' && j.move) this.bossLabel.setText(MOVES[j.move].name).setColor('#ffd0c0').setScale(1 + Math.sin(t * 14) * 0.08);
    else if (j.state === 'stagger') this.bossLabel.setText('Staggered!').setColor('#ffe0c0');
    else if (j.state === 'stuck') this.bossLabel.setText('Stuck!').setColor('#fff3c4').setScale(1 + Math.sin(t * 10) * 0.06);
    else if (guard) this.bossLabel.setText('Shield!').setColor('#dbe6ee');
    else if (calling && j.def.id === 'rimeHag') this.bossLabel.setText('❄ wail ❄').setColor('#dff4ff');
    else if (j.state === 'sing') this.bossLabel.setText('♪ Lullaby ♪').setColor('#f4f8c0').setScale(1 + Math.sin(t * 6) * 0.06);
    else if (j.def.id === 'hild' && b.motes.length) this.bossLabel.setText('Fills the cups').setColor('#ffe0a0');
    else this.bossLabel.setText('');
  }

  private drawBars(b: Battle) {
    const g = this.bars; g.clear();
    const bar = (x: number, y: number, w: number, f: number, col: number) => {
      g.fillStyle(0x3a2a1e, 0.7).fillRoundedRect(x - w / 2 - 1, y - 1, w + 2, 6, 3);
      g.fillStyle(col, 1).fillRoundedRect(x - w / 2, y, w * Math.max(0, f), 4, 2);
    };
    for (const e of b.enemies) if (!e.def.boss && !e.fleeing && !e.calm && e.maxHp >= 90 && (e.hp < e.maxHp || e.def.folk)) bar(e.x, sy(e.y) - (e.def.folk || e.def.id === 'machine' ? 118 : 74), e.def.folk ? 54 : 34, e.hp / e.maxHp, e.def.folk ? 0xe8a05a : 0xe0603a);
    for (const u of b.units) if ((u.kind === 'hedgehog' || u.kind === 'rebel') && u.hp < u.maxHp) bar(u.x, sy(u.y) - (u.kind === 'rebel' ? 52 : 30), 24, u.hp / u.maxHp, 0x7cc35a);
  }

  /** A defeated enemy drops everything and runs off the map. */
  private runner(enemy: string, x: number, gy: number, boss: boolean) {
    const s = sy(gy), dir = x < WORLD.cx ? -1 : 1;
    const img = this.add.image(x, s, enemy + '1').setOrigin(0.5, 0.96).setScale(ART_SCALE * (boss ? 1 : 1.25)).setFlipX(dir < 0).setDepth(s);
    this.tweens.add({ targets: img, x: x + dir * (boss ? 520 : 260), y: s - 30, alpha: 0, duration: boss ? 2200 : 900, ease: 'Quad.easeIn', onComplete: () => img.destroy() });
    this.tweens.add({ targets: img, angle: { from: -6, to: 6 }, duration: 120, yoyo: true, repeat: boss ? 9 : 4 });
  }

  /** A word across the Grove when something big happens. */
  shout(text: string, tint = 0xffe9a8) {
    const o = this.add.text(360, 470, text, { fontFamily: 'Georgia, serif', fontSize: '46px', fontStyle: 'bold', color: '#ffffff', stroke: '#3a2a1e', strokeThickness: 9 }).setOrigin(0.5).setDepth(6900).setTint(tint).setAlpha(0).setScale(0.7);
    this.tweens.add({ targets: o, alpha: 1, scale: 1, duration: 180, ease: 'Back.easeOut' });
    this.tweens.add({ targets: o, alpha: 0, y: 430, delay: 900, duration: 400, onComplete: () => o.destroy() });
  }

  /** A small word that floats up where something happened. */
  private word(x: number, y: number, text: string, color: string) {
    const o = this.add.text(x, y, text, { fontFamily: 'Georgia, serif', fontSize: '30px', fontStyle: 'bold', color, stroke: '#3a2a1e', strokeThickness: 7 }).setOrigin(0.5).setDepth(6850);
    this.tweens.add({ targets: o, y: y - 46, alpha: { from: 1, to: 0 }, duration: 1100, ease: 'Quad.easeIn', onComplete: () => o.destroy() });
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
        case 'note': this.onFirst?.(ev.key); break;
        case 'logCut': this.fx.dust.emitParticleAt(ev.x, sy(ev.y) - 20, 10); this.fx.leaves.emitParticleAt(WORLD.cx, sy(WORLD.cy) - 120, 6); sfx.treeHit(true); break;
        case 'logDrop': this.fx.dust.emitParticleAt(ev.x, sy(ev.y), 12); break;
        case 'logPick': this.fx.sparkle.emitParticleAt(ev.x, sy(ev.y), 24); this.burst(ev.x, sy(ev.y), 50, 0xffe9a8); sfx.dig(); break;
        case 'logAway': this.fx.dust.emitParticleAt(ev.x, sy(ev.y), 8); break;
        case 'amberDrop': this.fx.sparkle.emitParticleAt(ev.x, sy(ev.y), 10); this.burst(ev.x, sy(ev.y), 40, 0xf2b632); break;
        case 'amberPick': this.fx.stars.emitParticleAt(ev.x, sy(ev.y), 24); this.burst(ev.x, sy(ev.y), 60, 0xf2b632); sfx.dig(); if (!ev.kind) this.onDig?.(null, false); break;
        case 'amberAway': this.fx.sparkle.emitParticleAt(ev.x, sy(ev.y) - 20, 16); break;
        case 'thaw': this.fx.steam.emitParticleAt(ev.x, sy(ev.y) - 26, 5); this.fx.stars.emitParticleAt(ev.x, sy(ev.y) - 26, 2); sfx.thaw(); break;
        case 'clink': this.fx.steam.emitParticleAt(ev.x, sy(ev.y) - 24, 1); sfx.clink(); break;
        case 'burst': this.fx.stars.emitParticleAt(ev.x, sy(ev.y), 30); this.burst(ev.x, sy(ev.y), 110, AMBER_TINT[ev.kind]); sfx.shatter(); break;
        case 'shard': this.fx.stars.emitParticleAt(ev.x, sy(ev.y) - 10, 6); sfx.shard(b.shardCount || 3); if (ev.full) { this.burst(ev.x, sy(ev.y), 90, AMBER_TINT[ev.full]); this.fx.stars.emitParticleAt(ev.x, sy(ev.y), 26); sfx.dig(); } break;
        case 'shardLost': this.burst(ev.x, sy(ev.y), 46, AMBER_TINT[ev.kind]); sfx.evade(); break;
        case 'lamp':
          if (ev.what === 'lit') { this.burst(LAMP_POS.x, sy(LAMP_POS.y), 150, 0xffd45a); sfx.bell(); }
          if (ev.what === 'done') { this.burst(LAMP_POS.x, sy(LAMP_POS.y), 120, 0xf2c04a); this.fx.stars.emitParticleAt(LAMP_POS.x, sy(LAMP_POS.y) - 20, 30); sfx.dig(); }
          break;
        case 'folk': this.cameras.main.shake(300, 0.003); this.fx.dust.emitParticleAt(BEDS_POS.x, sy(BEDS_POS.y), 24); sfx.folk(); this.onFolk?.(ev.id, 'comes'); break;
        case 'folkAmber': this.fx.stars.emitParticleAt(ev.x, sy(ev.y), 50); this.burst(ev.x, sy(ev.y), 160, 0xff8a5a); sfx.dig(); this.onFolk?.(ev.id, 'found'); break;
        case 'folkHome': this.fx.leaves.emitParticleAt(BEDS_POS.x, sy(BEDS_POS.y), 10); break;
        case 'angry': this.cameras.main.shake(400, 0.005); this.fx.dust.emitParticleAt(BEDS_POS.x, sy(BEDS_POS.y), 30); sfx.boss(); this.onFolk?.(ev.id, 'angry'); break;
        case 'helped': this.cameras.main.flash(300, 255, 240, 200); sfx.folk(); this.onFolk?.(ev.id, 'helps'); break;
        case 'powerUp': if (ev.id === 'signe') sfx.folk(); break;
        case 'power': {
          const c = LASTING_TINT[ev.id], y = sy(ev.y);
          this.burst(ev.x, y, ev.r, c); this.burst(ev.x, y, ev.r * 0.6, 0xffffff);
          if (ev.id === 'halvar') { this.fx.dust.emitParticleAt(ev.x, y, 40); this.fx.sparks.emitParticleAt(ev.x + 20, y - 20, 24); this.cameras.main.shake(260, 0.01); sfx.clang(); this.word(ev.x, y - 130, 'THUD!', '#ffd0a0'); }
          else if (ev.id === 'signe') { sfx.mend(); for (let i = 0; i < 7; i++) this.time.delayedCall(i * 130, () => this.word(ev.x + (Math.random() - 0.5) * ev.r * 1.5, y - 40 + (Math.random() - 0.5) * ev.r, '♪', '#e8f0ff')); }
          else { this.fx.stars.emitParticleAt(ev.x + 20, y - 90, 30); sfx.bell(); this.word(ev.x, y - 140, 'Home we go!', '#fff0b0'); }
          break;
        }
        case 'gathered': this.burst(ev.x, sy(ev.y), b.cfg.light.radius * 1.5, 0xffd23a); this.fx.stars.emitParticleAt(ev.x, sy(ev.y) - 10, 12); break;
        case 'woken': this.word(ev.x, sy(ev.y) - 40, 'Awake!', '#e8ffd0'); this.fx.leaves.emitParticleAt(ev.x, sy(ev.y), 14); break;
        case 'shardUp': this.word(ev.x, sy(ev.y) - 60, 'Mine!', '#ffd0c0'); sfx.evade(); break;
        case 'rot': this.fx.dust.emitParticleAt(WORLD.cx, BASE_Y - 60, 18); sfx.rot(); break;
        case 'rotBurnt': this.fx.sparks.emitParticleAt(WORLD.cx, BASE_Y - 60, 16); this.fx.stars.emitParticleAt(WORLD.cx, BASE_Y - 60, 10); sfx.shard(2); break;
        case 'motes': if (b.boss) this.burst(b.boss.x, sy(b.boss.y), 280, 0xf2b632); sfx.amber(); break;
        case 'moteDrunk': this.burst(ev.x, sy(ev.y) - 40, 60, 0xf2b632); this.fx.stars.emitParticleAt(ev.x, sy(ev.y) - 50, 12); sfx.evade(); break;
        case 'feast': this.fx.sparkle.emitParticleAt(WORLD.cx + (Math.random() - 0.5) * 200, BASE_Y - 190 + (Math.random() - 0.5) * 120, 5); sfx.mend(); break;
        case 'lasting': {
          const c = LASTING_TINT[ev.id], big = ev.id === 'signe' || ev.id === 'lykt';
          this.burst(ev.x, sy(ev.y), big ? 700 : ev.id === 'frost' ? b.cfg.light.radius * 3.4 : ev.id === 'halvar' ? 190 : 260, c); this.burst(ev.x, sy(ev.y), 120, 0xffffff);
          if (ev.id === 'halvar') { this.fx.dust.emitParticleAt(ev.x, sy(ev.y), 40); this.cameras.main.shake(350, 0.012); sfx.clang(); } else if (ev.id === 'frost') { this.fx.steam.emitParticleAt(ev.x, sy(ev.y), 40); sfx.frost(); } else sfx.amber();
          this.shout(LASTING[ev.id].name, c);
          break;
        }
        case 'lullaby': this.burst(ev.x, sy(ev.y), 320, 0xf4f8c0); this.burst(ev.x, sy(ev.y), 180, 0xe6f0a0); break;
        case 'lure': this.fx.sparkle.emitParticleAt(ev.x, sy(ev.y) - 20, 4); break;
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
        case 'sunburn': this.fx.sparks.emitParticleAt(ev.x, sy(ev.y) - 30, 2); break;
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
        case 'bossCall': sfx.boss(); this.onBoss?.('call'); break;
        case 'bossStagger': this.cameras.main.shake(400, 0.008); this.fx.stars.emitParticleAt(ev.x, sy(ev.y) - 60, 30); this.onBoss?.('stagger'); break;
        case 'beam': {
          const x = ev.x, y = sy(ev.y);
          const col = this.add.image(x, y, 'beam').setOrigin(0.5, 1).setDepth(5470).setScale(0.9, 0).setAlpha(0.55).setTint(0xffe9a0);
          const disc = this.add.image(x, y, 'lightDisc').setDepth(-495).setScale(0.05, 0.05 * PERSP);
          const d = ev.r * 2;
          const ring = this.add.image(x, y, 'lightRing').setDepth(-494).setScale(d / 512, (d * PERSP) / 512).setAlpha(0);
          this.tweens.add({ targets: col, scaleY: 1.1, duration: 220, ease: 'Quad.easeOut' });
          this.tweens.add({ targets: col, alpha: 0, delay: 450, duration: 350 });
          this.tweens.add({ targets: disc, scaleX: d / 256, scaleY: (d * PERSP) / 256, duration: 250 });
          this.tweens.add({ targets: ring, alpha: 1, duration: 250, delay: 200 });
          this.tweens.add({ targets: [disc, ring], alpha: 0, delay: (SUNBEAMS.land + SUNBEAMS.lasts) * 1000 - 300, duration: 300, onComplete: () => { col.destroy(); disc.destroy(); ring.destroy(); } });
          this.time.delayedCall(250, () => this.fx.stars.emitParticleAt(x, y, 14));
          break;
        }
        case 'freeze': this.fx.steam.emitParticleAt(ev.x, sy(ev.y) - 20, 8); break;
        case 'spread': {
          // Fire jumps: a short line of sparks between the two.
          for (let i = 1; i <= 4; i++) this.fx.sparks.emitParticleAt(ev.x + ((ev.x2 - ev.x) * i) / 5, sy(ev.y + ((ev.y2 - ev.y) * i) / 5) - 30, 1);
          break;
        }
        case 'chop': this.fx.dust.emitParticleAt(ev.x, sy(ev.y), ev.freed ? 12 : 3); if (ev.freed) this.fx.leaves.emitParticleAt(ev.x, sy(ev.y), 8); break;
        case 'windup': sfx.boss(); break;
        case 'move': {
          const m = MOVES[ev.move];
          this.burst(ev.x, sy(ev.y), m.reach, ev.move === 'gust' ? 0xdff4ff : ev.move === 'whirl' ? 0xe8f0d0 : 0xd8b088);
          this.burst(ev.x, sy(ev.y), m.reach * 0.6, ev.move === 'gust' ? 0xdff4ff : 0xffffff);
          if (ev.move === 'slam') { this.fx.dust.emitParticleAt(ev.x, sy(ev.y), 40); this.cameras.main.shake(350, 0.012); sfx.treeHit(true); }
          if (ev.move === 'whirl') { this.fx.leaves.emitParticleAt(ev.x, sy(ev.y) - 40, 40); this.cameras.main.shake(200, 0.005); sfx.evade(); }
          if (ev.move === 'gust') { this.fx.steam.emitParticleAt(ev.x, sy(ev.y) - 40, 40); this.cameras.main.shake(250, 0.006); sfx.evade(); }
          break;
        }
        case 'sweep': this.burst(ev.x, sy(ev.y), 110, 0xd8c8a8); this.fx.dust.emitParticleAt(ev.x, sy(ev.y), 24); this.cameras.main.shake(200, 0.006); sfx.treeHit(true); break;
        case 'poof': this.fx.dust.emitParticleAt(ev.x, sy(ev.y) - 60, 12); break;
        case 'split': this.fx.dust.emitParticleAt(ev.x, sy(ev.y) - 40, 20); sfx.evade(); break;
      }
    }
    b.events.length = 0;
  }
}
