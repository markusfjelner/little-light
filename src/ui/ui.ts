// DOM screens: title, Uggla's speech, battle HUD, round results, and the grove with the
// skill tree. Only what the player has unlocked is shown.
import { CHAPTERS } from '../data/chapters';
import { DEEDS, SKILLS, skillById } from '../data/skills';
import { BOUGHS, boughById, boughOf, decisions, placeOf, type BoughId } from './boughs';
import { BOUGH_ICONS, backdrop, iconSvg } from './icons';
import { AMBER, WINTER_AMBER } from '../data/quests';
import { copyLog } from '../meta/playlog';
import { activeSlot, devOn, setDev, slotSummary, snapshots, SLOTS, type SlotId } from '../meta/slots';
import { CAMP, campLevel } from '../data/ironworks';
import { ENEMIES } from '../data/enemies';
import { owlSvg, portraitSvg } from '../render/art';
import { endingSvg } from '../render/endings';
import { fireSize } from '../data/talks';
import { ENDINGS } from '../data/midwinter';
import { FOLK, LASTING, PACT } from '../data/deals';
import { bookPages, SECTIONS } from './book';
import { sfx } from '../render/sfx';
import {
  CUT, MEMORIES, parentOf, canCut, cutBranch,
  affordableSkills, bestTime, buySkill, canAfford, canTravel, price, compileConfig, configAt, currentQuest, deed, greyness, level, markSeen, maxLevel, onYourRoad, saveProfile, seen, skillState, leadsSnow,
  type Profile, type RoundSummary,
} from '../meta/profile';
import { ONCE_MORE, MERCY, RACE, type Battle } from '../sim/battle';
import type { EndingId, FolkId, LastingId } from '../data/types';

const root = () => document.getElementById('ui')!;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const owlUris: string[] = [];
/** Uggla as she looks now: greyer the further she has faded. */
const owlUri = (grey: number) => (owlUris[grey] ??= 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(owlSvg(240, grey)));
/** Someone other than Uggla speaking in the bubble. */
export interface Line { who: string; art: string; text: string }
export type Said = string | Line;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const ENEMY_PLURAL: Record<string, [string, string]> = {
  woodcutter: ['woodcutter', 'woodcutters'], hound: ['hound', 'hounds'], foreman: ['foreman', 'foremen'], ironJarl: ['Iron Jarl', 'Iron Jarl'],
  digger: ['frost digger', 'frost diggers'], logger: ['log crew', 'log crew'], halvar: ['Old Halvar', 'Old Halvar'], signe: ['Signe', 'Signe'], lykt: ['Master Lykt', 'Master Lykt'], hild: ['Grandmother Hild', 'Grandmother Hild'],
  thrower: ['frost thrower', 'frost throwers'], snuffer: ['snuffer', 'snuffers'], shieldman: ['shield bearer', 'shield bearers'], vide: ['the Captain', 'the Captain'], villager: ['villagers’ firewood', 'villagers’ firewood'], cold: ['ice from dead hearths', 'ice from dead hearths'], snowman: ['snowman', 'snowmen'], topsy: ['upside-down snowman', 'upside-down snowmen'], hail: ['hail', 'hail'], giant: ['big snowman', 'big snowmen'], wisp: ['cold light', 'cold lights'], king: ['The Winter King', 'The Winter King'], light: ['your light', 'your light'],
  machine: ['the war machine', 'the war machine'], rot: ['rot', 'rot'],
};
const SOURCE: Record<string, string> = {
  light: 'Your light', mirror: 'Mirror light', trail: 'Sun trail', sunburn: 'Sunburn', militia: 'The village', hedgehog: 'Hedgehogs', bee: 'Bees', queen: 'The queen',
  fox: 'Foxes', barbs: 'Iron Thorns', loop: 'Daisy Chain', roll: 'Rolling hedgehogs', engine: 'The Old Machine', rebel: 'Rebels', sunbeams: 'Sunbeams', hammer: 'Hammerfall',
};


export interface Handlers {
  inBattle?: () => boolean;
  pickSlot: (id: SlotId) => void;
  dev?: (action: 'boss' | 'speed' | 'rings' | 'amber' | 'export' | 'import' | 'snapshot' | 'autumn' | 'winter' | 'mid', arg?: string) => void;
  devSpeed?: () => number;
  begin: () => void;
  newGame: () => void;
  start: () => void;
  resume: () => void;
  retreat: () => void;
  toggleSound: () => void;
  onSkill: () => void;
  cast: (index: number) => void;
  onCut: () => void;
  onGrow: (id: string) => void;
  castLasting: (id: LastingId) => void;
  giveBack: (id: FolkId) => void;
  growth: (boughs: { id: string; at: [number, number]; levels: number }[]) => void;
  look: (at: [number, number] | null) => void;
  onScreen: (at: [number, number]) => { x: number; y: number };
  travel: (chapter: string) => void;
}

export class UI {
  selected: string | null = null;
  private hudEls: Record<string, HTMLElement> = {};
  private hudT = 0;
  private amberKey = '';
  private lastKey = '';

  constructor(private p: () => Profile, private h: Handlers) {}
  private owlImg() { return owlUri(greyness(this.p())); }

  clear() { root().innerHTML = ''; this.hudEls = {}; }

  /** The title screen: three save slots (and the test slot, in dev mode). The active one is marked. */
  title() {
    const active = activeSlot();
    const ids: SlotId[] = devOn() ? [...SLOTS, 'test'] : SLOTS;
    const rows = ids.map((id) => {
      const s = slotSummary(id), ch = CHAPTERS.find((c) => c.id === s.chapter);
      const name = id === 'test' ? 'Test slot' : `Slot ${id}`;
      return `<button class="slot ${id === active ? 'active' : ''} ${id === 'test' ? 'test' : ''}" data-slot="${id}" ${id === active ? 'data-a="go"' : ''}>
        <b>${s.empty ? 'New story' : `${esc(ch?.subtitle ?? '')} · ${esc(ch?.name ?? '')}`}</b>
        <span>${name}${s.old ? ' · an older story, begins again' : s.empty ? '' : ` · round ${s.rounds}`}</span></button>`;
    }).join('');
    root().innerHTML = `<div class="title">
      <h1>The Little Light<small>and the Guardian Tree</small></h1><p>A story about a tree, an owl, and the turning year.</p>
      <div class="slots">${rows}</div>
      ${slotSummary(active).empty ? '' : `<button class="link" data-a="new">Start ${active === 'test' ? 'the test slot' : `slot ${active}`} over</button>`}</div>`;
    on('new', () => { if (confirm('Start over? The progress in this slot will be lost.')) this.h.newGame(); });
    root().querySelectorAll<HTMLElement>('[data-slot]').forEach((el) => el.addEventListener('click', () => { sfx.click(); this.h.pickSlot(el.dataset.slot as SlotId); }));
  }

  /** Tap the version five times to turn on the dev menu. */
  private versionTaps(el: HTMLElement | null) {
    if (!el) return;
    let n = 0;
    el.addEventListener('click', () => {
      if (devOn() || ++n < 5) return;
      setDev(true);
      el.textContent = 'Dev menu on';
      root().querySelector('[data-pause]')?.remove(); // the round stays paused under the dev menu
      this.devMenu();
    });
  }

