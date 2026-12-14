// DOM screens: title, Uggla's speech, battle HUD, round results, and the grove with the
// skill tree. Only what the player has unlocked is shown.
import { CHAPTERS } from '../data/chapters';
import { SKILLS, skillById, type SkillDef } from '../data/skills';
import { LOGS } from '../data/logs';
import type { BudView } from '../render/GameScene';
import { AMBER } from '../data/quests';
import { ENEMIES } from '../data/enemies';
import { owlSvg } from '../render/art';
import { sfx } from '../render/sfx';
import {
  buySkill, compileConfig, configAt, currentQuest, level, markSeen, saveProfile, seen, skillState, visibleSkills, type Profile, type RoundSummary,
} from '../meta/profile';
import type { Battle } from '../sim/battle';

const root = () => document.getElementById('ui')!;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const OWL = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(owlSvg(240));
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const ENEMY_PLURAL: Record<string, [string, string]> = {
  woodcutter: ['woodcutter', 'woodcutters'], hound: ['hound', 'hounds'], foreman: ['foreman', 'foremen'], ironJarl: ['Iron Jarl', 'Iron Jarls'],
};
const SOURCE: Record<string, string> = { light: 'your light', sunburn: 'sunburn', hedgehog: 'hedgehogs', bee: 'bees', thorns: 'thorn bark', amber: 'amber' };


export interface Handlers {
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
}

