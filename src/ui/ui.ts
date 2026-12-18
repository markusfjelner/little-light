// DOM screens: title, Uggla's speech, battle HUD, round results, and the grove with the
// skill tree. Only what the player has unlocked is shown.
import { CHAPTERS } from '../data/chapters';
import { SKILLS, skillById, type SkillDef } from '../data/skills';
import { LOGS, milestoneText } from '../data/logs';
import type { BudView } from '../render/GameScene';
import { AMBER } from '../data/quests';
import { copyLog } from '../meta/playlog';
import { activeSlot, devOn, setDev, slotSummary, snapshots, SLOTS, type SlotId } from '../meta/slots';
import { CAMP, campLevel } from '../data/ironworks';
import { ENEMIES } from '../data/enemies';
import { owlSvg, portraitSvg } from '../render/art';
import { standingWord, type DealDef } from '../data/deals';
import { BARROWS, barrowLevel } from '../meta/profile';
import { sfx } from '../render/sfx';
import {
  affordableSkills, bestTime, buySkill, canAfford, canTravel, price, compileConfig, configAt, currentQuest, level, markSeen, maxLevel, saveProfile, seen, skillState, visibleSkills,
  type Profile, type RoundSummary,
} from '../meta/profile';
import type { Battle } from '../sim/battle';

const root = () => document.getElementById('ui')!;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const OWL = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(owlSvg(240));
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const ENEMY_PLURAL: Record<string, [string, string]> = {
  woodcutter: ['woodcutter', 'woodcutters'], hound: ['hound', 'hounds'], foreman: ['foreman', 'foremen'], ironJarl: ['Iron Jarl', 'Iron Jarl'],
  walker: ['Barrow-walker', 'Barrow-walkers'], barrowLight: ['Barrow light', 'Barrow lights'], risen: ['Risen', 'Risen'], barrowQueen: ['Barrow Queen', 'Barrow Queen'],
  thrower: ['axe-thrower', 'axe-throwers'], helmet: ['helmet-wearer', 'helmet-wearers'], wisp: ['frost wisp', 'frost wisps'], rimeHag: ['Rime Hag', 'Rime Hag'],
};
const SOURCE: Record<string, string> = {
  light: 'Light', mirror: 'Mirror light', trail: 'Sun trail', sunburn: 'Sunburn', hedgehog: 'Hedgehogs', bee: 'Bees', queen: 'The queen',
  fox: 'Foxes', thorns: 'Thorn bark', spikes: 'Iron spikes', risen: 'The Risen', sunbeams: 'Sunbeams', amber: 'Amber',
};


export interface Handlers {
  inBattle?: () => boolean;
  pickSlot: (id: SlotId) => void;
  dev?: (action: 'boss' | 'speed' | 'rings' | 'amber' | 'export' | 'import' | 'snapshot', arg?: string) => void;
  devSpeed?: () => number;
  begin: () => void;
  newGame: () => void;
  start: () => void;
  resume: () => void;
  retreat: () => void;
  toggleSound: () => void;
  onSkill: () => void;
  cast: (index: number) => void;
  showBuds: (views: BudView[]) => void;
  focus: (y: number) => void;
  travel: (chapter: string) => void;
}

export class UI {
  selected: string | null = null;
  private hudEls: Record<string, HTMLElement> = {};
  private hudT = 0;
  private amberKey = '';