  /** The dev menu: round snapshots, export and import, speed, jump to the boss, rings and amber. */
  devMenu() {
    root().querySelector('[data-modal]')?.remove();
    const inBattle = !!this.h.inBattle?.();
    const snaps = snapshots().filter((sn) => sn.data.startsWith('{"v":5'));
    const ago = (t: number) => { const m = Math.round((Date.now() - t) / 60000); return m < 60 ? `${m} min` : m < 1440 ? `${Math.round(m / 60)} h` : `${Math.round(m / 1440)} d`; };
    const list = snaps.length ? snaps.map((sn, i) => {
      const ch = CHAPTERS.find((c) => c.id === sn.chapter);
      const old = sn.build.split('-')[0] !== __BUILD__.split('-')[0];
      return `<button class="snap" data-snap="${snapshots().indexOf(snapshots().find((o) => o.at === sn.at)!)}"><b>After round ${sn.round} · ${esc(ch?.subtitle ?? sn.chapter)}</b>
        <span>${sn.won ? 'won' : `stood ${clock(sn.time)}`} · slot ${sn.slot} · ${ago(sn.at)} ago${old ? ' · <i>older version</i>' : ''}</span></button>`;
    }).join('') : '<div class="sub">Snapshots appear here after each round.</div>';
    this.modal('Dev menu', `
      <div class="devgrid">
        ${inBattle ? `<button class="btn small" data-a="dev-boss">Jump to the boss</button>` : ''}
        <a class="btn small" style="text-decoration: none; text-align: center" href="./story.html">The story tool</a>
        <button class="btn small" data-a="dev-speed">Speed ${this.h.devSpeed?.() ?? 1}×</button>
        <button class="btn small" data-a="dev-rings">+500 rings</button>
        <button class="btn small" data-a="dev-amber">+5 amber</button>
        <button class="btn small" data-a="dev-iron">Chapter II, iron</button>
        <button class="btn small" data-a="dev-natural">Chapter II, natural</button>
        <button class="btn small" data-a="dev-w1">Chapter III, iron, gave back</button>
        <button class="btn small" data-a="dev-w2">Chapter III, natural, kept</button>
        <button class="btn small" data-a="dev-m1">Chapter IV, iron, refused</button>
        <button class="btn small" data-a="dev-m2">Last fight, natural, fed</button>
        <button class="btn small" data-a="dev-m3">Last fight, iron, refused</button>
        <button class="btn small" data-a="dev-m4">Against the tree</button>
        <button class="btn small" data-a="dev-m5">Letting go</button>
        <button class="btn small" data-a="dev-export">Copy save</button>
        <button class="btn small" data-a="dev-import">Paste save</button>
      </div>
      <div class="k" style="margin-top:12px">Play from a round (loads into the test slot)</div>
      <div class="snaps">${list}</div>
      <div style="text-align:center;margin:8px 0"><button class="link" data-a="dev-off">Turn dev menu off</button></div>`,
      inBattle ? () => this.pauseMenu() : undefined);
    const done = () => root().querySelector('[data-modal]')?.remove();
    on('dev-boss', () => { this.h.dev?.('boss'); done(); this.pausedHook?.(false); this.h.resume(); });
    on('dev-speed', () => { this.h.dev?.('speed'); this.devMenu(); });
    on('dev-iron', () => this.h.dev?.('autumn', 'iron'));
    on('dev-natural', () => this.h.dev?.('autumn', 'natural'));
    on('dev-w1', () => this.h.dev?.('winter', 'iron rest'));
    on('dev-w2', () => this.h.dev?.('winter', 'natural kept'));
    on('dev-m1', () => this.h.dev?.('mid', 'iron rest refused search'));
    on('dev-m2', () => this.h.dev?.('mid', 'natural kept fed stand'));
    on('dev-m3', () => this.h.dev?.('mid', 'iron rest refused stand'));
    on('dev-m4', () => this.h.dev?.('mid', 'natural rest refused turned'));
    on('dev-m5', () => this.h.dev?.('mid', 'natural rest refused stand spring'));
    on('dev-rings', () => { this.h.dev?.('rings'); this.flash('+500 rings'); });
    on('dev-amber', () => { this.h.dev?.('amber'); this.flash('+5 amber'); });
    on('dev-export', () => { this.h.dev?.('export'); this.flash('Save copied'); });
    on('dev-import', () => {
      const text = prompt('Paste a save (it loads into the test slot):');
      if (text) this.h.dev?.('import', text);
    });
    on('dev-off', () => { setDev(false); done(); if (inBattle) this.pauseMenu(); });
    root().querySelectorAll<HTMLElement>('[data-snap]').forEach((el) => el.addEventListener('click', () => this.h.dev?.('snapshot', el.dataset.snap)));
  }

  private flash(text: string) {
    const b = root().querySelector<HTMLElement>('[data-modal] .k');
    if (b) { b.textContent = text; setTimeout(() => { if (b.isConnected) b.textContent = 'Play from a round (loads into the test slot)'; }, 1200); }
  }


  /** Uggla speaks (or somebody else, with their own picture). A tap anywhere shows the next line. */
  owl(said: Said[], done: () => void, onShow?: (i: number) => void) {
    const lines = said.filter(Boolean);
    if (!lines.length) { done(); return; }
    let i = 0, art = '';
    root().querySelector('.owl')?.remove();
    root().insertAdjacentHTML('beforeend', `<div class="owl"><div class="owl-row"><div class="speaker"></div><div class="bubble">
      <div class="who"></div><p></p><span class="more">▾</span></div></div></div>`);
    const el = root().querySelector<HTMLElement>('.owl')!, sp = el.querySelector<HTMLElement>('.speaker')!;
    const show = () => {
      onShow?.(i);
      const l = lines[i], who = typeof l === 'string' ? { who: 'Uggla', art: 'owl', text: l } : l;
      if (who.art !== art) { art = who.art; sp.innerHTML = art === 'owl' ? `<img src="${this.owlImg()}" alt="">` : `<div class="other">${portraitSvg(art, 2)}</div>`; }
      el.querySelector('.who')!.textContent = who.who;
      el.querySelector('p')!.textContent = who.text;
      const pic = sp.firstElementChild!;
      pic.classList.remove('talk'); void (pic as HTMLElement).offsetWidth; pic.classList.add('talk');
    };
    show();
    el.addEventListener('click', () => { sfx.click(); if (++i < lines.length) show(); else { el.remove(); done(); } });
  }

  /** A short remark during battle that does not stop play. */
  say(text: string, art = '') {
    root().querySelector('.say')?.remove();
    root().insertAdjacentHTML('beforeend', `<div class="say">${art ? `<div class="sayart">${portraitSvg(art, 0.5)}</div>` : `<img src="${this.owlImg()}" alt="">`}<span>${esc(text)}</span></div>`);
    const el = root().lastElementChild!;
    // Long enough to read while playing: a base, plus time for every word.
    setTimeout(() => el.remove(), 2600 + text.split(' ').length * 280);
  }

  /** Somebody asks, and you answer. What you can say depends on who you have become. */
  ask(q: { who: string; art: string; text: string }, replies: string[], pick: (i: number) => void) {
    root().insertAdjacentHTML('beforeend', `<div class="ask" data-ask><div class="speech"><div class="speaker"><div class="other">${portraitSvg(q.art, 2)}</div></div><div class="bubble"><div class="who">${esc(q.who)}</div><p>${esc(q.text)}</p></div></div>
      <div class="replies">${replies.map((r, i) => `<button class="reply" data-reply="${i}">${esc(r)}</button>`).join('')}</div></div>`);
    root().querySelectorAll<HTMLElement>('[data-reply]').forEach((el) => el.addEventListener('click', () => { sfx.click(); root().querySelector('[data-ask]')?.remove(); pick(Number(el.dataset.reply)); }));
  }

