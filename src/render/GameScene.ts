// Draws the battle and the calm grove between rounds, in a storybook 3/4 view.
// It reads the simulation and never changes game rules; input only moves the light's target.
import Phaser from 'phaser';
import { WINTER_AMBER } from '../data/quests';
import { ASLEEP, Battle, PERSP, WORLD, BURROW_POS, HIVE_POS, CAMP_POS, BEDS_POS, GATE_POS, LAMP, LAMP_POS, LOG, MOVES, POWER, RACE, HILD, HEARTH, HEARTHS, TREE_HEARTH, VIDE, VILLAGE, SUNBEAMS, ENGINE, KING, FIRE, MERCY, dist, type Mercy } from '../sim/battle';
import { PULL, pullAt, pullStep } from '../sim/pull';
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
export interface GroveMarks { falls: number; owlet: boolean; fed: boolean; dark: number; asleep: boolean; band: number; camp: number; fire: boolean; grey: number; frost: number; rest: FolkId[]; empty: boolean }

interface Ent { line?: Phaser.GameObjects.Image; body: Phaser.GameObjects.Image; shadow: Phaser.GameObjects.Image; over?: Phaser.GameObjects.Image; carry?: Phaser.GameObjects.Image }

/** The village, up by the edge of the wood: five houses. */
const HOUSES = [[256, 190], [306, 206], [352, 186], [402, 208], [450, 190]];
/** The last evening: Glim beside her on the branch, and your light. */
/** His hand: your light goes to it by itself, and you can pull against it. `tick` hears every frame how it goes. */
export interface Reach { pull: number; pale: number; lamps: string[]; tick: (o: { t: number; held: boolean; home: number; lamp: string | null }, dt: number) => void; done: (side: 'home' | 'hand') => void }
interface Reaching extends Reach { x: number; y: number; tx: number; ty: number; t: number; over: boolean; objs: Phaser.GameObjects.Image[]; me: Phaser.GameObjects.Image; glow: Phaser.GameObjects.Image; king: Phaser.GameObjects.Image; standing: { id: string; x: number; y: number }[] }
const REACH = { from: { x: 290, y: 786 }, hand: { x: 206, y: 930 }, king: { x: 104, y: 1032 }, home: { x: WORLD.cx + 24, y: BASE_Y - 336 }, near: 66, taken: 46, lamps: [[300, 752], [432, 756], [246, 700], [488, 742]] };
interface Goodbye { glim: Phaser.GameObjects.Image; halo: Phaser.GameObjects.Image; me: Phaser.GameObjects.Image; glow: Phaser.GameObjects.Image; x: number; y: number; tx: number; ty: number; tick: (near: boolean, dt: number) => void; over: boolean; k: number }
/** The whole tree, from the top of the crown to the roots, between the purse and the panel (CSS pixels). */
const GROVE = { top: 196, bottom: 950, above: 74, below: 168 };

export class GameScene extends Phaser.Scene {
  battle: Battle | null = null;
  paused = false;
  onEnd: ((b: Battle) => void) | null = null;
  onHud: ((b: Battle) => void) | null = null;
  onFirst: ((enemy: string) => void) | null = null;
  onBoss: ((kind: 'spawn' | 'beaten' | 'call' | 'stagger') => void) | null = null;
  onFolk: ((id: FolkId, what: 'comes' | 'found' | 'angry' | 'helps') => void) | null = null;
  onDig: ((kind: AmberKind | null, isNew: boolean) => void) | null = null;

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
  // Early Winter
  private hearthImgs: { fire: Phaser.GameObjects.Image; glow: Phaser.GameObjects.Image }[] = [];
  private houses: Phaser.GameObjects.Image[] = [];
  private tova!: Phaser.GameObjects.Image;
  private mother: Phaser.GameObjects.Image | null = null;
  private cold!: Phaser.GameObjects.Image;
  private coldData!: ImageData;
  private coldT = 0;
  private coldGrain: number[] = [];
  private snow!: Phaser.GameObjects.Particles.ParticleEmitter;
  private stoppedT = 0;
  private fallenImgs = new Map<number, Phaser.GameObjects.Image>();
  private rots: Phaser.GameObjects.Image[] = [];
  private shardImgs = new Map<number, Phaser.GameObjects.Image>();
  /** Marks of the story on the tree: iron bands, the rebels' tent, a fire on the hill. */
  private marks: { band: Phaser.GameObjects.Image[]; camp: Phaser.GameObjects.Image; fire: Phaser.GameObjects.Image } | null = null;
  private look: GroveMarks = { falls: 0, owlet: false, band: 0, camp: 0, fire: false, grey: 0, frost: 0, rest: [], empty: false, fed: false, dark: 0, asleep: false };
  private campSmoke = 0;
  private dropImgs = new Map<number, Phaser.GameObjects.Image>();
  private light!: { disc: Phaser.GameObjects.Image; ring: Phaser.GameObjects.Image; glow: Phaser.GameObjects.Image; tdisc: Phaser.GameObjects.Image; tring: Phaser.GameObjects.Image };
  private hand!: Phaser.GameObjects.Image;
  private soil!: Phaser.GameObjects.Image;
  private vines!: Phaser.GameObjects.Graphics;
  private buds: Phaser.GameObjects.Graphics[] = [];
  private grove = false;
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
  private veil!: Phaser.GameObjects.Image;
  private veilData!: ImageData;
  private veilT = 0;
  private stoneImgs: Phaser.GameObjects.Image[] = [];
  private memoryImgs = new Map<number, Phaser.GameObjects.Image>();
  private bye: Goodbye | null = null;
  /** Before the first Round: a light in the moss that nobody has touched yet. */
  private sleeper: { x: number; y: number; me: Phaser.GameObjects.Image; glow: Phaser.GameObjects.Image; t: number; done: (() => void) | null } | null = null;
  private summer!: Phaser.GameObjects.Rectangle; private pointer: Phaser.GameObjects.Image | null = null; private witness: Phaser.GameObjects.Image | null = null; private feathers: Phaser.GameObjects.Image[] = []; private kind: Phaser.GameObjects.Image[] = [];
  private hand2: Reaching | null = null;
  /** The gentle end of a Boss: what happens, so that somebody can say something. */
  onMercy: ((kind: Mercy['kind'], what: 'start' | 'step' | 'done' | 'wait', n: number) => void) | null = null;
  onKing: ((what: 'phase1' | 'phase2' | 'midsummer' | 'fire' | 'fireOut') => void) | null = null;
  onLast: (() => void) | null = null;
  private get snowy() { return !!(this.chapter?.winter || this.chapter?.midwinter); }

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
    this.summer = this.add.rectangle(360, 640, 900, 1500, 0xffc23a, 1).setDepth(5600).setAlpha(0);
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

