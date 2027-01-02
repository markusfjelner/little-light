import Phaser from 'phaser';
import './ui/style.css';
import * as tell from './story/script';
import { WAKING, afterRound, arrive, comeBack, evening, givenBack, handLines, type Beat, type Effect, type Script } from './story/script';
import { FROM_THE_CAMP, bossRemark, digRemark, firstTime, folkRemark, untried, type Remark } from './story/remarks';
import { GameScene } from './render/GameScene';
import { UI, type Said } from './ui/ui';
import { Battle } from './sim/battle';
import { setSound, sfx, unlockAudio } from './render/sfx';
import { STORY } from './data/story';
import { logRound, clearLog } from './meta/playlog';
import { campLevel } from './data/ironworks';
import { folkById } from './data/deals';
import { WINTER, type Line } from './data/winter';
import { NIGHT, OWLET } from './data/midwinter';
import { CALLS, FIRE, LAMPS, fireSize } from './data/talks';
import { coldness, keptBy, lampsHome, ledHere, type Temper } from './meta/temper';
import { activeSlot, autostartNext, setActiveSlot, snapshots, takeAutostart, takeSnapshot, writeSlot } from './meta/slots';
import {
  goBack, devMidwinter, ended, applyRound, deed, devWinter, winterRounds, winterWon, compileConfig, currentChapter, devAutumn, giveBack, greyness, level, loadProfile, markSeen, newProfile, resetProfile, saveProfile, seen, travel,
  type Profile } from './meta/profile';
import type { EndingId, FolkId } from './data/types';

let profile: Profile = loadProfile();
setSound(profile.sound);

const scene = new GameScene();
new Phaser.Game({
  type: Phaser.AUTO, parent: 'game', width: 720, height: 1280, backgroundColor: '#2f5a3f',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  render: { antialias: true }, input: { activePointers: 3, windowEvents: false }, scene: [scene],
});

let lastPick: unknown;
/** One at random, but not the same one twice in a row. */
const pick = <T>(a: T[]): T => { const b = a.filter((x) => x !== lastPick), x = (b.length ? b : a)[Math.floor(Math.random() * (b.length || a.length))]; lastPick = x; return x; };
/** Spring came, and you stayed: there is a very small owl in the tree. */
const owlet = () => profile.chapter !== 'midwinter' && profile.stance === 'stand' && profile.endings[profile.endings.length - 1] === 'spring';
const groveLook = () => ({ burrow: level(profile, 'burrow') > 0, hive: profile.road !== 'iron' && (level(profile, 'hive') > 0 || profile.rounds >= 3) });
/** The Grove as your choices have left it: the camp, iron on the tree, doors closed in the hill, a greyer Uggla. */
function showMarks() {
  const iron = profile.road === 'iron';
  scene.setCamp(profile.chapter === 'grove' ? campLevel(profile.logsAway) : iron ? 3 : 0);
  scene.setMarks({
    falls: owlet() ? 0 : deed(profile, 'falls'),
    band: iron ? level(profile, 'ironBand') : 0, camp: iron ? level(profile, 'rebelcamp') : 0, fire: profile.chaptersWon.includes('autumn'), fed: profile.fire === 'fed', asleep: winterWon(profile) && profile.stance !== 'turned', owlet: owlet(),
    dark: profile.fire === 'refused' ? Math.min(4, 1 + Math.floor((winterRounds(profile) - profile.fireRound) / 2)) : profile.fire === 'fed' ? 0 : 1, grey: greyness(profile), frost: profile.frostUses + 4 * profile.gifts.length,
    rest: (Object.keys(profile.folk) as FolkId[]).filter((id) => profile.folk[id] === 'rest'), empty: profile.chaptersWon.includes('autumn'),
  });
}

