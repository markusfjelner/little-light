import Phaser from 'phaser';
import './ui/style.css';
import { GameScene } from './render/GameScene';
import { UI } from './ui/ui';
import { Battle } from './sim/battle';
import { setSound, unlockAudio } from './render/sfx';
import { STORY } from './data/story';
import { AMBER } from './data/quests';
import { logRound, clearLog } from './meta/playlog';
import { campLevel } from './data/ironworks';
import { AUTUMN_ENDING, GROVE_ENDING, dealById, type AutumnEnding, type GroveEnding } from './data/deals';
import { activeSlot, autostartNext, setActiveSlot, snapshots, takeAutostart, takeSnapshot, writeSlot } from './meta/slots';
import {
  answerDeal, applyRound, barrowLevel, chooseAutumnEnding, chooseGroveEnding, dueDeal, compileConfig, currentChapter, currentQuest, level, loadProfile, markSeen, newProfile, resetProfile, saveProfile, seen, travel,
  type Profile,
} from './meta/profile';

let profile: Profile = loadProfile();
setSound(profile.sound);

const scene = new GameScene();
new Phaser.Game({
  type: Phaser.AUTO, parent: 'game', width: 720, height: 1280, backgroundColor: '#2f5a3f',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  render: { antialias: true }, input: { activePointers: 3 }, scene: [scene],
});

const pick = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const groveLook = () => ({ burrow: level(profile, 'burrow') > 0, hive: level(profile, 'hive') > 0 });
/** The Grove as your choices have left it: the camp, and iron on the tree. */
function showMarks() {
  scene.setCamp(campLevel(profile.logsAway), profile.campGone);
  scene.setMarks({
    band: level(profile, 'ironBand'), tap: level(profile, 'tap'), spikes: level(profile, 'spikes'),
    pale: level(profile, 'risenFriends') > 0, barrows: profile.endings.autumn === 'turn' ? 0 : barrowLevel(profile.amberAway),
  });
}

/** On the Tree screen: if a Faction's Voice has a Deal for you, it comes now. */
function offerDeal() {
  const d = dueDeal(profile);
  if (!d) return;
  ui.deal(d, (yes) => {
    answerDeal(profile, d.id, yes);
    saveProfile(profile);
    showMarks();
    ui.grove();
    ui.owl([yes ? dealById(d.id).yes : dealById(d.id).no], () => ui.grove());
  });
}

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
  showBuds: (v) => scene.setBuds(v),
  focus: (y) => scene.focusGrove(y),
  travel: (id) => {
    const first = travel(profile, id);
    saveProfile(profile);
    scene.setChapter(currentChapter(profile));
    toGrove();
    const lines = first ? [...(STORY.arrive[id] ?? [])] : [];
    const q = currentQuest(profile);
    if (q && !seen(profile, 'give:' + q.id)) { markSeen(profile, 'give:' + q.id); lines.push(q.owlGive); }
    saveProfile(profile);
    if (lines.length) ui.owl(lines, () => ui.grove());
  },
});
ui.pausedHook = (on) => (scene.paused = on);

function begin() {
  unlockAudio();
  // The Grove as this profile has it: its Chapter's look, the camp, iron on the tree (a new game starts in Late Summer).
  scene.setChapter(currentChapter(profile));
  showMarks();
  if (profile.rounds === 0) { ui.clear(); ui.owl(STORY.intro, startRound); } // round 1 starts straight away
  else { toGrove(); offerDeal(); }
}

function toGrove() {
  scene.showGrove(groveLook());
  showMarks();
  ui.grove();
}

function startRound() {
  unlockAudio();
  const b = new Battle(currentChapter(profile), compileConfig(profile), { digsSoFar: profile.digsTotal, amberKnown: profile.amberKnown });
  profile.amber = []; // carried into the battle; what is left comes back afterwards
  saveProfile(profile);
  scene.startBattle(b);
  ui.hud();
}

scene.onHud = (b) => ui.updateHud(b);
scene.onBud = (id) => ui.select(id);
scene.onFirst = (enemy) => {
  const line = STORY.first[enemy];
  if (line && !seen(profile, 'first:' + enemy)) { markSeen(profile, 'first:' + enemy); ui.say(line); }
};
scene.onBoss = (k) => {
  const boss = currentChapter(profile).boss;
  ui.say(k === 'spawn' ? STORY.bossArrives[boss] : k === 'call' ? STORY.bossCalls[boss] : k === 'stagger' ? STORY.bossStagger[boss] : 'Beaten! Hoo-hoo!');
};
scene.onDig = (kind, isNew) => {
  if (!kind) ui.say('Your amber slots are full: rings instead.');
  else if (isNew && !profile.amberKnown.length) ui.say(STORY.amberFirst);
  else if (isNew) ui.say(`${STORY.amberNew} ${AMBER[kind].name}!`);
  else ui.say(`${AMBER[kind].name} amber!`);
};