  /** Somebody talks while your finger is busy: nothing to tap, and it goes on by itself. */
  caption(l: Said | null, hint = false, tap = false) {
    root().querySelector('.caption')?.remove();
    if (!l) return;
    const w = typeof l === 'string' ? { who: 'Uggla', art: 'owl5', text: l } : l;
    root().insertAdjacentHTML('beforeend', hint ? `<div class="caption hint"><span>${esc(w.text)}</span></div>` : `<div class="caption"><div class="capart">${portraitSvg(w.art, 0.9)}</div><div class="bubble">${w.who ? `<div class="who">${esc(w.who)}</div>` : ''}<p>${esc(w.text)}</p>${tap ? '<i class="more">▼</i>' : ''}</div></div>`);
  }

  // ── The Endings ──
  /** One painting, and the last pages in front of it. */
  ending(id: EndingId, lines: Said[], done: () => void) {
    root().innerHTML = `<div class="finalpic ${id}">${endingSvg(id)}</div>`;
    setTimeout(() => this.owl(lines, done, (i) => sfx.chord(i)), id === 'summer' ? 2600 : 3400);
  }
  ended(id: EndingId, count: number, n: { rounds: number; falls: number; led: string[] }, h: { back: () => void; fight?: () => void; stay?: () => void; title: () => void }) {
    const e = ENDINGS[id];
    root().innerHTML = `<div class="finalpic ${id}">${endingSvg(id)}</div><div class="endcard"><div class="k">The Little Light and the Guardian Tree</div><h1>${esc(e.title)}</h1><p>${esc(e.sub)}</p>
      <div class="led">${n.led.map((l) => `<span>${esc(l)}</span>`).join('')}</div>
      <small>${plural(n.rounds, 'Round', 'Rounds')} · the tree fell ${plural(n.falls, 'time', 'times')} · Ending ${count} of 3</small>
      <div class="endbtns">${h.stay ? '<button class="btn" data-a="stay">Stay a while under the tree</button>' : ''}<button class="btn ${h.stay ? 'ghost' : ''}" data-a="backto">Go back to his hand</button>${h.fight ? '<button class="btn ghost" data-a="backfight">Go back to the fire</button>' : ''}<button class="link" data-a="totitle">To the title</button></div></div>`;
    on('stay', () => { sfx.click(); h.stay?.(); }); on('backto', () => { sfx.click(); h.back(); }); on('backfight', () => { sfx.click(); h.fight?.(); }); on('totitle', () => { sfx.click(); h.title(); });
  }

  // ── Battle HUD ──
  hud() {
    const p = this.p();
    root().innerHTML = `<div class="hud">
      <div class="hrow">
        <div class="health" data-h="hp"><i></i></div>
        <div class="clock"><span data-h="time">0:00</span>${bestTime(p) > 0 ? `<small>best ${clock(bestTime(p))}</small>` : ''}</div>
        <button class="pause" data-a="pause" aria-label="Pause">II</button>
      </div>
      <div class="bossbar" data-h="boss"><b data-h="bossname"></b><div class="health thirds"><i data-h="bosshp"></i></div></div>
      <div class="bosshint" data-h="hint"></div>
    </div><div class="amberbar">${[0, 1, 2].map((i) => `<button class="amber empty" data-cast="${i}"><span></span></button>`).join('')}</div>
    <div class="shardbar" data-h="shards" hidden>${'<i></i>'.repeat(RACE.perAmber)}</div><div class="lastbar" data-h="lasting"></div>`;
    this.lastKey = '';
    root().querySelectorAll<HTMLElement>('[data-h]').forEach((el) => (this.hudEls[el.dataset.h!] = el));
    on('pause', () => this.pauseMenu());
    // Amber buttons stay in place (never re-created mid-touch), so touches are never lost.
    root().querySelectorAll<HTMLElement>('[data-cast]').forEach((el) => el.addEventListener('pointerdown', (ev) => {
      ev.preventDefault(); ev.stopPropagation();
      if (!el.classList.contains('empty')) this.h.cast(Number(el.dataset.cast));
    }));
    this.amberKey = '-';
  }

  updateHud(b: Battle) {
    const now = performance.now();
    if (now - this.hudT < 80 || !this.hudEls.hp) return;
    this.hudT = now;
    const e = this.hudEls;
    const f = Math.max(0, b.tree.hp / b.tree.max);
    e.hp.className = 'health' + (b.chapter.winter && b.iced() ? ' iced' : f < 0.35 ? ' low' : '');
    (e.hp.firstElementChild as HTMLElement).style.width = `${f * 100}%`;
    e.time.textContent = clock(b.time);
    if (b.boss) { e.boss.classList.toggle('on', !b.mercy); e.bossname.textContent = b.boss.def.name; e.bosshp.style.width = `${Math.max(0, b.boss.hp / b.boss.maxHp) * 100}%`; }
    const stance = b.cfg.stance, hint = b.chapter.midwinter && !stance ? `Memories ${Math.min(MEMORIES, this.p().memories + b.stats.memories)} of ${MEMORIES}` : stance === 'turned' ? (b.last !== null ? 'Your light on the trunk' : b.counter ? 'A Spell! Freeze it with your light' : 'Freeze its friends, and hurry the snow along') : b.fire ? { burning: '', half: 'The fire is moving you', small: 'Carry the fire out into the snow' }[fireSize(b.fire.pull)] : b.mercy ? (b.mercy.t < MERCY.wait || b.mercy.done ? '' : { thaw: 'Hold your light on him', lead: 'She follows your light. Walk her home', roll: 'His men lie in the snow. Shine on them' }[b.mercy.kind]) : b.boss && b.burningT <= 0 ? b.bossHint() : '';
    if (e.hint.textContent !== hint) e.hint.textContent = hint;
    e.hint.classList.toggle('on', !!hint);
    this.hudExtras(b);
    const key = b.amber.join(',');
    if (key !== this.amberKey) {
      this.amberKey = key;
      root().querySelectorAll<HTMLElement>('[data-cast]').forEach((el, i) => {
        const k = b.amber[i];
        el.className = 'amber ' + (k ?? 'empty') + (b.cfg.stance === 'turned' ? ' cold' : '');
        el.querySelector('span')!.textContent = k ? (b.cfg.stance === 'turned' ? WINTER_AMBER : AMBER)[k].name : '';
      });
    }
  }

  /** Shards in hand, and the Spells that are ready every Round. */
  private hudExtras(b: Battle) {
    const e = this.hudEls;
    e.shards.hidden = !b.chapter.digBonus && !b.shardCount;
    [...e.shards.children].forEach((c, i) => c.classList.toggle('on', i < b.shardCount));
    const key = b.lasting.map((l) => l.id).join();
    if (key !== this.lastKey) {
      this.lastKey = key;
      e.lasting.innerHTML = b.lasting.map((l) => `<button class="last ${l.id} ${seen(this.p(), 'cast:' + l.id) ? '' : 'new'}" data-last="${l.id}" aria-label="${LASTING[l.id].name}"><b>${LASTING[l.id].icon}</b><i></i>${l.left > 1 && l.left < Infinity ? `<span class="times">${'<u></u>'.repeat(l.left)}</span>` : ''}</button>`).join('');
      e.lasting.querySelectorAll<HTMLElement>('[data-last]').forEach((el) => el.addEventListener('pointerdown', (ev) => { ev.preventDefault(); ev.stopPropagation(); this.h.castLasting(el.dataset.last as LastingId); el.classList.remove('new'); markSeen(this.p(), 'cast:' + el.dataset.last); }));
    }
    b.lasting.forEach((l, i) => {
      const el = e.lasting.children[i] as HTMLElement, again = LASTING[l.id].again ?? (l.cd < Infinity ? ONCE_MORE.breath : 0);
      el.querySelectorAll('.times u').forEach((u, k) => u.classList.toggle('gone', k >= l.left));
      el.classList.toggle('spent', l.cd > 0);
      (el.querySelector('i') as HTMLElement).style.height = l.cd > 0 && again ? `${(l.cd / again) * 100}%` : '0';
    });
  }

