/// <reference types="vite/client" />
// The story tool: read the whole story, along any path. It has no text of its own: every line comes from the same script that the game performs.
import './tool.css';
import storyNotes from '../../docs/STORY.md?raw';
import characterNotes from '../../docs/CHARACTERS.md?raw';
import { CHAPTERS } from '../data/chapters';
import { allArt, portraitSvg } from '../render/art';
import { bookPages } from '../ui/book';
import { autostartNext, setActiveSlot, writeSlot } from '../meta/slots';
import { devAutumn, devMidwinter, devWinter, type Profile } from '../meta/profile';
import { CHOICES, choiceById, inOrder, firstPath, pathCode, pathFrom, type Path } from '../story/paths';
import { linesOf, nameOf, readTime, type Part, type Played, type Stop, type Told } from '../story/play';
import { remarkGroups } from '../story/remarks';
import { SCENES, type SceneId } from '../story/script';
import { SKILLS } from '../data/skills';
import { THREADS, type Thread } from '../story/threads';
import { choiceTitle, marksIn, tell, whereIs, whole, written, type Story, type Warning } from '../story/check';
import { KINDS, asText, clearNotes, dropNote, notes, saveNote } from './notes';

const sources = import.meta.glob(['../data/{story,deals,winter,midwinter,talks,logs,quests}.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const WRITTEN = written(sources), W = whole(sources), REMARKS = remarkGroups();

type Tab = 'script' | 'map' | 'threads' | 'back' | 'check';
const S = { tab: 'script' as Tab, chapter: 'grove', path: firstPath(), other: null as Path | null, onlyDiff: false, open: new Set<string>(), thread: '', who: '', sub: 'secrets' };
const KEEP = 'little-light-story-tool';
try { const k = JSON.parse(localStorage.getItem(KEEP) ?? '{}'); if (k.path) S.path = pathFrom(k.path); if (k.tab) S.tab = k.tab; if (k.chapter) S.chapter = k.chapter; } catch { /* first visit */ }
{ const h = new URLSearchParams(location.hash.slice(1)); if (h.get('p')) S.path = pathFrom(h.get('p')!); }
let now: Story = tell(S.path), other: Story | null = null, LINES: { l: Told; scene: string }[] = [];

const app = document.getElementById('app')!;
const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const sceneName = (id: string) => SCENES[id as SceneId] ?? REMARKS.find((g) => g.id === id)?.title ?? id;
const chapterName = (id: string) => CHAPTERS.find((c) => c.id === id)?.name ?? 'Any Chapter';
const roman = ['I', 'II', 'III', 'IV'], chapters = CHAPTERS.filter((c) => c.playable);
const faces = new Map<string, string>(), known = new Set(allArt().map((a) => a.key));
const face = (art: string) => { const k = known.has(art) ? art : art === 'owl' || !art ? 'owl0' : ''; if (!k) return ''; if (!faces.has(k)) faces.set(k, portraitSvg(k, 1)); return faces.get(k)!; };
const secs = (t: number) => (t < 90 ? `${Math.round(t)} s` : `${Math.floor(t / 60)} min ${Math.round(t % 60)} s`);

// ── Bubbles ──
function bubble(l: Told, scene: string, cls = '') {
  const i = LINES.push({ l, scene }) - 1, mine = notes().some((n) => n.text === l.text), kind = l.art === 'hint' ? 'hint' : l.who === 'You' ? 'you' : l.who ? 'says' : 'told';
  return `<button class="bub ${kind} ${cls} ${mine ? 'noted' : ''}" data-line="${i}">${kind === 'says' || kind === 'told' ? `<span class="face">${face(l.art)}</span>` : ''}<span class="b">${l.who && kind !== 'you' ? `<b>${esc(l.who)}</b>` : ''}${esc(l.text)}</span></button>`;
}
function part(x: Part, scene: string, missing: Set<string> | null): string {
  const mark = (l: Told) => (missing && !missing.has(l.text) ? 'new' : '');
  if (x.t === 'line') return bubble(x.line, scene, mark(x.line));
  if (x.t === 'oneOf') return `<div class="oneof"><small>One of these</small>${x.lines.map((l) => bubble(l, scene, mark(l))).join('')}</div>`;
  if (x.t === 'led') return `<div class="led"><small>On the last page</small>${x.lines.map((t) => `<i>${esc(t)}</i>`).join('')}</div>`;
  if (x.t === 'hand') return `<div class="card">${x.lines.map((l) => bubble(l, scene, mark(l))).join('')}<div class="opts">${choiceById('hand').options.map((o) => `<button class="opt ${o.id === x.picked ? 'on' : ''}" data-set="hand:${o.id}"><b>${esc(o.label)}</b></button>`).join('')}</div></div>`;
  if (x.t === 'ask') return bubble(x.ask, scene, mark(x.ask)) + `<div class="opts">${x.replies.map((r, i) => `<button class="opt ${i === x.picked ? 'on' : ''}" data-set="${x.id}:${i}"><b>${esc(r)}</b></button>`).join('')}</div>`;
  const to = (o: string) => (o === 'kept' && S.path[x.id] === 'later' ? 'later' : o);
  return `<div class="card"><small>${esc(x.card.kicker)}</small><h4>${esc(x.card.title)}</h4>${bubble({ who: '', art: x.card.art ?? 'voice', text: x.card.says }, scene)}<div class="opts">${x.card.options.map((o) => `<button class="opt ${o.id === x.picked ? 'on' : ''}" data-set="${x.id}:${to(o.id)}"><b>${esc(o.label)}</b>${o.sub ? `<span>${esc(o.sub)}</span>` : ''}${(o.voices ?? []).map((v) => `<em>“${esc(v.text)}” <small>${esc(v.who)}</small></em>`).join('')}</button>`).join('')}</div></div>`;
}

// ── Script ──
const timeOf = (st: Stop) => st.scenes.flatMap((s) => s.parts).reduce((t, x) => t + (x.t === 'line' ? readTime(x.line) : x.t === 'oneOf' ? readTime(x.lines[0]) : x.t === 'ask' ? readTime(x.ask) : x.t === 'hand' ? x.lines.reduce((n, l) => n + readTime(l), 0) : 0), 0);
const CHOICE_AT: Record<string, string> = { road: 'pact', blue: 'blue', frost: 'arrive.autumn', halvar: 'folk.halvar', signe: 'folk.signe', lykt: 'folk.lykt', hild: 'folk.hild', fire: 'fire', night: 'gift.night', friends: 'gift.friends', spells: 'gift.spells', cut: 'later', burning: 'later', memories: 'still', talk1: 'talk.1', talk2: 'talk.2', talk3: 'talk.3', hand: 'hand', lens: 'stand', again: 'again', say: 'goodbye' };
const sceneKey = (s: Played) => `${s.id}#${s.n}`;
const chips = (id: string) => (W.influence[id] ?? []).filter((c) => CHOICE_AT[c] !== id).map((c) => `<span class="chip">${esc(choiceTitle(c))}</span>`).join('');
function script() {
  LINES = [];
  const stops = now.stops.map((st, i) => ({ st, i })).filter((x) => x.st.chapter === S.chapter), texts = other ? new Set(other.stops.flatMap((s) => s.scenes.flatMap((c) => linesOf(c).map((l) => l.text)))) : null;
  const here = new Set(now.stops.flatMap((s) => s.scenes.flatMap((c) => linesOf(c).map((l) => l.text))));
  const total = stops.reduce((t, x) => t + timeOf(x.st), 0);
  let html = `<nav class="seg">${chapters.map((c, i) => `<button data-chapter="${c.id}" class="${c.id === S.chapter ? 'on' : ''}">${roman[i]}</button>`).join('')}</nav>
    <header class="ch"><h2>${esc(chapterName(S.chapter))}</h2><p>${stops.length} stops between Rounds, ${secs(total)} to read.</p>
    <div class="row"><button class="mini" data-openall>${stops.some((x) => x.st.scenes.some((s) => S.open.has(sceneKey(s)))) ? 'Close all' : 'Open all'}</button>${other ? `<button class="mini ${S.onlyDiff ? 'on' : ''}" data-onlydiff>Only what differs</button>` : ''}</div></header>`;
  for (const { st, i } of stops) {
    const scenes = st.scenes.map((s) => { const ls = linesOf(s), diff = texts ? ls.filter((l) => !texts.has(l.text)).length : 0; return { s, ls, diff }; }).filter((x) => !S.onlyDiff || !texts || x.diff);
    if (!scenes.length && (S.onlyDiff || !st.task)) continue;
    html += `<section class="stop"><div class="sh"><b>${esc(st.title)}</b><span>${timeOf(st) ? secs(timeOf(st)) : 'nothing said'}</span><button class="play" data-play="${i}" aria-label="Play from here">▶</button></div>`;
    for (const { s, ls, diff } of scenes) {
      const k = sceneKey(s), open = S.open.has(k), first = ls.find((l) => l.text && l.art !== 'hint');
      html += `<article class="sc ${open ? 'open' : ''}" id="sc-${esc(k)}"><button class="st" data-scene="${esc(k)}"><b>${esc(SCENES[s.id])}</b><span class="n">${diff ? `<i class="d">${diff} new</i>` : ''}${ls.length}</span>${open ? '' : `<em>${esc(first ? (first.who ? first.who + ': ' : '') + first.text : '')}</em>`}</button>
        ${open ? `<div class="chips">${chips(s.id) ? 'Depends on ' + chips(s.id) : ''}</div><div class="ls">${s.parts.map((x) => part(x, s.id, texts)).join('')}</div>` : ''}</article>`;
    }
    if (st.task && !S.onlyDiff) html += `<p class="task">Task: <b>${esc(st.task.name)}</b> ${esc(st.task.desc)}</p>`;
    html += '</section>';
  }
  if (other) {
    const gone = other.stops.filter((s) => s.chapter === S.chapter).flatMap((s) => s.scenes).map((s) => ({ s, ls: linesOf(s).filter((l) => !here.has(l.text)) })).filter((x) => x.ls.length);
    if (gone.length) html += `<section class="stop gone"><div class="sh"><b>Only on the other path</b></div>${gone.map(({ s, ls }) => `<article class="sc open"><div class="st"><b>${esc(SCENES[s.id])}</b></div><div class="ls">${ls.map((l) => bubble(l, s.id, 'old')).join('')}</div></article>`).join('')}</section>`;
  }
  if (!S.onlyDiff) html += duringRounds(S.chapter) + book(S.chapter);
  return html;
}
function groupHtml(id: string, title: string, sub: string, lines: { l: Told; key?: string }[]) {
  const open = S.open.has('g:' + id);
  return `<article class="sc ${open ? 'open' : ''}"><button class="st" data-scene="g:${esc(id)}"><b>${esc(title)}</b><span class="n">${lines.length}</span><em>${esc(sub)}</em></button>${open ? `<div class="ls">${lines.map((x) => (x.key ? `<small class="key">${esc(x.key)}</small>` : '') + bubble(x.l, id)).join('')}</div>` : ''}</article>`;
}
function duringRounds(chapter: string) {
  const mine = REMARKS.filter((g) => g.chapter === chapter || g.chapter === 'any');
  return `<section class="stop"><div class="sh"><b>Said during the Rounds</b></div>${mine.map((g) => groupHtml(g.id, g.title, g.when, g.lines.map((x) => ({ key: x.key, l: { who: x.art ? nameOf(x.art) : 'Uggla', art: x.art || 'owl', text: x.text } })))).join('')}</section>`;
}
/** Uggla's Book, as it looks at the end of the Chapter on this path. */
function book(chapter: string) {
  const last = [...now.stops].reverse().find((s) => s.chapter === chapter); if (!last) return '';
  const pages = bookPages(JSON.parse(last.before) as Profile).filter((p) => p.text.length);
  return `<section class="stop"><div class="sh"><b>Uggla’s Book, at the end of this Chapter</b></div>${pages.map((p) => groupHtml('book.' + p.id, p.title, p.sub, p.text.map((text) => ({ l: { who: '', art: p.art ?? 'owl', text } })))).join('')}</section>`;
}

// ── Map ──
/** The buds on the tree that an answer opens. */
const buds = (id: string, o: string) => SKILLS.filter((s) => (id === 'road' ? s.road === o : id === 'fire' ? s.fire === o : id === 'hand' ? !!s.turned && o === 'hand' : !!s.deal && s.deal === (id === 'blue' ? o : ['halvar', 'signe', 'lykt', 'hild'].includes(id) ? (o === 'later' ? 'rest' : o) : ['night', 'friends', 'spells', 'again'].includes(id) ? (o === 'yes' ? 'cold' : 'warm') : '')) && !(id === 'hild' && o !== 'kept')).map((s) => s.name);
const affects = (c: string) => W.order.filter((o) => (W.influence[o.id] ?? []).includes(c) && o.id !== CHOICE_AT[c]);
function choiceHtml(id: string) {
  const c = choiceById(id), off = c.when && !c.when(S.path), list = affects(id), open = S.open.has('c:' + id);
  return `<div class="choice ${off ? 'off' : ''}"><h4>${esc(c.title)}</h4><div class="opts side">${c.options.map((o) => `<button class="opt ${S.path[id] === o.id ? 'on' : ''}" data-set="${id}:${o.id}"><b>${esc(o.label)}</b>${buds(id, o.id).length ? `<span>Opens ${esc(buds(id, o.id).join(', '))}</span>` : ''}</button>`).join('')}</div>
    <button class="aff" data-scene="c:${id}">${list.length ? `Changes ${list.length} other ${list.length === 1 ? 'scene' : 'scenes'}` : 'Changes no other scene'}</button>${open && list.length ? `<ul>${list.map((o) => `<li><button data-goto="${o.id}">${esc(SCENES[o.id])}</button> <small>${esc(chapterName(o.chapter))}</small></li>`).join('')}</ul>` : ''}</div>`;
}
function map() {
  const here = new Map<string, number>(); now.stops.forEach((s) => s.scenes.forEach((c) => here.set(c.id, (here.get(c.id) ?? 0) + 1)));
  let html = `<header class="ch"><h2>The map</h2><p>Every scene, in order. Pale scenes are on other paths. Choose, and the whole story follows.</p></header>${choiceHtml('pace')}`;
  chapters.forEach((ch, i) => {
    html += `<section class="stop map"><div class="sh"><b>${roman[i]}. ${esc(chapterName(ch.id))}</b></div>`;
    for (const o of W.order.filter((x) => x.chapter === ch.id)) {
      const on = here.has(o.id), all = W.stories.every((s) => s.stops.some((st) => st.scenes.some((c) => c.id === o.id)));
      html += `<button class="node ${on ? '' : 'pale'}" ${on ? `data-goto="${o.id}"` : ''}><b>${esc(SCENES[o.id])}</b>${all ? '' : '<small>only on some paths</small>'}<span class="chips">${chips(o.id)}</span></button>`;
      for (const c of CHOICES) if (CHOICE_AT[c.id] === o.id) html += choiceHtml(c.id);
    }
    html += '</section>';
  });
  return html;
}

// ── Threads ──
const ROLE = { plant: 'Planted', hint: 'Hinted at', reveal: 'Revealed', echo: 'Comes back' };
function threadHtml(t: Thread) {
  const open = S.thread === t.id, marks = marksIn(now, t.marks);
  let html = `<article class="sc ${open ? 'open' : ''}"><button class="st" data-thread="${t.id}"><b>${esc(t.title)}</b><span class="n">${marks.length} of ${t.marks.length}</span><em>${esc(t.asks)}</em></button>`;
  if (open) {
    const rest = t.marks.filter((m) => !marks.some((x) => x.part === m[1]));
    html += `<div class="ls">${t.open ? `<p class="task">${esc(t.open)}</p>` : ''}${marks.map((m) => { const st = now.stops[m.stop]; return `<div class="mark ${m.role}"><small><b>${ROLE[m.role]}</b> ${esc(chapterName(st.chapter))}, ${esc(st.title.toLowerCase())}</small>${bubble({ who: m.who, art: artOf(m.text), text: m.text }, m.scene)}<button class="aff" data-goto="${m.scene}">${esc(sceneName(m.scene))}</button></div>`; }).join('')}
      ${rest.length ? `<p class="task">Not on this path, or said during a Round:</p>${rest.map((m) => { const l = anywhere(m[1]); return `<div class="mark pale"><small><b>${ROLE[m[0]]}</b> ${esc(l?.place ?? '')}</small>${l ? bubble(l.l, l.scene) : ''}</div>`; }).join('')}` : ''}
      ${t.truth ? `<button class="mini" data-truth="${esc(t.truth)}">What really happened</button>` : ''}</div>`;
  }
  return html + '</article>';
}
const everyLine = (() => { const m = new Map<string, { l: Told; scene: string; place: string; code: string }>(); for (const s of W.stories) for (const st of s.stops) for (const c of st.scenes) for (const l of linesOf(c)) if (!m.has(l.text)) m.set(l.text, { l, scene: c.id, place: `${chapterName(st.chapter)}, ${SCENES[c.id]}`, code: s.code }); for (const g of REMARKS) for (const x of g.lines) if (!m.has(x.text)) m.set(x.text, { l: { who: x.art ? nameOf(x.art) : 'Uggla', art: x.art || 'owl', text: x.text }, scene: g.id, place: `During the Rounds, ${g.title}`, code: '' }); return m; })();
const norm = (t: string) => t.replace(/[’‘]/g, "'");
const anywhere = (fragment: string) => [...everyLine.values()].find((x) => norm(x.l.text).includes(norm(fragment)));
const artOf = (text: string) => everyLine.get(text)?.l.art ?? 'owl';
function people() {
  const said = new Map<string, { l: Told; scene: string; stop: number }[]>();
  now.stops.forEach((st, stop) => st.scenes.forEach((c) => linesOf(c).forEach((l) => { if (!l.who || l.who === 'You') return; const k = ALIAS[l.who] ?? l.who; if (!said.has(k)) said.set(k, []); said.get(k)!.push({ l, scene: c.id, stop }); })));
  return [...said].sort((a, b) => b[1].length - a[1].length).map(([who, ls]) => {
    const open = S.who === who, head = heads(characterNotes).find((h) => h.title.includes(who.replace(/^(Old|Master|Grandmother|Captain) /, '')) || (who === 'Glim' && h.title.includes('Winter King')));
    let html = `<article class="sc ${open ? 'open' : ''}"><button class="st who" data-who="${esc(who)}"><span class="face">${face(ls[ls.length - 1].l.art)}</span><b>${esc(who)}</b><span class="n">${ls.length}</span></button>`;
    if (open) { let at = -1; html += `<div class="ls">${head ? `<div class="md">${md(head.body)}</div>` : ''}${ls.map((x) => { const h = x.stop !== at ? `<small class="key">${esc(chapterName(now.stops[x.stop].chapter))}, ${esc(now.stops[x.stop].title.toLowerCase())}</small>` : ''; at = x.stop; return h + bubble(x.l, x.scene); }).join('')}</div>`; }
    return html + '</article>';
  }).join('');
}
/** The same person under another name. */
const ALIAS: Record<string, string> = { 'Someone in the bushes': 'Ylva', 'The Forge-master': 'Ylva', 'A voice in the snow': 'Glim', 'The Winter King': 'Glim', 'A light, long ago': 'Glim', 'An owl, long ago': 'Uggla', 'An old woman': 'Mother Rime', 'The Iron Jarl': 'Torkel' };
const threads = () => `<nav class="seg"><button data-sub="secrets" class="${S.sub === 'secrets' ? 'on' : ''}">Secrets</button><button data-sub="people" class="${S.sub === 'people' ? 'on' : ''}">People</button></nav><header class="ch"><p>${S.sub === 'secrets' ? 'What is hidden, where it shows, and when it comes out, on the path you have chosen.' : 'Everything somebody says on this path, in order, with our notes on them.'}</p></header><section class="stop">${S.sub === 'secrets' ? THREADS.map(threadHtml).join('') : people()}</section>`;

// ── Backstory: docs/STORY.md and docs/CHARACTERS.md, as they are ──
interface Head { title: string; body: string }
const heads = (src: string): Head[] => src.split(/^## /m).slice(1).map((x) => ({ title: x.slice(0, x.indexOf('\n')).replace(/\s*\((decided|open|direction|built|working).*\)$/i, ''), body: x.slice(x.indexOf('\n') + 1) }));
function md(src: string) {
  const inline = (t: string) => esc(t).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*]+)\*/g, '<i>$1</i>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  return src.trim().split(/\n\s*\n/).map((p) => {
    if (/^\|/.test(p)) return `<div class="tb"><table>${p.split('\n').filter((r) => !/^\|[\s|:-]+$/.test(r)).map((r, i) => `<tr>${r.replace(/^\||\|$/g, '').split('|').map((c) => (i ? `<td>${inline(c.trim())}</td>` : `<th>${inline(c.trim())}</th>`)).join('')}</tr>`).join('')}</table></div>`;
    const pre = /^(#+) (.*)$/.exec(p); if (pre) return `<h5>${inline(pre[2])}</h5>`;
    const at = p.search(/^(- |\d+\. )/m); if (at < 0) return `<p>${inline(p)}</p>`;
    const items = p.slice(at).split(/\n(?=- |\d+\. )/), tag = /^\d/.test(p.slice(at)) ? 'ol' : 'ul';
    return `${at ? `<p>${inline(p.slice(0, at))}</p>` : ''}<${tag}>${items.map((x) => `<li>${inline(x.replace(/^(- |\d+\. )/, ''))}</li>`).join('')}</${tag}>`;
  }).join('');
}
function back() {
  const one = (h: Head, pre: string) => {
    const k = `${pre}:${h.title}`, open = S.open.has(k), about = THREADS.filter((t) => pre === 's' && t.truth && h.title.includes(t.truth));
    return `<article class="sc ${open ? 'open' : ''}" id="sc-${esc(k)}"><button class="st" data-scene="${esc(k)}"><b>${esc(h.title)}</b>${about.length ? `<em>${about.length} ${about.length === 1 ? 'thread' : 'threads'} in the game</em>` : ''}</button>${open ? `<div class="ls"><div class="md">${md(h.body)}</div>${about.map((t) => { const m = marksIn(now, t.marks), r = m.find((x) => x.role === 'reveal'); return `<button class="learn" data-openthread="${t.id}"><b>${esc(t.title)}</b><span>${r ? `The player learns it in ${esc(chapterName(now.stops[r.stop].chapter))}: “${esc(r.text)}”` : m.length ? `On this path it is only hinted at, ${m.length} ${m.length === 1 ? 'time' : 'times'}.` : 'The player never hears of it on this path.'}</span></button>`; }).join('')}</div>` : ''}</article>`;
  };
  return `<header class="ch"><h2>Behind the story</h2><p>Our own notes, straight from docs/STORY.md and docs/CHARACTERS.md. Full of secrets.</p></header><section class="stop"><div class="sh"><b>The story</b></div>${heads(storyNotes).map((h) => one(h, 's')).join('')}</section><section class="stop"><div class="sh"><b>The characters</b></div>${heads(characterNotes).map((h) => one(h, 'c')).join('')}</section>`;
}

