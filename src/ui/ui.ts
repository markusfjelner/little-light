// DOM screens: title, Uggla's speech, battle HUD, round results, and the grove with the
// skill tree. Only what the player has unlocked is shown.
import { CHAPTERS } from '../data/chapters';
import { SKILLS, skillById, type SkillDef } from '../data/skills';
import { AMBER } from '../data/quests';
import { ENEMIES } from '../data/enemies';
import { owlSvg } from '../render/art';
import { sfx } from '../render/sfx';
import {
  buySkill, currentQuest, level, markSeen, saveProfile, seen, skillState, visibleSkills, type Profile, type RoundSummary,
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
const TREE_H = 760; // full height of the skill tree drawing (width 360); only the grown part is shown

type Tab = 'growth' | 'journey';

export interface Handlers {
  begin: () => void;
  newGame: () => void;
  start: () => void;
  resume: () => void;
  retreat: () => void;
  toggleSound: () => void;
  onSkill: () => void;
  cast: (index: number) => void;
}

export class UI {
  tab: Tab = 'growth';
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
      <div class="who">Uggla</div><p></p></div></div><div class="next">Tap anywhere to continue</div></div>`);
    const el = root().querySelector<HTMLElement>('.owl')!;
    const img = el.querySelector('img')!;
    const show = () => {
      el.querySelector('p')!.textContent = lines[i];
      el.querySelector('.next')!.textContent = `Tap anywhere to continue${lines.length > 1 ? `  ·  ${i + 1}/${lines.length}` : ''}`;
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
    </div><div class="amberbar" data-h="amber"></div>`;
    root().querySelectorAll<HTMLElement>('[data-h]').forEach((el) => (this.hudEls[el.dataset.h!] = el));
    on('pause', () => this.pauseMenu());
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
      e.amber.innerHTML = b.amber.map((k, i) => `<button class="amber ${k}" data-cast="${i}"><span>${AMBER[k].name}</span></button>`).join('');
      e.amber.querySelectorAll<HTMLElement>('[data-cast]').forEach((el) => el.addEventListener('pointerdown', (ev) => {
        ev.stopPropagation(); this.h.cast(Number(el.dataset.cast));
      }));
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
    const worst = dmg[0] ? `${ENEMY_PLURAL[dmg[0][0]]?.[1] ?? dmg[0][0]} (${Math.round((dmg[0][1] / total) * 100)}% of the damage)` : '';
    const q = sum.questDone, active = currentQuest(p);
    const prog = active && p.quests[active.id] ? p.quests[active.id].progress : 0;
    root().insertAdjacentHTML('beforeend', `<div class="veil"><div class="card results">
      <div class="k">${sum.won ? 'Victory' : 'The tree fell'}</div>
      <h2>${sum.won ? 'The grove is safe!' : `It stood ${clock(s.time)}`}</h2>
      <div class="sub">${sum.won ? 'The Iron Jarl runs north.' : sum.newBest ? 'Longer than ever before!' : `Your best: ${clock(p.bestTime)}`}</div>
      <div class="stats">
        <div><span>Driven off</span><b>${esc(kills)}</b></div>
        ${by ? `<div><span>By</span><b>${esc(by)}</b></div>` : ''}
        ${worst && !sum.won ? `<div><span>Hurt most by</span><b>${esc(worst)}</b></div>` : ''}
        ${s.amberFound.length ? `<div><span>Dug up</span><b>${s.amberFound.map((k) => AMBER[k].name).join(', ')}</b></div>` : ''}
      </div>
      <div class="gains"><div class="gain"><b>◉ ${sum.rings}</b><span>growth rings</span></div></div>
      ${q ? `<div class="qline done"><b>Task done: ${esc(q.name)}</b> — ${esc(q.reward.text)}</div>`
        : active && p.rounds > 1 ? `<div class="qline"><b>${esc(active.name)}</b> — ${esc(active.desc)}<div class="bar"><i style="width:${(prog / active.goal) * 100}%"></i></div></div>` : ''}
      <div class="btns">${canAgain ? '<button class="btn ghost" data-a="again">Again</button>' : ''}<button class="btn" data-a="tree">${sum.won ? 'Continue' : 'To the tree'}</button></div>
    </div></div>`);
    on('tree', () => { sfx.click(); onTree(); });
    on('again', () => { sfx.click(); onAgain(); });
  }

  // ── The grove ──
  grove() {
    const p = this.p();
    const tabs: Tab[] = p.rounds >= 4 ? ['growth', 'journey'] : ['growth'];
    if (!tabs.includes(this.tab)) this.tab = 'growth';
    const quest = currentQuest(p);
    root().innerHTML = `
      <div class="top"><div class="chip">◉ ${Math.floor(p.rings)} <small>rings</small></div>
        ${p.amber.length ? `<div class="chip">${p.amber.map((k) => `<i class="dot ${k}"></i>`).join('')}<small>amber</small></div>` : ''}</div>
      <div class="sheet">
        ${tabs.length > 1 ? `<div class="tabs">${tabs.map((t) => `<button class="${t === this.tab ? 'on' : ''}" data-tab="${t}">${t === 'growth' ? 'Growth' : 'Journey'}</button>`).join('')}</div>` : ''}
        ${quest ? `<div class="task"><img src="${OWL}" alt=""><div><b>${esc(quest.name)}</b><small>${esc(quest.desc)}${quest.mode === 'total' && p.quests[quest.id] ? ` (${Math.floor(p.quests[quest.id].progress)}/${quest.goal})` : ''}</small></div></div>` : ''}
        <div class="body">${this.tab === 'growth' ? this.treeBody() : this.journeyBody()}</div>
        ${this.tab === 'growth' ? `<div class="detail">${this.detail()}</div>` : ''}
        <div class="foot"><button class="btn" data-a="start">Defend the tree</button></div>
      </div>`;
    root().querySelectorAll<HTMLElement>('[data-tab]').forEach((el) => el.addEventListener('click', () => { sfx.click(); this.tab = el.dataset.tab as Tab; this.grove(); }));
    root().querySelectorAll<HTMLElement>('[data-bud]').forEach((el) => el.addEventListener('click', () => { sfx.click(); this.selected = el.dataset.bud!; this.refreshTree(); }));
    this.bindDetail();
    on('start', () => { sfx.click(); this.h.start(); });
    on('sound', () => { this.h.toggleSound(); this.grove(); });
    on('reset', () => { if (confirm('Start over? Your progress will be lost.')) this.h.newGame(); });
    visibleSkills(p).forEach((s) => markSeen(p, 'skill:' + s.id));
    saveProfile(p);
  }

  private refreshTree() {
    const body = root().querySelector('.body'), det = root().querySelector('.detail');
    if (!body || !det) return;
    const scroll = body.scrollTop;
    body.innerHTML = this.treeBody();
    det.innerHTML = this.detail();
    body.scrollTop = scroll;
    root().querySelectorAll<HTMLElement>('[data-bud]').forEach((el) => el.addEventListener('click', () => { sfx.click(); this.selected = el.dataset.bud!; this.refreshTree(); }));
    this.bindDetail();
    const top = root().querySelector('.top .chip');
    if (top) top.innerHTML = `◉ ${Math.floor(this.p().rings)} <small>rings</small>`;
  }

  private bindDetail() {
    on('buy', () => {
      const p = this.p();
      if (this.selected && buySkill(p, this.selected)) { sfx.buy(); saveProfile(p); this.h.onSkill(); this.refreshTree(); }
    });
  }

  /** The skill tree, drawn as a tree: Light up left, Friends up right, Roots underground. */
  private treeBody() {
    const p = this.p();
    const vis = new Set(visibleSkills(p).map((s) => s.id));
    // closed buds: skills that will grow from something you can already see
    const closed = SKILLS.filter((s) => !vis.has(s.id) && s.parent && vis.has(s.parent.skill));
    // Only draw the part of the tree that has grown so far: it gets taller as you learn.
    const ys = [...SKILLS.filter((s) => vis.has(s.id)), ...closed].map((s) => s.pos[1]);
    const minY = Math.min(420, ...ys) - 48, maxY = Math.max(500, ...ys) + 40, H = maxY - minY;
    const X = (x: number) => (x / 360) * 100, Y = (y: number) => ((y - minY) / H) * 100;
    const TRUNK_TOP: [number, number] = [180, 420], TRUNK_BASE: [number, number] = [180, 480];
    const from = (s: SkillDef): [number, number] => s.parent ? skillById(s.parent.skill).pos : s.branch === 'roots' ? TRUNK_BASE : TRUNK_TOP;
    const branch = (a: [number, number], b: [number, number], w: number, col: string) => {
      const mx = (a[0] + b[0]) / 2, my = Math.max(a[1], b[1]) - 10;
      return `<path d="M${a[0]} ${a[1]} Q${mx} ${my} ${b[0]} ${b[1]}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
    };
    const lines = [...SKILLS.filter((s) => vis.has(s.id)), ...closed].map((s) => {
      const col = s.branch === 'roots' ? '#6a4c30' : '#7b5a3c';
      return branch(from(s), s.pos, s.parent ? 6 : 10, col);
    }).join('');
    const buds = SKILLS.filter((s) => vis.has(s.id)).map((s) => {
      const l = level(p, s.id), st = skillState(p, s), cost = s.cost(l + 1);
      const can = st === 'available' && cost <= p.rings;
      const cls = [st, can ? 'can' : '', this.selected === s.id ? 'sel' : '', !seen(p, 'skill:' + s.id) ? 'fresh' : ''].join(' ');
      return `<button class="bud ${cls}" data-bud="${s.id}" style="left:${X(s.pos[0])}%;top:${Y(s.pos[1])}%">
        <span class="ic">${s.icon}</span>${s.maxLevel > 1 ? `<span class="lv">${l}/${s.maxLevel}</span>` : ''}</button>`;
    }).join('');
    const shut = closed.map((s) => `<button class="bud closed" data-bud="${s.id}" style="left:${X(s.pos[0])}%;top:${Y(s.pos[1])}%"></button>`).join('');
    const hint = p.rounds <= 2 ? '<div class="hint">Every time the tree falls it grows a new ring. Tap a bud to see what it does. New buds grow from the ones you learn.</div>' : '';
    return `${hint}<div class="tree" style="aspect-ratio:360/${H}">
      <svg viewBox="0 ${minY} 360 ${H}" preserveAspectRatio="none">
        <rect x="0" y="480" width="360" height="${TREE_H}" fill="#e9dcbc"/>
        <path d="M0 480 Q90 470 180 480 T360 480" stroke="#b9a37a" stroke-width="2" fill="none"/>
        ${lines}
        <path d="M160 490 Q164 450 166 420 L194 420 Q196 450 200 490 Z" fill="#7b5a3c" stroke="#3a2a1e" stroke-width="2"/>
        <text x="14" y="${minY + 22}" class="lbl">Light</text><text x="346" y="${minY + 22}" class="lbl" text-anchor="end">Friends</text><text x="14" y="${maxY - 10}" class="lbl">Roots</text>
      </svg>${shut}${buds}</div>`;
  }

  private detail() {
    const p = this.p();
    if (!this.selected) return '<div class="d-empty">Tap a bud to see what it does.</div>';
    const s = skillById(this.selected);
    const st = skillState(p, s);
    if (st === 'hidden') {
      const par = skillById(s.parent!.skill);
      return `<div class="d-empty">A closed bud. It opens when <b>${esc(par.name)}</b> reaches level ${s.parent!.level}.</div>`;
    }
    const l = level(p, s.id), cost = s.cost(l + 1), can = st === 'available' && cost <= p.rings;
    return `<div class="d-row"><div class="d-ic">${s.icon}</div><div class="d-tx">
        <b>${esc(s.name)}</b>${s.maxLevel > 1 ? ` <small>level ${l} of ${s.maxLevel}</small>` : ''}
        ${l > 0 ? `<div class="now">Now: ${esc(s.info(l))}</div>` : ''}
        ${st !== 'owned' ? `<div class="next">${l > 0 ? 'Next' : 'Learn'}: ${esc(s.info(l + 1))}</div>` : '<div class="next">Fully grown.</div>'}
      </div>
      ${st === 'owned' ? '' : `<button class="buy" data-a="buy" ${can ? '' : 'disabled'}>◉ ${cost}</button>`}</div>`;
  }

  private journeyBody() {
    const p = this.p();
    return `<div class="hint">The Iron Jarl works for the Winter King. Beyond the grove, winter is waiting.</div>` +
      CHAPTERS.map((c) => {
        const here = c.id === p.chapter, won = p.chaptersWon.includes(c.id);
        return `<div class="stop ${here ? '' : 'fog'}"><div class="k">${c.subtitle} · ${c.season}${won ? ' · won ✓' : ''}</div><b>${esc(c.name)}</b>
          <p>${here ? `Defend the guardian tree from the ${ENEMIES[c.boss]?.name ?? 'Jarl'}.` : esc(c.teaser)}</p></div>`;
      }).join('') +
      `<div style="text-align:center;margin-top:8px"><button class="link" data-a="sound">${p.sound ? 'Sound on' : 'Sound off'}</button><button class="link" data-a="reset">Start over</button></div>`;
  }
}

function on(action: string, f: () => void) {
  root().querySelectorAll<HTMLElement>(`[data-a="${action}"]`).forEach((el) => {
    if (!el.dataset.bound) { el.dataset.bound = '1'; el.addEventListener('click', f); }
  });
}