  pauseMenu() {
    if (root().querySelector('[data-pause]')) return;
    this.pausedHook?.(true);
    const p = this.p();
    root().insertAdjacentHTML('beforeend', `<div class="veil" data-pause><div class="card">
      <div class="k">Paused</div><h2>Catch your breath</h2>
      <div class="sub">Giving up ends the round. You keep what you earned.</div>
      <button class="btn" data-a="resume">Resume</button>
      <div style="display:flex;justify-content:center;gap:14px;margin-top:10px">
        <button class="link" data-a="sound">${p.sound ? 'Sound on' : 'Sound off'}</button>
        <button class="link" data-a="copylog">Copy play log</button>
        <button class="link" data-a="retreat">Give up</button>
        ${devOn() ? '<button class="link" data-a="dev">Dev</button>' : ''}</div><div class="build" data-version>Version ${__BUILD__}</div></div></div>`);
    this.versionTaps(root().querySelector('[data-pause] [data-version]'));
    const close = () => { root().querySelector('[data-pause]')?.remove(); this.pausedHook?.(false); };
    on('resume', () => { close(); this.h.resume(); });
    on('retreat', () => { close(); this.h.retreat(); });
    on('sound', () => { this.h.toggleSound(); close(); this.pauseMenu(); });
    on('copylog', () => this.copyLog());
    on('dev', () => { close(); this.pausedHook?.(true); this.devMenu(); });
  }

  /** A small banner: a newer version of the game is out. */
  updateReady(reload: () => void) {
    if (document.querySelector('.update')) return;
    const b = document.createElement('button');
    b.className = 'update';
    b.textContent = 'A new version is ready: tap to update';
    b.onclick = () => { if (!this.h.inBattle?.()) reload(); else b.textContent = 'Update after this round'; };
    document.body.appendChild(b);
  }

  private copyLog() {
    copyLog(this.p()).then((ok) => {
      root().querySelectorAll<HTMLElement>('[data-a="copylog"]').forEach((el) => (el.textContent = ok ? 'Copied ✓' : 'Could not copy'));
    });
  }
  pausedHook: ((on: boolean) => void) | null = null;

  // ── After a round: what happened ──
  results(sum: RoundSummary, canAgain: boolean, onTree: () => void, onAgain: () => void, over?: { title: string; sub: string }) {
    const p = this.p(), s = sum.stats;
    const sources = Object.keys({ ...s.damageBy, ...s.killsBy }).filter((k) => (s.damageBy[k] ?? 0) >= 1 || (s.killsBy[k] ?? 0) > 0)
      .sort((a, b) => (s.damageBy[b] ?? 0) - (s.damageBy[a] ?? 0));
    const maxDmg = Math.max(1, ...sources.map((k) => s.damageBy[k] ?? 0));
    const ours = sources.map((k) => `<tr><td>${esc(SOURCE[k] ?? k)}</td><td>${s.killsBy[k] ?? 0}</td><td><span class="mini" style="width:${((s.damageBy[k] ?? 0) / maxDmg) * 100}%"></span>${Math.round(s.damageBy[k] ?? 0)}</td></tr>`).join('');
    const hurt = Object.entries(s.treeDamage).sort((a, b) => b[1] - a[1]);
    const maxHurt = Math.max(1, ...hurt.map(([, d]) => d));
    const kinds = Object.keys(s.amberCast) as (keyof typeof AMBER)[];
    const amberRows = kinds.map((k) => `<tr><td><i class="dot ${k}"></i> ${esc((over && this.p().stance === 'turned' ? WINTER_AMBER : AMBER)[k].name)}</td><td>${s.amberCast[k]}</td><td>${s.amberHit[k] ?? 0}</td></tr>`).join('');
    const theirs = hurt.map(([k, d]) => `<tr><td>${esc(cap(ENEMY_PLURAL[k]?.[1] ?? k))}</td><td>${s.kills[k] ?? 0}</td><td><span class="mini red" style="width:${(d / maxHurt) * 100}%"></span>${Math.round(d)}</td></tr>`).join('');
    const active = currentQuest(p);
    // What else happened, in one box.
    const notes = [
      s.lamps ? `You answered Ylva's lamp${s.lamps > 1 ? ` ${s.lamps} times` : ''}.` : '',
      s.thawed ? `Your light thawed ${s.thawed}.` : '',
      s.amberFound.length ? `Dug up: ${s.amberFound.map((k) => (over && this.p().stance === 'turned' ? WINTER_AMBER : AMBER)[k].name).join(', ')}.` : '',
      s.amberLost ? `Frost diggers got to ${plural(s.amberLost, 'piece', 'pieces')} of amber first. ${s.amberDropped} dropped, ${s.amberAway} taken north.` : '',
      s.shards || s.shardsLost ? `${plural(s.shards, 'Shard', 'Shards')} picked up, ${s.shardsLost} carried north.` : '',
      s.warmed || s.woodGiven ? `${plural(s.warmed, 'villager', 'villagers')} went home warm. ${plural(s.woodGiven, 'Log', 'Logs')} went to the hearths.` : '',
      s.kindled ? `You lit ${plural(s.kindled, 'hearth', 'hearths')} again.` : '',
      s.freed ? `You warmed ${s.freed} in the snow before the Captain could raise them.${s.raised ? ` He raised ${s.raised}.` : ''}` : '',
      s.giftsUsed.friends ? `${plural(s.giftsUsed.friends, 'friend', 'friends')} got up again, covered in frost.` : '',
      s.memories ? `You found ${plural(s.memories, 'memory', 'memories')} in the fog.` : '',
      s.iced ? `You froze its friends ${plural(s.iced, 'time', 'times')}${s.countered ? `, and ${plural(s.countered, 'Spell', 'Spells')} before they were ready` : ''}.` : '',
      s.heavy ? `${plural(s.heavy, 'Carrier', 'Carriers')} had two Logs when you caught them.` : '',
      s.loops ? `You closed ${plural(s.loops, 'circle', 'circles')} with your trail.` : '',
      s.woken ? `${plural(s.woken, 'hedgehog', 'hedgehogs')} woke when you dug.` : '',
      s.helped.length ? `${s.helped.map((id) => FOLK.find((f) => f.id === id)!.name).join(' and ')} came to help.` : '',
      s.logsAway ? `${plural(s.logsAway, 'Log', 'Logs')} carried ${p.chapter === 'grove' ? 'off to the camp' : 'to the frost gate'}.` : '',
    ].filter(Boolean);
    const prog = active && p.quests[active.id] ? p.quests[active.id].progress : 0;
    root().insertAdjacentHTML('beforeend', `<div class="veil"><div class="card results">
      <div class="k">${over ? 'The night' : sum.won ? 'Victory' : 'The tree fell'}</div>
      <h2>${over ? esc(over.title) : sum.won ? p.chapter === 'autumn' ? 'Hild has sat down' : p.chapter === 'earlyWinter' ? 'The watch goes home' : `${esc(ENEMIES[CHAPTERS.find((c) => c.id === p.chapter)!.boss]?.name ?? 'The boss')} is down` : `It stood ${clock(s.time)}`}</h2>
      <div class="sub">${over ? esc(over.sub) : sum.won ? `In ${clock(s.time)}` : sum.newBest ? 'Longer than ever before!' : `Best here: ${clock(bestTime(p))}`}</div>
      <div class="gains"><div class="gain"><b>◉ ${sum.rings}</b><span>growth rings</span></div>${s.logsPicked ? `<div class="gain logg"><b>🪵 ${s.logsPicked}</b><span>log${s.logsPicked === 1 ? '' : 's'} saved</span></div>` : ''}${sum.banked ? `<div class="gain amberg"><b>◆ ${sum.banked}</b><span>amber kept</span></div>` : ''}</div>
      ${ours ? `<table class="tbl"><thead><tr><th>Your side</th><th>Drove off</th><th>Damage</th></tr></thead><tbody>${ours}</tbody></table>` : ''}
      ${theirs || s.treeHealed ? `<table class="tbl"><thead><tr><th>The tree</th><th>Driven off</th><th>Hurt it</th></tr></thead><tbody>${theirs}
        ${s.treeHealed ? `<tr class="heal"><td>Healed</td><td></td><td>+${Math.round(s.treeHealed)}</td></tr>` : ''}</tbody></table>` : ''}
      ${amberRows ? `<table class="tbl"><thead><tr><th>Amber</th><th>Used</th><th>Caught</th></tr></thead><tbody>${amberRows}</tbody></table>` : ''}
      ${notes.length ? `<div class="qline">${notes.map(esc).join('<br>')}</div>` : ''}
      ${sum.logs.map((l) => `<div class="qline done"><b>${esc(l.name)}: ${l.count}</b> — ${esc(l.reward)}</div>`).join('')}
      ${sum.opened.length ? `<div class="qline done"><b>New on the tree</b> — ${esc(sum.opened.join(', '))}</div>` : ''}
      ${sum.questsDone.map((q) => `<div class="qline done"><b>${esc(q.name)}</b> — ${esc(q.reward.text)}</div>`).join('')}
      ${sum.questsDone.length ? '' : active && p.rounds > 1 ? `<div class="qline"><b>${esc(active.name)}</b> — ${esc(active.desc)}<div class="bar"><i style="width:${(prog / active.goal) * 100}%"></i></div></div>` : ''}
      <div class="btns">${canAgain ? '<button class="btn ghost" data-a="again">Again</button>' : ''}<button class="btn" data-a="tree">${sum.won ? 'Continue' : 'To the tree'}</button></div>
    </div></div>`);
    on('tree', () => { sfx.click(); onTree(); });
    on('again', () => { sfx.click(); onAgain(); });
  }

