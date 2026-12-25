// Save slots, round snapshots and the dev switch. All in localStorage.
//
// Slots: three for the story (1, 2, 3) and a 'test' slot that snapshots and imports load into,
// so a playtest never overwrites a real run. A profile stores choices (skill levels, rings,
// tasks), never computed values, so an old snapshot plays with today's balance.

export type SlotId = '1' | '2' | '3' | 'test';
export const SLOTS: SlotId[] = ['1', '2', '3'];

const ACTIVE = 'little-light-active-slot';
const SNAPS = 'little-light-snapshots';
const DEV = 'little-light-dev';
const OLD_SAVE = 'guardian-tree-save-v4'; // the single save from before slots
const MAX_SNAPS = 40;

export const slotKey = (id: SlotId) => `little-light-slot-${id}`;

function get(k: string) { try { return localStorage.getItem(k); } catch { return null; } }
function set(k: string, v: string) { try { localStorage.setItem(k, v); } catch { /* full or blocked */ } }
function del(k: string) { try { localStorage.removeItem(k); } catch { /* blocked */ } }

// The old single save becomes slot 1.
{
  const old = get(OLD_SAVE);
  if (old && !get(slotKey('1'))) set(slotKey('1'), old);
  if (old) del(OLD_SAVE);
}

export function activeSlot(): SlotId {
  const a = get(ACTIVE) as SlotId | null;
  return a && (SLOTS.includes(a) || a === 'test') ? a : '1';
}
export function setActiveSlot(id: SlotId) { set(ACTIVE, id); }

export function readSlot(id: SlotId): string | null { return get(slotKey(id)); }
export function writeSlot(id: SlotId, json: string) { set(slotKey(id), json); }
/** Put an older story aside (it no longer fits the game); the slot starts over. */
export function archiveSlot(id: SlotId, json: string) { set(`little-light-old-${id}`, json); }
export function clearSlot(id: SlotId) { del(slotKey(id)); }

export interface SlotSummary { id: SlotId; empty: boolean; old?: boolean; chapter: string; rounds: number; savedAt: number }
export function slotSummary(id: SlotId): SlotSummary {
  const raw = readSlot(id);
  if (!raw) return { id, empty: true, chapter: '', rounds: 0, savedAt: 0 };
  try {
    const p = JSON.parse(raw);
    // A story from before v10 (save v5) starts over.
    if (p.v !== 5) return { id, empty: true, old: p.rounds > 0, chapter: '', rounds: 0, savedAt: 0 };
    return { id, empty: !p.rounds, chapter: p.chapter ?? 'grove', rounds: p.rounds ?? 0, savedAt: p.savedAt ?? 0 };
  } catch { return { id, empty: true, chapter: '', rounds: 0, savedAt: 0 }; }
}

// ── Round snapshots (dev) ──
export interface Snapshot { slot: SlotId; round: number; chapter: string; time: number; won: boolean; build: string; at: number; data: string }

export function snapshots(): Snapshot[] {
  try { return JSON.parse(get(SNAPS) ?? '[]'); } catch { return []; }
}
/** Taken after every round: the profile as it stands, ready to play the next round from. */
export function takeSnapshot(s: Omit<Snapshot, 'at' | 'build'>) {
  const all = snapshots();
  all.unshift({ ...s, at: Date.now(), build: __BUILD__ });
  set(SNAPS, JSON.stringify(all.slice(0, MAX_SNAPS)));
}

// ── Dev mode: unlocked by tapping the version five times ──
export const devOn = () => get(DEV) === '1';
export function setDev(on: boolean) { if (on) set(DEV, '1'); else del(DEV); }

/** After a reload, go straight into the game instead of the title screen. */
export function autostartNext() { try { sessionStorage.setItem('little-light-autostart', '1'); } catch { /* blocked */ } }
export function takeAutostart() {
  try { const v = sessionStorage.getItem('little-light-autostart'); sessionStorage.removeItem('little-light-autostart'); return !!v; } catch { return false; }
}