  constructor(private p: () => Profile, private h: Handlers) {}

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
        <span>${name}${s.empty ? '' : ` · round ${s.rounds}`}</span></button>`;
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
    const snaps = snapshots();
    const ago = (t: number) => { const m = Math.round((Date.now() - t) / 60000); return m < 60 ? `${m} min` : m < 1440 ? `${Math.round(m / 60)} h` : `${Math.round(m / 1440)} d`; };
    const list = snaps.length ? snaps.map((sn, i) => {
      const ch = CHAPTERS.find((c) => c.id === sn.chapter);
      const old = sn.build.split('-')[0] !== __BUILD__.split('-')[0];
      return `<button class="snap" data-snap="${i}"><b>After round ${sn.round} · ${esc(ch?.subtitle ?? sn.chapter)}</b>
        <span>${sn.won ? 'won' : `stood ${clock(sn.time)}`} · slot ${sn.slot} · ${ago(sn.at)} ago${old ? ' · <i>older version</i>' : ''}</span></button>`;
    }).join('') : '<div class="sub">Snapshots appear here after each round.</div>';
    this.modal('Dev menu', `
      <div class="devgrid">
        ${inBattle ? `<button class="btn small" data-a="dev-boss">Jump to the boss</button>` : ''}
        <button class="btn small" data-a="dev-speed">Speed ${this.h.devSpeed?.() ?? 1}×</button>
        <button class="btn small" data-a="dev-rings">+500 rings</button>
        <button class="btn small" data-a="dev-amber">+5 amber</button>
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


  /** Uggla speaks. A tap anywhere shows the next line. */
  owl(lines: string[], done: () => void) {
    lines = lines.filter(Boolean);
    if (!lines.length) { done(); return; }
    let i = 0;
    root().querySelector('.owl')?.remove();
    root().insertAdjacentHTML('beforeend', `<div class="owl"><div class="owl-row"><img src="${OWL}" alt=""><div class="bubble">
      <div class="who">Uggla</div><p></p><span class="more">▾</span></div></div></div>`);
    const el = root().querySelector<HTMLElement>('.owl')!;
    const img = el.querySelector('img')!;
    const show = () => {
      el.querySelector('p')!.textContent = lines[i];
      img.classList.remove('talk'); void img.offsetWidth; img.classList.add('talk');
    };
    show();
    el.addEventListener('click', () => { sfx.click(); if (++i < lines.length) show(); else { el.remove(); done(); } });
  }

