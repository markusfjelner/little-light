import Phaser from 'phaser';
import './ui/style.css';
import { GameScene } from './render/GameScene';
import { UI, type Said } from './ui/ui';
import { Battle } from './sim/battle';
import { setSound, unlockAudio } from './render/sfx';
import { STORY } from './data/story';
import { AMBER } from './data/quests';
import { logRound, clearLog } from './meta/playlog';
import { campLevel } from './data/ironworks';
import { BLUE_AMBER, FIFTH_BED, FORGE_VISIT, FOLK, LASTING, PACT, REBELLION_FAILS, folkById } from './data/deals';
import { ENEMIES } from './data/enemies';
import { WINTER, nth } from './data/winter';
import { activeSlot, autostartNext, setActiveSlot, snapshots, takeAutostart, takeSnapshot, writeSlot } from './meta/slots';
import {
  answerGift, applyRound, chooseBlue, chooseFire, deed, devWinter, fireDue, giftDue, keptAll, winterRounds, winterWon, chooseFolk, choosePact, compileConfig, currentChapter, currentQuest, devAutumn, giveBack, greyness, level, loadProfile, markSeen, newProfile, pactDue, rebellionFails, resetProfile, saveProfile, seen, travel,
  type Profile,
} from './meta/profile';
import type { FolkId, GiftId } from './data/types';

let profile: Profile = loadProfile();
setSound(profile.sound);

const scene = new GameScene();
new Phaser.Game({
  type: Phaser.AUTO, parent: 'game', width: 720, height: 1280, backgroundColor: '#2f5a3f',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  render: { antialias: true }, input: { activePointers: 3 }, scene: [scene],
});

let lastPick: unknown;
/** One at random, but not the same one twice in a row. */
const pick = <T>(a: T[]): T => { const b = a.filter((x) => x !== lastPick), x = (b.length ? b : a)[Math.floor(Math.random() * (b.length || a.length))]; lastPick = x; return x; };
const groveLook = () => ({ burrow: level(profile, 'burrow') > 0, hive: profile.road !== 'iron' && (level(profile, 'hive') > 0 || profile.rounds >= 3) });
/** The Grove as your choices have left it: the camp, iron on the tree, doors closed in the hill, a greyer Uggla. */
function showMarks() {
  const iron = profile.road === 'iron';
  scene.setCamp(profile.chapter === 'grove' ? campLevel(profile.logsAway) : iron ? 3 : 0);
  scene.setMarks({
    band: iron ? level(profile, 'ironBand') : 0, camp: iron ? level(profile, 'rebelcamp') : 0, fire: profile.chaptersWon.includes('autumn'), fed: profile.fire === 'fed', asleep: winterWon(profile),
    dark: profile.fire === 'refused' ? Math.min(4, 1 + Math.floor((winterRounds(profile) - profile.fireRound) / 2)) : profile.fire === 'fed' ? 0 : 1, grey: greyness(profile), frost: profile.frostUses + 4 * profile.gifts.length,
    rest: (Object.keys(profile.folk) as FolkId[]).filter((id) => profile.folk[id] === 'rest'), empty: profile.chaptersWon.includes('autumn'),
  });
}

// ── Scenes on the Tree screen ──
const say = (lines: Said[]) => new Promise<void>((r) => ui.owl(lines, r));
/** Lines in quotes are said by somebody else; the rest by Uggla. */
const by = (who: string, art: string, lines: string[]): Said[] => lines.map((t) => (t.startsWith('"') ? { who, art, text: t.replace(/^"|"$/g, '') } : t));
const folkArt = (id: FolkId) => id + '0';
const refresh = () => { saveProfile(profile); showMarks(); scene.setLook(groveLook()); ui.grove(); };