// ── Check ──
const KIND: Record<Warning['kind'], [string, string]> = { mark: ['Broken threads', 'The tool points to words that are gone.'], name: ['Names that come too early', 'Somebody uses a name that the player has not been told.'], secret: ['Secrets', 'Revealed without a hint, or hinted at and never revealed.'], unheard: ['Lines nobody ever hears', 'They are in the game, but none of the paths gets to them.'], long: ['A lot to read at once', 'More than 100 seconds between two Rounds.'], bubble: ['Long bubbles', 'More than 215 characters in one.'] };
function check() {
  LINES = [];
  const mine = notes(), all = [...W.said], per = chapters.map((c) => now.stops.filter((s) => s.chapter === c.id).map((s) => ({ t: timeOf(s), s }))), top = Math.max(...per.flat().map((x) => x.t));
  let html = `<header class="ch"><h2>Notes and checks</h2><p>${W.stories.length} different stories played, ${W.heard} different lines heard.</p></header>
    <section class="stop"><div class="sh"><b>Your notes</b><span>${mine.length}</span></div>${mine.length ? `<div class="row"><button class="big" data-copy>Copy all for Claude</button><button class="mini" data-clear>Remove all</button></div>` + mine.map((n) => `<div class="note"><small>${esc(n.kind)} · ${esc(sceneName(n.scene))}</small>${bubble({ who: n.who, art: artOf(n.text), text: n.text }, n.scene)}${all.includes(n.text) ? '' : '<p class="task">This line has changed since.</p>'}${n.body ? `<p>${esc(n.body)}</p>` : ''}</div>`).join('') : '<p class="task">Tap any bubble to write one.</p>'}</section>
    <section class="stop"><div class="sh"><b>How much there is to read</b></div>${per.map((l, i) => `<div class="bars"><small>${roman[i]}. ${esc(chapterName(chapters[i].id))}: ${secs(l.reduce((t, x) => t + x.t, 0))}</small><div>${l.map((x) => `<button style="height:${Math.max(4, (64 * x.t) / top)}px" class="${x.t > 100 ? 'hot' : ''}" data-stop="${now.stops.indexOf(x.s)}" aria-label="${esc(x.s.title)}, ${secs(x.t)}"></button>`).join('')}</div></div>`).join('')}<p class="task">One bar for every stop between two Rounds on this path. Tap one to read it.</p></section>`;
  for (const k of ['mark', 'name', 'secret', 'unheard', 'long', 'bubble'] as const) {
    const list = W.warnings.filter((w) => w.kind === k), open = S.open.has('w:' + k);
    html += `<section class="stop"><article class="sc ${open ? 'open' : ''}"><button class="st" data-scene="w:${k}"><b>${KIND[k][0]}</b><span class="n ${list.length ? 'bad' : ''}">${list.length}</span><em>${KIND[k][1]}</em></button>${open ? `<div class="ls">${list.map((w) => `<div class="warn"><small>${esc(w.title)}${w.where ? ` · ${esc(w.where)}` : ''}</small><p>${esc(w.text)}</p>${w.code ? `<button class="mini" data-jump="${w.code}:${esc(w.scene ?? '')}">Read it on that path</button>` : ''}</div>`).join('') || '<p class="task">Nothing to worry about.</p>'}</div>` : ''}</article></section>`;
  }
  return html;
}

