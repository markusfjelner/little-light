import Phaser from 'phaser';
import './ui/style.css';
import { GameScene } from './render/GameScene';
import { UI } from './ui/ui';
import { Battle } from './sim/battle';
import { setSound, unlockAudio } from './render/sfx';
import { DISCOVERIES, DISCOVERY_ORDER } from './data/quests';
import {
  applyRound, compileConfig, currentChapter, loadProfile, newProfile, resetProfile, saveProfile, type Profile,
} from './meta/profile';

let profile: Profile = loadProfile();
setSound(profile.sound);

const scene = new GameScene();
new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: 720,
  height: 1280,
  backgroundColor: '#0f1710',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  render: { antialias: true },
  scene: [scene],
});

const ui = new UI(() => profile, {
  start: startRound,
  newGame: () => { resetProfile(); profile = newProfile(); setSound(true); ui.buys = {}; showIntro(); },
  continueGame: () => (profile.seenIntro ? toVillage() : showIntro()),
  toVillage,
  resume: () => (scene.paused = false),
  retreat: () => scene.battle?.retreat(),
  toggleSound: () => { profile.sound = !profile.sound; setSound(profile.sound); saveProfile(profile); },
});
ui.pausedHook = (on) => (scene.paused = on);
ui.onSkillBought = () => scene.showVillage(compileConfig(profile, {}).buildings);

function toVillage() {
  scene.showVillage(compileConfig(profile, {}).buildings);
  ui.village();
}

function showIntro() {
  const ch = currentChapter(profile);
  toVillage();
  ui.story(`${ch.subtitle} · ${ch.season}`, ch.name, ch.intro, 'To the grove', () => {
    profile.seenIntro = true; saveProfile(profile); toVillage();
  });
}

function startRound() {
  unlockAudio();
  const ch = currentChapter(profile);
  const buys = ui.validBuys();
  const cfg = compileConfig(profile, buys);
  ui.buys = { ...buys }; // next time, the same supplies are pre-selected
  profile.bread = 0; // bought or spoiled
  saveProfile(profile);
  const names = DISCOVERY_ORDER.filter((d) => !profile.discoveries.includes(d)).map((d) => DISCOVERIES[d].name);
  const battle = new Battle(ch, cfg, Date.now(), names);
  scene.startBattle(battle);
  ui.hud();
  if (profile.rounds === 0) setTimeout(() => ui.banner('Drag the light', 'Hold it over the woodcutters to burn them.'), 600);
  else if (profile.rounds === 1) setTimeout(() => ui.banner('Losing is part of it', 'Every round makes the tree stronger.'), 600);
}

scene.onHud = (b) => ui.updateHud(b);
scene.onBanner = (t, s, tone) => ui.banner(t, s, tone);
scene.onEnd = (b) => {
  const sum = applyRound(profile, b.stats, b.outcome === 'win');
  saveProfile(profile);
  ui.results(sum, () => {
    if (sum.chapterWon) {
      const ch = currentChapter(profile);
      toVillage();
      ui.story(`${ch.subtitle} · complete`, 'The grove is safe — for now', ch.outro!, 'Back to the village', () => { ui.tab = 'journey'; toVillage(); });
    } else toVillage();
  });
};

document.addEventListener('visibilitychange', () => {
  if (document.hidden && scene.battle && !scene.battle.outcome && !scene.paused) ui.pauseMenu();
});
window.addEventListener('pointerdown', unlockAudio, { once: true });

scene.whenReady().then(() => {
  scene.setChapter(currentChapter(profile));
  scene.showVillage(compileConfig(profile, {}).buildings);
  ui.title(profile.rounds > 0 || profile.seenIntro);
});

// Handle for automated browser tests (tools/shot.mjs).
(window as unknown as { __hearth: unknown }).__hearth = { scene, ui, get profile() { return profile; } };