/** Everything in the story that is waiting for an answer. It reads the save, so nothing is lost if you close the game. */
async function scenes() {
  // One of the Sleepless' last summers lies in your light.
  if (profile.folkHeld) {
    // Late in Autumn the Forge-master looks in, and sees what you are holding.
    if (!seen(profile, 'forgeVisit') && profile.road !== 'none' && (Object.keys(profile.folk).length > 0 || (profile.chapterRounds.autumn ?? 0) >= 4)) {
      markSeen(profile, 'forgeVisit'); saveProfile(profile);
      await say(by('The Forge-master', 'forgemaster', FORGE_VISIT[profile.road]));
      await say([FORGE_VISIT.uggla]);
    }
    await folkChoice(profile.folkHeld);
  }
  if (profile.chaptersWon.includes('grove') && !profile.blue) await blueAmber();
  if (profile.chaptersWon.includes('autumn') && !profile.folk.hild) { await folkChoice('hild'); await fifthBed(); }
  if (pactDue(profile)) {
    await say(PACT.hello.map((text) => ({ who: 'Someone in the bushes', art: 'forgemaster', text })));
    await say([PACT.worry]);
    const road = await new Promise<'iron' | 'natural'>((r) => ui.pact(r));
    choosePact(profile, road);
    scene.dropBees(road === 'iron');
    refresh();
    await say(by('The Forge-master', 'forgemaster', PACT.after[road]));
  } else if (rebellionFails(profile)) {
    markSeen(profile, 'rebellionFails'); saveProfile(profile);
    await say(REBELLION_FAILS);
    ui.grove();
    return; // enough for one night: the next task waits for tomorrow
  }
  if (profile.chapter === 'earlyWinter' && (await winterScenes())) return;
  if (!profile.chaptersWon.includes(profile.chapter)) await giveTask();
  ui.grove();
}

/** Early Winter, one beat at a time. Returns true if that was enough for one night. */
async function winterScenes(): Promise<boolean> {
  const n = winterRounds(profile), once = (k: string) => { if (seen(profile, k)) return false; markSeen(profile, k); saveProfile(profile); return true; };
  if (fireDue(profile)) {
    const kept = keptAll(profile), W = WINTER.fire;
    if (once('cough')) await say(WINTER.cough);
    await say(WINTER.ask(profile.road, kept));
    const voices = (o: { she: string; uggla: string }) => [{ who: 'The Forge-master', text: o.she }, { who: 'Uggla', text: o.uggla }];
    const c = await new Promise<string>((r) => ui.choice({ kicker: W.kicker, title: W.title, art: 'forgemaster', scale: 1.4, says: W.says, options: [
      { id: 'fed', label: W.fed.label, sub: W.fed.sub(kept.length), voices: voices(W.fed) }, { id: 'refused', label: W.refused.label, sub: W.refused.sub(), voices: voices(W.refused) },
    ] }, r));
    chooseFire(profile, c as 'fed');
    refresh();
    if (c === 'fed') { for (const id of kept) await say(WINTER.burns[id]); if (!kept.length) await say(WINTER.branch); await say(WINTER.afterFed); } else await say(WINTER.afterRefused);
    ui.grove();
    if (!winterWon(profile)) return true;
  }
  if (winterWon(profile)) {
    if (seen(profile, 'mother')) return false;
    await say(WINTER.thawed(profile.fire));
    scene.motherComes();
    await say(WINTER.mother);
    scene.stopSnow(true);
    markSeen(profile, 'mother'); saveProfile(profile);
    await say(WINTER.stopped);
    refresh();
    await say(WINTER.next);
    scene.stopSnow(false); scene.showGrove(groveLook());
    ui.grove();
    return true;
  }
  if (n >= 1 && once('names')) { await say(WINTER.names); return false; }
  if (n >= 2 && profile.fell && once('voice')) { await say(WINTER.voice(nth(deed(profile, 'falls')))); ui.grove(); return true; }
  if (!profile.fire) return false;
  const since = n - profile.fireRound;
  if (truthDue() && once('truth')) { await say(WINTER.truth); ui.grove(); return true; }
  const g = giftDue(profile);
  if (g) { await gift(g); return true; }
  if (since >= 2 && once('later')) { await say(WINTER.later[profile.fire]); ui.grove(); return true; }
  return false;
}