  // ── The grove: the tree itself is the skill tree ──
  grove() {
    const p = this.p();
    const quest = currentQuest(p);
    root().innerHTML = `
      <div class="top">
        <div class="chip ringchip" aria-label="Growth rings">◉ <span data-rings>${Math.floor(p.rings)}</span></div>
        ${p.digUnlocked && (p.amberBank > 0 || SKILLS.some((k) => k.currency === 'amber' && level(p, k.id) > 0)) ? `<div class="chip amberchip" aria-label="Amber">◆ <span data-bank>${p.amberBank}</span></div>` : ''}
        ${p.logsHeld > 0 || p.road !== 'none' ? `<div class="chip logchip" aria-label="Logs">🪵 <span data-logs>${p.logsHeld}</span></div>` : ''}
        ${p.chapter === 'grove' && p.logsAway > 0 && !p.endings.length ? `<button class="chip campchip" data-a="camp" aria-label="The camp">⛺ ${p.logsAway}</button>` : ''}
        <span class="spacer"></span>
        ${p.rounds >= 2 ? `<button class="iconbtn" data-a="log" aria-label="Uggla’s Book">📖${bookPages(p).some((g) => !seen(p, g.key)) ? '<i class="ping"></i>' : ''}</button>` : ''}
        ${p.rounds >= 4 ? `<button class="iconbtn" data-a="journey" aria-label="Chapters">📜${CHAPTERS.some((c) => c.id !== p.chapter && canTravel(p, c.id) && !p.visited.includes(c.id)) ? '<i class="ping"></i>' : ''}</button>` : ''}</div>
      <div class="boughs">${this.boughsHtml()}</div>
      <div class="sheet home">
        ${quest ? `<div class="task">${p.chapter === 'midwinter' && p.stance !== 'turned' ? `<span class="taskart">${portraitSvg(p.stance ? 'glim' : 'memory', 0.5)}</span>` : `<img src="${this.owlImg()}" alt="">`}<div><b>${esc(quest.name)}</b><small>${esc(quest.desc)}${quest.mode === 'total' && p.quests[quest.id] ? ` (${Math.floor(p.quests[quest.id].progress)}/${quest.goal})` : ''}</small></div></div>` : ''}
        <div class="foot">${this.footHtml()}</div>
      </div>`;
    this.bough = null; this.selected = null;
    this.bindBoughs();
    on('start', () => { sfx.click(); this.h.start(); });
    this.bindNext();
    on('log', () => { sfx.click(); this.logModal(); });
    on('journey', () => { sfx.click(); this.journeyModal(); });
    on('camp', () => {
      sfx.click();
      const next = CAMP.levels[campLevel(p.logsAway) + 1];
      this.say(`${CAMP.names[campLevel(p.logsAway)]}: ${plural(p.logsAway, 'Log', 'Logs')} of our tree got to the camp.${next ? ` At ${next}, it grows again: more woodcutters, and tougher.` : ''}`);
    });
    this.h.growth(this.grown());
  }

  // ── The boughs: first the whole tree, then one bough at a time ──
  private bough: BoughId | null = null;
  /** The boughs that have anything on them yet, with their buds. */
  private boughs() {
    const views = this.budViews(), p = this.p();
    return BOUGHS.map((b) => ({ ...b, buds: views.filter((v) => v.bough === b.id) })).filter((b) => b.buds.length || (b.id === 'heart' && !leadsSnow(p) && decisions(p).length));
  }
  private badge = (buds: BudView[]) => { const can = buds.filter((v) => v.state === 'can').length, fresh = buds.some((v) => v.fresh); return `${can ? `<em class="${fresh ? 'fresh' : ''}">${can}</em>` : fresh ? '<em class="fresh dot"></em>' : ''}`; };
  private boughIcon = (id: BoughId) => iconSvg(id === 'trunk' ? (this.p().road === 'iron' ? 'iron' : 'wood') : id, BOUGH_ICONS);
  private boughsHtml() {
    return this.boughs().map((b) => {
      const at = this.h.onScreen(b.at), have = b.buds.reduce((n, v) => n + v.level, 0), all = b.buds.reduce((n, v) => n + v.max, 0);
      return `<button class="bough ${b.buds.some((v) => v.state === 'can') ? 'can' : ''}" data-bough="${b.id}" style="left:${at.x}px;top:${at.y}px;--full:${all ? Math.round((have / all) * 100) : 0}%"><span class="disc">${this.boughIcon(b.id)}</span><b>${esc(b.name)}</b>${this.badge(b.buds)}</button>`;
    }).join('');
  }
  private bindBoughs() { root().querySelectorAll<HTMLElement>('[data-bough]').forEach((el) => { if (!el.dataset.bound) { el.dataset.bound = '1'; el.addEventListener('click', () => { sfx.click(); this.openBough(el.dataset.bough as BoughId); }); } }); }
  /** How many levels have grown on each bough: the tree wears them as blossoms. */
  private grown() { return this.boughs().map((b) => ({ id: b.id, at: b.at, levels: b.buds.reduce((n, v) => n + v.level, 0) })); }