// ── Scenes on the Tree screen ──
// What is said, when, and what it changes is decided in src/story/script.ts. Here it is only performed.
const say = (lines: Said[]) => new Promise<void>((r) => { if (!lines.length) r(); else ui.owl(owlet() ? [{ who: 'Somebody small', art: 'owlet', text: pick(OWLET) }] : lines, r); });
/** A remark during a Round. */
const remark = ([art, text]: Remark) => { if (owlet()) { if (!art) ui.say(pick(OWLET), 'owlet'); return; } ui.say(!art && profile.chapter === 'earlyWinter' && profile.fire === 'fed' && Math.random() < 0.35 ? pick(WINTER.sleepy) + text : text, art); };
const refresh = () => { saveProfile(profile); showMarks(); scene.setLook(groveLook()); ui.grove(); };
const EFFECTS: Record<Effect, () => void> = {
  refresh, grove: () => ui.grove(), showGrove: () => scene.showGrove(groveLook()), marks: showMarks, puff: () => scene.puff(), regrow: () => scene.regrowTree(), mother: () => scene.motherComes(),
  stopSnow: () => scene.stopSnow(true), startSnow: () => scene.stopSnow(false), memorySound: () => sfx.memory(), beesLeave: () => scene.dropBees(true), beesStay: () => scene.dropBees(false),
};
async function beat(b: Beat): Promise<string> {
  switch (b.t) {
    case 'say': await say(b.lines); return '';
    case 'oneOf': await say([pick(b.lines)]); return '';
    case 'do': EFFECTS[b.what](); return '';
    case 'choice': return new Promise((r) => ui.choice({ ...b.card, svg: b.card.blue ? BLUE_SVG : undefined }, r));
    case 'pact': return new Promise((r) => ui.pact(r));
    case 'ask': return String(await new Promise<number>((r) => ui.ask(b.ask, b.replies, r)));
    case 'hand': return hand(b.temper);
    case 'goodbye': return letGo(b);
    case 'ending': await new Promise<void>((r) => ui.ending(b.id, b.lines, r)); return '';
    case 'scene': return '';
  }
}
/** The story is saved before every beat, so it goes on from here if you close the game. */
async function perform(s: Script<unknown>) {
  for (let r = s.next(''); !r.done;) { saveProfile(profile); r = s.next(await beat(r.value)); }
  saveProfile(profile);
}
const scenes = () => perform(evening(profile));

/** He holds out his hand. How hard it pulls is everything you have done so far. */
function hand(was: Temper) {
  const kept = keptBy(profile), lines = handLines(was), met = new Set<string>();
  let i = 0, next = 0.2, calls = 0, until = 0;
  const show = (l: Line, t: number) => { ui.caption(l); until = t + 1.9 + (typeof l === 'string' ? l : l.text).split(' ').length * 0.3; };
  ui.clear();
  return new Promise<'home' | 'hand'>((done) => scene.reach({
    pull: coldness(profile), pale: Math.min(1, profile.gifts.length / 3), lamps: lampsHome(profile),
    tick: ({ t, held, home, lamp }) => {
      if (i > 0 && t > until - 1.5 && lamp && !met.has(lamp)) { met.add(lamp); show({ who: folkById(lamp as FolkId).name, art: lamp + '0', text: LAMPS[lamp] }, t); next = until; return; }
      // The closer you get to her, the more of them he has calling you.
      if (held && calls < kept.length && home > 0.12 + calls * 0.2 && t > until - 1) { const id = kept[calls++]; show({ who: folkById(id).name, art: id + '0', text: CALLS[id] }, t); next = until + 0.5; return; }
      if (i < lines.length && t > next) { show(lines[i++], t); next = until + 0.4; } else if (until && t > until) { ui.caption(null); until = 0; }
    },
    done: (side) => { ui.caption(null); done(side); },
  }));
}

/** The last fight is won. What is left is not a fight. */
async function finale() { ui.clear(); await perform(tell.finale(profile)); showEnded(); }