  /** A short remark during battle that does not stop play. */
  say(text: string) {
    root().querySelector('.say')?.remove();
    root().insertAdjacentHTML('beforeend', `<div class="say"><img src="${OWL}" alt=""><span>${esc(text)}</span></div>`);
    const el = root().lastElementChild!;
    // Long enough to read while playing: a base, plus time for every word.
    setTimeout(() => el.remove(), 2600 + text.split(' ').length * 280);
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
    </div><div class="amberbar">${[0, 1, 2].map((i) => `<button class="amber empty" data-cast="${i}"><span></span></button>`).join('')}</div>`;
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
    e.hp.className = 'health' + (f < 0.35 ? ' low' : '');
    (e.hp.firstElementChild as HTMLElement).style.width = `${f * 100}%`;
    e.time.textContent = clock(b.time);
    if (b.boss) { e.boss.classList.add('on'); e.bossname.textContent = b.boss.def.name; e.bosshp.style.width = `${Math.max(0, b.boss.hp / b.boss.maxHp) * 100}%`; }
    const key = b.amber.join(',');
    if (key !== this.amberKey) {
      this.amberKey = key;
      root().querySelectorAll<HTMLElement>('[data-cast]').forEach((el, i) => {
        const k = b.amber[i];
        el.className = 'amber ' + (k ?? 'empty');
        el.querySelector('span')!.textContent = k ? AMBER[k].name : '';
      });
    }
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
  results(sum: RoundSummary, canAgain: boolean, onTree: () => void, onAgain: () => void) {
    const p = this.p(), s = sum.stats;
    const sources = Object.keys({ ...s.damageBy, ...s.killsBy }).filter((k) => (s.damageBy[k] ?? 0) >= 1 || (s.killsBy[k] ?? 0) > 0)
      .sort((a, b) => (s.damageBy[b] ?? 0) - (s.damageBy[a] ?? 0));
    const maxDmg = Math.max(1, ...sources.map((k) => s.damageBy[k] ?? 0));
    const ours = sources.map((k) => `<tr><td>${esc(SOURCE[k] ?? k)}</td><td>${s.killsBy[k] ?? 0}</td><td><span class="mini" style="width:${((s.damageBy[k] ?? 0) / maxDmg) * 100}%"></span>${Math.round(s.damageBy[k] ?? 0)}</td></tr>`).join('');
    const hurt = Object.entries(s.treeDamage).sort((a, b) => b[1] - a[1]);
    const maxHurt = Math.max(1, ...hurt.map(([, d]) => d));
    const kinds = Object.keys(s.amberCast) as (keyof typeof AMBER)[];
    const amberRows = kinds.map((k) => `<tr><td><i class="dot ${k}"></i> ${esc(AMBER[k].name)}</td><td>${s.amberCast[k]}</td><td>${s.amberHit[k] ?? 0}</td></tr>`).join('');
    const theirs = hurt.map(([k, d]) => `<tr><td>${esc(cap(ENEMY_PLURAL[k]?.[1] ?? k))}</td><td>${s.kills[k] ?? 0}</td><td><span class="mini red" style="width:${(d / maxHurt) * 100}%"></span>${Math.round(d)}</td></tr>`).join('');
    const q = sum.questDone, active = currentQuest(p);
    const prog = active && p.quests[active.id] ? p.quests[active.id].progress : 0;
    root().insertAdjacentHTML('beforeend', `<div class="veil"><div class="card results">
      <div class="k">${sum.won ? 'Victory' : 'The tree fell'}</div>
      <h2>${sum.won ? `${esc(ENEMIES[CHAPTERS.find((c) => c.id === p.chapter)!.boss]?.name ?? 'The boss')} is beaten!` : `It stood ${clock(s.time)}`}</h2>
      <div class="sub">${sum.won ? `In ${clock(s.time)}` : sum.newBest ? 'Longer than ever before!' : `Best here: ${clock(bestTime(p))}`}</div>
      ${ours ? `<table class="tbl"><thead><tr><th>Your side</th><th>Drove off</th><th>Damage</th></tr></thead><tbody>${ours}</tbody></table>` : ''}
      ${theirs || s.treeHealed ? `<table class="tbl"><thead><tr><th>The tree</th><th>Driven off</th><th>Hurt it</th></tr></thead><tbody>${theirs}
        ${s.treeHealed ? `<tr class="heal"><td>Healed</td><td></td><td>+${Math.round(s.treeHealed)}</td></tr>` : ''}</tbody></table>` : ''}
      ${amberRows ? `<table class="tbl"><thead><tr><th>Amber</th><th>Used</th><th>Caught</th></tr></thead><tbody>${amberRows}</tbody></table>` : ''}
      ${s.amberDropped || s.amberAway ? `<div class="qline">${s.amberDropped ? `${s.amberDropped} amber dropped by Barrow-walkers` : ''}${s.amberDropped && s.amberAway ? ' · ' : ''}${s.amberAway ? `${s.amberAway} carried into the barrows` : ''}</div>` : ''}
      ${s.risenUp ? `<div class="qline">${s.risenUp} rose again</div>` : ''}
      ${s.logsAway ? `<div class="qline">${s.logsAway} log${s.logsAway === 1 ? '' : 's'} carried off to the camp</div>` : ''}
      ${s.amberFound.length ? `<div class="qline">Dug up: ${s.amberFound.map((k) => AMBER[k].name).join(', ')}</div>` : ''}
      <div class="gains"><div class="gain"><b>◉ ${sum.rings}</b><span>growth rings</span></div>${s.logsPicked ? `<div class="gain logg"><b>🪵 ${s.logsPicked}</b><span>log${s.logsPicked === 1 ? '' : 's'} saved</span></div>` : ''}${sum.tapLogs ? `<div class="gain logg"><b>🪵 ${sum.tapLogs}</b><span>from the Tap</span></div>` : ''}${sum.banked ? `<div class="gain amberg"><b>◆ ${sum.banked}</b><span>amber kept</span></div>` : ''}</div>
      ${sum.logs.map((l) => `<div class="qline done"><b>${esc(l.name)}: ${l.count}</b> — ${esc(l.reward)}${l.opens.length ? `, a new bud: ${esc(l.opens.join(', '))}` : ''}</div>`).join('')}
      ${q ? `<div class="qline done"><b>${esc(q.name)}</b> — ${esc(q.reward.text)}</div>`
        : active && p.rounds > 1 ? `<div class="qline"><b>${esc(active.name)}</b> — ${esc(active.desc)}<div class="bar"><i style="width:${(prog / active.goal) * 100}%"></i></div></div>` : ''}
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
        ${p.amberBank > 0 || SKILLS.some((k) => k.currency === 'amber' && level(p, k.id) > 0) ? `<div class="chip amberchip">◆ <span data-bank>${p.amberBank}</span></div>` : ''}
        ${p.logsHeld > 0 ? `<div class="chip logchip">🪵 ${p.logsHeld}</div>` : ''}
        ${p.campGone ? '<button class="chip campchip" data-a="camp">⛺ gone</button>' : p.logsAway > 0 || p.deals.band ? `<button class="chip campchip" data-a="camp">⛺${p.chapter === 'grove' ? ` ${esc(CAMP.names[campLevel(p.logsAway)])}` : ''}</button>` : ''}
        ${p.chapter === 'autumn' ? `<button class="chip campchip" data-a="barrows">⚱ ${['asleep', '1 open', '3 open', 'all open'][p.endings.autumn === 'turn' ? 0 : barrowLevel(p.amberAway)]}</button>` : ''}
        <span class="spacer"></span>
        ${p.rounds >= 2 ? '<button class="iconbtn" data-a="log" aria-label="Uggla’s Book">📖</button>' : ''}
        ${p.rounds >= 4 ? `<button class="iconbtn" data-a="journey" aria-label="Chapters">📜${CHAPTERS.some((c) => c.id !== p.chapter && canTravel(p, c.id) && !p.visited.includes(c.id)) ? '<i class="ping"></i>' : ''}</button>` : ''}</div>
      <div class="sheet">
        ${quest ? `<div class="task"><img src="${OWL}" alt=""><div><b>${esc(quest.name)}</b><small>${esc(quest.desc)}${quest.mode === 'total' && p.quests[quest.id] ? ` (${Math.floor(p.quests[quest.id].progress)}/${quest.goal})` : ''}</small></div></div>` : ''}
        <div class="detail">${this.detail()}</div>
        <div class="foot">${this.footHtml()}</div>
      </div>`;
    on('start', () => { sfx.click(); this.h.start(); });
    this.bindNext();
    on('log', () => { sfx.click(); this.logModal(); });
    on('journey', () => { sfx.click(); this.journeyModal(); });
    on('barrows', () => {
      sfx.click();
      if (p.endings.autumn === 'turn') { this.say('The barrows are closed. She sleeps, and will wake in spring.'); return; }
      const lvl = barrowLevel(p.amberAway), next = BARROWS.levels[lvl + 1];
      this.say(`${p.amberAway} piece${p.amberAway === 1 ? '' : 's'} of amber went into the barrows.${next ? ` At ${next}, they wake further: more of them, and stronger.` : ' They are wide awake.'}`);
    });
    on('camp', () => {
      sfx.click();
      if (p.campGone) { this.say('The camp is gone. Only the fire pits are left, and the Ironworks remember who did it.'); return; }
      const lvl = campLevel(p.logsAway), next = CAMP.levels[lvl + 1];
      const st = standingWord(p.standing.ironworks);
      this.say(`The Ironworks camp: ${CAMP.names[lvl].toLowerCase()}. ${p.logsAway} log${p.logsAway === 1 ? '' : 's'} of our tree went there.${next ? ` At ${next}, it grows again.` : ''} To them we are: ${st}.`);
    });
    this.bindDetail();
    this.h.showBuds(this.budViews());
    visibleSkills(p).forEach((s) => markSeen(p, 'skill:' + s.id));
    saveProfile(p);
  }

  private footHtml() {
    const p = this.p(), ready = affordableSkills(p).length;
    const chapterName = CHAPTERS.find((c) => c.id === p.chapter)?.name ?? '';
    const next = nextChapter(p);
    return `<div class="footrow"><div class="purse"><b>◉ <span data-rings>${Math.floor(p.rings)}</span></b>${ready ? `<small>${ready} bud${ready > 1 ? 's' : ''} ready</small>` : `<small>${esc(chapterName)}</small>`}</div>
      ${next ? `<button class="btn" data-a="next">Begin ${esc(next.subtitle)} →</button>` : `<button class="btn ${ready ? 'calm' : ''}" data-a="start">Defend</button>`}</div>`;
  }

  private bindNext() {
    on('next', () => { sfx.click(); const n = nextChapter(this.p()); if (n) this.h.travel(n.id); });
  }

  select(id: string) {
    sfx.click();
    this.selected = this.selected === id ? null : id;
    this.refresh();
    if (this.selected) this.h.focus(skillById(id).spot[1]);
  }

  private refresh() {
    const det = root().querySelector('.detail');
    if (det) det.innerHTML = this.detail();
    const foot = root().querySelector('.foot');
    if (foot) { foot.innerHTML = this.footHtml(); on('start', () => { sfx.click(); this.h.start(); }); this.bindNext(); }
    const bank = root().querySelector('[data-bank]');
    if (bank) bank.textContent = String(this.p().amberBank);
    this.bindDetail();
    this.h.showBuds(this.budViews());
  }

  private bindDetail() {
    on('buy', () => {
      const p = this.p();
      if (this.selected && buySkill(p, this.selected)) { sfx.buy(); saveProfile(p); this.h.onSkill(); this.refresh(); }
    });
  }

  budViews(): BudView[] {
    const p = this.p();
    const shown = (id: string) => { const st = skillState(p, skillById(id)); return st === 'available' || st === 'owned'; };
    const views: BudView[] = [];
    for (const s of SKILLS) {
      const st = skillState(p, s);
      const parentShown = !s.parent || shown(s.parent.skill);
      if (st === 'hidden' && !(s.parent && parentShown)) continue;
      const from: [number, number] = s.parent ? skillById(s.parent.skill).spot : s.branch === 'roots' ? [360, 712] : s.branch === 'winter' ? [360, 352] : s.branch === 'iron' ? [318, 684] : [360, 628];
      const closed = st === 'hidden' || st === 'gated';
      const l = level(p, s.id);
      views.push({
        id: s.id, icon: s.icon, x: s.spot[0], y: s.spot[1], level: l, max: maxLevel(p, s), from,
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
      const why = st === 'hidden'
        ? `Opens when ${esc(skillById(s.parent!.skill).name)} reaches level ${s.parent!.level}.`
        : `Opens after driving off ${s.gate!.count} ${esc(ENEMY_PLURAL[s.gate!.enemy]?.[1] ?? s.gate!.enemy)} (${Math.min(s.gate!.count, p.log[s.gate!.enemy] ?? 0)} so far).`;
      return `<div class="d-row"><div class="d-ic closed"></div><div class="d-tx"><b>A closed bud</b><div class="d-why">${why}</div></div></div>`;
    }
    const l = level(p, s.id), cost = price(p, s), can = st === 'available' && canAfford(p, s);
    const now = s.show(l > 0 ? compileConfig(p) : configAt(p, s.id, 0));
    const next = st === 'owned' ? null : s.show(configAt(p, s.id, l + 1));
    const rows = now.map(([label, v], i) => `<div class="d-stat"><span>${esc(label)}</span><b>${esc(v)}${next ? ` <i>→</i> <em>${esc(next[i][1])}</em>` : ''}</b></div>`).join('');
    return `<div class="d-row"><div class="d-ic">${s.icon}</div><div class="d-tx">
        <b>${esc(s.name)}</b>${maxLevel(p, s) > 1 ? ` <small>${l}/${maxLevel(p, s)}</small>` : ''}
        <div class="d-desc">${esc(s.desc)}</div>${rows}</div>
      ${st === 'owned' ? '' : `<button class="buy ${s.currency === 'amber' ? 'amberbuy' : ''}" data-a="buy" ${can ? '' : 'disabled'}>${[cost.amber ? `◆ ${cost.amber}` : '', cost.rings ? `◉ ${cost.rings}` : '', cost.logs ? `🪵 ${cost.logs}` : ''].filter(Boolean).join('<br>')}</button>`}</div>`;
  }

  /** A Faction's Voice offers a Deal. You can always say no. */
  deal(d: DealDef, answer: (yes: boolean) => void) {
    const p = this.p();
    const who = d.who === 'forge' ? { name: 'The Forge-master', art: 'forgemaster' } : d.who === 'wakeful' ? { name: 'The Wakeful', art: 'wakeful' } : { name: 'The Iron Jarl', art: 'ironJarl0' };
    const amber = d.currency === 'amber';
    root().insertAdjacentHTML('beforeend', `<div class="veil" data-deal><div class="card deal">
      <div class="dealtop"><div class="portrait">${portraitSvg(who.art, d.who === 'jarl' ? 0.9 : 1.6)}</div><div><div class="k">A Deal</div><h2>${esc(who.name)}</h2></div></div>
      ${d.lines.map((l) => `<p class="says">${esc(l)}</p>`).join('')}
      <div class="terms"><div><b>You give</b><span>${amber ? `◆ ${d.price} amber <small>(you have ${p.amberBank})</small>` : `🪵 ${d.price} Logs <small>(you have ${p.logsHeld})</small>`}</span></div><div><b>You get</b><span>${esc(d.gives)}</span></div>
      <small>${amber ? 'The tree will show it.' : 'Logs you give her go to the camp, and it grows.'}</small></div>
      <div class="btns"><button class="btn ghost" data-a="dealno">No</button><button class="btn" data-a="dealyes">Deal</button></div></div></div>`);
    const close = (yes: boolean) => { sfx.click(); root().querySelector('[data-deal]')?.remove(); answer(yes); };
    on('dealyes', () => close(true));
    on('dealno', () => close(false));
  }

  /** How a Chapter ends: both Voices speak, and you choose one of three ways. */
  chapterEnding(o: { kicker: string; title: string; voices: { art: string; scale: number; line: string }[]; options: { id: string; label: string; sub: string }[] }, pick: (id: string) => void) {
    root().insertAdjacentHTML('beforeend', `<div class="veil" data-ending><div class="card deal ending">
      <div class="k">${esc(o.kicker)}</div><h2>${esc(o.title)}</h2>
      ${o.voices.map((v) => `<div class="dealtop"><div class="portrait">${portraitSvg(v.art, v.scale)}</div><p class="says">${esc(v.line)}</p></div>`).join('')}
      <div class="choices">${o.options.map((c) => `<button class="choice" data-end="${c.id}"><b>${esc(c.label)}</b><span>${esc(c.sub)}</span></button>`).join('')}</div>
    </div></div>`);
    root().querySelectorAll<HTMLElement>('[data-end]').forEach((el) => el.addEventListener('click', () => {
      sfx.click(); root().querySelector('[data-ending]')?.remove(); pick(el.dataset.end!);
    }));
  }

  private modal(title: string, body: string, onClose?: () => void) {
    root().insertAdjacentHTML('beforeend', `<div class="veil" data-modal><div class="card modal"><h2>${esc(title)}</h2>${body}
      <button class="btn" data-a="close">Close</button></div></div>`);
    on('close', () => { root().querySelector('[data-modal]')?.remove(); onClose?.(); });
  }

  private logModal() {
    const p = this.p();
    this.modal('Uggla\'s Book', LOGS.filter((lg) => (p.log[lg.enemy] ?? 0) > 0).map((lg) => {
      const n = p.log[lg.enemy] ?? 0;
      const next = lg.milestones.find((m) => m.count > n);
      const opens = next ? SKILLS.filter((k) => k.gate?.enemy === lg.enemy && k.gate.count === next.count).map((k) => k.name) : [];
      return `<div class="logrow"><div class="logtop"><b>${esc(lg.name)}</b><span>${n}${next ? ` / ${next.count}` : ' ✓'}</span></div>
        ${next ? `<div class="bar"><i style="width:${(n / next.count) * 100}%"></i></div><small>${esc(milestoneText(next))}${opens.length ? ` · opens ${esc(opens.join(', '))}` : ''}</small>` : ''}
        ${lg.milestones.filter((m) => m.page && n >= m.count).map((m) => `<p class="page">“${esc(m.page!)}”</p>`).join('')}</div>`;
    }).join(''));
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

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