  openBough(id: BoughId | null, pick?: string) {
    root().querySelector('.bview')?.remove();
    const was = this.bough; this.bough = id; this.selected = null;
    if (!id) { // back to the whole tree
      const boughs = root().querySelector('.boughs'); if (boughs) { boughs.innerHTML = this.boughsHtml(); this.bindBoughs(); }
      root().classList.remove('inside'); this.h.growth(this.grown()); this.h.look(null); this.refreshFoot();
      // Defend comes back a moment later, so a double tap cannot start a Round.
      const f = root().querySelector('.foot'); f?.classList.add('waking'); setTimeout(() => f?.classList.remove('waking'), 450);
      return;
    }
    const p = this.p(), b = boughById(id), buds = this.budViews().filter((v) => v.bough === id), at = this.h.onScreen(b.at);
    // A new bud first; otherwise one that you can afford.
    if (id === 'heart') { const order = decisions(p).flatMap((d) => d.buds); buds.sort((x, y) => order.indexOf(x.id) - order.indexOf(y.id)); }
    const first = pick ?? (buds.find((v) => v.fresh && v.state !== 'closed') ?? buds.find((v) => v.state === 'can') ?? buds.find((v) => v.state === 'available') ?? buds[0])?.id;
    this.selected = first ?? null;
    root().classList.add('inside'); this.h.look(b.at);
    const season = p.chapter === 'grove' ? 'summer' : p.chapter === 'autumn' ? 'autumn' : p.chapter === 'midwinter' ? 'night' : 'winter';
    root().insertAdjacentHTML('beforeend', `<div class="bview b-${id} ${season} ${was ? 'next' : ''}" style="transform-origin:${at.x}px ${at.y}px">
      ${backdrop(id, season)}
      <div class="bhead"><button class="iconbtn" data-a="whole" aria-label="The whole tree">${iconSvg('tree', BOUGH_ICONS)}</button><div><h2>${esc(b.name)}</h2><small>${esc(b.says)}</small></div></div>
      <div class="barea"><div class="bgrow"></div></div>
      <div class="bsheet"><div class="detail"></div><nav class="btabs">${(this.boughs().length > 1 ? this.boughs() : []).map((x) => `<button data-bough="${x.id}" class="${x.id === id ? 'on' : ''}" aria-label="${esc(x.name)}">${this.boughIcon(x.id)}${x.id === id ? '' : this.badge(x.buds)}</button>`).join('')}</nav></div></div>`);
    on('whole', () => { sfx.click(); this.openBough(null); });
    this.bindBoughs(); this.swipe(root().querySelector('.barea')!);
    this.refresh();
    if (first) root().querySelector(`[data-bud="${first}"]`)?.scrollIntoView({ block: 'nearest' });
    buds.filter((v) => v.fresh).forEach((v) => markSeen(p, 'skill:' + v.id)); saveProfile(p);
  }
  /** A swipe to the side goes to the next bough. */
  private swipe(el: HTMLElement) {
    let x = 0, y = 0;
    el.addEventListener('touchstart', (e) => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
    el.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y, l = this.boughs(), i = l.findIndex((b) => b.id === this.bough);
      if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.8 && l.length > 1) { sfx.click(); this.openBough(l[(i + (dx < 0 ? 1 : -1) + l.length) % l.length].id); }
    }, { passive: true });
  }

  private budHtml(v: BudView, style = '') {
    const p = this.p(), s = skillById(v.id), cost = price(p, s), shut = v.state === 'closed';
    return `<button class="bd ${v.state} ${v.selected ? 'sel' : ''} ${v.amber ? 'am' : ''}" data-bud="${v.id}" style="${style}"><span class="disc">${shut ? '' : iconSvg(v.id)}</span>${v.fresh && !shut ? '<em class="fresh dot"></em>' : ''}
      ${shut ? '' : `<span class="tag"><b>${esc(s.name)}</b>${v.max > 1 ? `<span class="pips">${Array.from({ length: v.max }, (_, i) => `<i class="${i < v.level ? 'on' : ''}"></i>`).join('')}</span>` : ''}${v.state === 'owned' ? '<small class="done">fully grown</small>' : `<small>${s.turned ? (canAfford(p, s) ? 'yours to take' : 'tomorrow night') : priceText(cost).join(' ')}</small>`}</span>`}</button>`;
  }
  /** Draws the open bough: its branches, and its buds with their names. */
  private drawBough() {
    const area = root().querySelector<HTMLElement>('.barea'), box = root().querySelector<HTMLElement>('.bgrow');
    if (!area || !box || !this.bough) return;
    const p = this.p(), b = boughById(this.bough), buds = this.budViews().filter((v) => v.bough === b.id);
    if (b.id === 'heart') {
      box.style.height = '';
      box.innerHTML = decisions(p).map((d) => { const own = buds.filter((v) => d.buds.includes(v.id)); return `<section class="dec"><span class="who">${d.art === 'blue' ? BLUE_STONE : portraitSvg(d.art, 0.5)}</span><p>${esc(d.text)}${d.after ? `<small>${esc(d.after)}</small>` : ''}</p>${own.length ? `<div class="decbuds">${own.map((v) => this.budHtml(v)).join('')}</div>` : d.bough ? `<button class="link" data-bough="${d.bough}">It grows on ${esc(boughById(d.bough).name.toLowerCase())}</button>` : ''}</section>`; }).join('');
      this.bindBoughs();
    } else {
      const rows = Math.max(...buds.map((v) => placeOf(v.id, p)[1])) + 1, W = area.clientWidth, gap = Math.min(150, Math.max(107, (area.clientHeight - 26) / rows)), H = Math.max(area.clientHeight, rows * gap + 20), extra = (H - rows * gap) / 2;
      const xy = (id: string): [number, number] => { const [c, r] = placeOf(id, p), x = W * (0.125 + c * 0.25), y = extra + r * gap + 34; return [x, b.down ? y : H - y - 34]; };
      const own = (v: BudView) => parentOf(p, skillById(v.id))?.skill, lines: { d: string; w: number; shut: boolean }[] = [];
      for (const v of buds) {
        const [x, y] = xy(v.id), par = own(v), from: [number, number] = par && buds.some((o) => o.id === par) ? xy(par) : [W / 2 + (x - W / 2) * 0.35, b.down ? -10 : H + 10], my = (from[1] + y) / 2;
        lines.push({ d: `M${from[0]} ${from[1]}C${from[0]} ${my} ${x} ${my} ${x} ${y}`, w: v.state === 'closed' ? 4 : par ? 8 : 12, shut: v.state === 'closed' });
      }
      box.style.height = H + 'px';
      box.innerHTML = `<svg class="twigs" width="${W}" height="${H}">${lines.map((l) => `<path d="${l.d}" class="ink" stroke-width="${l.w + 5}"/>`).join('')}${lines.map((l) => `<path d="${l.d}" class="${l.shut ? 'shut' : 'wood'}" stroke-width="${l.w}"/>`).join('')}</svg>` + buds.map((v) => { const [x, y] = xy(v.id); return this.budHtml(v, `left:${x}px;top:${y}px`); }).join('');
    }
    box.querySelectorAll<HTMLElement>('[data-bud]').forEach((el) => el.addEventListener('click', () => { if (this.selected !== el.dataset.bud) { sfx.click(); this.selected = el.dataset.bud!; this.refresh(); } }));
  }

  /** The bottom of the Tree screen. Inside a bough there is no Defend button, so you cannot press it by mistake. */
  private footHtml() {
    if (this.bough) return '';
    const p = this.p(), ready = affordableSkills(p).length;
    const next = nextChapter(p);
    return `<div class="footrow"><div class="purse">${ready ? `<b>${ready}</b><small>bud${ready > 1 ? 's' : ''} ready</small>` : `<small>${esc(CHAPTERS.find((c) => c.id === p.chapter)?.name ?? '')}</small>`}</div>
      ${next ? `<button class="btn" data-a="next">Begin ${esc(next.subtitle)} →</button>` : `<button class="btn ${ready ? 'calm' : ''}" data-a="start">${p.stance === 'turned' && p.chapter === 'midwinter' ? 'Lead the snow' : p.chapter === 'midwinter' && !p.stance ? 'Into the fog' : 'Defend'}</button>`}</div>`;
  }

  private bindNext() {
    on('next', () => { sfx.click(); const n = nextChapter(this.p()); if (n) this.h.travel(n.id); });
  }

  /** Goes straight to a bud, or back to the whole tree. */
  select(id: string | null) {
    if (!id) { if (this.bough) this.openBough(null); return; }
    const b = boughOf(skillById(id));
    if (this.bough === b) { this.selected = id; this.refresh(); } else this.openBough(b, id);
  }

  private refreshFoot() {
    const foot = root().querySelector('.foot');
    if (foot) { foot.innerHTML = this.footHtml(); on('start', () => { sfx.click(); this.h.start(); }); this.bindNext(); }
  }
  private refresh() {
    const det = root().querySelector('.detail');
    if (det) det.innerHTML = this.detail();
    this.refreshFoot();
    // Every currency, after every purchase.
    const p = this.p(), put = (k: string, v: number) => { const el = root().querySelector(`[data-${k}]`); if (el) el.textContent = String(Math.floor(v)); };
    put('rings', p.rings); put('bank', p.amberBank); put('logs', p.logsHeld);
    this.bindDetail();
    this.drawBough();
  }

  private bindDetail() {
    on('cut', () => { const p = this.p(); if (cutBranch(p)) { sfx.treeHit(true); saveProfile(p); this.h.onCut(); this.refresh(); } });
    on('buy', () => {
      const p = this.p();
      if (this.selected && buySkill(p, this.selected)) { sfx.buy(); saveProfile(p); this.h.onSkill(); this.refresh(); this.h.onGrow(this.selected); root().querySelector(`[data-bud="${this.selected}"] .disc`)?.classList.add('grew'); }
    });
  }

  budViews(): BudView[] {
    const p = this.p();
    const shown = (id: string) => { const st = skillState(p, skillById(id)); return st === 'available' || st === 'owned'; };
    const views: BudView[] = [];
    for (const s of SKILLS) {
      const st = skillState(p, s);
      const par = parentOf(p, s), parentShown = !par || shown(par.skill);
      if (!onYourRoad(p, s) || (st === 'hidden' && !(par && parentShown))) continue;
      if (s.gate?.deed === 'astray' && closed0(p, s)) continue; // it means nothing until you have seen why
      if (st === 'gated' && p.rounds < 2) continue; // only one bud at the very start
      const closed = st === 'hidden' || st === 'gated';
      const l = level(p, s.id);
      views.push({
        id: s.id, bough: boughOf(s), level: l, max: maxLevel(p, s),
        state: closed ? 'closed' : st === 'owned' ? 'owned' : canAfford(p, s) ? 'can' : 'available',
        selected: this.selected === s.id, fresh: !closed && !seen(p, 'skill:' + s.id), amber: s.currency === 'amber',
      });
    }
    return views;
  }

  /** The card for the tapped bud: what it does, and its numbers before → after. */
  private detail() {
    const p = this.p();
    if (!this.selected) return '';
    const s = skillById(this.selected);
    const st = skillState(p, s);
    if (st === 'hidden' || st === 'gated') {
      const g = s.gate;
      const why = st === 'gated' && g ? `${esc(DEEDS[g.deed](g.count))} (${Math.min(g.count, deed(p, g.deed))} so far).`
        : s.needs === 'dig' && !p.digUnlocked ? 'Opens when you have found out what the moss hides.'
        : s.knows && !p.amberKnown.includes(s.knows) && level(p, parentOf(p, s)!.skill) >= parentOf(p, s)!.level ? 'Opens when you have found an amber you do not know yet.'
        : `Opens when ${esc(skillById(parentOf(p, s)!.skill).name)} reaches level ${parentOf(p, s)!.level}.`;
      return `<div class="d-row shutrow"><div class="d-ic closed"></div><div class="d-tx"><b>A closed bud</b><div class="d-why">${why}</div></div></div>`;
    }
    const l = level(p, s.id), cost = price(p, s), can = st === 'available' && canAfford(p, s);
    const now = s.show(l > 0 ? compileConfig(p) : configAt(p, s.id, 0));
    const next = st === 'owned' ? null : s.show(configAt(p, s.id, l + 1));
    const rows = now.map(([label, v], i) => `<div class="d-stat"><span>${esc(label)}</span><b>${esc(v)}${next ? ` <i>→</i> <em>${esc(next[i][1])}</em>` : ''}</b></div>`).join('');
    return `<div class="d-row tall"><div class="d-tx"><b>${esc(s.name)}</b>${maxLevel(p, s) > 1 ? ` <small>level ${l} of ${maxLevel(p, s)}</small>` : ''}<div class="d-desc">${esc(s.desc)}</div></div></div>${rows}
      ${st === 'owned' ? '<div class="grownup">Fully grown</div>' : `<button class="grow ${s.currency === 'amber' ? 'amberbuy' : ''}" data-a="buy" ${can ? '' : 'disabled'}><b>${s.turned ? (can ? 'Take it' : 'He leaves another tomorrow night') : can ? 'Grow' : 'You need'}</b><span>${priceText(cost).join(' &nbsp; ')}</span></button>`}
      ${st === 'available' && cost.logs > p.logsHeld && canCut(p) ? `<button class="cut" data-a="cut"><b>Cut a branch yourself</b><span>+${CUT.logs} 🪵 now. The tree starts the next Round a third weaker.</span></button>` : ''}`;
  }

  /** The Pact: a Faction offers one Branch, and another closes. You choose once. */
  pact(pick: (road: 'iron' | 'natural') => void) {
    const q = (t: string) => t.replace(/^"|"$/g, '');
    const side = (o: typeof PACT.yes | typeof PACT.no) => `<button class="choice road ${o.road}" data-road="${o.road}"><b>${esc(o.label)}</b>
      <span class="voice">“${esc(q(o.she))}”<small>The Forge-master</small></span><span class="voice">“${esc(o.uggla)}”<small>Uggla</small></span></button>`;
    root().insertAdjacentHTML('beforeend', `<div class="veil" data-pact><div class="card deal">
      <div class="dealtop"><div class="portrait">${portraitSvg('forgemaster', 1.6)}</div><div><div class="k">A Pact</div><h2>${esc(PACT.title)}</h2><div class="k2">${esc(PACT.says)}</div></div></div>
      <div class="choices">${side(PACT.yes)}${side(PACT.no)}</div></div></div>`);
    root().querySelectorAll<HTMLElement>('[data-road]').forEach((el) => el.addEventListener('click', () => {
      sfx.click(); root().querySelector('[data-pact]')?.remove(); pick(el.dataset.road as 'iron' | 'natural');
    }));
  }

  /** A choice with somebody standing in front of you. */
  choice(o: { kicker: string; title: string; art?: string; scale?: number; svg?: string; says: string; options: { id: string; label: string; sub: string; voices?: { who: string; text: string }[] }[] }, pick: (id: string) => void) {
    root().insertAdjacentHTML('beforeend', `<div class="veil" data-choice><div class="card deal ending">
      <div class="dealtop"><div class="portrait">${o.svg ?? portraitSvg(o.art ?? '', o.scale ?? 1)}</div><div><div class="k">${esc(o.kicker)}</div><h2>${esc(o.title)}</h2></div></div>
      <p class="says">${esc(o.says)}</p>
      <div class="choices">${o.options.map((c) => `<button class="choice" data-pick="${c.id}"><b>${esc(c.label)}</b><span>${esc(c.sub)}</span>${(c.voices ?? []).map((v) => `<span class="voice">“${esc(v.text)}”<small>${esc(v.who)}</small></span>`).join('')}</button>`).join('')}</div>
    </div></div>`);
    root().querySelectorAll<HTMLElement>('[data-pick]').forEach((el) => el.addEventListener('click', () => {
      sfx.click(); root().querySelector('[data-choice]')?.remove(); pick(el.dataset.pick!);
    }));
  }

  private modal(title: string, body: string, onClose?: () => void) {
    root().insertAdjacentHTML('beforeend', `<div class="veil" data-modal><div class="card modal"><h2>${esc(title)}</h2>${body}
      <button class="btn" data-a="close">Close</button></div></div>`);
    on('close', () => { root().querySelector('[data-modal]')?.remove(); onClose?.(); });
  }

  /** Uggla's Book: an index first. New pages have a dot. */
  private logModal() {
    const p = this.p(), pages = bookPages(p);
    const row = (g: (typeof pages)[number]) => `<button class="pg" data-page="${g.id}"><span class="pgic">${g.art ? portraitSvg(g.art, 0.5) : g.icon}</span><span><b>${esc(g.title)}</b><small>${esc(g.sub)}</small></span>${seen(p, g.key) ? '' : '<i class="ping"></i>'}</button>`;
    this.modal('Uggla’s Book', SECTIONS.map((s) => { const own = pages.filter((g) => g.section === s.id); return own.length ? `<div class="k bookk">${esc(s.title)}</div>${own.map(row).join('')}` : ''; }).join('') || '<p>Nothing here yet.</p>', () => this.grove());
    root().querySelectorAll<HTMLElement>('[data-page]').forEach((el) => el.addEventListener('click', () => { sfx.click(); this.page(el.dataset.page!); }));
  }

  private page(id: string) {
    const p = this.p(), g = bookPages(p).find((x) => x.id === id);
    if (!g) return;
    markSeen(p, g.key); saveProfile(p);
    root().querySelector('[data-modal]')?.remove();
    const f = FOLK.find((x) => 'folk:' + x.id === id), kept = f && p.folk[f.id] === 'kept';
    root().insertAdjacentHTML('beforeend', `<div class="veil" data-modal><div class="card modal bookpage">
      ${g.art ? `<div class="bigpic">${portraitSvg(g.art, 1.3)}</div>` : `<div class="bigpic icon">${g.icon}</div>`}<h2>${esc(g.title)}</h2>
      ${g.count ? `<div class="k2 center">${esc(g.count)}</div>` : ''}${g.bar !== undefined ? `<div class="bar"><i style="width:${g.bar * 100}%"></i></div>` : ''}
      ${g.text.map((t) => (t.startsWith('"') ? `<p class="page">“${esc(t.replace(/^"|"$/g, ''))}”</p>` : `<p>${esc(t)}</p>`)).join('')}
      ${kept ? '<button class="btn ghost" data-a="giveback">Give it back</button>' : ''}
      <button class="btn" data-a="back">Back to the book</button></div></div>`);
    on('back', () => { sfx.click(); root().querySelector('[data-modal]')?.remove(); this.logModal(); });
    on('giveback', () => { sfx.click(); root().querySelector('[data-modal]')?.remove(); this.h.giveBack(f!.id); });
  }

  private journeyModal() {
    const p = this.p();
    this.modal('Chapters', CHAPTERS.map((c) => {
      const here = c.id === p.chapter, won = p.chaptersWon.includes(c.id);
      const go = !here && canTravel(p, c.id);
      return `<div class="stop ${here || go ? '' : 'fog'} ${here ? 'here' : ''}"><div class="k">${c.subtitle} · ${c.season}${won ? ' · won ✓' : ''}${here ? ' · you are here' : ''}</div><b>${esc(c.name)}</b>
        <p>${esc(c.teaser)}</p>${go ? `<button class="btn travel" data-travel="${c.id}">${p.visited.includes(c.id) ? 'Return' : 'Begin'}</button>` : ''}</div>`;
    }).join('') + `<div style="text-align:center;margin:4px 0 10px"><button class="link" data-a="copylog">Copy play log</button><button class="link" data-a="sound">${p.sound ? 'Sound on' : 'Sound off'}</button><button class="link" data-a="reset">Start over</button>${devOn() ? '<button class="link" data-a="dev">Dev</button>' : ''}</div><div class="build" data-version>Version ${__BUILD__} · slot ${activeSlot()}</div>`);
    this.versionTaps(root().querySelector('[data-modal] [data-version]'));
    on('dev', () => this.devMenu());
    root().querySelectorAll<HTMLElement>('[data-travel]').forEach((el) => el.addEventListener('click', () => { root().querySelector('[data-modal]')?.remove(); this.h.travel(el.dataset.travel!); }));
    on('sound', () => { this.h.toggleSound(); root().querySelector('[data-modal]')?.remove(); this.journeyModal(); });
    on('copylog', () => this.copyLog());
    on('reset', () => { if (confirm('Start over? Your progress will be lost.')) this.h.newGame(); });
  }
}