/** Uggla tells you that she has been old once before. */
const truthDue = () => !!profile.fire && !winterWon(profile) && winterRounds(profile) - profile.fireRound >= 1 && !seen(profile, 'truth');

/** The Winter King offers something small, and real. */
async function gift(id: GiftId) {
  const g = WINTER.gifts[id], again = profile.giftAsked.includes(id);
  scene.stopSnow(true);
  await say(again ? [{ who: 'A voice in the snow', art: 'voice', text: 'I only wanted to say that it is still here, if you want it.' }] : g.offer(profile.fire));
  const c = await new Promise<string>((r) => ui.choice({ kicker: 'A gift', title: g.name, art: 'voice', scale: 1.25, says: WINTER.giftSays, options: [
    { id: 'yes', label: 'Take it', sub: g.text }, { id: 'no', label: 'No', sub: 'You manage without it.' },
  ] }, r));
  answerGift(profile, id, c === 'yes');
  refresh();
  await say(c === 'yes' ? [WINTER.giftYes[Math.min(profile.gifts.length, WINTER.giftYes.length) - 1]] : WINTER.giftNo);
  scene.stopSnow(false); scene.showGrove(groveLook());
  if (c === 'yes') {
    await say(g.noticed);
    if (Object.values(profile.folk).includes('rest') && !seen(profile, 'stirs')) { markSeen(profile, 'stirs'); await say(WINTER.stirs); }
  } else if (!seen(profile, 'giftNo')) { markSeen(profile, 'giftNo'); await say(WINTER.giftNoAfter); }
  saveProfile(profile);
  ui.grove();
}

async function giveTask() {
  const q = currentQuest(profile);
  if (!q || seen(profile, 'give:' + q.id)) return;
  markSeen(profile, 'give:' + q.id); saveProfile(profile);
  await say([q.owlGive]);
}

async function folkChoice(id: FolkId) {
  const f = folkById(id), art = folkArt(id);
  const c = await new Promise<string>((r) => ui.choice({
    kicker: 'A last summer', title: f.name, art, scale: id === 'hild' ? 0.85 : 1.05, says: f.plea.replace(/^"|"$/g, ''),
    options: [
      { id: 'rest', label: 'Give it back', sub: id === 'hild' ? 'She can go to bed at last.' : 'The bed is made. The door will close.' },
      { id: 'kept', label: 'Keep it', sub: `${f.spell.name}: ${f.spell.text} Once every Round. ${id === 'hild' ? 'The candle stays lit.' : 'The door will stay open.'}` },
    ],
  }, r));
  chooseFolk(profile, id, c as 'rest');
  refresh();
  // What nobody says out loud is told without a name.
  await say(by(f.name, art, c === 'rest' ? f.rest : f.kept).map((l) => (typeof l === 'string' ? { who: '', art, text: l } : l)));
  if (c === 'rest' && f.uggla) await say([f.uggla]);
  if (c === 'rest') scene.puff();
}

async function blueAmber() {
  const road = profile.road === 'iron' ? 'iron' : 'natural';
  await say(BLUE_AMBER.intro(profile.road));
  await say(by('The Iron Jarl', 'ironJarl0', [BLUE_AMBER.jarl]));
  const c = await new Promise<string>((r) => ui.choice({ kicker: 'The end of Late Summer', title: 'The blue amber', svg: BLUE_SVG, says: `Uggla: ${BLUE_AMBER.uggla.replace(/^"|"$/g, '')}`, options: BLUE_AMBER.options }, r));
  chooseBlue(profile, c as 'took');
  refresh();
  await say([BLUE_AMBER.after[c as 'took'], BLUE_AMBER.leader[road], ...BLUE_AMBER.next]);
}
const BLUE_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="84" height="84"><circle cx="40" cy="42" r="30" fill="#bfe8ff" opacity="0.45"/><path d="M40 12 L64 32 L55 64 L25 64 L16 32 Z" fill="#7fc8ff" stroke="#3a2a1e" stroke-width="2.4" stroke-linejoin="round"/><path d="M40 12 V64 M16 32 H64" stroke="#4a9ad8" stroke-width="2"/><circle cx="31" cy="28" r="5" fill="#f0fbff"/></svg>';

