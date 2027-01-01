// Notes on lines. They live in this browser; one button turns them into a list for the chat.
export interface Note { id: string; kind: string; body: string; who: string; text: string; scene: string; where: string; path: string; at: number }
export const KINDS = ['Feels off', 'Better line', 'Does not add up', 'Too long', 'Love it'];
const KEY = 'little-light-story-notes';
export function notes(): Note[] { try { return JSON.parse(localStorage.getItem(KEY) ?? '[]'); } catch { return []; } }
function put(n: Note[]) { try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* full or blocked */ } }
export function saveNote(n: Note) { const all = notes().filter((x) => x.id !== n.id); put([...all, n]); }
export function dropNote(id: string) { put(notes().filter((x) => x.id !== id)); }
export function clearNotes() { put([]); }
export const asText = (all: Note[], sceneName: (id: string) => string) => `Story notes (${all.length})\n` + all.map((n, i) => `\n${i + 1}. [${n.kind}] ${sceneName(n.scene)}${n.where ? ` (${n.where})` : ''}, path ${n.path}\n   ${n.who || 'Told'}: "${n.text}"${n.body ? `\n   → ${n.body}` : ''}`).join('\n');
