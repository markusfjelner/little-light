import Phaser from 'phaser';
import './ui/style.css';
import { GameScene } from './render/GameScene';
import { UI } from './ui/ui';
import { Battle } from './sim/battle';
import { setSound, unlockAudio } from './render/sfx';
import { STORY } from './data/story';
import {
  applyRound, compileConfig, currentChapter, currentQuest, level, loadProfile, markSeen, newProfile, resetProfile, saveProfile, seen,
  type Profile,
} from './meta/profile';

let profile: Profile = loadProfile();
setSound(profile.sound);

const scene = new GameScene();
new Phaser.Game({
  type: Phaser.AUTO, parent: 'game', width: 720, height: 1280, backgroundColor: '#2f5a3f',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  render: { antialias: true }, scene: [scene],
});

const pick = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)];

const ui = new UI(() => profile, {
  begin,
  newGame: () => { resetProfile(); profile = newProfile(); setSound(true); ui.buys = {}; begin(); },
  start: startRound,
  resume: () => (scene.paused = false),
  retreat: () => scene.battle?.retreat(),
  toggleSound: () => { profile.sound = !profile.sound; setSound(profile.sound); saveProfile(profile); },
  onSkill: () => scene.showGrove(level(profile, 'burrow') > 0),
});
ui.pausedHook = (on) => (scene.paused = on);

function begin() {
  unlockAudio();
  if (profile.rounds === 0) {
    ui.clear();
    ui.owl(STORY.intro, startRound); // the first round starts straight away: just you and the light
  } else toGrove();
}

function toGrove() {
  scene.showGrove(level(profile, 'burrow') > 0);
  ui.grove();
}

function startRound() {
  unlockAudio();
  const buys = ui.validBuys();
  const cfg = compileConfig(profile, buys);
  ui.buys = { ...buys }; // same supplies pre-selected next time
  profile.offerings = 0; // spent or spoiled
  saveProfile(profile);
  scene.startBattle(new Battle(currentChapter(profile), cfg, Date.now()));
  ui.hud();
}

scene.onHud = (b) => ui.updateHud(b);
scene.onFirst = (enemy) => {
  const line = enemy === 'hound' ? STORY.houndsFirst : enemy === 'foreman' ? STORY.foremanFirst : '';
  if (line && !seen(profile, 'first:' + enemy)) { markSeen(profile, 'first:' + enemy); ui.say(line); }
};
scene.onBoss = (k) => ui.say(k === 'spawn' ? STORY.jarlArrives : 'He runs! Hoo-hoo!');
scene.onDig = () => ui.say('You found something! Look closer after the round.');

scene.onEnd = (b) => {
  const sum = applyRound(profile, b.stats, b.outcome === 'win');
  saveProfile(profile);
  ui.results(sum, () => {
    const lines: string[] = [];
    if (sum.won) lines.push(...STORY.win);
    else if (profile.rounds === 1) lines.push(...STORY.afterFirst);
    else lines.push(sum.newBest ? pick(STORY.better) : pick(STORY.loss));
    if (sum.questDone?.owlDone) lines.push(sum.questDone.owlDone);
    const next = currentQuest(profile);
    if (next && !seen(profile, 'give:' + next.id)) { markSeen(profile, 'give:' + next.id); lines.push(next.owlGive); }
    saveProfile(profile);
    scene.showGrove(level(profile, 'burrow') > 0, false); // the stump stays while Uggla talks
    ui.grove();
    ui.owl(lines, () => { scene.regrowTree(); ui.grove(); });
  });
};

document.addEventListener('visibilitychange', () => {
  if (document.hidden && scene.battle && !scene.battle.outcome) ui.pauseMenu();
});
window.addEventListener('pointerdown', unlockAudio, { once: true });

scene.whenReady().then(() => {
  scene.showGrove(level(profile, 'burrow') > 0);
  ui.title(profile.rounds > 0);
});

// Handle for automated browser tests (tools/*.mjs).
(window as unknown as { __game: unknown }).__game = { scene, ui, get profile() { return profile; } };