async function fifthBed() {
  await say(FIFTH_BED.look.map((text) => ({ who: '', art: 'mound_empty', text })));
  await say([...FIFTH_BED.uggla]);
  await say(FIFTH_BED.next.map((text) => ({ who: '', art: 'frostgate', text })));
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
    if (action === 'autumn') { writeSlot('test', JSON.stringify(devAutumn(arg as 'iron'))); setActiveSlot('test'); autostartNext(); location.reload(); }
    if (action === 'winter') { const [road, folk] = (arg ?? '').split(' '); writeSlot('test', JSON.stringify(devWinter(road as 'iron', folk as 'rest'))); setActiveSlot('test'); autostartNext(); location.reload(); }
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
  castLasting: (id) => scene.battle?.castLasting(id),
  giveBack: (id) => {
    giveBack(profile, id);
    refresh(); scene.puff();
    const f = folkById(id);
    void say(by(f.name, folkArt(id), f.late).map((l) => (typeof l === 'string' ? { who: '', art: folkArt(id), text: l } : l))).then(async () => { if (f.uggla) await say([f.uggla]); ui.grove(); });
  },
  showBuds: (v) => scene.setBuds(v),
  focus: (y) => scene.focusGrove(y),
  travel: (id) => {
    const first = travel(profile, id);
    saveProfile(profile);
    scene.setChapter(currentChapter(profile));
    toGrove();
    void (async () => { if (first) await say(id === 'earlyWinter' ? WINTER.arrive(profile.road) : STORY.arrive[id] ?? []); else await giveTask(); ui.grove(); })();
  },
});
ui.pausedHook = (on) => (scene.paused = on);

function begin() {
  unlockAudio();
  // The Grove as this profile has it: its Chapter's look, the camp, iron on the tree (a new game starts in Late Summer).
  scene.setChapter(currentChapter(profile));
  showMarks();
  if (profile.rounds === 0) { ui.clear(); ui.owl(STORY.intro, startRound); } // round 1 starts straight away
  else { toGrove(); void scenes(); }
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
  // A lasting Spell you have not tried: Uggla points at the button.
  const untried = b.lasting.find((l) => !seen(profile, 'cast:' + l.id));
  if (untried) setTimeout(() => { if (scene.battle === b && !b.outcome) ui.say(`${LASTING[untried.id].name} is ready. It is there, on the right.`); }, 6000);
  // The Jarl, early: you hear him from the camp long before you meet him.
  if (profile.chapter === 'grove' && profile.rounds === 1) setTimeout(() => { if (scene.battle === b && !b.outcome) ui.say('Bring it down! Every last branch!', 'ironJarl0'); }, 5000);
}

const tovaWatches = () => profile.chapter === 'earlyWinter' && (profile.fire === 'fed' || winterWon(profile));