/** You put your light beside his, and it stays there. Uggla talks, and in the end she asks you to go. */
function letGo(b: Extract<Beat, { t: 'goodbye' }>) {
  let lines = b.before, asking = false, said = '', free = Infinity;
  let i = -1, t = 0, away = 0, shown: Line | null = null, near = false, extra = 0, last = 0;
  const put = (l: Line | null, hint = false) => { if (l !== shown) { shown = l; ui.caption(l, hint, !!l && !hint); } };
  const hint: Line = { who: '', art: '', text: NIGHT.hold }, go: Line = { who: '', art: '', text: NIGHT.away }, notYet: Line = NIGHT.notYet;
  put(hint, true);
  // A tap anywhere on the screen, also on the bubble and below the picture. Moving the light is not a tap.
  let from: { x: number; y: number; at: number } | null = null;
  const down = (e: PointerEvent) => { from = { x: e.clientX, y: e.clientY, at: performance.now() }; };
  const up = (e: PointerEvent) => { if (from && Math.hypot(e.clientX - from.x, e.clientY - from.y) < 14 && performance.now() - from.at < 500) next(); from = null; };
  const next = () => {
    // When she has said everything, nothing more happens for as long as you stay. She does not mind.
    const at = performance.now(); if (!near || i < 0 || asking || at - last < 250) return;
    last = at;
    // Once, she asks you. What you say goes in here, and then she goes on.
    if (i + 1 === lines.length && !said) {
      asking = true; put(null);
      ui.ask(b.ask, b.replies.map((r) => r.say), (k) => { said = String(k); const then = b.replies[k].then; free = lines.length + then.length + b.free; lines = [...lines, ...then, ...b.after]; asking = false; last = performance.now(); put(lines[++i]); sfx.chord(i); });
      return;
    }
    if (++i < lines.length) { put(lines[i]); sfx.chord(i); }
    else { i = lines.length; if (shown === go) put(NIGHT.waiting[extra++ % NIGHT.waiting.length]); else put(go, true); }
  };
  window.addEventListener('pointerdown', down, true); window.addEventListener('pointerup', up, true);
  const finish = (done: (said: string) => void) => () => { window.removeEventListener('pointerdown', down, true); window.removeEventListener('pointerup', up, true); done(said); };
  return new Promise<string>((done) => scene.goodbye((now, dt) => {
    near = now;
    if (asking) return;
    if (near) {
      if (away) { away = 0; if (i >= 0) put(i < lines.length ? lines[i] : go, i >= lines.length); }
      if (i < 0 && (t += dt) > 1.4) { i = 0; scene.wake(true); sfx.hoot(); put(lines[0]); }
      return;
    }
    away += dt;
    if (i >= free) {
      if (away > 0.9) { ui.caption(NIGHT.let); setTimeout(() => ui.caption(null), 3200); sfx.win(); scene.letGo(finish(done)); }
    } else if (away > 0.5) { t = 0; if (away > 3 || i < 0) put(hint, true); else put(notYet); }
  }));
}

/** Where this story stands, once an Ending has been told. */
function showEnded() {
  const again = (to: 'hand' | 'fight') => { goBack(profile, to); saveProfile(profile); ui.clear(); scene.setChapter(currentChapter(profile)); toGrove(); if (to === 'hand') void scenes(); };
  const id = profile.endings[profile.endings.length - 1];
  ui.ended(id, profile.endings.length, { rounds: profile.rounds, falls: deed(profile, 'falls'), led: ledHere(profile, id) }, {
    back: () => again('hand'), fight: profile.stance === 'stand' ? () => again('fight') : undefined,
    stay: id === 'spring' ? () => { profile.chapter = 'grove'; saveProfile(profile); ui.clear(); scene.setChapter(currentChapter(profile)); toGrove(); void say(['Hoo?']); } : undefined,
    title: () => { ui.clear(); ui.title(); },
  });
}