    // Early Winter: hearths, houses, Tova, the creeping cold, and snow.
    this.hearthImgs = HEARTHS.map((h) => ({
      glow: this.add.image(h.x, sy(h.y) - 14, 'glow').setScale(3.4, 2.5).setDepth(-470).setTint(0xffa040).setBlendMode(Phaser.BlendModes.ADD).setVisible(false),
      fire: this.add.image(h.x, sy(h.y) + 14, 'hearth0').setOrigin(0.5, 0.9).setScale(ART_SCALE * 1.35).setDepth(sy(h.y)).setVisible(false),
    }));
    this.drifts = HEARTHS.slice(0, 2).map((h) => this.add.image(h.x, sy(h.y), 'drift').setOrigin(0.5, 0.85).setScale(ART_SCALE * 1.3).setDepth(sy(h.y) - 6).setVisible(false));
    this.houses = HOUSES.map(([x, y]) => this.add.image(x, y, 'house1').setOrigin(0.5, 0.95).setScale(ART_SCALE * 1.05).setDepth(y).setVisible(false));
    this.tova = this.add.image(WORLD.cx + 172, BASE_Y + 14, 'tova0').setOrigin(0.5, 0.96).setScale(ART_SCALE * 1.05).setDepth(BASE_Y + 14).setVisible(false);
    if (this.textures.exists('cold')) this.textures.remove('cold');
    const cc = this.textures.createCanvas('cold', 72, 128)!;
    this.coldData = cc.getContext().createImageData(72, 128);
    this.coldGrain = Array.from({ length: 72 * 128 }, () => Math.random());
    this.cold = this.add.image(0, 0, 'cold').setOrigin(0).setScale(10).setDepth(-505).setVisible(false);
    this.snow = this.add.particles(0, 0, 'dot', { emitting: false, frequency: 70, lifespan: 9000, speedY: { min: 42, max: 78 }, speedX: { min: -16, max: 12 }, scale: { min: 0.25, max: 0.62 }, alpha: { start: 0.95, end: 0.5 }, tint: 0xffffff, emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(-20, -40, 780, 700) } as never }).setDepth(6500);

    if (this.textures.exists('veil')) this.textures.remove('veil');
    const vc = this.textures.createCanvas('veil', 72, 128)!;
    this.veilData = vc.getContext().createImageData(72, 128);
    this.veil = this.add.image(0, 0, 'veil').setOrigin(0).setScale(10).setDepth(6410).setVisible(false);

    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => this.pointerDown(p));
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => this.pointerMove(p));
    this.input.on('pointerup', (p: Phaser.Input.Pointer) => this.pointerUp(p));
    // The game only listens to its own canvas: a tap on a button outside it used to eat the next touch on the light.
    window.addEventListener('mouseup', () => { this.dragging = false; }); window.addEventListener('touchcancel', () => { this.dragging = false; });
    this.input.on('pointerupoutside', (p: Phaser.Input.Pointer) => { if (p.id === this.dragPointer) this.dragging = false; });
    this.showLight(false);
    { const v = this.groveView(); this.cameras.main.centerOn(WORLD.cx, v.y).setZoom(v.zoom); }
    this.resolveReady();
  }

  private scenery(chapter: string) {
    for (const o of this.sceneryObjs) o.destroy();
    this.sceneryObjs = [];
    const r = Phaser.Math.RND;
    r.sow([chapter]);
    const marsh = chapter === 'frostmarsh';
    const winter = chapter === 'earlyWinter' || chapter === 'midwinter';
    const tree = () => (marsh || (winter && r.frac() < 0.6) ? `pine${r.between(0, 1)}` : `ftree${r.between(0, 1)}`);
    const place = (key: string, x: number, y: number, s: number) => {
      const o = this.add.image(x, y, key).setOrigin(0.5, 0.96).setScale(ART_SCALE * s).setDepth(y).setFlipX(r.frac() < 0.5);
      if (chapter === 'autumn' && key.startsWith('ftree')) o.setTint([0xffb060, 0xe88a4a, 0xf2c870][r.between(0, 2)]);
      if (winter && !key.startsWith('pine')) o.setTint(key === 'bush' ? 0xd8e4ea : 0xc4ccd0);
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
    this.campLevel = level; this.campGone = gone;
    // In Midwinter the camp lies under a heap of snow, and so do the hearths.
    const buried = !!this.chapter?.midwinter;
    this.camp?.setTexture(buried ? 'camp_snow' : 'camp' + level).setVisible(buried || !gone);
    this.drifts.forEach((d) => d.setVisible(buried && !!this.battle));
  }
  private campGone = false;
  private drifts: Phaser.GameObjects.Image[] = [];

  /** What your choices have left on the Grove: iron on the tree, doors closed in the hill, a greyer Uggla, a paler light. */
  setMarks(o: GroveMarks) {
    this.look = o;
    this.syncFeathers(o.falls);
    this.owl?.setTexture(o.owlet ? 'owlet' : o.asleep && this.snowy ? 'owl_sleep' : 'owl' + o.grey).setScale(ART_SCALE * (o.owlet ? 0.4 : 0.7));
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
    const winter = this.snowy;
    this.mounds.forEach((m) => (winter ? m.setTint(0xdfeaf0) : m.clearTint()));
    this.houses.forEach((h, i) => h.setVisible(winter).setTexture(i < 5 - this.look.dark ? 'house1' : 'house0'));
    this.tova?.setVisible(winter);
    this.snow && (winter ? this.snow.start() : (this.snow.stop(), this.snow.killAll()));
    // Between Rounds the hearths are out of view: the buds need the room.
    if (!this.battle) this.hearthImgs.forEach((h) => { h.fire.setVisible(false); h.glow.setVisible(false); });
    this.cold?.setVisible(!!this.chapter?.winter && !!this.battle);
    this.setCamp(this.campLevel, this.campGone);
  }
  private tintCrown() {
    if (!this.crown) return;
    const key = this.chapter?.autumn ? 'crown_autumn' : this.snowy ? 'crown_winter' : 'crown';
    if (this.crown.texture.key !== key) this.crown.setTexture(key);
    this.crown.clearTint();
  }
  private syncMarks() {
    if (!this.marks) return;
    const standing = this.trunk.scaleY > ART_SCALE * 1.1 * 0.95 && this.trunk.visible;
    const m = this.marks, o = this.look, x = this.trunk.x;
    m.band.forEach((b, i) => b.setVisible(standing && o.band > i).setX(x));
    m.camp.setVisible(o.camp > 0);
    m.fire.setVisible(o.fire && !this.chapter?.midwinter).setScale(o.fed ? 3.2 : 1.5, o.fed ? 2.2 : 1.1).setAlpha(0.75 + 0.2 * Math.sin(this.time.now / 230) + 0.05 * Math.sin(this.time.now / 70));
    this.rots.forEach((r, i) => r.setVisible(standing && !!this.battle && this.battle.rot > i));
  }

  setChapter(ch: ChapterDef) {
    if (this.chapter?.id === ch.id) return;
    this.chapter = ch;
    if (ch.id === 'frostmarsh' && !this.textures.exists('ground_frostmarsh')) makeMarsh(this, ch.channels ?? [], PERSP);
    this.groundImg.setTexture(this.textures.exists('ground_' + ch.id) ? 'ground_' + ch.id : 'ground_grove');
    this.syncHomes();
    this.fx?.leaves.setParticleTint(ch.autumn ? 0xe08a3a : ch.winter || ch.midwinter ? 0xf4faff : 0x5fa070);
    this.tintCrown();
    this.scenery(ch.id);
    this.snowcap.setVisible(ch.id === 'frostmarsh' || !!ch.winter || !!ch.midwinter);
    document.body.style.backgroundColor = ch.midwinter ? '#1e2c48' : ch.winter ? '#4a5a66' : ch.autumn ? '#4a4a2c' : '';
    this.cameras.main.setBackgroundColor(ch.id === 'frostmarsh' ? '#3d5a5e' : ch.midwinter ? '#1e2c48' : ch.winter ? '#4a5a66' : ch.autumn ? '#4a4a2c' : '#2f5a3f');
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
    // She flies down and sits by the stump until it gets up.
    if (this.battle && this.battle.cfg.stance !== 'turned' && !this.battle.stats.midsummer && !this.look?.owlet) {
      const o = this.witness = this.add.image(WORLD.cx + 128, BASE_Y - 150, this.owl.texture.key).setOrigin(0.5, 1).setScale(ART_SCALE * 0.7).setAlpha(0).setDepth(BASE_Y + 30);
      this.tweens.add({ targets: o, alpha: 1, x: WORLD.cx + 84, y: BASE_Y + 16, duration: 900, delay: 650, ease: 'Sine.easeOut' });
    }
  }
  /** The tree gets up by itself, and nothing can stop it. A new ring goes out from the trunk: a year. Where it passes Uggla, a feather turns grey and
   *  falls. See docs/STORY.md, "Why the tree gets up again". */
  private newRing() {
    const g = this.add.graphics().setDepth(BASE_Y + 20).setBlendMode(Phaser.BlendModes.ADD), k = { r: 0 };
    this.cameras.main.shake(700, 0.003); this.fx.dust.emitParticleAt(WORLD.cx, BASE_Y + 10, 24);
    this.tweens.add({ targets: k, r: 1, duration: 1500, delay: 250, ease: 'Sine.easeOut', onUpdate: () => {
      g.clear();
      for (let i = 0; i < 3; i++) { const u = k.r - i * 0.13; if (u > 0) g.lineStyle(16 - 4 * i, i ? 0xffc85a : 0xfff0b0, (1 - k.r) * (0.95 - 0.25 * i)).strokeEllipse(WORLD.cx, BASE_Y + 8, 820 * u, 820 * u * 0.3); }
    }, onComplete: () => g.destroy() });
    const o = this.witness; if (!o) return;
    this.tweens.killTweensOf(o); o.setAlpha(1).setPosition(WORLD.cx + 84, BASE_Y + 16);
    this.time.delayedCall(520, () => {
      if (this.witness !== o) return;
      this.tweens.add({ targets: o, scaleX: ART_SCALE * 0.78, scaleY: ART_SCALE * 0.62, duration: 200, yoyo: true, ease: 'Sine.easeInOut' });
      const f = this.add.image(o.x + 14, o.y - 44, 'feather').setScale(ART_SCALE * 0.62).setDepth(BASE_Y + 45);
      this.tweens.add({ targets: f, y: BASE_Y + 14, duration: 1700, ease: 'Sine.easeIn' }); this.tweens.add({ targets: f, x: '+=34', angle: 55, duration: 560, yoyo: true, repeat: 1, ease: 'Sine.easeInOut' });
      this.tweens.add({ targets: f, alpha: 0, delay: 3200, duration: 700, onComplete: () => f.destroy() });
    });
    this.time.delayedCall(1700, () => { if (this.witness !== o) return; this.witness = null; this.tweens.killTweensOf(o); this.tweens.add({ targets: o, alpha: 0, y: BASE_Y - 60, duration: 450, onComplete: () => o.destroy() }); });
  }
  /** A grey feather in the grass for every time the tree has fallen (as many as there is room for). */
  private syncFeathers(n: number) {
    for (const f of this.feathers) f.destroy(); this.feathers = [];
    for (let i = 0; i < Math.min(16, n); i++) {
      const a = (i * 0.618) % 1, side = i % 2 ? 1 : -1;
      this.feathers.push(this.add.image(WORLD.cx + side * (58 + 190 * a), BASE_Y + 6 + ((i * 7) % 15), 'feather').setScale(ART_SCALE * (0.42 + 0.12 * ((i * 0.37) % 1))).setAngle(((i * 47) % 70) - 35).setFlipX(i % 3 === 0).setDepth(BASE_Y + 12));
    }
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
    this.newRing();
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
    this.sky.setFillStyle(this.chapter?.midwinter ? 0xccd6f0 : 0xffffff, 1);
    this.veil?.setVisible(false);
    this.setSun(0.45);
    this.syncHomes();
    const v = this.groveView();
    this.cameras.main.pan(WORLD.cx, v.y, 900, 'Sine.easeInOut', true);
    this.cameras.main.zoomTo(v.zoom, 900, 'Sine.easeInOut', true);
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

  /** Mother Rime walks through the snow towards the tree; nobody stops her. */
  motherComes() {
    this.mother?.destroy();
    const m = (this.mother = this.add.image(600, BASE_Y + 26, 'mother0').setOrigin(0.5, 0.96).setScale(ART_SCALE * 1.25).setDepth(BASE_Y + 26).setFlipX(true).setAlpha(0));
    this.tweens.add({ targets: m, alpha: 1, duration: 1800 });
    this.tweens.add({ targets: m, x: 462, duration: 9000, ease: 'Sine.easeOut', onUpdate: () => { if (m.active) m.setTexture('mother' + (Math.floor(m.x / 14) % 2)); }, onComplete: () => { if (m.active) m.setTexture('mother0'); } });
  }
  /** The Winter King holds the night still: the snow hangs in the air. */
  stopSnow(on: boolean) {
    this.snow.timeScale = on ? 0 : 1;
    if (on) { sfx.stop(); this.cameras.main.flash(900, 200, 225, 255); this.sky.setFillStyle(0xa8c0e4, 1); if (this.mother) this.tweens.add({ targets: this.mother, alpha: 0, duration: 1600, onComplete: () => { this.mother?.destroy(); this.mother = null; } }); }
  }

  /** Where the camera stands between Rounds, so that the whole tree shows. */
  private groveView() {
    const cam = this.cameras.main, r = this.game.canvas.getBoundingClientRect(), k = (r.width || 390) / cam.width, h = r.height || 844;
    const css = Math.min(0.94, (h - GROVE.above - GROVE.below) / (GROVE.bottom - GROVE.top)); // CSS pixels for each step in the world
    return { zoom: css / k, css, y: GROVE.top + (h / 2 - GROVE.above) / css, r };
  }
  /** A place on the tree, in CSS pixels, once the camera has settled. */
  onScreen([x, y]: [number, number]) { const v = this.groveView(); return { x: v.r.left + v.r.width / 2 + (x - WORLD.cx) * v.css, y: v.r.top + v.r.height / 2 + (y - v.y) * v.css }; }
  /** Lean in towards a bough, or back out to the whole tree. */
  leanIn(at: [number, number] | null) {
    if (!this.grove) return;
    const v = this.groveView(), cam = this.cameras.main;
    cam.pan(at ? at[0] : WORLD.cx, at ? at[1] : v.y, 420, 'Sine.easeInOut', true); cam.zoomTo(at ? v.zoom * 1.9 : v.zoom, 420, 'Sine.easeInOut', true);
  }
  /** What you have grown shows on the tree: a small blossom for every level, around its bough. */
  setGrowth(boughs: { id: string; at: [number, number]; levels: number }[]) {
    this.buds.forEach((b) => b.destroy()); this.buds = [];
    if (!this.grove) return;
    const tint: Record<string, [number, number]> = { light: [0xffe08a, 0xf2b632], friends: [0xf7c9b0, 0xd1703f], cold: [0xffffff, 0x8fc4ee], trunk: [0xdcb27c, 0x7d8894], roots: [0xc9e6a8, 0x6fa65a], heart: [0xffd76a, 0xc0392b], frost: [0xe8f3fd, 0x4f8fc4] };
    for (const b of boughs) {
      const g = this.add.graphics().setDepth(5200), [petal, middle] = tint[b.id] ?? tint.light;
      for (let i = 0; i < Math.min(34, b.levels); i++) {
        const a = i * 2.4, r = 54 + 8 * Math.sqrt(i) + (i % 3) * 3, x = b.at[0] + Math.cos(a) * r, y = b.at[1] + Math.sin(a) * r * 0.86;
        g.lineStyle(1.4, 0x3a2a1e, 0.75);
        for (let n = 0; n < 5; n++) { const t = (n / 5) * Math.PI * 2 + i, px = x + Math.cos(t) * 5, py = y + Math.sin(t) * 5; g.fillStyle(petal, 1).fillCircle(px, py, 3.8).strokeCircle(px, py, 3.8); }
        g.fillStyle(middle, 1).fillCircle(x, y, 3.2);
      }
      this.buds.push(g);
    }
  }

  startBattle(b: Battle) {
    this.clearBattle();
    this.battle = b;
    this.felled = false; this.regrowTree(); this.witness?.destroy(); this.witness = null;
    this.grove = false; this.setGrowth([]);
    this.tweens.killTweensOf(this.soil); this.soil.setAlpha(0);
    this.paused = false; this.endTimer = -1; this.ended = false; this.acc = 0;
    this.burrow.setVisible(b.cfg.burrow > 0);
    this.hive.setVisible(b.cfg.bees.count > 0);
    this.drifts.forEach((d) => d.setVisible(!!b.chapter.midwinter)); this.fog.setVisible(b.cfg.fog && !b.chapter.midwinter).setAlpha(0).setTint(b.chapter.autumn ? 0xf2ead8 : 0xffffff);
    this.cameras.main.pan(WORLD.cx, 640, 500, 'Sine.easeInOut', true);
    this.cameras.main.zoomTo(1, 500, 'Sine.easeInOut', true);
    this.showLight(true);
    const winter = !!b.chapter.winter;
    this.cold.setVisible(winter); this.coldT = 0;
    this.hearthImgs.forEach((h, i) => { h.fire.setVisible(i < b.hearths.length); h.glow.setVisible(false); });
    if (this.snow) this.snow.timeScale = 1;
  }

  private clearBattle() {
    this.battle = null;
    for (const m of this.stoneImgs) m.destroy(); this.stoneImgs = [];
    for (const o of this.kind) { this.tweens.killTweensOf(o); o.destroy(); } this.kind = [];
    for (const m of this.memoryImgs.values()) m.destroy(); this.memoryImgs.clear();
    this.veil?.setVisible(false);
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
    for (const d of this.fallenImgs.values()) d.destroy();
    this.fallenImgs.clear();
    this.cold?.setVisible(false);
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
    const z = this.sleeper;
    if (z) {
      if (!z.done || Math.hypot(p.worldX - z.x, p.worldY - z.y) > 105) return;
      const done = z.done; z.done = null;
      this.vines.clear(); sfx.chord(4); this.fx.sparkle.explode(26); this.cameras.main.flash(500, 255, 240, 196);
      z.me.clearTint();
      this.tweens.add({ targets: z.me, scale: ART_SCALE * 1.1, y: z.y - 46, duration: 700, ease: 'Back.easeOut' });
      this.tweens.add({ targets: z.glow, scale: 3.2, alpha: 0.8, y: z.y - 46, duration: 700, ease: 'Sine.easeOut' }); z.glow.setTint(0xffdc8a);
      this.sky.setFillStyle(0xffffff, 1);
      this.time.delayedCall(850, done);
      return;
    }
    const h = this.bye ?? this.hand2;
    if (h) { if (Math.hypot(p.worldX - h.x, p.worldY - h.y) < 100) { this.dragging = true; this.dragPointer = p.id; this.dragOffset = { x: h.x - p.worldX, y: h.y - p.worldY }; h.tx = h.x; h.ty = h.y; } return; }
    if (this.grove && !this.battle) return;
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
  }

  private pointerMove(p: Phaser.Input.Pointer) {
    const h = this.bye ?? this.hand2;
    if (h) { if (this.dragging && p.id === this.dragPointer) { h.tx = p.worldX + this.dragOffset.x; h.ty = p.worldY + this.dragOffset.y; } return; }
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
    if (this.tova.visible) this.tova.setTexture('tova' + (Math.sin(t * 2.2) > 0.7 ? 1 : 0)).setRotation(Math.sin(t * 1.7) * 0.03);
    if (this.look.fed && this.look.fire && Math.random() < 0.2) this.fx.sparks.emitParticleAt(455 + Math.random() * 50, 168, 1);
    if (!this.felled && !this.tweens.isTweening(this.owl)) this.owl.y = BASE_Y - 318 + Math.sin(t * 1.4) * 1.5;
    this.crown.rotation = Math.sin(t * 0.7) * 0.006;
    this.hive.rotation = Math.sin(t * 1.3) * 0.04;
    // Smoke from the camp: the campfire, and the chimney once it is the works.
    if (!this.chapter?.midwinter && (this.campSmoke -= dt) <= 0) {
      this.campSmoke = 0.35;
      const lvl = this.campLevel, cx = this.camp.x, cy = this.camp.y;
      this.fx.steam.emitParticleAt(cx + 1, cy - 30, 1);
      if (lvl >= 3) this.fx.steam.emitParticleAt(cx - 49, cy - 120, 2);
    }
    if (this.sleeper) { this.syncSleeper(this.sleeper, dt); return; }
    if (this.bye) { this.syncGoodbye(this.bye, dt); return; }
    if (this.hand2) { this.syncReach(this.hand2, dt); return; }
    const b = this.battle;
    if (b) b.held = this.dragging;
    if (!b) { this.trunk.clearTint(); this.crownFade = 1; this.tintCrown(); this.trunk.x = this.crown.x = this.snowcap.x = WORLD.cx; this.blink(dt, 'face_happy'); return; }
    if (!this.paused) {
      this.acc += dt * (b.outcome ? 0.35 : this.speed);
      let n = 0;
      const most = 5 * this.speed;
      while (this.acc >= 1 / 60 && n < most) { b.update(1 / 60); this.acc -= 1 / 60; n++; }
      if (n === most) this.acc = 0;
    }
    this.handleEvents(b);
    this.syncGround(b);
    if (b.chapter.winter) this.syncWinter(b, dt);
    this.syncLight(b);
    this.syncEnemies(b);
    this.syncUnits(b);
    this.syncBoss(b);
    if (b.chapter.midwinter || b.dark > 0) this.syncVeil(b, dt); else this.veil.setVisible(false);
    if (b.chapter.midwinter) this.syncNight(b);
    if (b.mercy) this.syncMercy(b, b.mercy);
    this.drawBars(b);
    this.syncTree(b, dt);
    if (b.fire) { const k = Math.max(0, Math.min(1, 1 - (dist(b.light.x, b.light.y, WORLD.cx, WORLD.cy) - FIRE.trunk) / (FIRE.out - FIRE.trunk))); this.crown.setTint(Phaser.Display.Color.GetColor(255, Math.round(226 - 90 * k), Math.round(170 - 130 * k))); }
    this.syncSky(b);
    this.onHud?.(b);
    if (b.outcome && this.endTimer < 0 && !this.ended) {
      this.endTimer = 1.6;
      const turned = b.cfg.stance === 'turned', summer = b.stats.midsummer;
      if (b.outcome === 'still') { sfx.stop(); this.snow.timeScale = 0; this.cameras.main.flash(900, 200, 225, 255); this.shout('Stop.', 0xdcecff, 190, 1900); this.endTimer = 3; }
      else if (b.outcome === 'win' ? turned || summer : !turned) { if (b.outcome === 'loss') sfx.lose(); this.fellTree(); }
      else if (b.outcome === 'win' && !b.chapter.midwinter) sfx.win();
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
    if (b.mercy) check(b.mercy.x, b.mercy.y);
    if (b.last !== null) behind = false;
    this.crownFade += ((behind ? 0.3 : 1) - this.crownFade) * Math.min(1, dt * 8);
    if (!this.felled) { this.crown.setAlpha(this.crownFade); this.snowcap.setAlpha(this.crownFade); this.owl.setAlpha(this.crownFade); this.hive.setAlpha(this.crownFade); this.trunk.setAlpha(0.45 + 0.55 * this.crownFade); }
    const f = Math.max(0, b.tree.hp / b.tree.max);
    // A hurt tree's leaves fade towards dry yellow, starting from its Season's colour.
    const c = Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.ValueToColor(0xd9c27a), Phaser.Display.Color.ValueToColor(0xffffff), 100, Math.round(f * 100));
    this.crown.setTint(Phaser.Display.Color.GetColor(c.r, c.g, c.b));
    const iced = b.chapter.winter && b.iced(); if (iced) this.trunk.setTint(0x9fccf0); else this.trunk.clearTint();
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
    if (b.chapter.winter) { r *= 0.93; g *= 0.97; bl = Math.min(255, bl * 1.06); }
    if (b.chapter.midwinter) [r, g, bl] = b.burningT > 0 ? [255, 255, 255] : b.fire ? [255, 226, 176] : b.boss ? [178, 190, 236] : b.cfg.stance === 'turned' ? [156, 168, 218] : [184, 197, 232];
    else if (b.boss) { [r, g, bl] = b.chapter.winter ? [186, 198, 238] : b.chapter.id === 'frostmarsh' ? [214, 222, 246] : [250, 205, 180]; }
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
    // Steady Light: the rings draw together while it rests.
    if (c.steady && b.restT > 0.4) { const f = Math.min(1, (b.restT - 0.4) / 1.6), R2 = r * (1.5 - 0.5 * f); this.ground.lineStyle(3 + 4 * f, 0xffe07a, 0.25 + 0.6 * f).strokeEllipse(x, y, 2 * R2, 2 * R2 * PERSP); if (f >= 1) this.ground.fillStyle(0xfff0a0, 0.22 + 0.08 * Math.sin(this.time.now / 90)).fillEllipse(x, y, 2 * r, 2 * r * PERSP); }
    // On snow a pale light needs a rim to be seen.
    if (b.chapter.winter || b.chapter.midwinter) this.ground.lineStyle(4, 0x9a6420, 0.55).strokeEllipse(x, y, 2 * r * beat + 5, (2 * r * beat + 5) * PERSP);
    const night = !!b.chapter.midwinter; // at night the light lies over everything, and is warm
    L.glow.setPosition(x, y - 10).setScale((r * (night ? 4.6 : 3.2)) / 128, (r * (night ? 3.3 : 2.2)) / 128).setAlpha(night ? 0.5 : 0.26).setDepth(night ? 7010 : 5000);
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
      const crowForm = id === 'rimeHag' && en.state === 'crows', glimForm = id === 'king' && en.phase >= 1;
      const e = this.ent(en.id, id + '0');
      const moving = boss ? ['walk', 'dash', 'stagger', 'crows'].includes(en.state) : en.attacking === null && en.handsT <= 0 && en.holdT <= 0 && en.iceT <= 0 && en.windT <= 0 && !en.waits && !(en.def.villager && (en.warmT > 0.15 && en.mood !== 'home'));
      const k = glimForm ? 'glim' : crowForm ? 'crow' + (Math.floor(t * 8) % 2) : id + (moving || en.def.floats ? Math.floor((en.def.floats ? t * 4 : en.walk / 12)) % 2 : 0);
      if (e.body.texture.key !== k) e.body.setTexture(k);
      let lift = glimForm ? (en.phase >= 2 ? 62 : 30) + Math.sin(t * 2.6) * 6 : crowForm ? 60 : en.def.floats ? 14 + Math.sin(t * 3 + en.id) * 5 : 0;
      const s = sy(en.y);
      let rot = 0;
      if (id === 'ironJarl') rot = en.state === 'swing' ? -0.25 * (1 - en.stateT / 0.8) : en.state === 'stuck' ? 0.32 : en.state === 'pull' ? 0.15 : en.state === 'stagger' ? -0.2 : 0;
      else if (en.attacking === 'throw') rot = Math.sin(t * (6 / en.def.attackInterval) + en.id) * 0.25;
      else if (en.attacking !== null && !boss) rot = Math.sin(t * (7 / en.def.attackInterval) + en.id) * 0.18;
      else if (en.digT > 0) rot = Math.sin(t * 9 + en.id) * 0.22; // a frost digger digging
      if (id === 'hild' && en.state === 'sing') rot = Math.sin(t * 2) * 0.08;
      if (glimForm) rot = Math.sin(t * 1.7) * 0.06;
      if (en.windT > 0) rot = -0.22 * (1 - en.windT / POWER.windup);
      if (en.kT > 0) rot = t * 14;
      if (en.scareT > 0 || en.fleeing) rot = Math.sin(t * 30) * 0.12;
      const scale = ART_SCALE * (boss ? (crowForm ? 1.6 : glimForm ? 1.25 * (en.state === 'shaken' ? 0.8 + 0.08 * Math.sin(t * 24) : 1) : 1) : en.def.folk ? 1.3 : id === 'machine' ? 1.2 : en.glow ? 1.42 : id === 'snuffer' ? 1.15 : 1.25);
      if (en.kT > 0) lift = Math.sin((en.kT / 0.45) * Math.PI) * 60;
      e.body.setPosition(en.x, s - lift).setDepth(crowForm || glimForm ? 5450 : s).setFlipX(en.dir < 0).setRotation(rot * en.dir).setScale(scale);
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
      const icy = en.frost > 0, solid = en.iceT > 0, ov = this.overlay(e, solid ? 'ice' : en.rootHp > 0 ? 'snare' : icy ? 'rime' : en.sunT > 0 && !en.fleeing && alpha > 0.5 ? 'flame' + (Math.floor(t * 9 + en.id) % 2) : null);
      if (ov && solid) ov.setPosition(en.x, s - (boss ? 60 : 30)).setScale(ART_SCALE * (boss ? 3.2 : en.def.radius > 20 ? 2.1 : 1.6)).setDepth(s + 1).setAlpha(0.92);
      else
      if (ov && en.rootHp > 0) ov.setPosition(en.x, s - 8).setScale(ART_SCALE * 1.5).setDepth(s + 1).setAlpha(1);
      else if (ov && !icy) ov.setPosition(en.x - en.dir * 4, s - (boss ? 78 : 26) - Math.sin(t * 14 + en.id) * 2).setScale(ART_SCALE * (boss ? 2.6 : 1.45)).setDepth(s + 1).setAlpha(0.95).setRotation(0); // Sunburn, for all to see
      else if (ov) {
        // The ice shrinks and thins as your light melts it.
        const k = en.frost / en.frostMax, w = id === 'foreman' ? 1.35 : id === 'hound' ? 1.15 : 1.1, h = id === 'foreman' ? 1.5 : id === 'hound' ? 0.75 : 1.25;
        ov.setPosition(en.x, s - 32 * h).setScale(ART_SCALE * w * (0.8 + 0.2 * k), ART_SCALE * h * (0.8 + 0.2 * k)).setDepth(s + 0.5).setAlpha(alpha * (0.35 + 0.65 * k));
      }
      if (en.glow && alpha > 0.5) { const gl = this.ground; gl.fillStyle(AMBER_TINT[en.glow], 0.4 + 0.15 * Math.sin(t * 6)).fillEllipse(en.x, s, en.def.radius * 3.4, en.def.radius * 3.4 * PERSP); if (Math.random() < 0.08) this.fx.stars.emitParticleAt(en.x, s - 30, 1); }
      if (en.sunT > 0 && alpha > 0.5 && Math.random() < 0.12) this.fx.sparks.emitParticleAt(en.x + (Math.random() - 0.5) * 18, s - 20 - Math.random() * 30, 1);
      // Behind the tree: a bright outline over the crown.
      if (this.hidden(en.x, en.y) && !en.fleeing && !crowForm && !glimForm) {
        const key = this.outline(k);
        if (!e.line) e.line = this.add.image(0, 0, key).setDepth(BASE_Y + 60);
        if (e.line.texture.key !== key) e.line.setTexture(key);
        // The outline has a rim of 8 pixels, so its foot sits that much lower.
        const h = e.body.height, oh = e.line.height;
        e.line.setVisible(true).setOrigin(0.5, (h * 0.96 + 8) / oh).setPosition(en.x, s - lift).setScale(scale).setFlipX(en.dir < 0).setRotation(rot * en.dir).setTint(en.calm ? 0xfff3c4 : en.frost > 0 ? 0xc4e6ff : 0xffb09a);
      } else e.line?.setVisible(false);
      // The Sleepless: a warm ring while they walk; a red one when they have come to take back what is theirs.
      if (en.def.folk && !boss) this.ground.lineStyle(4, en.calm ? 0xffe9a8 : 0xe0482a, 0.55 + 0.25 * Math.sin(t * 4)).strokeEllipse(en.x, s, 64, 64 * PERSP);
      if (en.windT > 0 && en.def.folk) {
        const P = POWER[en.def.folk as 'halvar'], f = 1 - en.windT / POWER.windup, R = P.reach * (en.helper ? 1.9 : 1), col = LASTING_TINT[en.def.folk!];
        this.ground.fillStyle(col, 0.2 * f).fillEllipse(en.x, s, 2 * R, 2 * R * PERSP);
        this.ground.lineStyle(6, col, 0.5 + 0.5 * f).strokeEllipse(en.x, s, 2 * R * f, 2 * R * f * PERSP);
      }
      if (en.waits && Math.random() < 0.03) this.fx.steam.emitParticleAt(en.x, s - 70, 1);
      if (en.def.villager) {
        // A warm yellow ring: not an enemy. It fills while your light warms him.
        this.ground.fillStyle(0xffe08a, 0.28).fillEllipse(en.x, s, 60, 60 * PERSP);
        this.ground.lineStyle(3, 0xffc83a, 0.8).strokeEllipse(en.x, s, 60, 60 * PERSP);
        if (en.warmT > 0 && en.mood !== 'home') { const bc = this.beacons; bc.lineStyle(7, 0xff9a3a, 1).beginPath(); bc.arc(en.x, s - 86, 15, -Math.PI / 2, -Math.PI / 2 + Math.min(1, en.warmT / VILLAGE.warm) * Math.PI * 2).strokePath(); }
        if (en.warmT >= VILLAGE.warm && Math.random() < 0.03) this.word(en.x, s - 80, '♪', '#fff0b0');
      }
      if (id === 'vide' && en.windT > 0) {
        const f = 1 - en.windT / VIDE.windup;
        this.ground.lineStyle(7, 0x9fd8ff, 0.4 + 0.6 * f).strokeEllipse(en.x, s, 900 * f, 900 * f * PERSP);
      }
      if (id === 'king') {
        const gr = this.ground;
        if (en.windT > 0) {
          // Where everything will stand still in a moment.
          const f = 1 - en.windT / KING.windup, R = KING.stillReach;
          gr.fillStyle(0x7fb4f0, 0.14 + 0.2 * f).fillEllipse(en.x, s, 2 * R, 2 * R * PERSP);
          gr.lineStyle(5, 0xe8f6ff, 0.9).strokeEllipse(en.x, s, 2 * R, 2 * R * PERSP);
          gr.lineStyle(7, 0x5a9ae8, 0.5 + 0.5 * f).strokeEllipse(en.x, s, 2 * R * f, 2 * R * f * PERSP);
        }
        if (glimForm) {
          const R = en.phase >= 2 ? 120 + 8 * Math.sin(t * 2) : KING.pulseR + 6 * Math.sin(t * 5);
          gr.fillStyle(0xbfe0ff, 0.42).fillEllipse(en.x, s, 2 * R, 2 * R * PERSP); gr.lineStyle(5, 0x6aa8ec, 0.9).strokeEllipse(en.x, s, 2 * R, 2 * R * PERSP);
          if (Math.random() < 0.5) this.fx.steam.emitParticleAt(en.x + (Math.random() - 0.5) * 60, s - lift, 1);
        }
      }
      if (en.shield > 0) {
        // The shield, thinner as it melts, and how far it covers the others.
        const k = en.shield / en.shieldMax;
        this.ground.fillStyle(0xaee2ff, 0.2).fillEllipse(en.x, s, 2 * VIDE.shieldReach, 2 * VIDE.shieldReach * PERSP);
        this.ground.lineStyle(3, 0xe8f8ff, 0.75).strokeEllipse(en.x, s, 2 * VIDE.shieldReach, 2 * VIDE.shieldReach * PERSP);
        if (!e.carry) e.carry = this.add.image(0, 0, 'iceshield');
        e.carry.setVisible(true).setTexture('iceshield').setPosition(en.x + en.dir * 15, s - 30).setScale(ART_SCALE * 1.5 * (0.72 + 0.28 * k)).setDepth(s + 2).setRotation(0).setAlpha(0.45 + 0.55 * k);
      } else
      // A Carrier has a Log on his shoulder; a frost digger carries Amber.
      if (en.carrying || en.amber || en.shard) {
        const key = en.amberOf ? 'amber_red' : en.amber ? 'amber_' + en.amber : en.shard ? 'shard_' + en.shard : 'logitem';
        if (en.heavy) { this.beacons.fillStyle(0x3a2a1e, 0.85).fillCircle(en.x + 20, s - 62, 13).fillStyle(0xffe08a, 1).fillCircle(en.x + 20, s - 62, 10.5); this.beacons.lineStyle(3.5, 0x7a4a1e, 1).lineBetween(en.x + 14, s - 65, en.x + 26, s - 65).lineBetween(en.x + 14, s - 59, en.x + 26, s - 59); }
        if (!e.carry) e.carry = this.add.image(0, 0, key).setScale(ART_SCALE * 1.15);
        if (e.carry.texture.key !== key) e.carry.setTexture(key);
        e.carry.setVisible(true).setPosition(en.x - en.dir * 2, s - 40 + Math.sin(en.walk / 6) * 1.5).setDepth(s + 1).setFlipX(en.dir < 0).setRotation(-0.25 * en.dir).setAlpha(alpha).setScale(ART_SCALE * (en.heavy ? 1.6 : 1.15));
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
      const base = u.kind === 'engine' ? 'machine' : u.torkel ? 'jarl_free' : u.kind, down = u.downT > 0, still = u.kind === 'engine' || u.kind === 'sapling', leap = u.leapT > 0;
      const e = this.ent(u.id, u.torkel ? base : base + '0');
      const k = u.torkel ? base : base + (u.kind === 'sapling' ? Math.floor(t * 1.6 + u.spot) % 2 : still || u.freezeT > 0 ? 0 : Math.floor(u.walk / (u.kind === 'fox' ? 12 : 8)) % 2);
      if (e.body.texture.key !== k) e.body.setTexture(k);
      const s = sy(u.y);
      // Thrown by a boss: tumbling through the air.
      const air = u.kT > 0 ? Math.sin((u.kT / 0.5) * Math.PI) * 50 : leap && u.kind === 'fox' ? Math.sin(Math.min(1, u.leapT / 0.32) * Math.PI) * 46 : 0;
      const fat = u.kind === 'hedgehog' ? Math.min(1.45, 1 + 0.07 * (b.cfg.hedgehog.hp / 44 - 1)) : 1;
      e.body.setPosition(u.x, s - air).setDepth(u.kT > 0 ? 5440 : s).setFlipX(u.dir < 0).setScale(ART_SCALE * fat * (u.kind === 'fox' ? 1.3 : u.kind === 'engine' ? 0.95 : u.kind === 'rebel' || u.kind === 'militia' ? 1.25 : 1.15)).setRotation(u.kT > 0 ? t * 16 : down ? 1.5 : leap && u.kind === 'hedgehog' ? t * 22 * u.dir : leap ? -0.35 * u.dir : 0).setAlpha(down ? 0.75 : 1);
      this.placeShadow(e.shadow, u.x, s, u.kind === 'fox' ? 30 : still ? 40 : 24);
      if (leap && Math.random() < 0.5) this.fx.dust.emitParticleAt(u.x, s, 1);
      if (u.flash > 0) e.body.setTint(0xff8a8a).setTintMode(Phaser.TintModes.FILL);
      else if (down || u.cold) e.body.setTint(down ? 0x9cc8ea : 0xb8dcf6).setTintMode(Phaser.TintModes.MULTIPLY); // the Winter King's gift
      else if (u.freezeT > 0) e.body.setTint(0xbfe8ff).setTintMode(Phaser.TintModes.MULTIPLY);
      else if (u.lureT > 0) e.body.setTint(0xf0f4a0).setTintMode(Phaser.TintModes.MULTIPLY); // following Master Lykt
      else e.body.clearTint();
      if (u.eats && u.hp > u.maxHp * 0.36 && Math.random() < 0.05) this.fx.steam.emitParticleAt(u.x, s - 20, 1); // soup
      const ice = this.overlay(e, u.freezeT > 0 ? 'ice' : u.stunT > 0 && u.kT <= 0 ? 'dizzy' : null);
      if (ice && u.freezeT > 0) ice.setPosition(u.x, s - 14).setScale(ART_SCALE * 1.3).setDepth(s + 1).setAlpha(0.85).setRotation(0);
      else if (ice) ice.setPosition(u.x, s - 44).setScale(ART_SCALE * 1.3).setDepth(5401).setAlpha(1).setRotation(Math.sin(t * 6) * 0.2);
    }
  }

  /** Things painted on the ground: dig spots, the sun trail. */
  private syncGround(b: Battle) {
    const g = this.ground; g.clear();
    const t = this.time.now / 1000;
    // A last summer is out: warm light over all of the Grove, green ground round the tree, and everything in the air that flies in July.
    const warm = b.summerT > 0 && !b.outcome ? Math.min(1, b.summerT / 1.5) : 0;
    this.summer.setAlpha(this.summer.alpha + (warm * (0.15 + 0.02 * Math.sin(t * 2)) - this.summer.alpha) * 0.08);
    if (this.summer.alpha > 0.01) {
      const k = Math.min(1, this.summer.alpha / 0.13);
      for (let i = 0; i < 6; i++) g.fillStyle(0x6fb23a, 0.2 * k).fillEllipse(WORLD.cx, sy(WORLD.cy), (1180 - i * 150) * k, (1180 - i * 150) * k * PERSP);
      // Flowers, always in the same places.
      for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 110 + ((i * 67) % 360), fx = WORLD.cx + Math.cos(a) * r, fy = WORLD.cy + Math.sin(a) * r; if (r < 560 * k && fx > 14 && fx < 706) { const y = sy(fy), s = 4.5 * k; g.fillStyle([0xffffff, 0xf7c52e, 0xe8607a, 0x6f8fe0][i % 4], k).fillCircle(fx - s, y, s).fillCircle(fx + s, y, s).fillCircle(fx, y - s, s).fillCircle(fx, y + s, s); g.fillStyle(0xffe27a, k).fillCircle(fx, y, s * 0.8); } }
      if (Math.random() < 0.9 * k) this.fx.flies.emitParticleAt(40 + Math.random() * 640, 420 + Math.random() * 620, 1);
      if (Math.random() < 0.25 * k) this.fx.stars.emitParticleAt(40 + Math.random() * 640, 420 + Math.random() * 620, 1);
    }
    // Thrown axes, spinning on an arc toward the tree.
    while (this.axeImgs.length < b.axes.length) this.axeImgs.push(this.add.image(0, 0, 'axe').setScale(ART_SCALE * 1.6).setDepth(5480));
    this.axeImgs.forEach((img, i) => {
      const a = b.axes[i];
      img.setVisible(!!a);
      if (a) { const k = a.from === 'machine' ? 'ironball' : a.from === 'thrower' ? 'iceball' : 'axe'; if (img.texture.key !== k) img.setTexture(k); }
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
    if (b.cfg.light.trail > 0) this.ribbon(b, g);
    // The Old Machine's stones, on their way.
    while (this.stoneImgs.length < b.stones.length) this.stoneImgs.push(this.add.image(0, 0, 'ironball').setScale(ART_SCALE * 2.1).setDepth(5480));
    this.stoneImgs.forEach((img, i) => {
      const o = b.stones[i];
      img.setVisible(!!o);
      if (!o) return;
      const k = Math.min(1, o.t / ENGINE.flight);
      img.setPosition(o.x, sy(o.y) - 60 * (1 - k) - Math.sin(k * Math.PI) * 170).setRotation(t * 9);
      g.lineStyle(4, 0xd8a03a, 0.3 + 0.6 * k).strokeEllipse(o.tx, sy(o.ty), 2 * ENGINE.reach, 2 * ENGINE.reach * PERSP);
    });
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
      if ((b.fogNow > 0.4 || d.folk || d.hidden) && d.state === 'open') {
        const col = d.folk ? 0xff7a4a : 0xfff0b8, rim = d.folk ? 0xe8502a : 0xffd86a;
        const x = d.x, gy = sy(d.y), pulse = 0.75 + Math.sin(t * 3 + d.id) * 0.25;
        for (let i = 0; i < 6; i++) bc.fillStyle(col, 0.17 * pulse * (1 - i / 6)).fillRect(x - 14 + i * 2, gy - 220 + i * 6, 28 - i * 4, 220 - i * 6);
        bc.lineStyle(5, rim, 0.85 * pulse).strokeEllipse(x, gy, 70, 70 * PERSP);
      }
      let s = this.digSprites.get(d.id);
      if (!s) { s = this.add.image(d.x, sy(d.y), 'digspot').setScale(ART_SCALE * (d.folk ? 1.9 : 1.4)).setDepth(-490).setVisible(false); if (d.folk) s.setTint(0xff8a5a); else if (b.cfg.stance === 'turned') s.setTint(0x8cc4ff); this.digSprites.set(d.id, s); }
      const open = d.state === 'open';
      // One of Uggla's old hiding places: a feather of hers hangs over it, pointing down.
      if (d.hidden) {
        if (open && !this.pointer) this.pointer = this.add.image(d.x, sy(d.y), 'feather').setScale(ART_SCALE * 2.3).setAngle(100).setDepth(BASE_Y + 46);
        if (!open && this.pointer) { this.pointer.destroy(); this.pointer = null; }
        this.pointer?.setY(sy(d.y) - 78 - Math.abs(Math.sin(t * 2.6)) * 16);
      }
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

  /** Sun Trail: one shining ribbon, as wide as your light. It fades from its tail, and glows where you had gathered light. */
  private ribbon(b: Battle, g: Phaser.GameObjects.Graphics) {
    const life = b.cfg.light.trail, burns = b.cfg.light.sunburnChance > 0, t = this.time.now / 1000;
    for (const mirror of [true, false]) {
      const ps = b.trail.filter((p) => p.mirror === mirror), half = b.cfg.light.radius * 0.72 * (mirror ? b.cfg.light.mirror : 1);
      if (ps.length < 2) continue;
      // The edges: a little narrower towards the tail, and never quite still.
      const edge = ps.map((p, i) => {
        const a = ps[Math.max(0, i - 1)], z = ps[Math.min(ps.length - 1, i + 1)], dx = z.x - a.x, dy = z.y - a.y, d = Math.hypot(dx, dy) || 1, age = Math.max(0, p.t / life);
        return { x: p.x, y: p.y, nx: -dy / d, ny: dx / d, w: half * (0.35 + 0.65 * Math.sqrt(age)) * (1 + 0.05 * Math.sin(t * 5 + i)), age, hot: p.hot, cut: p.cut };
      });
      const layer = (share: number, cool: number, hot: number, alpha: number) => {
        for (let i = 1; i < edge.length; i++) {
          const p = edge[i - 1], q = edge[i]; if (q.cut) continue;
          const c = Phaser.Display.Color.Interpolate.ColorWithColor(Phaser.Display.Color.ValueToColor(cool), Phaser.Display.Color.ValueToColor(hot), 100, Math.round(q.hot * 100));
          g.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b), alpha * q.age * (1 + 0.5 * q.hot));
          g.fillPoints([new Phaser.Math.Vector2(p.x + p.nx * p.w * share, sy(p.y + p.ny * p.w * share)), new Phaser.Math.Vector2(q.x + q.nx * q.w * share, sy(q.y + q.ny * q.w * share)), new Phaser.Math.Vector2(q.x - q.nx * q.w * share, sy(q.y - q.ny * q.w * share)), new Phaser.Math.Vector2(p.x - p.nx * p.w * share, sy(p.y - p.ny * p.w * share))], true);
        }
      };
      layer(1, mirror ? 0xcfe2ff : 0xffe7a0, burns ? 0xffa050 : 0xffd050, 0.3);
      layer(0.62, mirror ? 0xe4efff : 0xfff2c4, burns ? 0xffc070 : 0xffe07a, 0.34);
      layer(0.2, 0xffffff, 0xfffbe0, 0.6);
      if (Math.random() < 0.5) { const p = ps[Math.floor(Math.random() * ps.length)]; (burns && !mirror ? this.fx.sparks : this.fx.flies).emitParticleAt(p.x + (Math.random() - 0.5) * half, sy(p.y) - 4, 1); }
    }
  }

  /** What you cannot see: fog over the Midwinter Grove, or the dark when Captain Vide has put out the lights. */
  private syncVeil(b: Battle, dt: number) {
    const night = !!b.chapter.midwinter, most = night ? b.fogNow * 0.93 : b.dark * 0.84;
    this.veil.setVisible(most > 0.02);
    if (most <= 0.02 || (this.veilT -= dt) > 0) return;
    this.veilT = 0.05;
    const d = this.veilData.data, l = b.light, k = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v), R = b.cfg.light.radius, t = this.time.now / 1000;
    const holes = night ? [{ x: WORLD.cx, y: WORLD.cy, r: 215, soft: 150 }, { x: l.x, y: l.y, r: R * b.cfg.light.reveal * 0.72, soft: R * 0.8 }]
      : [{ x: l.x, y: l.y, r: R * 1.3, soft: R * 1.4 }, ...b.hearths.filter((h) => h.burn > 0).map((h) => ({ x: h.x, y: h.y, r: 150, soft: 140 }))];
    if (night && b.cfg.light.mirror > 0) { const m = b.mirrorPos(); holes.push({ x: m.x, y: m.y, r: R * b.cfg.light.mirror, soft: R * 0.7 }); }
    for (let j = 0, i = 0; j < 128; j++) for (let q = 0; q < 72; q++, i++) {
      const x = q * 10 + 5, y = (j * 10 + 5) / PERSP;
      let a = most;
      for (const h of holes) a *= k((Math.hypot(x - h.x, y - h.y) - h.r) / h.soft);
      const drift = night ? 0.88 + 0.12 * Math.sin(x / 90 + t * 0.35 + Math.sin(y / 130 - t * 0.2) * 2) : 1;
      if (night) { d[i * 4] = 178; d[i * 4 + 1] = 196; d[i * 4 + 2] = 224; } else { d[i * 4] = 10; d[i * 4 + 1] = 18; d[i * 4 + 2] = 44; }
      d[i * 4 + 3] = 255 * a * drift;
    }
    const tex = this.textures.get('veil') as Phaser.Textures.CanvasTexture;
    tex.getContext().putImageData(this.veilData, 0, 0); tex.refresh();
  }

  /** Midwinter: the memories out in the fog, and the gold on your rim that points to them. */
  private syncNight(b: Battle) {
    const t = this.time.now / 1000, l = b.light, R = b.cfg.light.radius, bc = this.beacons, live = new Set<number>();
    for (const m of b.memories) {
      live.add(m.id);
      const d = dist(m.x, m.y, l.x, l.y), seen = b.fogNow < 0.3 || d < R * b.cfg.light.reveal + ASLEEP.sight * b.cfg.asleep.lykt, y = sy(m.y);
      let img = this.memoryImgs.get(m.id);
      if (!img) { img = this.add.image(m.x, y, 'memory').setScale(ART_SCALE * 1.05).setDepth(6460).setAlpha(0); this.memoryImgs.set(m.id, img); }
      img.setPosition(m.x, y - 26 + Math.sin(t * 2 + m.id) * 6).setAlpha(img.alpha + ((seen ? 1 : 0) - img.alpha) * 0.12);
      if (seen) { bc.lineStyle(4, 0xffd46a, 0.6 + 0.3 * Math.sin(t * 5)).strokeEllipse(m.x, y, 96, 96 * PERSP); if (Math.random() < 0.2) this.fx.flies.emitParticleAt(m.x + (Math.random() - 0.5) * 50, y - 20, 1); }
      if (m.progress > 0) { bc.lineStyle(9, 0xff9a2a, 1).beginPath(); bc.arc(m.x, y - 26, 44, -Math.PI / 2, -Math.PI / 2 + m.progress * Math.PI * 2).strokePath(); }
      if (!seen || d > R * 1.4) {
        // Warmer, warmer: brighter and wider the closer you are.
        const near = Math.max(0, 1 - d / 700), a = Math.atan2(m.y - l.y, m.x - l.x), w = 0.24 + 0.5 * near, rr = R + 14 + 3 * Math.sin(t * 6);
        for (const [lw, c, al] of [[17, 0xffb020, 0.35], [9, 0xffe08a, 0.75 + 0.25 * near]] as const) {
          bc.lineStyle(lw, c, al).beginPath();
          for (let i = 0; i <= 12; i++) { const an = a - w + (i / 12) * 2 * w, px = l.x + Math.cos(an) * rr, py = sy(l.y + Math.sin(an) * rr); if (i) bc.lineTo(px, py); else bc.moveTo(px, py); }
          bc.strokePath();
        }
        const tx = l.x + Math.cos(a) * (rr + 22), ty = sy(l.y + Math.sin(a) * (rr + 22));
        bc.fillStyle(0xffd46a, 1).fillCircle(tx, ty, 5 + 4 * near);
      }
    }
    for (const [id, img] of this.memoryImgs) if (!live.has(id)) { img.destroy(); this.memoryImgs.delete(id); }
    if (b.stopT > 0) { const x = l.x, y = sy(l.y); this.ground.fillStyle(0x9fd0ff, 0.5).fillEllipse(x, y, 2 * R, 2 * R * PERSP); this.ground.lineStyle(7, 0xe8f6ff, 1).strokeEllipse(x, y, 2 * R, 2 * R * PERSP); }
    if (b.counter) {
      // A Spell, gathering: you have as long as the outer ring takes to close.
      const k = b.counter, y = sy(k.y), col = k.kind === 'gold' ? 0xffc83a : 0x58c06a, f = Math.max(0, k.t / 3);
      bc.fillStyle(col, 0.26 + 0.1 * Math.sin(t * 9)).fillEllipse(k.x, y, 2 * k.r, 2 * k.r * PERSP);
      bc.lineStyle(6, 0xffffff, 0.95).strokeEllipse(k.x, y, 2 * k.r, 2 * k.r * PERSP);
      bc.lineStyle(7, col, 1).strokeEllipse(k.x, y, 2 * k.r * (1 + 0.9 * f), 2 * k.r * (1 + 0.9 * f) * PERSP);
      if (k.progress > 0) { bc.lineStyle(11, 0x7cc4ff, 1).beginPath(); bc.arc(k.x, y, k.r * 0.6, -Math.PI / 2, -Math.PI / 2 + k.progress * Math.PI * 2).strokePath(); }
      (k.kind === 'gold' ? this.fx.stars : this.fx.leaves).emitParticleAt(k.x + (Math.random() - 0.5) * k.r, y + (Math.random() - 0.5) * k.r * 0.6, 1);
    }
    if (b.windT > 0) for (let i = 0; i < 2; i++) { const x = Math.random() * 720, y = 300 + Math.random() * 800; bc.lineStyle(3, 0xffffff, 0.5).lineBetween(x, y, x + 90, y + 18); }
    if (b.last !== null) {
      // The last strike: only you, and the trunk.
      const p = 0.6 + 0.4 * Math.sin(t * 2.4);
      bc.lineStyle(5, 0xcfe4ff, 0.5 * p).strokeEllipse(WORLD.cx, BASE_Y, 200, 200 * PERSP);
      bc.lineStyle(13, 0x24344e, 0.6).strokeCircle(WORLD.cx, BASE_Y - 60, 62);
      if (b.last > 0) { bc.lineStyle(10, 0xd8ecff, 1).beginPath(); bc.arc(WORLD.cx, BASE_Y - 60, 62, -Math.PI / 2, -Math.PI / 2 + b.last * Math.PI * 2).strokePath(); }
      if (b.last < 1 && dist(l.x, l.y, WORLD.cx, WORLD.cy) < 105) { sfx.strike(); if (Math.random() < 0.25) this.fx.leaves.emitParticleAt(WORLD.cx + (Math.random() - 0.5) * 200, BASE_Y - 200, 1); this.shake = Math.max(this.shake, 0.3); }
      this.onLast?.();
    }
    if (b.fire) this.drawFire(b, bc, t);
    if (b.burningT > 0) {
      const f = 1 - b.burningT / 3.4;
      bc.fillStyle(0xfff0b0, 0.3 + 0.7 * f).fillRect(0, 0, 720, 1280);
      if (Math.random() < 0.8) this.fx.sparks.emitParticleAt(Math.random() * 720, 300 + Math.random() * 800, 4);
    }
  }

  // ── Waking up ──
  /** The very first thing in the story: a light in the moss, and your finger on it. */
  waking(done: () => void) {
    this.clearBattle(); this.grove = false; this.setGrowth([]);
    this.tweens.killTweensOf(this.soil); this.soil.setAlpha(0);
    const x = WORLD.cx - 96, y = BASE_Y + 66;
    this.sleeper = { x, y, t: 0, done,
      glow: this.add.image(x, y, 'glow').setScale(0.9).setAlpha(0.35).setTint(0xcfe0b0).setBlendMode(Phaser.BlendModes.ADD).setDepth(5320),
      me: this.add.image(x, y, 'lightling').setScale(ART_SCALE * 0.8).setTint(0xc4cfae).setDepth(5330) };
    this.sky.setFillStyle(0x8f9fc0, 1);
    this.cameras.main.pan(WORLD.cx - 40, BASE_Y - 40, 1, 'Linear', true); this.cameras.main.zoomTo(1.75, 1, 'Linear', true);
  }
  private syncSleeper(z: NonNullable<GameScene['sleeper']>, dt: number) {
    z.t += dt;
    if (z.done) {
      const p = 0.5 + 0.5 * Math.sin(z.t * 2.4), g = this.vines.clear();
      z.glow.setAlpha(0.25 + 0.3 * p).setScale(0.9 + 0.25 * p);
      if (z.t > 1) g.lineStyle(3, 0xfff0b8, 0.3 + 0.6 * p).strokeCircle(z.x, z.y, 38 + 6 * p);
    } else z.me.setRotation(Math.sin(z.t * 3) * 0.08);
    this.blink(dt, 'face_calm');
  }
  /** Awake: back to the whole Grove. */
  awake() {
    const z = this.sleeper; if (!z) return;
    for (const o of [z.me, z.glow]) { this.tweens.killTweensOf(o); o.destroy(); }
    this.sleeper = null; this.vines.clear();
  }

  // ── After a Boss ──
  /** The last thing you do is not a blow. */
  private syncMercy(b: Battle, m: Mercy) {
    const t = this.time.now / 1000, x = m.x, y = sy(m.y), bc = this.beacons;
    if (!this.kind.length) {
      const key = m.kind === 'thaw' ? 'ironJarl0' : m.kind === 'lead' ? 'hild0' : 'vide0';
      this.kind.push(this.add.image(x, y, key).setOrigin(0.5, 0.96).setScale(ART_SCALE).setAlpha(0));
      this.tweens.add({ targets: this.kind[0], alpha: 1, duration: 350 });
      for (const o of m.men) this.kind.push(this.add.image(o.x, sy(o.y), 'woodcutter0').setOrigin(0.5, 0.96).setScale(ART_SCALE * 1.25).setAngle(o.x < x ? -78 : 78).setTint(0x8fc4f4));
    }
    const [who, ...men] = this.kind, ready = m.t >= MERCY.wait && !m.done, pulse = 0.5 + 0.5 * Math.sin(t * 3.4);
    who.setPosition(x, y).setDepth(y);
    const ring = (rx: number, ry: number, r: number, p: number) => {
      bc.lineStyle(5, 0xffe9a8, 0.35 + 0.45 * pulse).strokeEllipse(rx, ry, 2 * r, 2 * r * PERSP);
      if (p > 0) { bc.lineStyle(8, 0xffc23a, 0.95).beginPath(); for (let i = 0; i <= 30; i++) { const a = -Math.PI / 2 + (i / 30) * p * 2 * Math.PI; bc[i ? 'lineTo' : 'moveTo'](rx + Math.cos(a) * r, ry + Math.sin(a) * r * PERSP); } bc.strokePath(); }
    };
    if (m.kind === 'thaw') {
      if (m.done) who.setTexture('jarl_free').clearTint().setScale(ART_SCALE);
      else {
        // On his knees, frozen, with the stone still round his neck. It cracks as it warms.
        const c = m.p, mix = (a: number) => Math.round(a + (255 - a) * c);
        who.setTint(Phaser.Display.Color.GetColor(mix(140), mix(190), 255)).setScale(ART_SCALE, ART_SCALE * (0.82 + 0.1 * c)).setX(x + (c > 0 ? (Math.random() - 0.5) * 3 * c : 0));
        const sx = x, sy0 = y - 62, r = 13 + 2 * pulse;
        bc.fillStyle(0xbfe8ff, 0.35 * (1 - c) + 0.15).fillCircle(sx, sy0, r * 2.1);
        bc.fillStyle(0x5fb4f6, 1).fillPoints([{ x: sx, y: sy0 - r }, { x: sx + r, y: sy0 }, { x: sx, y: sy0 + r }, { x: sx - r, y: sy0 }] as Phaser.Math.Vector2[], true).lineStyle(3, 0x24446e, 1).strokePoints([{ x: sx, y: sy0 - r }, { x: sx + r, y: sy0 }, { x: sx, y: sy0 + r }, { x: sx - r, y: sy0 }] as Phaser.Math.Vector2[], true, true);
        bc.lineStyle(3, 0xffffff, 0.95);
        if (c > 0.25) bc.lineBetween(sx, sy0 - r, sx + 3, sy0 - 1); if (c > 0.5) bc.lineBetween(sx + 3, sy0 - 1, sx - r * 0.7, sy0 + 3); if (c > 0.75) bc.lineBetween(sx + 3, sy0 - 1, sx + 2, sy0 + r);
        if (ready) ring(x, y, MERCY.reach, c);
        if (c > 0 && Math.random() < 0.4) this.fx.steam.emitParticleAt(x + (Math.random() - 0.5) * 60, y - 30 - Math.random() * 60, 1);
      }
    } else if (m.kind === 'lead') {
      who.setTexture(m.walking && Math.sin(t * 7) > 0 ? 'hild1' : 'hild0').setAlpha(m.done ? Math.max(0, 1 - (m.done - 1) / 1.2) : who.alpha).setRotation(m.walking ? Math.sin(t * 7) * 0.025 : 0);
      // The door in the hill stands open, and there is a light in it.
      const dx = BEDS_POS.x, dy = sy(BEDS_POS.y);
      bc.fillStyle(0xffd98a, 0.16 + 0.14 * pulse).fillEllipse(dx, dy, 190, 110); if (ready) ring(dx, dy, MERCY.door, 0);
      if (ready) {
        for (let i = 1; i < 7; i++) { const u = (i + ((t * 0.7) % 1)) / 7; bc.fillStyle(0xffe9a8, 0.55 * Math.sin(u * Math.PI)).fillCircle(x + (dx - x) * u, y + (dy - y) * u, 5); }
        if (!m.walking) ring(x, y, MERCY.follow * 0.55, 0);
      }
    } else {
      if (m.done) who.clearTint(); else who.setTint(0xdcecff);
      m.men.forEach((o, i) => {
        const im = men[i], my = sy(o.y);
        im.setDepth(my);
        if (o.p >= 1) { if (im.angle && !this.tweens.isTweening(im)) this.tweens.add({ targets: im, angle: 0, duration: 420, ease: 'Back.easeOut' }); im.clearTint().setFlipX(o.x > x); }
        else if (ready) ring(o.x, my - 8, 46, o.p);
      });
    }
  }

  // ── His hand ──
  reach(o: Reach) {
    this.clearBattle(); this.grove = false; this.setGrowth([]); this.dragging = false;
    this.tweens.killTweensOf(this.soil); this.soil.setAlpha(0);
    const { x, y } = REACH.from, objs: Phaser.GameObjects.Image[] = [], add = (i: Phaser.GameObjects.Image) => { objs.push(i); return i; };
    add(this.add.image(REACH.hand.x, REACH.hand.y, 'glow').setScale(2.6).setAlpha(0.45).setTint(0xbfe0ff).setBlendMode(Phaser.BlendModes.ADD).setDepth(1040));
    const king = add(this.add.image(REACH.king.x, REACH.king.y, 'king0').setOrigin(0.5, 1).setScale(ART_SCALE * 1.5).setDepth(1035).setAlpha(0));
    this.tweens.add({ targets: king, alpha: 1, duration: 1100 });
    const standing = o.lamps.slice(0, 4).map((id, i) => ({ id, x: REACH.lamps[i][0], y: REACH.lamps[i][1] }));
    for (const s of standing) {
      add(this.add.image(s.x, s.y, s.id + '0').setOrigin(0.5, 1).setScale(ART_SCALE * 0.95).setDepth(s.y));
      add(this.add.image(s.x + 14, s.y - 30, 'glow').setScale(1.1).setAlpha(0.75).setTint(0xffc96a).setBlendMode(Phaser.BlendModes.ADD).setDepth(s.y + 1));
    }
    const glow = add(this.add.image(x, y, 'glow').setScale(1.9).setAlpha(0.65).setBlendMode(Phaser.BlendModes.ADD).setDepth(5320));
    const me = add(this.add.image(x, y, 'lightling').setScale(ART_SCALE * 1.05).setDepth(5330));
    this.hand2 = { ...o, x, y, tx: x, ty: y, t: -1.6, over: false, objs, me, glow, king, standing };
    this.snow.timeScale = 0.4;
    this.cameras.main.pan(288, 690, 1400, 'Sine.easeInOut', true); this.cameras.main.zoomTo(1.35, 1400, 'Sine.easeInOut', true);
  }
  private syncReach(h: Reaching, dt: number) {
    const now = this.time.now / 1000, g = this.vines, H = REACH.hand, O = REACH.home;
    g.clear();
    h.t += dt;
    const lamp = h.standing.find((s) => Math.hypot(h.x - s.x, h.y - (s.y - 30)) < PULL.lampR)?.id ?? null, held = this.dragging;
    if (!h.over && h.t > 0) {
      pullStep(h, H, h.pull, h.t, held, dt, lamp ? PULL.lamp : 1);
      h.x = Phaser.Math.Clamp(h.x, 60, 560); h.y = Phaser.Math.Clamp(h.y, 330, 1000);
      const dh = Math.hypot(h.x - H.x, h.y - H.y), dO = Math.hypot(h.x - O.x, h.y - O.y);
      h.tick({ t: h.t, held, home: 1 - Math.min(1, dO / Math.hypot(REACH.from.x - O.x, REACH.from.y - O.y)), lamp }, dt);
      const side = dh < REACH.taken ? 'hand' : dO < REACH.near ? 'home' : null;
      if (side) {
        h.over = true; this.dragging = false;
        const to = side === 'hand' ? H : { x: O.x - 40, y: O.y + 34 };
        this.tweens.add({ targets: h, x: to.x, y: to.y, duration: 700, ease: 'Sine.easeOut' });
        if (side === 'hand') { sfx.frost(); this.cameras.main.flash(1200, 205, 226, 255); this.fx.steam.emitParticleAt(H.x, H.y, 24); } else { sfx.chord(3); this.fx.sparkle.explode(18); this.tweens.add({ targets: h.king, alpha: 0, duration: 1600 }); }
        this.time.delayedCall(1700, () => { this.endReach(); h.done(side); });
      }
    }
    // What pulls: threads of frost from his hand, tighter when it pulls harder.
    const p = h.t > 0 && !h.over ? pullAt(h.pull, h.t) / PULL.grip : 0;
    if (p > 0) for (let i = 0; i < 2 + Math.round(5 * h.pull); i++) {
      const a = now * 1.3 + i * 1.9, w = 26 * (1 - 0.6 * p), mx = (h.x + H.x) / 2 + Math.cos(a) * w, my = (h.y + H.y) / 2 + Math.sin(a) * w;
      g.lineStyle(2 + 3 * p, 0xdcefff, 0.4 + 0.55 * p).beginPath().moveTo(H.x, H.y);
      for (let k = 1; k <= 8; k++) { const u = k / 8, v = 1 - u; g.lineTo(v * v * H.x + 2 * v * u * mx + u * u * h.x, v * v * H.y + 2 * v * u * my + u * u * h.y); }
      g.strokePath();
    }
    // The hand itself.
    const ka = h.king.alpha, reach = 4 * Math.sin(now * 1.4);
    const arm = this.beacons.clear(), sx = 118, sy0 = 936, hx = H.x + reach, hy = H.y + 6;
    arm.fillStyle(0x24446e, ka).fillTriangle(sx, sy0 - 13, sx, sy0 + 29, hx - 8, hy + 15).fillTriangle(sx, sy0 - 13, hx - 8, hy + 15, hx - 8, hy - 12);
    arm.fillStyle(0x9cc9f2, ka).fillTriangle(sx, sy0 - 9, sx, sy0 + 23, hx - 11, hy + 11).fillTriangle(sx, sy0 - 9, hx - 11, hy + 11, hx - 11, hy - 8);
    for (const [r, c] of [[1, 0x24446e], [0, 0xe8f5ff]] as const) { arm.fillStyle(c, ka).fillCircle(hx, hy, 9 + 3 * r); for (const [ox, oy] of [[11, -7], [14, 0], [11, 7], [1, -12]]) arm.fillCircle(hx + ox, hy + oy, 4 + 3 * r); }
    if (!h.over && held) { // the finger, and how far ahead of the light it is
      const d = Math.hypot(h.tx - h.x, h.ty - h.y);
      if (d > 16) g.lineStyle(5, 0xffd46a, Math.min(0.85, d / 120)).lineBetween(h.x, h.y, h.tx, h.ty).fillStyle(0xffe9a8, 0.6).fillCircle(h.tx, h.ty, 11);
    }
    const cold = Math.max(h.pale * 0.6, Math.min(1, Math.max(0, 1 - Math.hypot(h.x - H.x, h.y - H.y) / 260))), mix = (a: number, z: number) => Math.round(a + (z - a) * cold), jx = held && p > 0.5 ? (Math.random() - 0.5) * 5 * p : 0;
    h.glow.setPosition(h.x, h.y).setTint(Phaser.Display.Color.GetColor(mix(255, 190), mix(214, 224), mix(130, 255))).setScale(1.8 + 0.12 * Math.sin(now * 2.4));
    h.me.setPosition(h.x + jx, h.y).setRotation(Math.sin(now * 1.6) * 0.06).setTint(Phaser.Display.Color.GetColor(mix(255, 200), mix(255, 226), 255));
    h.king.setTexture(Math.sin(now * 1.1) > 0 ? 'king0' : 'king1');
    if (Math.random() < 0.3 + p) this.fx.steam.emitParticleAt(H.x + (Math.random() - 0.5) * 70, H.y + (Math.random() - 0.5) * 60, 1);
    this.blink(dt, 'face_calm');
  }
  private endReach() {
    const h = this.hand2; if (!h) return;
    for (const o of h.objs) { this.tweens.killTweensOf(o); o.destroy(); }
    this.tweens.killTweensOf(h); this.hand2 = null; this.vines.clear(); this.beacons.clear(); this.snow.timeScale = 1; this.cameras.main.resetFX();
  }

  /** The fire is in your light. */
  private drawFire(b: Battle, bc: Phaser.GameObjects.Graphics, t: number) {
    const f = b.fire!, l = b.light, x = l.x, y = sy(l.y), near = Math.max(0, Math.min(1, 1 - (dist(l.x, l.y, WORLD.cx, WORLD.cy) - FIRE.trunk) / (FIRE.out - FIRE.trunk)));
    // The beam from the hill.
    bc.fillStyle(0xfff0b0, 0.3 + 0.1 * Math.sin(t * 17)).fillTriangle(500, 120, x - 46, y, x + 46, y);
    bc.fillStyle(0xffffff, 0.45).fillTriangle(500, 120, x - 16, y, x + 16, y);
    // It wants to go to the trunk.
    const p = f.t > 0 ? pullAt(f.pull, f.t) / PULL.grip : 0.2, dx = WORLD.cx - x, dy = BASE_Y - y;
    for (let i = 0; i < 3 + Math.round(6 * f.pull); i++) {
      const u = (t * (0.7 + p) + i * 0.23) % 1, w = Math.sin(t * 5 + i * 2) * 26 * (1 - u);
      bc.fillStyle(i % 2 ? 0xffa21e : 0xffe07a, 0.9 * (1 - u)).fillCircle(x + dx * u * 0.75 - (dy / 200) * w, y + dy * u * 0.75 + (dx / 200) * w, 15 * (1 - u) + 4);
    }
    bc.lineStyle(9, 0xff7a1a, 0.75).strokeEllipse(x, y, 118 + 8 * Math.sin(t * 13), 92 + 6 * Math.sin(t * 13));
    if (this.dragging) { const d = Math.hypot(l.tx - l.x, l.ty - l.y); if (d > 16) bc.lineStyle(5, 0xffffff, Math.min(0.9, d / 120)).lineBetween(x, y, l.tx, sy(l.ty)); }
    for (let i = 0; i < 2; i++) this.fx.sparks.emitParticleAt(x + (Math.random() - 0.5) * 70, y + (Math.random() - 0.5) * 40, 1);
    if (Math.random() < near) this.fx.steam.emitParticleAt(WORLD.cx + (Math.random() - 0.5) * 220, BASE_Y - 120 - Math.random() * 160, 1);
    if (p > 0.5) this.shake = Math.max(this.shake, 0.25 * p);
  }

  // ── Letting go ──
  /** The last evening. Glim sits beside Uggla; you put your light there, and she talks. `tick` hears, every frame, whether it is there. */
  goodbye(tick: Goodbye['tick']) {
    this.clearBattle(); this.grove = false; this.setGrowth([]); this.felled = false; this.regrowTree();
    this.tweens.killTweensOf(this.soil); this.soil.setAlpha(0);
    this.syncHomes(); this.owl.setTexture('owl_sleep').setAlpha(1);
    const x = WORLD.cx + 24, y = BASE_Y - 336, me = { x: WORLD.cx - 74, y: BASE_Y - 178 };
    this.dragging = false;
    this.bye = {
      halo: this.add.image(x, y, 'glow').setScale(1.2).setAlpha(0.6).setTint(0xbfe0ff).setBlendMode(Phaser.BlendModes.ADD).setDepth(BASE_Y + 2.8),
      glim: this.add.image(x, y, 'glim').setScale(ART_SCALE * 0.62).setDepth(5310),
      glow: this.add.image(me.x, me.y, 'glow').setScale(1.6).setAlpha(0.55).setTint(0xffdc8a).setBlendMode(Phaser.BlendModes.ADD).setDepth(BASE_Y + 2.7),
      me: this.add.image(me.x, me.y, 'lightling').setScale(ART_SCALE * 0.72).setDepth(5330),
      ...me, tx: me.x, ty: me.y, tick, over: false, k: 0,
    };
    this.sky.setFillStyle(0x8c9ccc, 1);
    this.snow.timeScale = 0.35;
    this.cameras.main.pan(WORLD.cx + 26, BASE_Y - 242, 1400, 'Sine.easeInOut', true); this.cameras.main.zoomTo(2.35, 1400, 'Sine.easeInOut', true);
  }
  /** Uggla opens her eyes, or closes them. */
  wake(on: boolean) { this.owl.setTexture(on ? 'owl5' : 'owl_sleep'); if (on) this.fx.sparkle.explode(16); }
  private syncGoodbye(g: Goodbye, dt: number) {
    const t = this.time.now / 1000;
    if (!g.over) {
      const k = Math.min(1, dt * 9);
      g.x += (g.tx - g.x) * k; g.y += (g.ty - g.y) * k;
      const near = Math.hypot(g.x - g.glim.x, g.y - g.glim.y) < 78; // it stays where you put it
      g.k += ((near ? 1 : 0) - g.k) * Math.min(1, dt * 1.6);
      this.vines.clear();
      if (!near) { const p = 0.5 + 0.5 * Math.sin(t * 3); this.vines.lineStyle(3, 0xffe9a8, 0.35 + 0.5 * p).strokeCircle(g.glim.x, g.glim.y, 34 + 4 * p); }
      g.tick(near, dt);
      // The colder light warms a little beside yours; the sky does, too.
      const mix = (a: number, z: number) => Math.round(a + (z - a) * g.k);
      this.sky.setFillStyle(Phaser.Display.Color.GetColor(mix(140, 226), mix(156, 204), mix(204, 190)), 1);
      g.halo.setTint(Phaser.Display.Color.GetColor(mix(191, 255), mix(224, 230), mix(255, 180)));
      if (g.k > 0.4 && Math.random() < 0.3) this.fx.flies.emitParticleAt(g.glim.x + (Math.random() - 0.5) * 90, g.glim.y + (Math.random() - 0.5) * 70, 1);
    }
    g.halo.setPosition(g.glim.x, g.glim.y).setScale(1.1 + 0.5 * g.k + 0.07 * Math.sin(t * 2));
    g.glow.setPosition(g.x, g.y).setScale(1.4 + 0.6 * g.k + 0.08 * Math.sin(t * 2.4)); g.me.setPosition(g.x, g.y).setRotation(Math.sin(t * 1.6) * 0.06);
    this.blink(dt, 'face_calm');
  }
  /** You have moved your light away. The lights rise, and it gets light. */
  letGo(done: () => void) {
    const g = this.bye; if (!g || g.over) return;
    g.over = true; this.vines.clear(); this.dragging = false;
    this.owl.setTexture('owl5');
    const c = { r: 226, g: 204, b: 190 };
    this.tweens.add({ targets: g, x: g.x - 46, y: g.y - 330, duration: 6800, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: g.glim, x: g.glim.x + 40, y: g.glim.y - 360, alpha: 0.2, duration: 6800, ease: 'Sine.easeInOut', delay: 500 });
    this.tweens.add({ targets: c, r: 255, g: 255, b: 255, duration: 5200, ease: 'Sine.easeIn', onUpdate: () => this.sky.setFillStyle(Phaser.Display.Color.GetColor(Math.round(c.r), Math.round(c.g), Math.round(c.b)), 1) });
    this.tweens.add({ targets: this.snow, timeScale: 1, duration: 2500 });
    this.cameras.main.zoomTo(1.15, 6800, 'Sine.easeInOut', true); this.cameras.main.pan(WORLD.cx, 560, 6800, 'Sine.easeInOut', true);
    this.time.delayedCall(5600, () => this.cameras.main.fadeOut(1700, 255, 248, 226));
    this.time.delayedCall(7500, () => { this.endGoodbye(); done(); });
  }
  endGoodbye() {
    const g = this.bye; if (!g) return;
    for (const o of [g.glim, g.halo, g.me, g.glow]) { this.tweens.killTweensOf(o); o.destroy(); }
    this.bye = null; this.vines.clear(); this.snow.timeScale = 1; this.cameras.main.resetFX();
  }

  /** Early Winter: how far the cold has come, the hearths, and the men lying in the snow. */
  private syncWinter(b: Battle, dt: number) {
    const t = this.time.now / 1000, l = b.light, H = b.cfg.hearth, bc = this.beacons, g = this.ground;
    if ((this.coldT -= dt) <= 0) {
      this.coldT = 0.1;
      const d = this.coldData.data, r = b.cfg.light.radius, lit = b.hearths.filter((h) => h.burn > 0), k = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
      for (let j = 0, i = 0; j < 128; j++) for (let q = 0; q < 72; q++, i++) {
        const x = q * 10 + 5, y = (j * 10 + 5) / PERSP;
        let c = k((Math.hypot(x - WORLD.cx, y - WORLD.cy) - b.coldR) / 70 + 0.5);
        if (c > 0) for (const h of lit) c *= k((Math.hypot(x - h.x, y - h.y) - H.reach) / 45 + 0.4);
        if (c > 0) c *= k((Math.hypot(x - l.x, y - l.y) - r) / 30 + 0.4);
        if (c > 0 && b.cfg.treeHearth) c *= k((Math.hypot(x - WORLD.cx, y - WORLD.cy) - TREE_HEARTH.reach) / 45 + 0.4);
        const n = this.coldGrain[i], w = n > 0.93 ? 70 : 0;
        d[i * 4] = 122 + w; d[i * 4 + 1] = 172 + w; d[i * 4 + 2] = 222 + w / 3; d[i * 4 + 3] = c * (150 + n * 34);
      }
      const tex = this.textures.get('cold') as Phaser.Textures.CanvasTexture;
      tex.getContext().putImageData(this.coldData, 0, 0); tex.refresh();
    }
    if (b.cfg.treeHearth) g.lineStyle(4, 0xffb45a, 0.4 + 0.15 * Math.sin(t * 2)).strokeEllipse(WORLD.cx, sy(WORLD.cy), 2 * TREE_HEARTH.reach, 2 * TREE_HEARTH.reach * PERSP);
    // Ice creeping from a dead hearth to the tree: you can see it come.
    for (const h of b.hearths) {
      if (h.ice <= 0.02) continue;
      const dx = WORLD.cx - h.x, dy = WORLD.cy - h.y, d = Math.hypot(dx, dy), nx = -dy / d, ny = dx / d, len = d * h.ice, n = 14, L: Phaser.Math.Vector2[] = [], Rr: Phaser.Math.Vector2[] = [];
      for (let i = 0; i <= n; i++) {
        const k = i / n, jag = this.coldGrain[(h.id * 97 + i * 13) % 9000] * 16 - 8, w = (i === n ? 2 : 30 - 12 * k) * (i % 2 ? 1 : 0.62), x = h.x + (dx / d) * len * k + nx * jag, y = h.y + (dy / d) * len * k + ny * jag;
        L.push(new Phaser.Math.Vector2(x + nx * w, sy(y + ny * w))); Rr.unshift(new Phaser.Math.Vector2(x - nx * w, sy(y - ny * w)));
      }
      const full = h.ice >= 1;
      g.fillStyle(full ? 0x8cc8f4 : 0xb8dcf6, 0.85).fillPoints([...L, ...Rr], true); g.lineStyle(3, 0xffffff, 0.95).strokePoints([...L, ...Rr], true);
      if (full) { g.lineStyle(9, 0x8cc8f4, 0.5 + 0.35 * Math.sin(t * 6)).strokeEllipse(WORLD.cx, sy(WORLD.cy), 190, 190 * PERSP); if (Math.random() < 0.2) this.fx.steam.emitParticleAt(WORLD.cx + (Math.random() - 0.5) * 70, BASE_Y - 20 - Math.random() * 60, 1); }
    }
    b.hearths.forEach((h, i) => {
      const o = this.hearthImgs[i], x = h.x, y = sy(h.y), f = h.burn / H.burn, on = h.burn > 0, low = on && f < HEARTH.low;
      const key = on ? 'hearth' + (1 + (Math.floor(t * 7 + i) % 2)) : 'hearth0';
      if (o.fire.texture.key !== key) o.fire.setTexture(key);
      o.glow.setVisible(on).setAlpha((0.35 + 0.35 * f) * (0.9 + 0.1 * Math.sin(t * 9 + i)));
      if (on) {
        g.lineStyle(3, 0xffb45a, 0.35).strokeEllipse(x, y, 2 * H.reach, 2 * H.reach * PERSP);
        // How much is left to burn: red and blinking when it is about to go out.
        const a = low ? 0.5 + 0.5 * Math.abs(Math.sin(t * 6)) : 0.95;
        bc.lineStyle(8, 0x3a2a1e, 0.45 * a).strokeCircle(x, y - 84, 17);
        bc.lineStyle(7, low ? 0xe0402a : 0xffa83a, a).beginPath(); bc.arc(x, y - 84, 17, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2).strokePath();
        if (Math.random() < 0.12) this.fx.sparks.emitParticleAt(x + (Math.random() - 0.5) * 20, y - 24, 1);
      } else {
        // Cold: hold your light here.
        const p = 0.65 + 0.35 * Math.sin(t * 5);
        bc.lineStyle(5, 0xffc83a, p).strokeEllipse(x, y, 104, 104 * PERSP);
        bc.fillStyle(0xe0402a, p).fillRoundedRect(x - 3.5, y - 104, 7, 19, 3).fillCircle(x, y - 78, 4.5);
        if (h.kindle > 0) { bc.lineStyle(9, 0xff8a2a, 1).beginPath(); bc.arc(x, y - 30, 42, -Math.PI / 2, -Math.PI / 2 + (h.kindle / H.kindle) * Math.PI * 2).strokePath(); }
        if (Math.random() < 0.05) this.fx.steam.emitParticleAt(x, y - 20, 1);
      }
    });
    const live = new Set<number>();
    for (const f of b.fallen) {
      live.add(f.id);
      let img = this.fallenImgs.get(f.id);
      if (!img) { img = this.add.image(f.x, sy(f.y), f.enemy + '0').setOrigin(0.5, 0.6).setScale(ART_SCALE * 1.25).setRotation(1.5).setTint(0x9cc8ea).setDepth(sy(f.y) - 6); this.fallenImgs.set(f.id, img); }
      img.setAlpha(f.t < 3 ? 0.5 : 0.9);
      g.lineStyle(3, 0xe8f6ff, 0.5 + 0.3 * Math.sin(t * 5 + f.id)).strokeEllipse(f.x, sy(f.y), 60, 60 * PERSP);
    }
    for (const [id, img] of this.fallenImgs) if (!live.has(id)) { img.destroy(); this.fallenImgs.delete(id); }
    // One more night: while everything stands still, so does the snow.
    if (this.stoppedT > 0 && (this.stoppedT -= dt) <= 0) this.snow.timeScale = 1;
  }

  /** The bosses' rules, shown: shield before a dodge, "Stuck!", a horn or a wail before a wave. */
  private syncBoss(b: Battle) {
    const j = b.boss;
    if (!j || j.dead) { this.bossShield.setVisible(false); this.bossHorn.setVisible(false); this.bossLabel.setText(''); return; }
    const t = this.time.now / 1000, x = j.x, top = sy(j.y) - (j.def.id === 'king' ? 176 : j.def.id === 'rimeHag' || j.def.id === 'hild' || j.def.id === 'vide' ? 156 : 140);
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
    else if (j.def.id === 'vide' && j.windT > 0) this.bossLabel.setText(j.phase >= 2 && j.used ? 'Lights out!' : 'On your feet!').setColor('#cfeaff').setScale(1 + Math.sin(t * 14) * 0.07);
    else if (j.def.id === 'vide' && b.behindShield(j)) this.bossLabel.setText('Behind the shields').setColor('#dff4ff');
    else if (j.state === 'shaken') this.bossLabel.setText('He remembers').setColor('#ffe9a8').setScale(1 + Math.sin(t * 10) * 0.05);
    else if (j.def.id === 'vide' && j.phase >= 2) { const n = b.litHearths(); this.bossLabel.setText(n ? (n === b.hearths.length ? 'He is thawing!' : 'The warmth hurts') : 'Too cold to hurt').setColor(n ? '#ffe0a0' : '#cfe4ff'); }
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
    for (const e of b.enemies) if (!e.def.boss && !e.fleeing && !e.calm && (e.def.cls === 'armored' || e.def.folk || e.def.shield) && (e.hp < e.maxHp || e.def.folk)) bar(e.x, sy(e.y) - (e.def.folk || e.def.id === 'machine' ? 118 : 74), e.def.folk ? 54 : 34, e.hp / e.maxHp, e.def.folk ? 0xe8a05a : 0xe0603a);
    for (const u of b.units) if (u.kind !== 'bee' && u.kind !== 'fox' && u.downT <= 0 && u.hp < u.maxHp) bar(u.x, sy(u.y) - (u.kind !== 'hedgehog' ? 52 : 30), 24, u.hp / u.maxHp, 0x7cc35a);
  }

  /** A defeated enemy drops everything and runs off the map. */
  private runner(enemy: string, x: number, gy: number, boss: boolean) {
    const s = sy(gy), dir = x < WORLD.cx ? -1 : 1;
    const img = this.add.image(x, s, enemy + '1').setOrigin(0.5, 0.96).setScale(ART_SCALE * (boss ? 1 : 1.25)).setFlipX(dir < 0).setDepth(s);
    this.tweens.add({ targets: img, x: x + dir * (boss ? 520 : 260), y: s - 30, alpha: 0, duration: boss ? 2200 : 900, ease: 'Quad.easeIn', onComplete: () => img.destroy() });
    this.tweens.add({ targets: img, angle: { from: -6, to: 6 }, duration: 120, yoyo: true, repeat: boss ? 9 : 4 });
  }

  /** A word across the Grove when something big happens. */
  shout(text: string, tint = 0xffe9a8, size = 46, hold = 900) {
    const o = this.add.text(360, size > 100 ? 600 : 470, text, { fontFamily: 'Georgia, serif', fontSize: size + 'px', fontStyle: 'bold', color: '#ffffff', stroke: size > 100 ? '#24365e' : '#3a2a1e', strokeThickness: size > 100 ? 22 : 9 }).setOrigin(0.5).setDepth(6900).setTint(tint).setAlpha(0).setScale(0.7);
    this.tweens.add({ targets: o, alpha: 1, scale: 1, duration: 180, ease: 'Back.easeOut' });
    this.tweens.add({ targets: o, alpha: 0, y: '-=40', delay: hold, duration: 400, onComplete: () => o.destroy() });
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
          if (ev.boss && b.mercy) { this.fx.dust.emitParticleAt(ev.x, sy(ev.y), 30); break; }
          this.fx.dust.emitParticleAt(ev.x, sy(ev.y), ev.boss ? 30 : 6);
          this.fx.stars.emitParticleAt(ev.x, sy(ev.y) - 24, ev.boss ? 30 : 3);
          if (ev.enemy === 'king') {
            // Nothing runs away. A small light flies up into the tree.
            const o = this.add.image(ev.x, sy(ev.y) - 50, 'glim').setScale(ART_SCALE).setDepth(5480);
            this.tweens.add({ targets: o, x: this.owl.x - 40, y: this.owl.y - 20, scale: ART_SCALE * 0.6, duration: 2400, ease: 'Sine.easeInOut', onComplete: () => this.time.delayedCall(3000, () => o.destroy()) });
            this.fx.steam.emitParticleAt(ev.x, sy(ev.y) - 60, 50); sfx.memory();
            break;
          }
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
        case 'putDown': {
          // The axe lies in the grass beside him for as long as he warms his hands.
          const axe = this.add.image(ev.x + 24, sy(ev.y) + 4, 'axe').setScale(ART_SCALE * 2.3).setAngle(78).setDepth(sy(ev.y) + 3);
          this.tweens.add({ targets: axe, alpha: 0, delay: b.cfg.asleep.halvar * 1000 - 300, duration: 300, onComplete: () => axe.destroy() }); break;
        }
        case 'song': {
          const ring = this.add.ellipse(ev.x, sy(ev.y), 40, 40 * PERSP).setStrokeStyle(3, 0xffc62a, 1).setDepth(5402);
          this.tweens.add({ targets: ring, scale: ev.r / 20, alpha: 0.15, duration: 1100, ease: 'Quad.out', onComplete: () => ring.destroy() });
          for (const o of [-34, 0, 34]) { const n = this.add.text(ev.x + o, sy(ev.y) - 36, o < 0 ? '♪' : '♫', { fontSize: '52px', color: '#ffe27a', stroke: '#33261f', strokeThickness: 8 }).setOrigin(0.5).setDepth(6400); this.tweens.add({ targets: n, y: n.y - 90, alpha: 0, duration: 2200, ease: 'Quad.in', onComplete: () => n.destroy() }); }
          sfx.folk(); break;
        }
        case 'fed': this.fx.stars.emitParticleAt(ev.x, sy(ev.y) - 16, 5); break;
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
        case 'loop': {
          // Daisy Chain: the whole circle lights up, and petals fly.
          const o = this.add.graphics().setDepth(5460), pts = ev.pts.map((q) => new Phaser.Math.Vector2(q.x, sy(q.y))), cx = pts.reduce((m, q) => m + q.x, 0) / pts.length, cy = pts.reduce((m, q) => m + q.y, 0) / pts.length;
          o.fillStyle(0xfff0a0, 0.75).fillPoints(pts, true); o.lineStyle(10, 0xffffff, 1).strokePoints(pts, true);
          this.tweens.add({ targets: o, alpha: 0, duration: 520, ease: 'Quad.easeIn', onComplete: () => o.destroy() });
          pts.forEach((q, i) => { if (i % 2 === 0) this.fx.stars.emitParticleAt(q.x, q.y, 2); });
          this.burst(cx, cy, 150, 0xffe07a); sfx.chain(); this.cameras.main.shake(140, 0.004);
          if (ev.n > 2) this.word(cx, cy - 20, `✾ ${ev.n}`, '#fff3b0');
          break;
        }
        case 'gather': sfx.memory(); this.word(ev.x, sy(ev.y) - 60, ev.kind === 'gold' ? 'Sunbeams' : 'Root Trap', '#fff3b0'); break;
        case 'countered': this.burst(ev.x, sy(ev.y), 120, 0xbfe4ff); this.fx.steam.emitParticleAt(ev.x, sy(ev.y), 30); this.shout('Frozen!', 0xcfe8ff); this.cameras.main.shake(220, 0.007); sfx.shatter(); break;
        case 'unitIced': this.burst(ev.x, sy(ev.y), 34, 0xbfe4ff); sfx.frost(); break;
        case 'hail': {
          const o = this.add.image(ev.x + 60, sy(ev.y) - 420, 'iceball').setScale(ART_SCALE * 3).setDepth(5490);
          this.tweens.add({ targets: o, x: ev.x, y: sy(ev.y), duration: 240, ease: 'Quad.easeIn', onComplete: () => { o.destroy(); this.burst(ev.x, sy(ev.y), 92, 0xcfe8ff); this.fx.steam.emitParticleAt(ev.x, sy(ev.y), 14); this.cameras.main.shake(110, 0.005); } });
          sfx.stone(); break;
        }
        case 'breath': this.burst(ev.x, sy(ev.y), ev.r, 0xbfe4ff); this.fx.steam.emitParticleAt(ev.x, sy(ev.y) - 30, 22); sfx.frost(); break;
        case 'stands': this.shout('It rises again', 0xd6ffb8); this.fx.leaves.emitParticleAt(WORLD.cx, BASE_Y - 160, 40); this.burst(WORLD.cx, BASE_Y, 230, 0xb6e88a); this.cameras.main.shake(420, 0.007); sfx.amber(); break;
        case 'winter': this.shout(WINTER_AMBER[ev.kind].name, 0xcfe8ff); this.cameras.main.flash(260, 205, 228, 255); sfx.shatter(); break;
        case 'heavy': this.word(ev.x, sy(ev.y) - 70, '+1 Log', '#ffe08a'); break;
        case 'pounce': this.fx.dust.emitParticleAt(ev.x, sy(ev.y), 12); this.fx.stars.emitParticleAt(ev.x, sy(ev.y) - 20, 6); this.burst(ev.x, sy(ev.y), 46, 0xffb060); sfx.pounce(); break;
        case 'roll': this.fx.dust.emitParticleAt(ev.x, sy(ev.y), 6); sfx.pounce(); break;
        case 'stone': this.fx.dust.emitParticleAt(ev.x, sy(ev.y), 30); this.burst(ev.x, sy(ev.y), ENGINE.reach, 0xe8c890); this.cameras.main.shake(160, 0.005); sfx.stone(); break;
        case 'honey': this.word(this.hive.x + (Math.random() - 0.5) * 20, this.hive.y + 10, '♥', '#ffd45a'); break;
        case 'iceTree': this.cameras.main.shake(260, 0.006); this.fx.steam.emitParticleAt(WORLD.cx, BASE_Y - 40, 26); this.shout('The tree is freezing!', 0xbfe4ff); sfx.frost(); break;
        case 'phase':
          if (ev.boss === 'vide') this.shout(ev.phase === 1 ? 'On your feet, men!' : 'Lights out!', 0xbfe4ff);
          if (ev.boss === 'king') { this.onKing?.(ev.phase === 1 ? 'phase1' : 'phase2'); if (b.boss) { this.fx.steam.emitParticleAt(b.boss.x, sy(b.boss.y) - 80, 40); this.fx.stars.emitParticleAt(b.boss.x, sy(b.boss.y) - 100, 40); } sfx.shatter(); this.cameras.main.flash(300, 220, 236, 255); }
          break;
        case 'memory': sfx.memory(); break;
        case 'memoryUp': this.burst(ev.x, sy(ev.y), 200, 0xffd46a); this.fx.stars.emitParticleAt(ev.x, sy(ev.y) - 20, 40); sfx.memory(); this.shout('A memory', 0xffe9a8); break;
        case 'melt': this.fx.steam.emitParticleAt(ev.x, sy(ev.y) - 16, ev.big ? 26 : 9); this.fx.dust.emitParticleAt(ev.x, sy(ev.y), ev.big ? 16 : 5); if (ev.big) this.burst(ev.x, sy(ev.y), 70, 0xffffff); sfx.pile(); break;
        case 'kingWinds': sfx.boss(); break;
        case 'still': this.burst(ev.x, sy(ev.y), ev.r, 0xbfe0ff); this.burst(ev.x, sy(ev.y), ev.r * 0.7, 0xffffff); this.snow.timeScale = 0; this.time.delayedCall(2300, () => { if (this.battle === b && !b.outcome) this.snow.timeScale = 1; }); sfx.stop(); break;
        case 'kingPulse': this.burst(ev.x, sy(ev.y), KING.pulseR * 1.3, 0x9cc8ff); this.fx.leaves.emitParticleAt(WORLD.cx, BASE_Y - 160, 2); sfx.frost(); break;
        case 'shown': this.burst(ev.x, sy(ev.y), 240, 0xffd46a); this.cameras.main.flash(260, 255, 240, 205); this.fx.stars.emitParticleAt(WORLD.cx, BASE_Y - 60, 30); sfx.memory(); break;
        case 'fire': this.cameras.main.flash(700, 255, 236, 180); sfx.midsummer(); this.dragging = false; this.onKing?.('fire'); break;
        case 'fireOut': this.fx.steam.emitParticleAt(ev.x, sy(ev.y), 70); this.burst(ev.x, sy(ev.y), 330, 0xffffff); this.shake = 1; sfx.stop(); this.onKing?.('fireOut'); break;
        case 'midsummer': this.cameras.main.flash(900, 255, 246, 205); this.cameras.main.shake(3200, 0.007); sfx.midsummer(); this.shout('Midsummer', 0xffd45a); this.onKing?.('midsummer'); break;
        case 'lastStrike': this.shout('It has stopped', 0xcfe4ff); this.snow.timeScale = 0.2; break;
        case 'unitHome': this.fx.dust.emitParticleAt(ev.x, sy(ev.y), 6); if (ev.kind !== 'sapling' && ev.kind !== 'engine') this.runner(ev.kind, ev.x, ev.y, false); sfx.unitDie(); break;
        case 'gathered': this.burst(ev.x, sy(ev.y), b.cfg.light.radius * 1.5, 0xffd23a); this.fx.stars.emitParticleAt(ev.x, sy(ev.y) - 10, 12); break;
        case 'woken': this.word(ev.x, sy(ev.y) - 40, 'Awake!', '#e8ffd0'); this.fx.leaves.emitParticleAt(ev.x, sy(ev.y), 14); break;
        case 'shardUp': this.word(ev.x, sy(ev.y) - 60, 'Mine!', '#ffd0c0'); sfx.evade(); break;
        case 'hearth': {
          const y = sy(ev.y);
          if (ev.what === 'out') { this.fx.steam.emitParticleAt(ev.x, y - 20, 24); sfx.snuff(); }
          else { this.burst(ev.x, y, ev.what === 'lit' ? 170 : 90, 0xffa040); this.fx.sparks.emitParticleAt(ev.x, y - 20, 20); sfx.kindle(); }
          break;
        }
        case 'villager':
          if (ev.what === 'warm') { this.word(ev.x, sy(ev.y) - 70, 'Thank you!', '#fff0b0'); this.fx.stars.emitParticleAt(ev.x, sy(ev.y) - 30, 12); sfx.warm(); }
          else { this.fx.dust.emitParticleAt(ev.x, sy(ev.y) - 10, 8); sfx.treeHit(false); }
          break;
        case 'ball': this.fx.steam.emitParticleAt(ev.x, sy(ev.y) - 20, 6); sfx.ball(); break;
        case 'shieldMelt': this.fx.steam.emitParticleAt(ev.x, sy(ev.y) - 30, 18); this.burst(ev.x, sy(ev.y), 80, 0xbfe8ff); sfx.shatter(); break;
        case 'fallen': this.fx.dust.emitParticleAt(ev.x, sy(ev.y), 5); break;
        case 'freed': this.fx.stars.emitParticleAt(ev.x, sy(ev.y) - 10, 8); this.fx.steam.emitParticleAt(ev.x, sy(ev.y) - 10, 6); sfx.thaw(); break;
        case 'videWinds': sfx.boss(); break;
        case 'raise': this.burst(ev.x, sy(ev.y), 520, 0x9fd8ff); this.cameras.main.shake(260, 0.005); sfx.frost(); break;
        case 'snuffAll': this.burst(ev.x, sy(ev.y), 700, 0x9fd8ff); this.burst(ev.x, sy(ev.y), 400, 0xffffff); this.cameras.main.shake(400, 0.009); sfx.snuff(); this.shout('Lights out!', 0xbfe4ff); break;
        case 'gift':
          if (ev.id === 'night') { this.cameras.main.flash(500, 190, 215, 255); this.snow.timeScale = 0; this.stoppedT = 3.5; sfx.stop(); this.shout('One More Night', 0xbfdcff); }
          else if (ev.id === 'spells') { this.word(ev.x, sy(ev.y) - 60, 'Not gone', '#d4ecff'); sfx.stop(); }
          else this.fx.steam.emitParticleAt(ev.x, sy(ev.y) - 10, 8);
          break;
        case 'unitUp': this.fx.steam.emitParticleAt(ev.x, sy(ev.y) - 10, 10); sfx.frost(); break;
        case 'owlScreech': this.cameras.main.flash(250, 255, 250, 225); this.burst(this.owl.x, this.owl.y, 700, 0xfff0c0); sfx.hoot(); this.shout('HOOO!', 0xffe9a8); break;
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
        case 'mercy':
          if (ev.what === 'done' && ev.kind === 'thaw') { this.burst(ev.x, sy(ev.y) - 60, 190, 0xbfe4ff); this.fx.stars.emitParticleAt(ev.x, sy(ev.y) - 60, 26); this.cameras.main.flash(500, 255, 236, 190); sfx.shatter(); }
          if (ev.what === 'done' && ev.kind !== 'thaw') { this.fx.sparkle.explode(20); sfx.chord(4); }
          if (ev.what === 'step') { if (ev.kind === 'roll') { this.word(ev.x, sy(ev.y) - 70, 'Here!', '#fff1c0'); this.burst(ev.x, sy(ev.y), 90, 0xffe9a8); } sfx.chord(ev.n); }
          this.onMercy?.(ev.kind, ev.what, ev.n);
          break;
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