scene.onHud = (b) => ui.updateHud(b);
scene.onBud = (id) => ui.select(id);
scene.onFirst = (enemy) => {
  // When Uggla is too tired (or asleep), Tova looks out for things.
  const line = STORY.first[enemy];
  if (line && !seen(profile, 'first:' + enemy)) { markSeen(profile, 'first:' + enemy); ui.say(line, tovaWatches() ? 'tova0' : ''); }
};
scene.onFolk = (id, what) => {
  const f = folkById(id), name = f.name;
  if (what === 'comes') ui.say(seen(profile, 'met:' + id) ? `${name} is out again tonight.` : f.arrives);
  else if (what === 'angry') ui.say(seen(profile, 'angry:' + id) ? `${name} is back for that summer.` : f.back);
  else if (what === 'helps') ui.say(`${name}! Out of bed, for us!`);
  else ui.say(`You have it! ${name} will wait in the hill for your answer.`);
};
scene.onBoss = (k) => {
  const boss = currentChapter(profile).boss;
  ui.say(k === 'spawn' ? STORY.bossArrives[boss] : k === 'call' ? STORY.bossCalls[boss] : k === 'stagger' ? STORY.bossStagger[boss] : boss === 'hild' ? 'She is sitting down. Oh, at last. She is sitting down.' : boss === 'vide' ? 'He is thawing. Listen... he is saying their names.' : 'Down! Hoo-hoo!', tovaWatches() ? 'tova0' : '');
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
  // What Uggla needs to say: never more than three lines at a time. What does not fit is in her Book, or waits for next time.
  const lines: { text: string; weight: number; key?: string }[] = [];
  const add = (weight: number, text: string, key?: string) => { if (text && !(key && seen(profile, key))) lines.push({ text, weight, key }); };
  const autumn = profile.chapter === 'autumn';
  if (profile.rounds === 1) for (const t of STORY.afterFirst) add(9, t);
  if (profile.rounds === 2) for (const t of STORY.jarlShouts) add(6, t);
  // Frostbite: she sees what it does to you.
  const used = b.stats.lasting.frost ?? 0;
  for (const n of [1, 4, 10]) if (profile.frostUses >= n && profile.frostUses - used < n) add(10, STORY.paler[n]);
  for (const q of sum.questsDone) add(8, q.owlDone);
  if (b.stats.helped.length) add(9, STORY.helped, 'said:helped');
  if (b.stats.astray) add(7, STORY.warmTip, 'said:warm');
  if (b.stats.angryMet) add(5, STORY.angry, 'said:angry');
  if (profile.rounds >= 3 && profile.road === 'none') add(5, STORY.beeArrives, 'bee');
  // A new kind of Amber is explained after the Round, when there is time to read (not the first: Uggla's task does that).
  for (const k of sum.newAmber) if (k !== 'gold') add(4, STORY.amberLearn(AMBER[k].name, AMBER[k].text.replace(/^[A-Z][a-z]+ amber: /, '')));
  if (sum.campGrew) add(4, STORY.campGrew[campLevel(profile.logsAway)] ?? '');
  if (sum.banked) add(3, STORY.banked, 'banked');
  for (const l of sum.logs) if (l.page) add(2, l.page);
  const next = currentQuest(profile);
  // Won: the scenes at the end of the Chapter say what there is to say.
  if (next && !sum.won && !profile.folkHeld && !pactDue(profile)) add(8.5, next.owlGive, 'give:' + next.id);
  const winter = profile.chapter === 'earlyWinter', waitingW = winter && (sum.chapterWon || fireDue(profile) || truthDue() || !!giftDue(profile));
  const three = [...lines].sort((x, y) => y.weight - x.weight).slice(0, rebellionFails(profile) || sum.chapterWon ? 1 : waitingW ? 0 : profile.chapter === 'earlyWinter' ? 2 : 3);
  const important = lines.filter((l) => three.includes(l)).map((l) => { if (l.key) markSeen(profile, l.key); return l.text; });
  saveProfile(profile);
  const waiting = !!profile.folkHeld || pactDue(profile) || rebellionFails(profile) || sum.chapterWon;
  const talk: Said[] = winter && winterWon(profile) ? (sum.chapterWon ? [] : [pick(WINTER.asleep)]) : important.length ? important : waiting || waitingW ? [] : winter && !sum.won && !sum.newBest ? [pick<Said>(profile.fire === 'fed' ? WINTER.lossFed : WINTER.loss[profile.fire])] : [sum.newBest ? pick(STORY.better) : sum.won ? 'And they are gone. Listen to how quiet it is.' : pick(autumn ? STORY.lossAutumn : STORY.loss)];
  ui.results(sum, important.length === 0 && !waiting && !winter, () => {
    scene.showGrove(groveLook(), false); // the stump stays while Uggla talks
    ui.grove();
    void (async () => { await say(talk); scene.regrowTree(); ui.grove(); await scenes(); })();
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