export class UI {
  selected: string | null = null;
  private hudEls: Record<string, HTMLElement> = {};
  private hudT = 0;
  private amberKey = '';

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
      <div class="sunrow"><svg viewBox="0 0 200 40" class="sunarc"><path d="M6 36 Q100 -18 194 36" stroke="#fff6d6" stroke-width="2" fill="none" stroke-dasharray="3 5" opacity="0.8"/>
        <text x="194" y="38" font-size="12" text-anchor="middle">⚔</text><circle data-h="sun" r="7" fill="#ffd54a" stroke="#5a3d22" stroke-width="1.5" cx="6" cy="36"/></svg></div>
      <div class="bossbar" data-h="boss"><b>The Iron Jarl</b><div class="health"><i data-h="bosshp"></i></div></div>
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
    const t = Math.min(1, b.time / b.chapter.bossAt);
    e.sun.setAttribute('cx', String(6 + 188 * t));
    e.sun.setAttribute('cy', String(36 - 108 * t * (1 - t)));
    e.sun.setAttribute('fill', t > 0.7 ? '#ff8a4a' : '#ffd54a');
    if (b.boss) { e.boss.classList.add('on'); e.bosshp.style.width = `${Math.max(0, b.boss.hp / b.boss.maxHp) * 100}%`; }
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
        <button class="link" data-a="retreat">Give up</button></div></div></div>`);
    const close = () => { root().querySelector('[data-pause]')?.remove(); this.pausedHook?.(false); };
    on('resume', () => { close(); this.h.resume(); });
    on('retreat', () => { close(); this.h.retreat(); });
    on('sound', () => { this.h.toggleSound(); close(); this.pauseMenu(); });
  }
  pausedHook: ((on: boolean) => void) | null = null;

  // ── After a round: what happened ──
  results(sum: RoundSummary, canAgain: boolean, onTree: () => void, onAgain: () => void) {
    const p = this.p(), s = sum.stats;
    const kills = Object.entries(s.kills).filter(([, n]) => n > 0)
      .map(([id, n]) => plural(n, ENEMY_PLURAL[id]?.[0] ?? id, ENEMY_PLURAL[id]?.[1] ?? id)).join(', ') || 'nobody';
    const by = Object.entries(s.killsBy).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${SOURCE[k] ?? k} ${n}`).join(' · ');
    const dmg = Object.entries(s.treeDamage).sort((a, b) => b[1] - a[1]);
    const total = dmg.reduce((n, [, d]) => n + d, 0);
    const worst = dmg.length > 1 ? `${ENEMY_PLURAL[dmg[0][0]]?.[1] ?? dmg[0][0]} (${Math.round((dmg[0][1] / total) * 100)}%)` : '';
    const q = sum.questDone, active = currentQuest(p);
    const prog = active && p.quests[active.id] ? p.quests[active.id].progress : 0;
    root().insertAdjacentHTML('beforeend', `<div class="veil"><div class="card results">
      <div class="k">${sum.won ? 'Victory' : 'The tree fell'}</div>
      <h2>${sum.won ? 'The grove is safe!' : `It stood ${clock(s.time)}`}</h2>
      <div class="sub">${sum.won ? 'The Iron Jarl runs north.' : sum.newBest ? 'Longer than ever before!' : `Your best: ${clock(p.bestTime)}`}</div>
      <div class="stats">
        <div><span>Driven off</span><b>${esc(kills)}</b></div>
        ${Object.keys(s.killsBy).length > 1 ? `<div><span>By</span><b>${esc(by)}</b></div>` : ''}
        ${worst && !sum.won ? `<div><span>Hurt most by</span><b>${esc(worst)}</b></div>` : ''}
        ${s.amberFound.length ? `<div><span>Dug up</span><b>${s.amberFound.map((k) => AMBER[k].name).join(', ')}</b></div>` : ''}
      </div>
      <div class="gains"><div class="gain"><b>◉ ${sum.rings}</b><span>growth rings</span></div></div>
      ${sum.logs.map((l) => `<div class="qline done"><b>${esc(l.name)}: ${l.count} driven off</b> — +${l.rings} rings${l.opens.length ? `, a new bud: ${esc(l.opens.join(', '))}` : ''}</div>`).join('')}
      ${q ? `<div class="qline done"><b>Task done: ${esc(q.name)}</b> — ${esc(q.reward.text)}</div>`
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
      <div class="top"><div class="chip">◉ <span data-rings>${Math.floor(p.rings)}</span></div>
        ${p.amber.length ? `<div class="chip">${p.amber.map((k) => `<i class="dot ${k}"></i>`).join('')}</div>` : ''}
        <span class="spacer"></span>
        ${p.rounds >= 2 ? '<button class="iconbtn" data-a="log" aria-label="Hunting log">📖</button>' : ''}
        ${p.rounds >= 4 ? '<button class="iconbtn" data-a="journey" aria-label="Journey">🗺</button>' : ''}</div>
      <div class="sheet">
        ${quest ? `<div class="task"><img src="${OWL}" alt=""><div><b>${esc(quest.name)}</b><small>${esc(quest.desc)}${quest.mode === 'total' && p.quests[quest.id] ? ` (${Math.floor(p.quests[quest.id].progress)}/${quest.goal})` : ''}</small></div></div>` : ''}
        <div class="detail">${this.detail()}</div>
        <div class="foot"><button class="btn" data-a="start">Defend the tree</button></div>
      </div>`;
    on('start', () => { sfx.click(); this.h.start(); });
    on('log', () => { sfx.click(); this.logModal(); });
    on('journey', () => { sfx.click(); this.journeyModal(); });
    this.bindDetail();
    this.h.showBuds(this.budViews());
    visibleSkills(p).forEach((s) => markSeen(p, 'skill:' + s.id));
    saveProfile(p);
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
    const rings = root().querySelector('[data-rings]');
    if (rings) rings.textContent = String(Math.floor(this.p().rings));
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
      const from: [number, number] = s.parent ? skillById(s.parent.skill).spot : s.branch === 'roots' ? [360, 712] : [360, 628];
      const closed = st === 'hidden' || st === 'gated';
      const l = level(p, s.id);
      views.push({
        id: s.id, icon: s.icon, x: s.spot[0], y: s.spot[1], level: l, max: s.maxLevel, from,
        state: closed ? 'closed' : st === 'owned' ? 'owned' : s.cost(l + 1) <= p.rings ? 'can' : 'available',
        selected: this.selected === s.id, fresh: !closed && !seen(p, 'skill:' + s.id),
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
    const l = level(p, s.id), cost = s.cost(l + 1), can = st === 'available' && cost <= p.rings;
    const now = s.show(l > 0 ? compileConfig(p) : configAt(p, s.id, 0));
    const next = st === 'owned' ? null : s.show(configAt(p, s.id, l + 1));
    const rows = now.map(([label, v], i) => `<div class="d-stat"><span>${esc(label)}</span><b>${esc(v)}${next ? ` <i>→</i> <em>${esc(next[i][1])}</em>` : ''}</b></div>`).join('');
    return `<div class="d-row"><div class="d-ic">${s.icon}</div><div class="d-tx">
        <b>${esc(s.name)}</b>${s.maxLevel > 1 ? ` <small>${l}/${s.maxLevel}</small>` : ''}
        <div class="d-desc">${esc(s.desc)}</div>${rows}</div>
      ${st === 'owned' ? '' : `<button class="buy" data-a="buy" ${can ? '' : 'disabled'}>◉ ${cost}</button>`}</div>`;
  }

  private modal(title: string, body: string) {
    root().insertAdjacentHTML('beforeend', `<div class="veil" data-modal><div class="card modal"><h2>${esc(title)}</h2>${body}
      <button class="btn" data-a="close">Close</button></div></div>`);
    on('close', () => root().querySelector('[data-modal]')?.remove());
  }

  private logModal() {
    const p = this.p();
    this.modal('Hunting log', LOGS.map((lg) => {
      const n = p.log[lg.enemy] ?? 0;
      const next = lg.milestones.find((m) => m.count > n);
      const opens = next ? SKILLS.filter((k) => k.gate?.enemy === lg.enemy && k.gate.count === next.count).map((k) => k.name) : [];
      return `<div class="logrow"><div class="logtop"><b>${esc(lg.name)}</b><span>${n}${next ? ` / ${next.count}` : ' ✓'}</span></div>
        ${next ? `<div class="bar"><i style="width:${(n / next.count) * 100}%"></i></div><small>+${next.rings} rings${opens.length ? ` · opens ${esc(opens.join(', '))}` : ''}</small>` : ''}</div>`;
    }).join(''));
  }

  private journeyModal() {
    const p = this.p();
    this.modal('The road north', CHAPTERS.map((c) => {
      const here = c.id === p.chapter, won = p.chaptersWon.includes(c.id);
      return `<div class="stop ${here ? '' : 'fog'}"><div class="k">${c.subtitle} · ${c.season}${won ? ' · won ✓' : ''}</div><b>${esc(c.name)}</b>
        <p>${here ? `Defend the guardian tree from the ${ENEMIES[c.boss]?.name ?? 'Jarl'}.` : esc(c.teaser)}</p></div>`;
    }).join('') + `<div style="text-align:center;margin:4px 0 10px"><button class="link" data-a="sound">${p.sound ? 'Sound on' : 'Sound off'}</button><button class="link" data-a="reset">Start over</button></div>`);
    on('sound', () => { this.h.toggleSound(); root().querySelector('[data-modal]')?.remove(); this.journeyModal(); });
    on('reset', () => { if (confirm('Start over? Your progress will be lost.')) this.h.newGame(); });
  }
}

function on(action: string, f: () => void) {
  root().querySelectorAll<HTMLElement>(`[data-a="${action}"]`).forEach((el) => {
    if (!el.dataset.bound) { el.dataset.bound = '1'; el.addEventListener('click', f); }
  });
}
