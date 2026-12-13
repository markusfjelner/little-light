// DOM screens: title, the owl's speech, battle HUD, round results and the grove between rounds.
// Only what the player has unlocked is shown.
import { CHAPTERS } from '../data/chapters';
import { SKILLS, type SkillDef } from '../data/skills';
import { owlSvg } from '../render/art';
import { sfx } from '../render/sfx';
import {
  affordableSkills, buySkill, currentQuest, level, markSeen, saveProfile, seen, shopItems, skillState, visibleSkills,
  type Profile, type RoundSummary,
} from '../meta/profile';
import type { Battle } from '../sim/battle';

const root = () => document.getElementById('ui')!;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const OWL = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(owlSvg(160));
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

type Tab = 'skills' | 'supplies' | 'journey';

export interface Handlers {
  begin: () => void;
  newGame: () => void;
  start: () => void;
  resume: () => void;
  retreat: () => void;
  toggleSound: () => void;
  onSkill: () => void;
}

export class UI {
  tab: Tab = 'skills';
  buys: Record<string, number> = {};
  private hudEls: Record<string, HTMLElement> = {};
  private hudT = 0;

  constructor(private p: () => Profile, private h: Handlers) {}

  clear() { root().innerHTML = ''; this.hudEls = {}; }

  title(hasSave: boolean) {
    root().innerHTML = `<div class="title">
      <h1>The Guardian Tree</h1><p>A story about a tree, an owl, and a little light.</p>
      <button class="btn" data-a="go">${hasSave ? 'Continue' : 'Begin'}</button>
      ${hasSave ? '<button class="link" data-a="new">Start over</button>' : ''}</div>`;
    on('go', () => { sfx.click(); this.h.begin(); });
    on('new', () => { if (confirm('Start over? Your progress will be lost.')) this.h.newGame(); });
  }

  /** Uggla speaks. Tap to go to the next line. */
  owl(lines: string[], done: () => void) {
    lines = lines.filter(Boolean);
    if (!lines.length) { done(); return; }
    let i = 0;
    root().querySelector('.owl')?.remove();
    root().insertAdjacentHTML('beforeend', `<div class="owl veiled"><img src="${OWL}" alt=""><div class="bubble">
      <div class="who">Uggla</div><p></p><div class="next"></div></div></div>`);
    const el = root().querySelector<HTMLElement>('.owl')!;
    const show = () => {
      el.querySelector('p')!.textContent = lines[i];
      el.querySelector('.next')!.textContent = i < lines.length - 1 ? 'tap ›' : 'tap to continue ›';
    };
    show();
    el.addEventListener('click', () => {
      sfx.click();
      if (++i < lines.length) show(); else { el.remove(); done(); }
    });
  }

  /** A short owl remark during battle that does not stop play. */
  say(text: string) {
    root().querySelector('.say')?.remove();
    root().insertAdjacentHTML('beforeend', `<div class="say"><img src="${OWL}" alt=""><span>${esc(text)}</span></div>`);
    const el = root().lastElementChild!;
    setTimeout(() => el.remove(), 3700);
  }

  // ── Battle HUD ──
  hud() {
    const p = this.p();
    root().innerHTML = `<div class="hud">
      <div class="hrow">
        <div class="health" data-h="hp"><i></i></div>
        <div class="clock"><span data-h="time">0:00</span>${p.bestTime > 0 ? `<small>best ${clock(p.bestTime)}</small>` : ''}</div>
        <button class="pause" data-a="pause" aria-label="Pause">II</button>
      </div>
      <div class="bossbar" data-h="boss"><b>The Iron Jarl</b><div class="health"><i data-h="bosshp"></i></div></div>
    </div>`;
    root().querySelectorAll<HTMLElement>('[data-h]').forEach((el) => (this.hudEls[el.dataset.h!] = el));
    on('pause', () => this.pauseMenu());
  }