// ── The page ──
const TABS: [Tab, string, string][] = [['script', 'Script', '❝'], ['map', 'Map', '⌥'], ['threads', 'Threads', '⌇'], ['back', 'Backstory', '☾'], ['check', 'Notes', '✎']];
const summary = () => { const p = S.path; return [p.road === 'iron' ? 'Iron' : 'Natural', `${['halvar', 'signe', 'lykt', 'hild'].filter((i) => p[i] === 'rest').length} at rest`, p.fire === 'fed' ? 'fed the fire' : 'tree whole', `${['night', 'friends', 'spells'].filter((i) => p[i] !== 'no').length} gifts`, p.hand === 'hand' ? 'the Long Winter' : p.lens === 'burn' ? 'the Long Summer' : 'Spring'].join(' · '); };
function render(top = false) {
  LINES = [];
  const y = scrollY;
  app.innerHTML = `<div class="top"><button data-sheet="path"><small>Your path${other ? ', compared with another' : ''}</small><b>${esc(summary())}</b></button></div><main>${{ script, map, threads, back, check }[S.tab]()}</main>
    <nav class="tabs">${TABS.map(([id, name, icon]) => `<button data-tab="${id}" class="${S.tab === id ? 'on' : ''}"><i>${icon}</i>${name}${id === 'check' && notes().length ? `<u>${notes().length}</u>` : ''}</button>`).join('')}</nav>`;
  scrollTo(0, top ? 0 : y);
  try { localStorage.setItem(KEEP, JSON.stringify({ path: now.code, tab: S.tab, chapter: S.chapter })); } catch { /* blocked */ }
}
function setPath(p: Path) { S.path = p; now = tell(p); history.replaceState(null, '', '#p=' + now.code); }
/** Opens a scene in the Script, and goes there. */
function goTo(id: string) {
  for (const st of now.stops) for (const s of st.scenes) if (s.id === id) { S.tab = 'script'; S.chapter = st.chapter; S.onlyDiff = false; S.open.add(sceneKey(s)); closeSheet(); render(); document.getElementById('sc-' + sceneKey(s))?.scrollIntoView({ block: 'start' }); return; }
  const g = REMARKS.find((x) => x.id === id); if (g) { S.tab = 'script'; if (g.chapter !== 'any') S.chapter = g.chapter; S.open.add('g:' + id); closeSheet(); render(); document.querySelector(`[data-scene="g:${id}"]`)?.scrollIntoView({ block: 'center' }); }
}
const closeSheet = () => document.querySelector('.sheet')?.remove();
function sheet(html: string) { closeSheet(); document.body.insertAdjacentHTML('beforeend', `<div class="sheet"><div class="shade" data-close></div><div class="in">${html}</div></div>`); }

