import Phaser from 'phaser';
import './ui/style.css';
import { GameScene } from './render/GameScene';
import { UI, type Said } from './ui/ui';
import { Battle } from './sim/battle';
import { setSound, sfx, unlockAudio } from './render/sfx';
import { STORY } from './data/story';
import { AMBER, WINTER_AMBER } from './data/quests';
import { logRound, clearLog } from './meta/playlog';
import { campLevel } from './data/ironworks';
import { BLUE_AMBER, FIFTH_BED, FORGE_VISIT, LENS_VISIT, FOLK, LASTING, PACT, REBELLION_FAILS, folkById } from './data/deals';
import { ENEMIES } from './data/enemies';
import { WINTER, nth, type Line } from './data/winter';
import { NIGHT, OWLET, endingLines } from './data/midwinter';
import { CALLS, FIRE, HAND, LAMPS, fireSize, talkFor, tookIt, turnedRound } from './data/talks';
import { coldness, keptBy, lampsHome, ledHere, temper, type Temper } from './meta/temper';
import { activeSlot, autostartNext, setActiveSlot, snapshots, takeAutostart, takeSnapshot, writeSlot } from './meta/slots';
import {
  goBack, talkDue, devMidwinter, ended, offerDue, tellEnding,
  answerGift, applyRound, chooseBlue, chooseFire, deed, devWinter, fireDue, giftDue, keptAll, winterRounds, winterWon, chooseFolk, choosePact, compileConfig, currentChapter, currentQuest, devAutumn, giveBack, greyness, level, loadProfile, markSeen, newProfile, pactDue, rebellionFails, resetProfile, saveProfile, seen, travel,
  type Profile,
} from './meta/profile';
import type { EndingId, FolkId, GiftId, Stance } from './data/types';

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
const say = (lines: Said[]) => new Promise<void>((r) => ui.owl(owlet() ? [{ who: 'Somebody small', art: 'owlet', text: pick(OWLET) }] : lines, r));
/** A remark during a Round. */
const remark = (text: string, art = '') => { if (owlet()) { if (!art) ui.say(pick(OWLET), 'owlet'); return; } ui.say(!art && profile.chapter === 'earlyWinter' && profile.fire === 'fed' && Math.random() < 0.35 ? pick(WINTER.sleepy) + text : text, art); };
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
  if (profile.chapter === 'autumn' && !profile.folkHeld && profile.road !== 'none' && (profile.chapterRounds.autumn ?? 0) >= 2 && profile.amberKnown.includes('gold') && !seen(profile, 'lensVisit')) {
    markSeen(profile, 'lensVisit'); saveProfile(profile);
    await say(by('The Forge-master', 'forgemaster', [LENS_VISIT[profile.road]])); await say([LENS_VISIT.uggla]); await say(by('The Forge-master', 'forgemaster', [LENS_VISIT.she]));
    refresh();
  }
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
  if (profile.chapter === 'midwinter') { await nightScenes(); ui.grove(); return; }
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
  if (n >= 1 && profile.fell && once('voice')) { await say(WINTER.voice(nth(deed(profile, 'falls')))); ui.grove(); return true; }
  const g = giftDue(profile);
  if (g && !truthDue()) { await gift(g); return true; }
  if (!profile.fire) return false;
  const since = n - profile.fireRound;
  if (truthDue() && once('truth')) { await say(WINTER.truth(deed(profile, 'falls'))); ui.grove(); return true; }
  if (since >= 2 && once('later')) { await say(WINTER.later[profile.fire]); ui.grove(); return true; }
  return false;
}

// ── Midwinter ──
/** What you found in the fog, told one memory at a time; and when you know all of it, what he asks. */
async function nightScenes() {
  const first = [0, 1, 2, 3, 4].find((k) => k < profile.memories && !seen(profile, `told:${k + 1}`));
  if (first !== undefined) for (let k = first; k < profile.memories; k++) {
    if (k === profile.foundOwn) await say(NIGHT.rest); // the ones you did not find, he tells you himself
    markSeen(profile, `told:${k + 1}`); saveProfile(profile);
    sfx.memory();
    await say(NIGHT.memories[k]);
    if (NIGHT.afterMemory[k + 1]) await say(NIGHT.afterMemory[k + 1]);
  }
  await talks();
  if (!offerDue(profile)) return;
  // His hand. No card, and no question: your light goes, or you pull it back.
  const was = temper(profile), side = await hand(was);
  profile.stance = side === 'hand' ? 'turned' : 'stand'; profile.tries = 0; saveProfile(profile);
  scene.showGrove(groveLook()); showMarks();
  if (side === 'home') await say([...turnedRound(was), ...NIGHT.stand({ fed: profile.fire === 'fed', iron: profile.road === 'iron' })]);
  else { await say([...tookIt(was), ...NIGHT.turned.slice(0, 2)]); refresh(); scene.puff(); await say(NIGHT.turned.slice(2)); }
  refresh();
}