const BLUE_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="84" height="84"><circle cx="40" cy="42" r="30" fill="#bfe8ff" opacity="0.45"/><path d="M40 12 L64 32 L55 64 L25 64 L16 32 Z" fill="#7fc8ff" stroke="#3a2a1e" stroke-width="2.4" stroke-linejoin="round"/><path d="M40 12 V64 M16 32 H64" stroke="#4a9ad8" stroke-width="2"/><circle cx="31" cy="28" r="5" fill="#f0fbff"/></svg>';

const ui = new UI(() => profile, {
  inBattle: () => !!scene.battle && !scene.battle.outcome,
  pickSlot: (id) => {
    if (id === activeSlot()) { begin(); return; }
    setActiveSlot(id); autostartNext(); location.reload();
  },
  devSpeed: () => scene.speed,
  dev: (action, arg) => {
    const b = scene.battle;
    if (action === 'boss' && b && !b.boss) b.time = Math.max(b.time, currentChapter(profile).bossAt - 1);
    if (action === 'autumn') { writeSlot('test', JSON.stringify(devAutumn(arg as 'iron'))); setActiveSlot('test'); autostartNext(); location.reload(); }
    if (action === 'winter') { const [road, folk] = (arg ?? '').split(' '); writeSlot('test', JSON.stringify(devWinter(road as 'iron', folk as 'rest'))); setActiveSlot('test'); autostartNext(); location.reload(); }
    if (action === 'mid') { const [road, folk, fire, stance, fin] = (arg ?? '').split(' '); const p = devMidwinter(road as 'iron', folk as 'rest', fire as 'fed', stance as 'stand'); if (fin) { p.finale = fin as EndingId; p.chaptersWon.push('midwinter'); } writeSlot('test', JSON.stringify(p)); setActiveSlot('test'); autostartNext(); location.reload(); }
    if (action === 'speed') scene.speed = scene.speed === 1 ? 2 : 1;
    if (action === 'rings') { profile.rings += 500; saveProfile(profile); if (!b) ui.grove(); }
    if (action === 'amber') { profile.amberBank += 5; saveProfile(profile); if (!b) ui.grove(); }
    if (action === 'export') navigator.clipboard?.writeText(JSON.stringify(profile)).catch(() => prompt('Copy this save:', JSON.stringify(profile)));
    if (action === 'import' && arg) {
      try { JSON.parse(arg); } catch { alert('That does not look like a save.'); return; }
      writeSlot('test', arg); setActiveSlot('test'); autostartNext(); location.reload();
    }
    if (action === 'snapshot' && arg !== undefined) {
      const sn = snapshots()[Number(arg)];
      if (!sn) return;
      writeSlot('test', sn.data); setActiveSlot('test'); autostartNext(); location.reload();
    }
  },
  begin,
  newGame: () => { resetProfile(); clearLog(); profile = newProfile(); setSound(true); begin(); },
  start: startRound,
  resume: () => (scene.paused = false),
  retreat: () => scene.battle?.retreat(),
  toggleSound: () => { profile.sound = !profile.sound; setSound(profile.sound); saveProfile(profile); },
  onSkill: () => { scene.setLook(groveLook()); showMarks(); },
  cast: (i) => scene.battle?.castAmber(i),
  onGrow: (id) => { if (id === 'oncemore' && profile.chapter !== 'midwinter') ui.say(STORY.onceMore[Math.min(level(profile, id), STORY.onceMore.length) - 1]); },
  onCut: () => { ui.say(profile.cuts === 1 ? STORY.cutFirst : pick(STORY.cutAgain), profile.chapter === 'midwinter' ? 'tova0' : ''); },
  castLasting: (id) => scene.battle?.castLasting(id),
  giveBack: (id) => {
    giveBack(profile, id);
    refresh(); scene.puff();
    void perform(givenBack(id));
  },
  growth: (b) => scene.setGrowth(b), look: (at) => scene.leanIn(at), onScreen: (at) => scene.onScreen(at),
  travel: (id) => {
    const first = travel(profile, id);
    saveProfile(profile);
    scene.setChapter(currentChapter(profile));
    toGrove();
    void (async () => { if (ended(profile)) { showEnded(); return; } await perform(first ? arrive(profile, id) : comeBack(profile)); ui.grove(); })();
  },
});
ui.pausedHook = (on) => (scene.paused = on);

