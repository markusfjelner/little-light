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
import {
  applyRound, compileConfig, currentChapter, currentQuest, level, loadProfile, markSeen, newProfile, resetProfile, saveProfile, seen, travel,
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

const ui = new UI(() => profile, {
  inBattle: () => !!scene.battle && !scene.battle.outcome,
  begin,
  newGame: () => { resetProfile(); clearLog(); profile = newProfile(); setSound(true); begin(); },
  start: startRound,
  resume: () => (scene.paused = false),
  retreat: () => scene.battle?.retreat(),
  toggleSound: () => { profile.sound = !profile.sound; setSound(profile.sound); saveProfile(profile); },
  onSkill: () => scene.setLook(groveLook()),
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
  if (profile.rounds === 0) { ui.clear(); ui.owl(STORY.intro, startRound); } // round 1 starts straight away
  else toGrove();
}

function toGrove() {
  scene.showGrove(groveLook());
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
  if (!kind) ui.say('Your pockets are full of amber. The moss gives you rings instead.');
  else if (isNew && !profile.amberKnown.length) ui.say(STORY.amberFirst);
  else if (isNew) ui.say(`${STORY.amberNew} ${AMBER[kind].text}`);
  else ui.say(`${AMBER[kind].name} amber!`);
};

scene.onEnd = (b) => {
  const sum = applyRound(profile, b.stats, b.outcome === 'win', b.amber);
  scene.setCamp(campLevel(profile.logsAway));
  logRound(profile, sum, b.boss ? b.boss.phase : null, profile.bought);
  profile.bought = [];
  // What Uggla needs to say. If it is only small talk, "Again" can skip it.
  const important: string[] = [];
  if (sum.chapterWon) important.push(...(STORY.win[profile.chapter] ?? []));
  else if (profile.rounds === 1) important.push(...STORY.afterFirst);
  if (sum.questDone?.owlDone) important.push(sum.questDone.owlDone);
  if (sum.campGrew) important.push(STORY.campGrew[campLevel(profile.logsAway)] ?? '');
  if (sum.banked && !seen(profile, 'banked')) {
    markSeen(profile, 'banked');
    important.push('You did not use all your amber. I put it by the roots for the tree. Gather enough, and the tree can grow something new: look for the buds marked ◆.');
  }
  const next = currentQuest(profile);
  if (next && !seen(profile, 'give:' + next.id)) { markSeen(profile, 'give:' + next.id); important.push(next.owlGive); }
  saveProfile(profile);
  const talk = important.length ? important : [sum.newBest ? pick(STORY.better) : pick(STORY.loss)];
  ui.results(sum, important.length === 0, () => {
    scene.showGrove(groveLook(), false); // the stump stays while Uggla talks
    ui.grove();
    ui.owl(talk, () => { scene.regrowTree(); ui.grove(); });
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
  scene.setCamp(campLevel(profile.logsAway));
  scene.showGrove(groveLook());
  ui.title(profile.rounds > 0);
});

// Handle for automated browser tests (tools/*.mjs).
(window as unknown as { __game: unknown }).__game = { scene, ui, get profile() { return profile; } };