scene.onEnd = (b) => {
  const sum = applyRound(profile, b.stats, b.outcome === 'win', b.amber);
  showMarks();
  logRound(profile, sum, b.boss ? b.boss.phase : null, profile.bought);
  profile.bought = [];
  saveProfile(profile);
  takeSnapshot({ slot: activeSlot(), round: profile.rounds, chapter: profile.chapter, time: Math.round(b.stats.time), won: sum.won, data: JSON.stringify(profile) });
  // What Uggla needs to say. If it is only small talk, "Again" can skip it.
  const important: string[] = [];
  // A Chapter ends on a choice the first time its Boss is beaten; Uggla's win lines follow it.
  // (Also on a save from before v8 that had already won Chapter I: the choice comes the next time the Jarl falls.)
  const ending = sum.won && (profile.chapter === 'grove' || profile.chapter === 'autumn') && !profile.endings[profile.chapter];
  if (sum.chapterWon && !ending) important.push(...(STORY.win[profile.chapter] ?? []));
  else if (profile.rounds === 1) important.push(...STORY.afterFirst);
  if (sum.questDone?.owlDone) important.push(sum.questDone.owlDone);
  // A new kind of Amber is explained after the Round, when there is time to read (not the first: Uggla's task does that).
  for (const k of sum.newAmber) if (k !== 'gold') important.push(STORY.amberLearn(AMBER[k].name, AMBER[k].text.replace(/^[A-Z][a-z]+ amber[^:]*: /, '')));
  for (const l of sum.logs) if (l.page) important.push(l.page);
  if (sum.barrowsWoke) important.push(STORY.barrowsWoke[barrowLevel(profile.amberAway)] ?? '');
  if (sum.campGrew) important.push(STORY.campGrew[campLevel(profile.logsAway)] ?? '');
  if (sum.banked && !seen(profile, 'banked')) {
    markSeen(profile, 'banked');
    important.push('You did not use all your amber. I put it by the roots for the tree. Gather enough, and the tree can grow something new: look for the buds marked ◆.');
  }
  const next = currentQuest(profile);
  if (next && !seen(profile, 'give:' + next.id)) { markSeen(profile, 'give:' + next.id); important.push(next.owlGive); }
  saveProfile(profile);
  const talk = important.length ? important : [sum.newBest ? pick(STORY.better) : pick(STORY.loss)];
  ui.results(sum, important.length === 0 && !ending, () => {
    scene.showGrove(groveLook(), false); // the stump stays while Uggla talks
    ui.grove();
    if (ending) {
      const done = (lines: string[]) => { saveProfile(profile); showMarks(); ui.owl([...lines, ...important], () => { scene.regrowTree(); ui.grove(); offerDeal(); }); };
      if (profile.chapter === 'grove') {
        ui.owl(GROVE_ENDING.intro, () => ui.chapterEnding({
          kicker: 'The end of Late Summer', title: 'What becomes of the camp?', options: GROVE_ENDING.options,
          voices: [{ art: 'ironJarl0', scale: 0.9, line: GROVE_ENDING.jarl }, { art: 'forgemaster', scale: 1.6, line: GROVE_ENDING.forge }],
        }, (id) => { chooseGroveEnding(profile, id as GroveEnding); done([GROVE_ENDING.after[id as GroveEnding], ...(STORY.win.grove ?? []).slice(1)]); }));
      } else {
        ui.owl(AUTUMN_ENDING.intro, () => ui.chapterEnding({
          kicker: 'The end of Autumn', title: 'What becomes of the Queen?', options: AUTUMN_ENDING.options,
          voices: [{ art: 'barrowQueen0', scale: 0.9, line: AUTUMN_ENDING.queen }, { art: 'wakeful', scale: 1.6, line: AUTUMN_ENDING.wakeful }],
        }, (id) => { chooseAutumnEnding(profile, id as AutumnEnding); done([AUTUMN_ENDING.after[id as AutumnEnding], ...AUTUMN_ENDING.next]); }));
      }
      return;
    }
    ui.owl(talk, () => { scene.regrowTree(); ui.grove(); offerDeal(); });
  }, startRound);
};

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
