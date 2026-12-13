// DOM screens: title, village (prepare / skills / quests / journey), battle HUD, results.
import { CHAPTERS } from '../data/chapters';
import { BRANCHES, SKILLS, type Branch, type Cost } from '../data/skills';
import { SHOP } from '../data/shop';
import { QUESTS, DISCOVERIES, DISCOVERY_ORDER } from '../data/quests';
import { ENEMIES } from '../data/enemies';
import {
  activeQuests, buySkill, canAfford, compileConfig, currentChapter, level, questUnlocked, saveProfile, shopAvailable, skillState,
  type Profile, type RoundSummary,
} from '../meta/profile';
import type { Battle } from '../sim/battle';
import { sfx } from '../render/sfx';

const root = () => document.getElementById('ui')!;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const fmt = (n: number) => (n >= 10000 ? (n / 1000).toFixed(1) + 'k' : String(Math.floor(n)));

export type Tab = 'prepare' | 'skills' | 'quests' | 'journey';

export interface UiHandlers {
  start: () => void;
  newGame: () => void;
  continueGame: () => void;
  toVillage: () => void;
  resume: () => void;
  retreat: () => void;
  toggleSound: () => void;
}

export class UI {
  tab: Tab = 'prepare';
  buys: Record<string, number> = {};
  private hudEls: Record<string, HTMLElement> = {};
  private hudT = 0;

  constructor(private p: () => Profile, private h: UiHandlers) {}

  clear() { root().innerHTML = ''; this.hudEls = {}; }

  // ── Title ──
  title(hasSave: boolean) {
    root().innerHTML = `
      <div class="title">
        <h1>Hearth Tree</h1>
        <p>Keep the ember alive. Winter is coming.</p>
        <button class="big" data-a="${hasSave ? 'continue' : 'new'}">${hasSave ? 'Continue' : 'Begin'}</button>
        ${hasSave ? '<button class="link" data-a="new">Start a new game</button>' : ''}
      </div>`;
    this.bind({ continue: this.h.continueGame, new: () => {
      if (!hasSave || confirm('Start over? Your current progress will be lost.')) this.h.newGame();
    } });
  }

  story(kicker: string, title: string, text: string, button: string, then: () => void) {
    root().insertAdjacentHTML('beforeend', `
      <div class="veil"><div class="card">
        <div class="kicker">${esc(kicker)}</div><h2>${esc(title)}</h2>
        ${text.split('\n').map((t) => `<p>${esc(t)}</p>`).join('')}
        <button class="big" data-a="ok">${esc(button)}</button>
      </div></div>`);
    this.bind({ ok: () => { sfx.click(); then(); } });
  }

  // ── Village ──
  village() {
    const p = this.p();
    const tabs: [Tab, string, string][] = [['prepare', '🔥', 'Prepare'], ['skills', '🌳', 'Skills'], ['quests', '📜', 'Quests'], ['journey', '🗺', 'Journey']];
    const affordable = SKILLS.some((s) => skillState(p, s) === 'available' && canAfford(p, s.cost(level(p, s.id) + 1)));
    root().innerHTML = `
      ${this.topbar()}
      <div class="sheet">
        <div class="sheet-body">${this.tabBody()}</div>
        <nav class="tabs">${tabs.map(([id, ic, name]) =>
          `<button class="${this.tab === id ? 'on' : ''}" data-tab="${id}"><b>${ic}</b>${name}${id === 'skills' && affordable && this.tab !== 'skills' ? '<span class="dot"></span>' : ''}</button>`).join('')}</nav>
      </div>`;
    root().querySelectorAll<HTMLElement>('[data-tab]').forEach((el) =>
      el.addEventListener('click', () => { sfx.click(); this.tab = el.dataset.tab as Tab; this.village(); }));
    this.bindVillage();
  }

  private topbar() {
    const p = this.p();
    const chips = [`<div class="chip">✦ ${fmt(p.xp)} <small>XP</small></div>`, `<div class="chip">🍞 ${fmt(p.bread)} <small>bread</small></div>`];
    if (p.found.amber) chips.push(`<div class="chip">◆ ${fmt(p.amber)} <small>amber</small></div>`);
    if (p.found.iron) chips.push(`<div class="chip">⚙ ${fmt(p.iron)} <small>iron</small></div>`);
    return `<div class="topbar">${chips.join('')}</div>`;
  }