/** One talk after each of the first nights, and the last one when you know all of it. */
async function talks() {
  for (let n = talkDue(profile); n; n = talkDue(profile)) {
    const one = (ids: FolkId[]) => (ids.length ? folkById(ids[(profile.rounds + n!) % ids.length]).name : undefined), was = (w: string) => (Object.keys(profile.folk) as FolkId[]).filter((id) => profile.folk[id] === w);
    const T = talkFor(n, { temper: temper(profile), kept: one(was('kept')), rest: one(was('rest')), burnt: one(was('burnt')), gifts: profile.gifts.length });
    scene.stopSnow(true);
    await say(T.lines);
    const r = T.replies[await new Promise<number>((done) => ui.ask(T.ask, T.replies.map((x) => x.say), done))];
    profile.talks.push(r.is); markSeen(profile, `talk:${n}`); saveProfile(profile);
    await say(r.then);
    scene.stopSnow(false);
  }
}

/** He holds out his hand. How hard it pulls is everything you have done so far. */
function hand(was: Temper) {
  const kept = keptBy(profile), lines = HAND[was], met = new Set<string>();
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
async function finale() {
  const id = profile.finale as EndingId;
  ui.clear();
  if (id === 'spring') {
    scene.showGrove(groveLook()); showMarks();
    await say(NIGHT.broken);
    await letGo();
  }
  const f = Object.values(profile.folk), n = (k: string) => f.filter((v) => v === k).length;
  await new Promise<void>((r) => ui.ending(id, endingLines(id, { fed: profile.fire === 'fed', iron: profile.road === 'iron', rest: n('rest'), kept: n('kept'), burnt: n('burnt'), gifts: profile.gifts.length, cuts: profile.cuts }), r));
  tellEnding(profile); saveProfile(profile);
  showEnded();
}

/** You put your light beside his, and it stays there. Uggla talks, and in the end she asks you to go. */
function letGo() {
  const lines = NIGHT.goodbye({ n: deed(profile, 'falls'), fed: profile.fire === 'fed', rest: Object.values(profile.folk).includes('rest'), gifts: profile.gifts.length, cuts: profile.cuts, iron: profile.road === 'iron' });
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
    const at = performance.now(); if (!near || i < 0 || at - last < 250) return;
    last = at;
    if (++i < lines.length) { put(lines[i]); sfx.chord(i); }
    else { i = lines.length; if (shown === go) put(NIGHT.waiting[extra++ % NIGHT.waiting.length]); else put(go, true); }
  };
  window.addEventListener('pointerdown', down, true); window.addEventListener('pointerup', up, true);
  const finish = (done: () => void) => () => { window.removeEventListener('pointerdown', down, true); window.removeEventListener('pointerup', up, true); done(); };
  return new Promise<void>((done) => scene.goodbye((now, dt) => {
    near = now;
    if (near) {
      if (away) { away = 0; if (i >= 0) put(i < lines.length ? lines[i] : go, i >= lines.length); }
      if (i < 0 && (t += dt) > 1.4) { i = 0; scene.wake(true); sfx.hoot(); put(lines[0]); }
      return;
    }
    away += dt;
    if (i >= NIGHT.letGoAt) {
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
  await say(by('The Iron Jarl', 'jarl_free', BLUE_AMBER.jarl));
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
  onCut: () => { ui.say(profile.cuts === 1 ? 'You cut it? ...You? No, no. I am sure that you had a reason.' : pick(['Another one. Well. It is your tree, too.', 'It does not say anything. It never does.']), profile.chapter === 'midwinter' ? 'tova0' : ''); },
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
    void (async () => { if (ended(profile)) { showEnded(); return; } if (first) await say(id === 'midwinter' ? NIGHT.arrive : id === 'earlyWinter' ? WINTER.arrive(profile.road) : STORY.arrive[id] ?? []); else if (id === 'midwinter') await nightScenes(); else await giveTask(); ui.grove(); })();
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
  await new Promise<void>((r) => { let up = false; scene.waking(() => { up = true; r(); }); setTimeout(() => { if (!up) ui.caption(STORY.wake); }, 400); setTimeout(() => { if (!up) ui.caption({ who: '', art: '', text: STORY.touch }, true); }, 3600); });
  ui.caption(null);
  await new Promise<void>((r) => ui.owl(STORY.intro, r));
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
  const untried = b.lasting.find((l) => !seen(profile, 'cast:' + l.id));
  if (untried) setTimeout(() => { if (scene.battle === b && !b.outcome && !b.mercy) remark(`${LASTING[untried.id].name} is ready. It is there, on the right.`); }, 6000);
  // The Jarl, early: you hear him from the camp long before you meet him.
  if (profile.chapter === 'grove' && profile.rounds === 1) setTimeout(() => { if (scene.battle === b && !b.outcome && !b.mercy) ui.say('Bring it down! Every last branch!', 'ironJarl0'); }, 5000);
}

scene.onHud = (b) => {
  ui.updateHud(b);
  if (b.cfg.stance === 'turned' && b.last === null && against < NIGHT.against.length && b.time > 3 && b.tree.hp / b.tree.max < NIGHT.against[against][0]) ui.say(NIGHT.against[against++][1]);
};
scene.onBud = (id) => ui.select(id);
scene.onFirst = (enemy) => {
  // In Midwinter somebody else has to say it.
  const night = profile.chapter === 'midwinter', key = (night ? 'night:' : 'first:') + enemy, line = night ? NIGHT.first[enemy] : STORY.first[enemy];
  if (!line || seen(profile, key)) return;
  if (night && profile.stance === 'turned' && !['owlScreech', 'gather', 'countered', 'stands1', 'stands2'].includes(enemy)) return;
  markSeen(profile, key);
  if (typeof line === 'string') remark(line); else ui.say(line[1], line[0]);
};
scene.onFolk = (id, what) => {
  const f = folkById(id), name = f.name;
  if (what === 'comes') remark(seen(profile, 'met:' + id) ? `${name} is out again tonight.` : f.arrives);
  else if (what === 'angry') remark(seen(profile, 'angry:' + id) ? `${name} is back for that summer.` : f.back);
  else if (what === 'helps') remark(`${name}! Out of bed, for us!`);
  else remark(`You have it! ${name} will wait in the hill for your answer.`);
};
scene.onBoss = (k) => {
  const boss = currentChapter(profile).boss;
  if (boss === 'king') { const l = NIGHT.king[k]; if (l) ui.say(l[1], l[0]); return; }
  if (k === 'beaten' && STORY.mercy[boss]) { merciful('beaten'); return; }
  remark(k === 'spawn' ? STORY.bossArrives[boss] : k === 'call' ? STORY.bossCalls[boss] : k === 'stagger' ? STORY.bossStagger[boss] : 'Down! Hoo-hoo!');
};
/** What is said while you thaw him, walk her home, or find his men. */
const merciful = (step: string) => { const l = STORY.mercy[currentChapter(profile).boss]?.[step]; if (l) { if (l[0]) ui.say(l[1], l[0]); else remark(l[1]); } };
scene.onMercy = (_kind, what, n) => merciful(what === 'step' ? 'step' + n : what);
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
  if (scene.battle?.cfg.stance === 'turned') { if (kind) ui.say(`${WINTER_AMBER[kind].name}. ${WINTER_AMBER[kind].text}`, 'voice'); return; }
  if (!kind) remark('Your amber slots are full: rings instead.');
  else if (isNew && !profile.amberKnown.length) remark(STORY.amberFirst);
  else if (isNew) remark(`${STORY.amberNew} ${AMBER[kind].name}!`);
  else remark(`${AMBER[kind].name} amber!`);
};

scene.onEnd = (b) => {
  const sum = applyRound(profile, b.stats, b.outcome === 'win', b.amber, b.outcome === 'still');
  showMarks();
  logRound(profile, sum, b.boss ? b.boss.phase : null, profile.bought);
  profile.bought = [];
  saveProfile(profile);
  takeSnapshot({ slot: activeSlot(), round: profile.rounds, chapter: profile.chapter, time: Math.round(b.stats.time), won: sum.won, data: JSON.stringify(profile) });
  if (profile.chapter === 'midwinter') { afterNight(sum, b.outcome === 'still'); return; }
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
  if (profile.rounds >= 6 && profile.chapter === 'grove' && !sum.chapterWon) add(6.5, STORY.flake, 'said:flake');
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

function afterNight(sum: ReturnType<typeof applyRound>, still: boolean) {
  if (sum.won) { void finale(); return; }
  const turned = profile.stance === 'turned', told = sum.stats.memories > 0;
  const talk: Said[] = turned ? NIGHT.almost[Math.min(profile.tries, NIGHT.almost.length) - 1] ?? [] : still ? [...(told ? [] : [pick<Said>(NIGHT.nothing)]), ...(NIGHT.stops[(profile.chapterRounds.midwinter ?? 1) - 1] ?? [])] : [pick<Said>(NIGHT.fell)];
  ui.results(sum, false, () => {
    scene.showGrove(groveLook(), still || turned);
    ui.grove();
    void (async () => { await say(talk); if (!still && !turned) scene.regrowTree(); ui.grove(); await scenes(); })();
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