function pathSheet() {
  sheet(`<h3>Your path</h3><div class="row"><button class="mini" data-compare>${other ? 'Stop comparing' : 'Compare from here'}</button><button class="mini" data-random>Surprise me</button><button class="mini" data-first>Start over</button></div>
    ${other ? '<p class="task">Now change something: what is new is marked in the Script.</p>' : ''}
    ${inOrder().map((c) => `<div class="choice ${c.when && !c.when(S.path) ? 'off' : ''}"><h4>${esc(c.title)}</h4><div class="opts side">${c.options.map((o) => `<button class="opt ${S.path[c.id] === o.id ? 'on' : ''}" data-set="${c.id}:${o.id}"><b>${esc(o.label)}</b></button>`).join('')}</div></div>`).join('')}<button class="big" data-close>Read it</button>`);
}
function lineSheet(i: number) {
  const { l, scene } = LINES[i], at = whereIs(WRITTEN, l.text), n = notes().find((x) => x.text === l.text), th = THREADS.filter((t) => t.marks.some((m) => norm(l.text).includes(norm(m[1])))), heard = W.stories.filter((s) => s.stops.some((st) => st.scenes.some((c) => linesOf(c).some((x) => x.text === l.text)))).length;
  sheet(`<div class="quote">${l.who ? `<b>${esc(l.who)}</b>` : ''}${esc(l.text)}</div>
    <p class="facts">${esc(sceneName(scene))}${at ? ` · ${esc(at.file.replace('src/data/', ''))}, line ${at.line}` : ''}${heard ? ` · heard in ${heard} of ${W.stories.length} stories` : ''}</p>
    ${chips(scene) ? `<p class="facts">The scene depends on ${chips(scene)}</p>` : ''}${th.map((t) => `<button class="learn" data-openthread="${t.id}"><b>${esc(t.title)}</b><span>${esc(t.asks)}</span></button>`).join('')}
    <div class="kinds">${KINDS.map((k) => `<button class="mini ${(n?.kind ?? KINDS[0]) === k ? 'on' : ''}" data-kind="${k}">${k}</button>`).join('')}</div>
    <textarea placeholder="What is it? Or write a better line." rows="3">${esc(n?.body ?? '')}</textarea>
    <div class="row"><button class="big" data-save="${i}" data-at="${esc(at ? `${at.file}:${at.line}` : '')}">${n ? 'Save the note' : 'Add a note'}</button>${n ? `<button class="mini" data-drop="${n.id}">Remove</button>` : ''}</div>`);
}
/** The game, in its test slot, with the choices of this path already made. */
function playFrom(i: number) {
  const st = now.stops[i], p = JSON.parse((st.title === 'On arriving' ? now.stops[i - 1] : st).before) as Profile, kept = S.path.halvar === 'rest' ? 'rest' : 'kept', road = S.path.road as 'iron';
  // As strong as somebody who has come this far; what the story gave is kept.
  const like = st.chapter === 'midwinter' ? devMidwinter(road, kept, S.path.fire as 'fed') : st.chapter === 'earlyWinter' ? devWinter(road, kept) : st.chapter === 'autumn' || p.rounds > 5 ? devAutumn(road) : null;
  if (like) { p.skills = { ...like.skills, ...p.skills }; if (p.fire !== 'fed') { delete p.skills.sunfire; delete p.skills.wildfire; } p.rings = Math.max(p.rings, like.rings); p.digUnlocked = true; p.amberBank = Math.max(p.amberBank, 2); if (p.road === 'none') for (const k of ['ironBand', 'rebelcamp', 'hive', 'swarm', 'oldwood']) delete p.skills[k]; }
  writeSlot('test', JSON.stringify(p)); setActiveSlot('test'); if (p.rounds || i === 0) autostartNext();
  location.href = './index.html';
}

