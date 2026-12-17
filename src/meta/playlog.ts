// A compact play log: one line per round, kept on the device. The player copies it from
// the menu and pastes it into a chat for balancing. Short keys keep it readable.
import { AMBER } from '../data/quests';
import { activeSlot } from './slots';
import type { RoundSummary, Profile } from './profile';

// One play log per save slot.
const key = () => `little-light-playlog-${activeSlot()}`;
const MAX = 400;

function lines(): string[] {
  try { return JSON.parse(localStorage.getItem(key()) ?? '[]'); } catch { return []; }
}

const pct = (rec: Record<string, number>) => {
  const total = Object.values(rec).reduce((a, b) => a + b, 0) || 1;
  return Object.entries(rec).filter(([, v]) => v >= 1).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${Math.round((100 * v) / total)}%`).join(', ');
};
const ints = (rec: Record<string, number>) => Object.entries(rec).filter(([, v]) => v >= 1).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${Math.round(v)}`).join(', ');

/** Call after applyRound. `bought` is what was learned before this round. */
export function logRound(p: Profile, sum: RoundSummary, bossPhase: number | null, bought: string[]) {
  const s = sum.stats;
  const cast = Object.entries(s.amberCast).map(([k, n]) => `${AMBER[k as keyof typeof AMBER].name} ${n}x/${s.amberHit[k as keyof typeof AMBER] ?? 0}hit`).join(', ');
  const parts = [
    `#${p.rounds} ${p.chapter} ${sum.won ? 'WIN' : 'loss'} ${s.time}s${bossPhase !== null ? ` boss ${bossPhase + 1}/3` : ''}`,
    `bought: ${bought.join(' ') || '-'}`,
    `dmg: ${pct(s.damageBy) || '-'}`,
    `tree hurt by: ${ints(s.treeDamage) || '-'} | healed ${Math.round(s.treeHealed)}`,
    `logs saved ${s.logsPicked}, away ${s.logsAway} (camp ${p.logsAway}) | digs ${s.digs}/${s.digsSeen}${s.amberFound.length ? ` found ${s.amberFound.join(' ')}` : ''} | cast: ${cast || '-'} | banked ${sum.banked}`,
    `light near tree ${s.time ? Math.round((100 * s.lightNearTree) / s.time) : 0}% | rings +${sum.rings} → ${Math.floor(p.rings)}, amber ${p.amberBank}`,
  ];
  const all = lines();
  all.push(parts.join(' | '));
  try { localStorage.setItem(key(), JSON.stringify(all.slice(-MAX))); } catch { /* full */ }
}

/** The whole log as text, headed by where the player stands now. */
export function logText(p: Profile) {
  const skills = Object.entries(p.skills).map(([k, v]) => `${k}${v}`).join(' ');
  return [`The Little Light and the Guardian Tree, play log v7 — ${new Date().toISOString().slice(0, 16)}`, `slot ${activeSlot()}, version ${__BUILD__}, now: ${p.chapter}, rounds ${p.rounds}, rings ${Math.floor(p.rings)}, amber ${p.amberBank}, skills: ${skills || '-'}`, ...lines()].join('\n');
}

export async function copyLog(p: Profile): Promise<boolean> {
  const text = logText(p);
  try { await navigator.clipboard.writeText(text); return true; } catch { /* fall back */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch { return false; }
}

export function clearLog() { try { localStorage.removeItem(key()); } catch { /* ignore */ } }