  private tabBody() {
    switch (this.tab) {
      case 'prepare': return this.prepareTab();
      case 'skills': return this.skillsTab();
      case 'quests': return this.questsTab();
      case 'journey': return this.journeyTab();
    }
  }

  private spent() { return SHOP.reduce((s, i) => s + (this.buys[i.id] ?? 0) * i.cost, 0); }

  private prepareTab() {
    const p = this.p(), ch = currentChapter(p);
    const left = p.bread - this.spent();
    const won = p.chaptersWon.includes(ch.id);
    const items = SHOP.filter((i) => shopAvailable(p, i)).map((i) => {
      const n = this.buys[i.id] ?? 0;
      return `<div class="item">
        <div class="ic">${i.icon}</div>
        <div class="tx"><b>${esc(i.name)}</b><small>${esc(i.desc)} · ${i.cost} 🍞</small></div>
        <div class="stepper">
          <button data-sub="${i.id}" ${n ? '' : 'disabled'}>−</button><span>${n}</span>
          <button class="add" data-add="${i.id}" ${n < i.max && left >= i.cost ? '' : 'disabled'}>+</button>
        </div></div>`;
    }).join('');
    return `
      <div class="chapter-head"><h2>${esc(ch.name)}</h2><span>${won ? 'Beaten ✓' : `Best ${Math.round(p.bestProgress * 100)}%`}</span></div>
      <div class="progress" style="margin-bottom:16px"><i style="width:${Math.round(p.bestProgress * 100)}%"></i><em style="left:80%"></em></div>
      <div class="sec">
        <h3>Supplies for this round</h3>
        <div class="breadline"><span>Bread left — unspent bread spoils when the round starts</span><b>🍞 ${left}</b></div>
        ${items}
      </div>
      <button class="big" data-a="start" style="margin:6px auto 8px">Defend the tree</button>
      <div style="text-align:center;color:var(--dim);font-size:12px;margin-top:6px">Round ${p.rounds + 1}${p.rounds ? ` · ${p.wins} won` : ''}</div>`;
  }