  updateHud(b: Battle) {
    const now = performance.now();
    if (now - this.hudT < 80 || !this.hudEls.hp) return;
    this.hudT = now;
    const f = Math.max(0, b.tree.hp / b.tree.max);
    this.hudEls.hp.className = 'health' + (f < 0.35 ? ' low' : '');
    (this.hudEls.hp.firstElementChild as HTMLElement).style.width = `${f * 100}%`;
    this.hudEls.time.textContent = clock(b.time);
    if (b.boss) {
      this.hudEls.boss.classList.add('on');
      this.hudEls.bosshp.style.width = `${Math.max(0, b.boss.hp / b.boss.maxHp) * 100}%`;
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
        <button class="link" data-a="retreat">Give up</button></div></div></div>`);
    const close = () => { root().querySelector('[data-pause]')?.remove(); this.pausedHook?.(false); };
    on('resume', () => { close(); this.h.resume(); });
    on('retreat', () => { close(); this.h.retreat(); });
    on('sound', () => { this.h.toggleSound(); close(); this.pauseMenu(); });
  }
  pausedHook: ((on: boolean) => void) | null = null;

  // ── After a round ──
  results(sum: RoundSummary, onDone: () => void) {
    const p = this.p(), s = sum.stats;
    const q = sum.questDone;
    const active = currentQuest(p);
    const prog = active && p.quests[active.id] ? p.quests[active.id].progress : 0;
    root().insertAdjacentHTML('beforeend', `<div class="veil"><div class="card">
      <div class="k">${sum.won ? 'Victory' : 'The tree fell'}</div>
      <h2>${sum.won ? 'The grove is safe!' : `It stood ${Math.floor(s.time)} seconds`}</h2>
      <div class="sub">${sum.won ? 'The Iron Jarl runs north.' : sum.newBest ? 'Longer than ever before!' : `Your best: ${Math.floor(p.bestTime)} seconds`}</div>
      <div class="gains">
        <div class="gain"><b>◉ ${sum.rings}</b><span>growth rings</span></div>
        ${p.offeringsUnlocked ? `<div class="gain"><b>❀ ${sum.offerings}</b><span>offerings for next round</span></div>` : ''}
      </div>
      ${q ? `<div class="qline done"><b>Task done: ${esc(q.name)}</b><br>${esc(q.reward.text)}</div>`
        : active && p.rounds > 1 ? `<div class="qline"><b>${esc(active.name)}</b> — ${esc(active.desc)}<div class="bar"><i style="width:${(prog / active.goal) * 100}%"></i></div></div>` : ''}
      <button class="btn" data-a="ok">Continue</button></div></div>`);
    on('ok', () => { sfx.click(); onDone(); });
  }

  // ── The grove between rounds ──
  tabs(): Tab[] {
    const p = this.p(), t: Tab[] = ['skills'];
    if (p.offeringsUnlocked) t.push('supplies');
    if (p.rounds >= 4) t.push('journey');
    return t;
  }

  grove() {
    const p = this.p();
    const tabs = this.tabs();
    if (!tabs.includes(this.tab)) this.tab = 'skills';
    const quest = currentQuest(p);
    const names: Record<Tab, string> = { skills: 'Growth', supplies: 'Offerings', journey: 'Journey' };
    const newSkills = visibleSkills(p).some((s) => !seen(p, 'skill:' + s.id));
    const newItems = shopItems(p).some((i) => !seen(p, 'item:' + i.id));
    root().innerHTML = `
      <div class="top"><div class="chip">◉ ${Math.floor(p.rings)} <small>rings</small></div>
        ${p.offeringsUnlocked ? `<div class="chip">❀ ${p.offerings - this.spent()} <small>offerings</small></div>` : ''}</div>
      <div class="sheet">
        ${tabs.length > 1 ? `<div class="tabs">${tabs.map((t) => `<button class="${t === this.tab ? 'on' : ''}" data-tab="${t}">${names[t]}${
          (t === 'skills' && newSkills && this.tab !== 'skills') || (t === 'supplies' && newItems && this.tab !== 'supplies') ? '<span class="new"></span>' : ''}</button>`).join('')}</div>` : ''}
        <div class="body">
          ${quest ? `<div class="task"><img src="${OWL}" alt=""><div><b>${esc(quest.name)}</b><small>${esc(quest.desc)}${quest.mode === 'total' && p.quests[quest.id] ? ` (${Math.floor(p.quests[quest.id].progress)}/${quest.goal})` : ''}</small></div></div>` : ''}
          ${this.tab === 'skills' ? this.skillsBody() : this.tab === 'supplies' ? this.suppliesBody() : this.journeyBody()}
        </div>
        <div class="foot"><button class="btn" data-a="start">Defend the tree</button></div>
      </div>`;
    root().querySelectorAll<HTMLElement>('[data-tab]').forEach((el) => el.addEventListener('click', () => { sfx.click(); this.tab = el.dataset.tab as Tab; this.grove(); }));
    root().querySelectorAll<HTMLElement>('[data-skill]').forEach((el) => el.addEventListener('click', () => {
      if (buySkill(p, el.dataset.skill!)) { sfx.buy(); saveProfile(p); this.h.onSkill(); this.grove(); }
    }));
    root().querySelectorAll<HTMLElement>('[data-add]').forEach((el) => el.addEventListener('click', () => { this.buys[el.dataset.add!] = (this.buys[el.dataset.add!] ?? 0) + 1; sfx.buy(); this.grove(); }));
    root().querySelectorAll<HTMLElement>('[data-sub]').forEach((el) => el.addEventListener('click', () => { this.buys[el.dataset.sub!] = Math.max(0, (this.buys[el.dataset.sub!] ?? 0) - 1); sfx.click(); this.grove(); }));
    on('start', () => { sfx.click(); this.h.start(); });
    on('sound', () => { this.h.toggleSound(); this.grove(); });
    on('reset', () => { if (confirm('Start over? Your progress will be lost.')) this.h.newGame(); });
    // What is on screen now has been seen.
    if (this.tab === 'skills') visibleSkills(p).forEach((s) => markSeen(p, 'skill:' + s.id));
    if (this.tab === 'supplies') shopItems(p).forEach((i) => markSeen(p, 'item:' + i.id));
    saveProfile(p);
  }

  private skillsBody() {
    const p = this.p();
    const vis = visibleSkills(p);
    const card = (s: SkillDef, depth: number) => {
      const st = skillState(p, s), l = level(p, s.id), cost = s.cost(l + 1), can = st === 'available' && cost <= p.rings;
      const pips = s.maxLevel > 1 ? `<span class="pips">${Array.from({ length: s.maxLevel }, (_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</span>` : '';
      const isNew = !seen(p, 'skill:' + s.id) ? '<span class="newtag">NEW</span>' : '';
      return `<div class="skill ${depth ? 'child' : ''} ${st} ${can ? 'can' : ''}" style="${depth ? `margin-left:${22 * depth}px` : ''}"><div class="ic">${s.icon}</div>
        <div class="tx"><b>${esc(s.name)}</b>${pips}${isNew}<small>${esc(s.desc)}</small></div>
        ${st === 'owned' ? '<button class="buy" disabled>✓</button>' : `<button class="buy" data-skill="${s.id}" ${can ? '' : 'disabled'}>◉ ${cost}</button>`}</div>`;
    };
    // Draw the tree: each skill, then the skills that grew from it, indented.
    const out: string[] = [];
    const walk = (s: SkillDef, depth: number) => {
      out.push(card(s, depth));
      for (const c of vis.filter((x) => x.parent?.skill === s.id)) walk(c, depth + 1);
    };
    for (const s of vis.filter((x) => !x.parent)) walk(s, 0);
    const hint = p.rounds <= 2 ? '<div class="hint">Every time the tree falls it grows a new ring. Spend rings to grow stronger. New skills sprout from the ones you learn.</div>' : '';
    return hint + out.join('');
  }

  private spent() { return shopItems(this.p()).reduce((n, i) => n + Math.min(this.buys[i.id] ?? 0, i.max) * i.cost, 0); }

  validBuys() {
    const p = this.p(); let left = p.offerings;
    const out: Record<string, number> = {};
    for (const i of shopItems(p)) {
      const n = Math.min(this.buys[i.id] ?? 0, i.max, Math.floor(left / i.cost));
      if (n > 0) { out[i.id] = n; left -= n * i.cost; }
    }
    return out;
  }

  private suppliesBody() {
    const p = this.p(), left = p.offerings - this.spent();
    return `<div class="hint">The village leaves offerings at the roots. They last until the next round starts, then they spoil.</div>` +
      shopItems(p).map((i) => {
        const n = this.buys[i.id] ?? 0;
        return `<div class="skill"><div class="ic">${i.icon}</div><div class="tx"><b>${esc(i.name)}</b>${!seen(p, 'item:' + i.id) ? '<span class="newtag">NEW</span>' : ''}<small>${esc(i.desc)} · ❀ ${i.cost}</small></div>
          <div class="stepper"><button data-sub="${i.id}" ${n ? '' : 'disabled'}>−</button><span>${n}</span>
          <button class="add" data-add="${i.id}" ${n < i.max && left >= i.cost ? '' : 'disabled'}>+</button></div></div>`;
      }).join('');
  }

  private journeyBody() {
    const p = this.p();
    return `<div class="hint">The Iron Jarl works for the Winter King. Beyond the grove, winter is waiting.</div>` +
      CHAPTERS.map((c) => {
        const here = c.id === p.chapter;
        return `<div class="stop ${here ? '' : 'fog'}"><div class="k">${c.subtitle} · ${c.season}</div><b>${esc(c.name)}</b>
          <p>${here ? 'Defend the guardian tree from the Iron Jarl.' : esc(c.teaser)}</p></div>`;
      }).join('') +
      `<div style="text-align:center;margin-top:8px"><button class="link" data-a="sound">${p.sound ? 'Sound on' : 'Sound off'}</button><button class="link" data-a="reset">Start over</button></div>`;
  }

  hasNews() { return affordableSkills(this.p()).length > 0; }
}

function on(action: string, f: () => void) {
  root().querySelectorAll<HTMLElement>(`[data-a="${action}"]`).forEach((el) => {
    if (!el.dataset.bound) { el.dataset.bound = '1'; el.addEventListener('click', f); }
  });
}
export { SKILLS };