function begin() {
  unlockAudio();
  // The Grove as this profile has it: its Chapter's look, the camp, iron on the tree (a new game starts in Late Summer).
  scene.setChapter(currentChapter(profile));
  showMarks();
  if (profile.rounds === 0) void firstWords(); // round 1 starts straight away
  else if (profile.finale) void finale(); // you closed the game in the middle of it
  else if (ended(profile)) { scene.showGrove(groveLook()); showEnded(); }
  else { toGrove(); void scenes(); }
}

/** The very first thing: she calls, and you put your finger on the light. The last thing in the story is to take it away. */
async function firstWords() {
  ui.clear();
  await new Promise<void>((r) => { let up = false; scene.waking(() => { up = true; r(); }); setTimeout(() => { if (!up) ui.caption(WAKING.call); }, 400); setTimeout(() => { if (!up) ui.caption({ who: '', art: '', text: WAKING.touch }, true); }, 3600); });
  ui.caption(null);
  await new Promise<void>((r) => ui.owl(WAKING.lines, r));
  scene.awake();
  startRound();
}

function toGrove() {
  scene.showGrove(groveLook());
  showMarks();
  ui.grove();
}

function startRound() {
  unlockAudio();
  const b = new Battle(currentChapter(profile), compileConfig(profile), { digsSoFar: profile.digsTotal, amberKnown: profile.amberKnown });
  saveProfile(profile);
  scene.startBattle(b);
  ui.hud();
  against = 0; lastSaid = 0;
  // A lasting Spell you have not tried: Uggla points at the button.
  const fresh = b.lasting.find((l) => !seen(profile, 'cast:' + l.id));
  if (fresh) setTimeout(() => { if (scene.battle === b && !b.outcome && !b.mercy) remark(untried(fresh.id)); }, 6000);
  if (profile.chapter === 'grove' && profile.rounds === 1) setTimeout(() => { if (scene.battle === b && !b.outcome && !b.mercy) remark(FROM_THE_CAMP); }, 5000);
}

scene.onHud = (b) => {
  ui.updateHud(b);
  if (b.cfg.stance === 'turned' && b.last === null && against < NIGHT.against.length && b.time > 3 && b.tree.hp / b.tree.max < NIGHT.against[against][0]) ui.say(NIGHT.against[against++][1]);
};
scene.onFirst = (what) => {
  // In Midwinter somebody else has to say it.
  const night = profile.chapter === 'midwinter', key = (night ? 'night:' : 'first:') + what, line = firstTime(what, night, profile.stance === 'turned');
  if (!line || seen(profile, key)) return;
  markSeen(profile, key);
  if (night) ui.say(line[1], line[0]); else remark(line);
};
scene.onFolk = (id, what) => { const l = folkRemark(id, what, seen(profile, (what === 'angry' ? 'angry:' : 'met:') + id), winterWon(profile)); if (l[0]) ui.say(l[1], l[0]); else remark(l); };
/** The Boss arrives, calls and staggers; and then you thaw him, walk her home, or find his men. */
const ofBoss = (what: string) => { const boss = currentChapter(profile).boss, l = bossRemark(boss, what); if (l) { if (boss === 'king' || l[0]) ui.say(l[1], l[0]); else remark(l); } };
scene.onBoss = ofBoss;
scene.onMercy = (_kind, what, n) => ofBoss(what === 'step' ? 'step' + n : what);
scene.onKing = (what) => {
  const b = scene.battle;
  if (what === 'fire' && b?.fire) {
    const F = FIRE[fireSize(b.fire.pull)];
    size = F; ui.say(F.lit[1], F.lit[0]); setTimeout(() => { if (scene.battle === b && b.fire) ui.say(F.then[1], F.then[0]); }, 3600);
  } else if (what === 'fireOut') ui.say(size.out[1], size.out[0]);
  else { const l = NIGHT.king[what]; if (l) ui.say(l[1], l[0]); }
};
let size = FIRE.small;
// On the road against the tree, Uggla talks to it. And then to you.
let against = 0, lastSaid = 0;
scene.onLast = () => {
  const b = scene.battle; if (!b || b.last === null) return;
  while (lastSaid < NIGHT.last.length && b.last >= NIGHT.last[lastSaid][0]) { const l = NIGHT.last[lastSaid++][1]; setTimeout(() => ui.say(l), lastSaid === 2 ? 4200 : 0); }
};
scene.onDig = (kind, isNew) => {
  const turned = scene.battle?.cfg.stance === 'turned', l = digRemark(kind, isNew, profile.amberKnown.length, turned);
  if (l) { if (turned) ui.say(l[1], l[0]); else remark(l); }
};