const priceText = (c: { amber?: number; rings?: number; logs?: number }) => [c.amber ? `◆ ${c.amber}` : '', c.rings ? `◉ ${c.rings}` : '', c.logs ? `🪵 ${c.logs}` : ''].filter(Boolean);
const BLUE_STONE = '<svg viewBox="0 0 48 48" width="40" height="40"><path d="M24 5L41 18L34 42H13L7 20Z" fill="#8fc4ee" stroke="#3a2a1e" stroke-width="2.4" stroke-linejoin="round"/><path d="M17 18L25 11" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></svg>';

/** A bud as the Tree screen shows it. */
export interface BudView { id: string; bough: BoughId; level: number; max: number; state: 'closed' | 'available' | 'can' | 'owned'; selected: boolean; fresh: boolean; amber: boolean }

function on(action: string, f: () => void) {
  root().querySelectorAll<HTMLElement>(`[data-a="${action}"]`).forEach((el) => {
    if (!el.dataset.bound) { el.dataset.bound = '1'; el.addEventListener('click', f); }
  });
}

/** The Chapter to go on to, once this one is won and the next is not begun yet. Replay stays in Chapters. */
function nextChapter(p: Profile) {
  if (!p.chaptersWon.includes(p.chapter)) return undefined;
  const here = CHAPTERS.find((c) => c.id === p.chapter)!;
  const n = CHAPTERS.find((c) => c.index === here.index + 1);
  return n && canTravel(p, n.id) && !p.visited.includes(n.id) ? n : undefined;
}

const closed0 = (p: Profile, s: (typeof SKILLS)[number]) => skillState(p, s) === 'gated';
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