document.addEventListener('click', (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>('button, [data-close]'); if (!el) return;
  const d = el.dataset;
  if (d.tab) { S.tab = d.tab as Tab; render(true); }
  else if (d.chapter) { S.chapter = d.chapter; render(true); }
  else if (d.sub) { S.sub = d.sub; render(true); }
  else if (d.sheet) pathSheet();
  else if (d.set) { const [id, v] = d.set.split(':'); const inSheet = !!el.closest('.sheet'), y = document.querySelector('.sheet .in')?.scrollTop ?? 0; setPath({ ...S.path, [id]: v }); render(); if (inSheet) { pathSheet(); document.querySelector('.sheet .in')!.scrollTop = y; } }
  else if (d.scene) { if (S.open.has(d.scene)) S.open.delete(d.scene); else S.open.add(d.scene); render(); }
  else if (d.thread) { S.thread = S.thread === d.thread ? '' : d.thread; render(); }
  else if (d.who) { S.who = S.who === d.who ? '' : d.who; render(); }
  else if (d.openthread) { closeSheet(); S.tab = 'threads'; S.sub = 'secrets'; S.thread = d.openthread; render(); document.querySelector(`[data-thread="${d.openthread}"]`)?.scrollIntoView({ block: 'start' }); }
  else if (d.truth) { const h = heads(storyNotes).find((x) => x.title.includes(d.truth!)); S.tab = 'back'; if (h) S.open.add('s:' + h.title); render(); if (h) document.getElementById('sc-s:' + h.title)?.scrollIntoView({ block: 'start' }); }
  else if (d.goto) goTo(d.goto);
  else if (d.stop) { const st = now.stops[Number(d.stop)]; st.scenes.forEach((s) => S.open.add(sceneKey(s))); if (st.scenes[0]) { S.tab = 'script'; S.chapter = st.chapter; render(); document.getElementById('sc-' + sceneKey(st.scenes[0]))?.scrollIntoView({ block: 'start' }); } }
  else if (d.jump) { const k = d.jump.indexOf(':'); setPath(pathFrom(d.jump.slice(0, k))); goTo(d.jump.slice(k + 1)); }
  else if ('openall' in d) { const ks = now.stops.filter((s) => s.chapter === S.chapter).flatMap((s) => s.scenes.map(sceneKey)), any = ks.some((k) => S.open.has(k)); ks.forEach((k) => (any ? S.open.delete(k) : S.open.add(k))); render(); }
  else if ('onlydiff' in d) { S.onlyDiff = !S.onlyDiff; render(); }
  else if ('compare' in d) { S.other = S.other ? null : { ...S.path }; other = S.other ? tell(S.other) : null; S.onlyDiff = false; render(); pathSheet(); }
  else if ('random' in d) { setPath(Object.fromEntries(CHOICES.map((c) => [c.id, c.options[Math.floor(Math.random() * c.options.length)].id]))); render(); pathSheet(); }
  else if ('first' in d) { setPath(firstPath()); S.other = other = null; render(); pathSheet(); }
  else if ('close' in d) closeSheet();
  else if (d.line) lineSheet(Number(d.line));
  else if (d.kind) { document.querySelectorAll('.kinds button').forEach((b) => b.classList.toggle('on', b === el)); }
  else if (d.save) {
    const { l, scene } = LINES[Number(d.save)], was = notes().find((x) => x.text === l.text);
    saveNote({ id: was?.id ?? String(Date.now()), kind: document.querySelector<HTMLElement>('.kinds .on')!.dataset.kind!, body: document.querySelector('textarea')!.value.trim(), who: l.who, text: l.text, scene, where: d.at ?? '', path: now.code, at: Date.now() });
    closeSheet(); render();
  } else if (d.drop) { dropNote(d.drop); closeSheet(); render(); }
  else if ('copy' in d) { const t = asText(notes(), sceneName); navigator.clipboard.writeText(t).then(() => { el.textContent = 'Copied. Paste it in the chat'; }, () => { sheet(`<h3>Copy this</h3><textarea rows="14">${esc(t)}</textarea>`); document.querySelector('textarea')!.select(); }); }
  else if ('clear' in d) { if (el.textContent === 'Sure?') { clearNotes(); render(); } else el.textContent = 'Sure?'; }
  else if (d.play) { const i = Number(d.play); sheet(`<h3>Play from here</h3><p>${esc(chapterName(now.stops[i].chapter))}, ${esc(now.stops[i].title.toLowerCase())}. It opens in the game’s test slot, with the choices of this path already made. Your own story is not touched, and you find it again on the title screen.</p>${now.stops[i].title === 'On arriving' ? '<p>You start just before: tap the button that begins the Chapter.</p>' : '<p>What is said straight after the Round is skipped, and the evening plays.</p>'}<button class="big" data-go="${i}">Open the game</button>`); }
  else if (d.go) playFrom(Number(d.go));
});
render(true);
(window as unknown as { __tool: unknown }).__tool = { S, W, tell, story: () => now };