scene.onEnd = (b) => {
  const sum = applyRound(profile, b.stats, b.outcome === 'win', b.amber, b.outcome === 'still');
  showMarks();
  logRound(profile, sum, b.boss ? b.boss.phase : null, profile.bought);
  profile.bought = [];
  saveProfile(profile);
  takeSnapshot({ slot: activeSlot(), round: profile.rounds, chapter: profile.chapter, time: Math.round(b.stats.time), won: sum.won, data: JSON.stringify(profile) });
  if (profile.chapter === 'midwinter') { afterNight(sum, b.outcome === 'still'); return; }
  const talk = afterRound(profile, sum, b.stats);
  saveProfile(profile);
  ui.results(sum, talk.quiet, () => {
    scene.showGrove(groveLook(), false); // the stump stays while Uggla talks
    ui.grove();
    void (async () => { if (talk.beat) await beat(talk.beat); scene.regrowTree(); ui.grove(); await scenes(); })();
  }, startRound);
};

function afterNight(sum: ReturnType<typeof applyRound>, still: boolean) {
  if (sum.won) { void finale(); return; }
  const turned = profile.stance === 'turned';
  ui.results(sum, false, () => {
    scene.showGrove(groveLook(), still || turned);
    ui.grove();
    void (async () => { await perform(tell.afterNight(profile, sum.stats.memories, still)); if (!still && !turned) scene.regrowTree(); ui.grove(); await scenes(); })();
  }, startRound, still ? NIGHT.still : turned ? { title: 'Morning almost came', sub: 'The tree is still standing.' } : undefined);
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden && scene.battle && !scene.battle.outcome) ui.pauseMenu();
  if (!document.hidden) checkForUpdate();
});

/** Home-screen apps keep the old page. On start and whenever the game comes back into view,
 *  ask the site for its build id; if it is newer, offer to reload (with a cache-busting address). */
async function checkForUpdate() {
  if (__BUILD__.startsWith('dev') || location.protocol === 'file:') return;
  try {
    const r = await fetch(`version.json?t=${Date.now()}`, { cache: 'no-store' });
    const { build } = await r.json();
    if (build && build !== __BUILD__) ui.updateReady(() => location.replace(`${location.pathname}?v=${encodeURIComponent(build)}`));
  } catch { /* offline: play on */ }
}
checkForUpdate();
window.addEventListener('pointerdown', unlockAudio, { once: true });

scene.whenReady().then(() => {
  scene.setChapter(currentChapter(profile));
  scene.showGrove(groveLook());
  showMarks();
  if (takeAutostart()) begin();
  else ui.title();
});

// Handle for automated browser tests (tools/*.mjs).
(window as unknown as { __game: unknown }).__game = { scene, ui, get profile() { return profile; } };