  private skillsTab() {
    const p = this.p();
    const order: Branch[] = ['light', 'grove', 'village', 'amber', 'iron'];
    return order.map((br) => {
      const list = SKILLS.filter((s) => s.branch === br && skillState(p, s) !== 'hidden');
      if (!list.length) return '';
      const b = BRANCHES[br];
      return `<div class="sec"><h3>${b.name}</h3><div class="sub">${b.blurb}</div>${list.map((s) => {
        const st = skillState(p, s), l = level(p, s.id);
        const cost = s.cost(l + 1);
        const can = st === 'available' && canAfford(p, cost);
        const pips = s.maxLevel > 1 ? `<span class="pips">${Array.from({ length: s.maxLevel }, (_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</span>` : '';
        let why = esc(s.desc);
        if (st === 'locked') why = '🔒 ' + this.lockReason(s.id);
        if (st === 'teaser') why = '❄ Found in the Frostmarsh (chapter II)';
        const btn = st === 'owned' ? '<button class="buy" disabled>✓</button>'
          : st === 'available' ? `<button class="buy" data-skill="${s.id}" ${can ? '' : 'disabled'}>${costText(cost)}</button>` : '';
        return `<div class="item ${st} ${can ? 'can' : ''}"><div class="ic">${s.icon}</div>
          <div class="tx"><b>${esc(s.name)}${pips}</b><small>${why}</small></div>${btn}</div>`;
      }).join('')}</div>`;
    }).join('');
  }

  private lockReason(id: string) {
    const s = SKILLS.find((x) => x.id === id)!;
    if (s.requiresDiscovery) return `Dig up something special to unlock (${DISCOVERY_ORDER.indexOf(s.requiresDiscovery) === 0 ? 'look for glowing spots in battle' : 'keep digging'})`;
    const r = s.requires?.find((r) => level(this.p(), r.skill) < (r.level ?? 1));
    if (r) { const n = SKILLS.find((x) => x.id === r.skill)!; return `Needs ${n.name}${(r.level ?? 1) > 1 ? ' ' + roman(r.level!) : ''}`; }
    return 'Locked';
  }

  private questsTab() {
    const p = this.p();
    const active = activeQuests(p);
    const done = QUESTS.filter((q) => p.quests[q.id]?.done);
    const hidden = QUESTS.filter((q) => !questUnlocked(p, q)).length;
    const disc = p.discoveries.map((d) => `<div class="note"><b>${DISCOVERIES[d].icon} ${DISCOVERIES[d].name}</b><br>${esc(DISCOVERIES[d].text)}</div>`).join('');
    return `
      <div class="sec"><h3>Quests</h3><div class="sub">Progress counts across rounds.</div>
      ${active.map((q) => {
        const pr = p.quests[q.id]?.progress ?? 0;
        return `<div class="quest"><b>${esc(q.name)}</b><small>${esc(q.desc)}</small>
          <div class="progress"><i style="width:${(pr / q.goal) * 100}%"></i></div>
          <div class="rw">${Math.floor(pr)} / ${q.goal} · Reward: ${esc(q.reward.text)}</div></div>`;
      }).join('')}
      ${hidden ? `<div class="note">${hidden} more quest${hidden > 1 ? 's' : ''} will appear as you learn new skills and discover things.</div>` : ''}
      </div>
      ${p.discoveries.length ? `<div class="sec"><h3>Discoveries</h3>${disc}</div>` : ''}
      ${done.length ? `<div class="sec"><h3>Completed</h3>${done.map((q) => `<div class="quest done"><b>✓ ${esc(q.name)}</b><small>${esc(q.reward.text)}</small></div>`).join('')}</div>` : ''}`;
  }

  private journeyTab() {
    const p = this.p();
    const mapFound = p.discoveries.includes('woodcutterMap') || p.chaptersWon.includes('emberGrove');
    return `<div class="sec"><h3>The road north</h3><div class="sub">Each chapter you carry a seed of the Hearth further into winter.</div></div>
      <div class="journey">${CHAPTERS.map((c) => {
        const here = c.id === p.chapter, won = p.chaptersWon.includes(c.id);
        if (c.index === 1) {
          return `<div class="stop ${won ? 'won' : 'here'}"><div class="k">${c.subtitle} · ${c.season}</div><h3>${esc(c.name)}</h3>
            <p>${esc(won ? c.outro! : c.intro)}</p>
            <div class="meta">Foes: ${c.enemies.map((e) => ENEMIES[e].name).join(', ')}<br>Boss: ${ENEMIES[c.boss].name} — ${esc(c.bossTrick)}</div></div>`;
        }
        if (c.index === 2 && mapFound) {
          return `<div class="stop ${here ? 'here' : ''}"><div class="k">${c.subtitle} · ${c.season}</div><h3>${esc(c.name)}</h3>
            <p>${esc(c.teaser)}</p>
            <div class="meta">New: ${esc(String(c.newCurrency))} · ${esc(c.newAlly ?? '')}<br>${esc(c.mapRule ?? '')}<br>${won ? '' : 'Coming in the next part of the game.'}</div></div>`;
        }
        return `<div class="stop fog"><div class="k">${c.subtitle} · ${c.season}</div><h3>${esc(c.name)}</h3>
          <p>${c.index === 2 ? 'The woodcutters came from somewhere north. Maybe something buried in the grove tells you where.' : esc(c.teaser)}</p></div>`;
      }).join('')}</div>
      <div class="sec" style="margin-top:20px;display:flex;gap:10px;justify-content:center">
        <button class="link" data-a="sound">${p.sound ? 'Sound on' : 'Sound off'}</button>
        <button class="link" data-a="reset">Start a new game</button>
      </div>`;
  }

  private bindVillage() {
    const r = root(), p = this.p();
    r.querySelectorAll<HTMLElement>('[data-add]').forEach((el) => el.addEventListener('click', () => {
      const id = el.dataset.add!; this.buys[id] = (this.buys[id] ?? 0) + 1; sfx.buy(); this.village();
    }));
    r.querySelectorAll<HTMLElement>('[data-sub]').forEach((el) => el.addEventListener('click', () => {
      const id = el.dataset.sub!; this.buys[id] = Math.max(0, (this.buys[id] ?? 0) - 1); sfx.click(); this.village();
    }));
    r.querySelectorAll<HTMLElement>('[data-skill]').forEach((el) => el.addEventListener('click', () => {
      if (buySkill(p, el.dataset.skill!)) { sfx.buy(); saveProfile(p); this.onSkillBought?.(); this.village(); }
    }));
    this.bind({ start: this.h.start, sound: () => { this.h.toggleSound(); this.village(); }, reset: () => {
      if (confirm('Start over? Your current progress will be lost.')) this.h.newGame();
    } });
  }

  onSkillBought: (() => void) | null = null;

  /** Purchases that are still affordable (bread can change between rounds). */
  validBuys() {
    const p = this.p();
    let left = p.bread;
    const out: Record<string, number> = {};
    for (const i of SHOP) {
      if (!shopAvailable(p, i)) continue;
      const n = Math.min(this.buys[i.id] ?? 0, i.max, Math.floor(left / i.cost));
      if (n > 0) { out[i.id] = n; left -= n * i.cost; }
    }
    return out;
  }

  // ── Battle HUD ──
  hud() {
    root().innerHTML = `
      <div class="hud">
        <div class="hud-row">
          <span class="lbl">🔥</span><div class="bar warm" data-h="warm"><i></i></div>
          <button class="pause" data-a="pause">❚❚</button>
        </div>
        <div class="hud-row" style="margin-top:6px">
          <span class="lbl">⏳</span><div class="bar time"><i data-h="time"></i><span class="skull">☠</span></div>
          <span style="width:40px"></span>
        </div>
        <div class="stats"><div class="chip">🍞 <span data-h="bread">0</span></div><div class="chip">✦ <span data-h="xp">0</span></div><div class="chip" data-h="amberchip" style="display:none">◆ <span data-h="amber">0</span></div></div>
        <div class="bossrow" data-h="bossrow"><div class="name" data-h="bossname"></div><div class="bar boss"><i data-h="boss"></i></div></div>
      </div>`;
    root().querySelectorAll<HTMLElement>('[data-h]').forEach((el) => (this.hudEls[el.dataset.h!] = el));
    this.bind({ pause: () => this.pauseMenu() });
    this.hudT = 0;
  }

  updateHud(b: Battle) {
    const now = performance.now();
    if (now - this.hudT < 90) return;
    this.hudT = now;
    const e = this.hudEls;
    if (!e.warm) return;
    const f = Math.max(0, b.tree.hp / b.tree.max);
    e.warm.className = 'bar ' + (f < 0.3 ? 'cold' : 'warm');
    (e.warm.firstElementChild as HTMLElement).style.width = `${f * 100}%`;
    e.time.style.width = `${Math.min(1, b.time / b.chapter.bossAt) * 100}%`;
    e.bread.textContent = String(Math.floor(b.stats.bread));
    e.xp.textContent = String(Math.floor(b.stats.xp));
    if (b.stats.amber > 0) { e.amberchip.style.display = ''; e.amber.textContent = String(b.stats.amber); }
    if (b.boss) {
      e.bossrow.classList.add('on');
      e.bossname.textContent = b.boss.def.name;
      e.boss.style.width = `${Math.max(0, b.boss.hp / b.boss.maxHp) * 100}%`;
    }
  }

  banner(text: string, sub?: string, tone?: string) {
    root().querySelectorAll('.banner').forEach((b) => b.remove());
    root().insertAdjacentHTML('beforeend', `<div class="banner ${tone ?? ''}"><h2>${esc(text)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}</div>`);
    const el = root().lastElementChild!;
    setTimeout(() => el.remove(), 3000);
  }

  pauseMenu() {
    const p = this.p();
    root().insertAdjacentHTML('beforeend', `
      <div class="veil" data-pause><div class="card">
        <div class="kicker">Paused</div><h2>Catch your breath</h2>
        <p>Retreating ends the round. You still keep what you earned.</p>
        <button class="big" data-a="resume">Resume</button>
        <div style="display:flex;justify-content:center;gap:16px;margin-top:14px">
          <button class="link" data-a="sound">${p.sound ? 'Sound on' : 'Sound off'}</button>
          <button class="link" data-a="retreat">Retreat</button>
        </div>
      </div></div>`);
    this.pausedHook?.(true);
    const close = () => { root().querySelector('[data-pause]')?.remove(); this.pausedHook?.(false); };
    this.bind({
      resume: () => { close(); this.h.resume(); },
      retreat: () => { close(); this.h.retreat(); },
      sound: () => { this.h.toggleSound(); close(); this.pauseMenu(); },
    });
  }
  pausedHook: ((on: boolean) => void) | null = null;

  // ── Results ──
  results(sum: RoundSummary, onDone: () => void) {
    const s = sum.stats;
    const ch = currentChapter(this.p());
    const reached = s.bossKilled ? 'The Iron Jarl is beaten!' : s.reachedBoss ? 'You reached the Iron Jarl' : `You held out ${Math.round(s.progress * 100)}% of the way`;
    const notes: string[] = [];
    for (const c of sum.newCurrencies) notes.push(`<div class="note new"><b>New currency: ${c}</b><br>${c === 'Amber' ? 'Glimmering enemies drop amber. A new branch has grown in your skills.' : 'The Jarl\'s iron. A smith could use it, and the Frostmarsh will need it.'}</div>`);
    for (const d of sum.discoveries) notes.push(`<div class="note new"><b>${DISCOVERIES[d].icon} ${DISCOVERIES[d].name}</b><br>${esc(DISCOVERIES[d].text)}</div>`);
    for (const q of sum.questsDone) notes.push(`<div class="note"><b>Quest done: ${esc(q.name)}</b> — ${esc(q.reward)}</div>`);
    if (sum.newBest && !sum.won) notes.push(`<div class="note">New best! Each round you learn, and the tree grows stronger.</div>`);
    const cheap = SKILLS.filter((k) => skillState(this.p(), k) === 'available' && canAfford(this.p(), k.cost(level(this.p(), k.id) + 1))).length;
    root().insertAdjacentHTML('beforeend', `
      <div class="veil"><div class="card ${sum.won ? 'result-win' : 'result-loss'}">
        <div class="kicker">${sum.won ? 'Victory' : 'The frost took the tree'}</div>
        <h2>${reached}</h2>
        <div class="progress"><i style="width:${s.progress * 100}%"></i><em style="left:80%"></em></div>
        <div class="rewards">
          <div class="reward"><b>✦ ${sum.xp}</b><span>XP</span></div>
          <div class="reward"><b>🍞 ${sum.bread}</b><span>bread for next round</span></div>
          ${sum.amber ? `<div class="reward"><b>◆ ${sum.amber}</b><span>amber</span></div>` : ''}
          ${sum.iron ? `<div class="reward"><b>⚙ ${sum.iron}</b><span>iron</span></div>` : ''}
        </div>
        ${notes.join('')}
        ${cheap ? `<div class="note">You can afford ${cheap} new skill${cheap > 1 ? 's' : ''}.</div>` : ''}
        <button class="big" data-a="ok">${sum.chapterWon ? 'Continue' : 'Back to the village'}</button>
      </div></div>`);
    void ch;
    this.bind({ ok: () => { sfx.click(); onDone(); } });
  }

  private bind(map: Record<string, () => void>) {
    root().querySelectorAll<HTMLElement>('[data-a]').forEach((el) => {
      const f = map[el.dataset.a!];
      if (f && !el.dataset.bound) { el.dataset.bound = '1'; el.addEventListener('click', () => f()); }
    });
  }
}

function costText(c: Cost) {
  const parts: string[] = [];
  if (c.xp) parts.push(`✦ ${c.xp}`);
  if (c.amber) parts.push(`◆ ${c.amber}`);
  if (c.iron) parts.push(`⚙ ${c.iron}`);
  return parts.join(' ');
}
const roman = (n: number) => ['', 'I', 'II', 'III', 'IV', 'V', 'VI'][n] ?? String(n);
export { compileConfig };
