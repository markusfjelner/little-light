// One drawn icon for every bud on the tree, in the same ink and colours as the game. 48 × 48.
const INK = '#3a2a1e', GOLD = '#f2b632', SUN = '#ffe08a', LEAF = '#6fa65a', DARK = '#3f7a4c', WOOD = '#9a6a3c', IRON = '#7d8894', ICE = '#a9d4f5', SNOW = '#f4f9ff', RED = '#d1503f', SKIN = '#e9c39b', HOG = '#8a6242';
const k = (w = 2.2) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const p = (d: string, fill = 'none', w = 2.2) => `<path d="${d}" fill="${fill}" ${k(w)}/>`;
const line = (d: string, c: string, w = 3) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const c = (x: number, y: number, r: number, fill: string, w = 2.2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${w ? k(w) : ''}/>`;
const at = (x: number, y: number, s: number, inner: string, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})">${inner}</g>`;
const rays = (x: number, y: number, a: number, b: number, n = 8, col = GOLD, w = 3) => Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2, [u, v] = [Math.cos(t), Math.sin(t)]; return line(`M${(x + u * a).toFixed(1)} ${(y + v * a).toFixed(1)}L${(x + u * b).toFixed(1)} ${(y + v * b).toFixed(1)}`, col, w); }).join('');
const light = (x = 24, y = 24, r = 8, fill = SUN) => rays(x, y, r + 3.5, r + 8) + c(x, y, r, fill);
const flake = (x: number, y: number, r: number, col = '#4f8fc4', w = 2.6) => [0, 60, 120].map((t) => at(x, y, 1, line(`M0 ${-r}V${r}M${-r * 0.3} ${-r * 0.72}L0 ${-r * 0.42}L${r * 0.3} ${-r * 0.72}M${-r * 0.3} ${r * 0.72}L0 ${r * 0.42}L${r * 0.3} ${r * 0.72}`, col, w), t)).join('');
const hog = p('M-15 8Q-17 -8 0 -11Q14 -10 17 4L21 6Q20 10 14 10H-12Z', HOG) + p('M8 10Q5 0 13 -3Q16 2 21 6Q20 10 14 10Z', SKIN, 1.8) + line('M-11 1L-15 -5M-5 -3L-8 -10M2 -4L1 -12', INK, 2) + `<circle cx="14" cy="3" r="1.4" fill="${INK}"/><circle cx="21" cy="6" r="1.8" fill="${INK}"/>`;
const flame = (x: number, y: number, s: number) => at(x, y, s, p('M0 12C-10 12 -11 2 -5 -4C-4 0 -1 0 0 -3C1 -8 -2 -11 0 -15C8 -9 12 -2 10 5C9 10 5 12 0 12Z', '#f0802f') + `<path d="M0 10C-5 10 -5 5 0 0C5 5 5 10 0 10Z" fill="${SUN}"/>`);
const leaf = (x: number, y: number, s: number, t = 0, fill = LEAF) => at(x, y, s, p('M0 10C-9 4 -8 -6 0 -12C8 -6 9 4 0 10Z', fill) + line('M0 9V-5', INK, 1.5), t);
const hammer = (x: number, y: number, s: number, t = 0) => at(x, y, s, p('M-2.5 -4H2.5V16H-2.5Z', WOOD) + p('M-11 -13H9L13 -8L9 -3H-11Z', IRON), t);
const tree = (x: number, y: number, s: number, snow = false) => at(x, y, s, p('M-4 6H4L6 17H-6Z', WOOD) + p('M-14 6Q-20 -4 -10 -8Q-8 -18 2 -16Q14 -16 13 -6Q20 2 12 6Z', LEAF) + (snow ? p('M-10 -8Q-8 -18 2 -16Q14 -16 13 -6Q7 -4 3 -8Q-3 -4 -10 -8Z', SNOW, 1.8) : ''));
const amber = (x: number, y: number, s: number, fill = GOLD) => at(x, y, s, p('M0 -11L9 -3L5 10H-6L-9 -2Z', fill) + line('M-3 -4L0 -7', '#fff', 2.4));
const bee = (x: number, y: number, s: number) => at(x, y, s, `<ellipse cx="-2" cy="-7" rx="5" ry="7" fill="${SNOW}" ${k(1.6)}/><ellipse cx="5" cy="-7" rx="5" ry="7" fill="${SNOW}" ${k(1.6)}/><ellipse cx="0" cy="2" rx="11" ry="7.5" fill="${GOLD}" ${k()}/>` + line('M-3 -5V9M3 -5V9', INK, 3));
const hive = p('M14 36Q8 22 16 13Q24 6 32 13Q40 22 34 36Z', GOLD) + line('M12 20H36M11 28H37', '#b8791a', 2) + `<circle cx="24" cy="30" r="3.6" fill="${INK}"/>`;
const root = line('M24 6V22M24 20Q14 24 10 40M24 20Q24 30 24 42M24 20Q34 24 38 40', INK, 7.5) + line('M24 6V22M24 20Q14 24 10 40M24 20Q24 30 24 42M24 20Q34 24 38 40', WOOD, 3.8);
const moon = (x: number, y: number, s: number) => at(x, y, s, p('M4 -12A12 12 0 1 0 12 6A10 10 0 0 1 4 -12Z', '#f7e7a8'));
const snowman = (x: number, y: number, s: number) => at(x, y, s, c(0, 8, 10, SNOW) + c(0, -6, 7, SNOW) + p('M-6 -12H6M-4 -12V-18H4V-12', INK, 1.8) + `<circle cx="-2.4" cy="-7" r="1.1" fill="${INK}"/><circle cx="2.4" cy="-7" r="1.1" fill="${INK}"/>` + line('M0 -5L5 -4', '#e8862e', 2.4));
const house = (x: number, y: number, s: number) => at(x, y, s, p('M-10 0V12H10V0', '#e8cf9a') + p('M-13 1L0 -11L13 1Z', RED) + p('M-3 12V4H3V12', WOOD, 1.6));
const person = (x: number, y: number, s: number, coat = RED) => at(x, y, s, p('M-7 14Q-8 0 0 -1Q8 0 7 14Z', coat) + c(0, -7, 5.6, SKIN, 2));
const pale = '#cfe4f7';

export const ICONS: Record<string, string> = {
  // Your light
  brighter: light(24, 24, 10),
  quick: c(24, 24, 7, SUN) + line('M12 15A15 15 0 0 1 36 15M12 33A15 15 0 0 0 36 33', GOLD, 3.4) + line('M7 9A22 22 0 0 1 41 9M7 39A22 22 0 0 0 41 39', GOLD, 2.4),
  wider: c(24, 24, 19, 'rgba(255,224,138,0.5)', 2) + c(24, 24, 7, SUN) + line('M35 24H41M13 24H7M24 13V7M24 35V41', INK, 2.4),
  swift: line('M4 18H18M2 25H16M6 32H18', GOLD, 3) + c(30, 25, 10, SUN),
  gather: c(24, 26, 9, SUN) + line('M6 12Q16 14 18 20M42 12Q32 14 30 20M24 4V13', GOLD, 3.4) + p('M14 16L19 21L20 14M34 16L29 21L28 14', 'none', 2),
  steady: light(24, 18, 7) + p('M10 36H38M15 42H33', 'none', 3),
  pull: c(32, 17, 8, SUN) + at(15, 31, 1, p('M0 0Q-12 -10 -11 2Q-10 9 0 3Q10 9 11 2Q12 -10 0 0Z', '#cdb8e0') + line('M0 -3V7', INK, 2.6)) + line('M22 26L26 22', GOLD, 2.6),
  mirror: c(15, 20, 8, SUN) + c(33, 28, 8, 'rgba(255,224,138,0.55)') + line('M24 6V42', IRON, 2.6),
  mirrordig: c(13, 15, 7, SUN) + c(35, 15, 7, SUN) + amber(13, 35, 0.75) + amber(35, 35, 0.75, '#8fce7a'),
  trail: line('M6 38Q14 20 22 28T40 12', SUN, 8) + line('M6 38Q14 20 22 28T40 12', GOLD, 2.4) + c(39, 12, 6, SUN),
  loop: line('M24 9A15 15 0 1 1 23.9 9', GOLD, 3) + [0, 72, 144, 216, 288].map((t) => at(24, 24, 1, at(0, -15, 1, rays(0, 0, 2, 5, 6, '#fff', 3.4) + c(0, 0, 2.6, GOLD, 1.4)), t)).join(''),
  // Friends
  hedgehogs: at(22, 26, 1.02, hog),
  family: at(17, 18, 0.66, hog) + at(28, 34, 0.66, hog),
  quills: at(22, 30, 0.9, hog) + line('M9 18L6 8M17 14L16 3M26 14L29 4M34 20L41 12', INK, 2.6),
  stout: p('M6 38Q2 14 22 13Q40 13 42 30L46 33Q44 38 38 38Z', HOG) + p('M34 38Q29 27 38 23Q42 28 46 33Q44 38 38 38Z', SKIN, 1.8) + `<circle cx="39" cy="30" r="1.5" fill="${INK}"/>` + line('M12 24L8 18M20 20L18 12M28 20L29 12', INK, 2),
  roll: c(28, 26, 13, HOG) + line('M28 13V8M40 20L44 17M41 32L46 34M28 39V43M17 33L13 36', INK, 2.4) + p('M22 30Q28 34 33 27', 'none', 2) + line('M3 20H11M2 27H10M5 34H12', GOLD, 2.6),
  burrow: p('M4 38Q6 14 24 14Q42 14 44 38Z', LEAF) + p('M15 38Q15 25 24 25Q33 25 33 38Z', '#4a3222') + `<circle cx="21" cy="33" r="1.5" fill="${SUN}"/><circle cx="27" cy="33" r="1.5" fill="${SUN}"/>`,
  busy: p('M4 40Q6 22 19 22Q31 22 33 40Z', LEAF) + p('M12 40Q12 31 19 31Q26 31 26 40Z', '#4a3222') + at(33, 16, 0.58, hog) + line('M40 30V40M35 35H45', DARK, 3.4),
  wake: p('M5 40Q10 30 24 30Q38 30 43 40Z', '#8a6242') + at(24, 24, 0.62, hog) + line('M10 20L6 15M24 10V4M38 20L42 15', GOLD, 3),
  hive, swarm: bee(15, 18, 0.72) + bee(33, 15, 0.6) + bee(28, 34, 0.84),
  honey: p('M13 18H35Q39 30 33 41H15Q9 30 13 18Z', GOLD) + p('M12 12H36V18H12Z', '#e8cf9a') + line('M17 25Q17 32 19 35', '#fff3c0', 3),
  queen: bee(24, 29, 1.25) + p('M14 13L16 5L21 10L24 3L27 10L32 5L34 13Z', SUN, 1.9),
  fox: p('M7 9L17 16H31L41 9Q43 26 24 42Q5 26 7 9Z', '#e8803a') + p('M9 24Q18 24 24 42Q30 24 39 24Q36 34 24 42Q12 34 9 24Z', SNOW, 1.7) + `<circle cx="17" cy="23" r="1.9" fill="${INK}"/><circle cx="31" cy="23" r="1.9" fill="${INK}"/><circle cx="24" cy="40" r="2.3" fill="${INK}"/>`,
  helmets: at(21, 31, 0.95, hog) + p('M10 21Q12 7 24 8Q35 9 35 22Z', IRON) + line('M8 22H37', INK, 3),
  dent: p('M8 10Q24 4 40 10Q40 32 24 43Q8 32 8 10Z', IRON) + line('M26 8L20 20L28 24L21 41', INK, 2.4) + rays(24, 22, 6, 12, 6, SUN, 3),
  // Against the cold
  warmth: at(24, 24, 1, rays(0, 0, 13, 19, 8, '#f0802f', 3)) + p('M24 35Q10 26 14 17Q19 11 24 18Q29 11 34 17Q38 26 24 35Z', RED),
  coats: at(21, 24, 0.95, hog) + p('M7 32Q5 19 20 18Q31 19 32 32Z', RED) + line('M14 19V31M23 19V31', '#fff3c0', 2),
  lantern: p('M14 18H34V38H14Z', SUN) + p('M12 38H36M14 18L18 11H30L34 18M19 11Q24 2 29 11', 'none', 2.4) + flame(24, 30, 0.55),
  recall: p('M6 12Q15 7 24 13Q33 7 42 12V37Q33 32 24 38Q15 32 6 37Z', '#fff3d6') + line('M24 13V37', INK, 2) + c(33, 22, 4, SUN, 1.6) + line('M11 19H19M11 25H18', '#b59c74', 2),
  kindling: line('M10 41L38 31M10 31L38 41', INK, 7) + line('M10 41L38 31M10 31L38 41', WOOD, 3.8) + flame(24, 21, 1),
  embers: p('M7 38Q9 27 24 27Q39 27 41 38Z', '#5d4a40') + c(17, 33, 3, '#f0802f', 1.4) + c(26, 31, 3.4, SUN, 1.4) + c(33, 34, 2.6, '#f0802f', 1.4) + line('M17 20Q14 15 18 11M26 19Q22 13 27 7M34 21Q31 17 34 13', '#f0802f', 2.6),
  wide: c(24, 27, 18, 'rgba(240,128,47,0.25)', 2) + flame(24, 28, 0.9),
  axeGuard: p('M10 9Q24 4 38 9Q39 30 24 43Q9 30 10 9Z', WOOD) + line('M18 11V32M25 9V38M32 12V30', INK, 1.7) + leaf(24, 8, 0.55, 40),
  hearth3: flame(12, 32, 0.62) + flame(36, 32, 0.62) + flame(24, 20, 0.82),
  woodpile: [[14, 35], [34, 35], [24, 35], [19, 26], [29, 26], [24, 17]].map(([x, y]) => c(x, y, 5.4, '#dcb27c', 2) + c(x, y, 2, 'none', 1.3)).join(''),
  sunfire: flame(24, 28, 1.25) + rays(24, 24, 19, 23, 10, GOLD, 2.4),
  wildfire: flame(13, 30, 0.72) + flame(35, 30, 0.72) + flame(24, 22, 1),
  heartwood: c(24, 24, 18, WOOD) + c(24, 24, 12.5, '#dcb27c', 1.6) + p('M24 32Q14 25 17 19Q21 15 24 20Q27 15 31 19Q34 25 24 32Z', RED, 1.9),
  shelter: p('M3 24Q5 5 24 5Q43 5 45 24Z', LEAF) + p('M22 24H26V42H22Z', WOOD, 1.8) + person(12, 32, 0.62) + at(36, 37, 0.5, hog),
  // What you have decided
  rime: amber(24, 24, 1.35, ICE) + flake(24, 25, 8, '#fff', 2.2),
  tighter: c(24, 15, 9, GOLD) + p('M9 25Q12 19 17 23L31 23Q37 19 39 25L36 38Q24 44 12 38Z', SKIN) + line('M18 24V30M24 24V31M30 24V30', INK, 2),
  putdown: p('M10 31L35 15L38 20L13 36Z', WOOD, 2) + p('M31 7L44 24L37 29L24 12Z', IRON, 2) + line('M6 42H42', INK, 2.4),
  hersong: p('M24 20Q10 6 7 15Q6 24 24 21Q42 24 41 15Q38 6 24 20Z', SUN, 2) + p('M23 21L13 42L20 39L24 24L28 39L35 42L25 21Z', SUN, 2) + c(24, 20, 3.4, GOLD, 2),
  lampleft: p('M17 15H31L35 37H13Z', '#fff0b8', 2) + flame(24, 30, 0.6) + p('M14 15Q24 5 34 15Z', IRON, 2) + p('M12 37H36V42H12Z', IRON, 2) + line('M24 9V4', INK, 2.4),
  table: p('M4 29H44V34H4Z', WOOD, 2) + line('M9 34V44M39 34V44', INK, 3) + p('M13 20H35Q34 29 24 29Q14 29 13 20Z', '#8fb4d9', 2) + line('M19 15Q16 11 19 7M26 15Q23 11 26 7M32 15Q29 11 32 8', '#f0802f', 2.2),
  pale: rays(24, 24, 12, 18, 8, '#8fb9dd') + c(24, 24, 9.5, pale) + flake(24, 24, 6, '#4f8fc4', 1.7),
  nicewarm: light(17, 16, 7) + person(33, 31, 1, GOLD) + line('M8 34Q11 30 8 26M16 38Q19 34 16 30', '#f0802f', 2.6),
  // Frost Flowers
  moresnow: snowman(17, 27, 0.95) + snowman(35, 30, 0.72),
  longnight: moon(22, 25, 1.35) + flake(37, 12, 5) + flake(41, 31, 4),
  coldhands: p('M12 41V25Q12 21 15 21V11Q18 7 20 11V20V7Q23 3 25 7V20V9Q28 5 30 9V22V15Q33 11 35 15V31Q34 41 26 43Z', pale) + flake(23, 32, 6, '#4f8fc4', 1.8),
  // The trunk
  ironBand: p('M14 5H34V43H14Z', WOOD) + p('M10 15H38V23H10ZM10 29H38V37H10Z', IRON) + [15, 24, 33].map((x) => c(x, 19, 1.3, INK, 0) + c(x, 33, 1.3, INK, 0)).join(''),
  rebelcamp: p('M6 39L24 9L42 39Z', '#e8cf9a') + p('M18 39L24 24L30 39Z', '#4a3222') + p('M24 9V2L33 5L24 8', GOLD, 1.8),
  hammers: hammer(18, 25, 1, -35) + hammer(30, 25, 1, 35),
  shift: person(13, 25, 0.95, IRON) + person(35, 25, 0.95, GOLD) + line('M18 43H30M26 39L31 43L26 47', DARK, 2.8),
  engine: p('M6 31H37L40 22H10Z', WOOD) + c(14, 36, 6, IRON) + c(32, 36, 6, IRON) + line('M18 23L35 7', INK, 6) + line('M18 23L35 7', WOOD, 3) + c(37, 7, 4.6, IRON),
  lens: c(20, 20, 13, 'rgba(190,225,245,0.85)', 3) + line('M14 15Q17 11 22 11', '#fff', 3) + line('M30 30L41 42', INK, 7) + line('M30 30L41 42', GOLD, 3.4),
  barbs: line('M4 32Q14 20 24 30T44 26', INK, 6) + line('M4 32Q14 20 24 30T44 26', IRON, 3) + p('M12 25L10 12L18 23ZM24 29L26 15L31 29ZM37 27L41 14L43 26Z', IRON, 1.9),
  horn: p('M6 22Q20 24 34 9Q46 22 40 40Q24 38 6 27Z', '#e8cf9a') + line('M15 23V29M24 20L27 33', INK, 2) + line('M4 15L1 11M3 34L0 38', GOLD, 2.6),
  oldwood: p('M15 5H33Q31 24 38 43H10Q17 24 15 5Z', WOOD) + line('M21 9Q20 24 18 39M27 9Q27 24 30 39', INK, 1.7) + leaf(37, 14, 0.7, 50),
  saplings: p('M6 39H42', 'none', 3) + line('M15 39V25M33 39V21', INK, 3) + leaf(11, 23, 0.62, -35) + leaf(19, 20, 0.62, 30) + leaf(29, 19, 0.68, -35) + leaf(38, 16, 0.68, 30),
  grasp: line('M4 42Q10 22 18 27Q24 32 20 14Q19 7 25 8M44 42Q40 26 32 30Q28 33 31 20', INK, 7) + line('M4 42Q10 22 18 27Q24 32 20 14Q19 7 25 8M44 42Q40 26 32 30Q28 33 31 20', WOOD, 3.6),
  // Roots
  roots: root,
  regrow: tree(22, 24, 1.05) + line('M39 30V42M33 36H45', DARK, 4),
  bramble: c(24, 24, 15, 'none', 6) + line('M24 9A15 15 0 1 1 23.9 9', LEAF, 3) + [0, 51, 103, 154, 206, 257, 309].map((t) => at(24, 24, 1, p('M-3 -16L0 -23L3 -16Z', DARK, 1.6), t)).join(''),
  keen: p('M3 24Q24 4 45 24Q24 44 3 24Z', '#fffaf0') + c(24, 24, 8.5, GOLD) + `<circle cx="24" cy="24" r="4" fill="${INK}"/><circle cx="26" cy="22" r="1.4" fill="#fff"/>`,
  fastdig: amber(31, 32, 1) + at(16, 20, 1, line('M0 -14V8', INK, 5) + line('M0 -14V8', WOOD, 2.4) + p('M-7 6H7V13Q0 22 -7 13Z', IRON), 25),
};
/** The boughs. */
export const BOUGH_ICONS: Record<string, string> = {
  light: light(24, 24, 9), friends: ICONS.hedgehogs, cold: tree(24, 25, 1.1, true), roots: root, iron: ICONS.ironBand, wood: ICONS.oldwood,
  heart: c(24, 24, 19, WOOD) + c(24, 24, 14.5, '#dcb27c', 1.5) + c(24, 24, 9.5, 'none', 1.3) + p('M24 31Q15 25 18 19Q21 16 24 20Q27 16 30 19Q33 25 24 31Z', GOLD, 1.9),
  frost: flake(24, 24, 18, '#4f8fc4', 3.2), tree: tree(24, 25, 1.1),
};
export const iconSvg = (id: string, from: Record<string, string> = ICONS) => `<svg viewBox="0 0 48 48" aria-hidden="true">${from[id] ?? ''}</svg>`;

/** What is behind the buds inside a bough: leaves in the colours of the season, wood, snow or earth. */
export function backdrop(id: string, season: string) {
  const leaves: Record<string, string[]> = { summer: ['#3f7d4a', '#4f9158', '#64a567', '#83bb76'], autumn: ['#a8502a', '#c4692f', '#d98a3a', '#e8a850'], winter: ['#4c6060', '#5f7572', '#748b84', '#8ba199'], night: ['#2f4152', '#3d5265', '#4d6579', '#62798d'] };
  const [a, b, d, e] = leaves[season] ?? leaves.summer, ink = (w = 3) => `stroke="${INK}" stroke-width="${w}"`, o = (x: number, y: number, r: number, f: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${ink()}/>`;
  const shine = (x: number, y: number, r: number) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="0.1"/>`;
  const crown = `<rect width="390" height="844" fill="${a}"/>` + o(30, 700, 190, b) + o(370, 660, 200, b) + o(200, 560, 190, d) + o(20, 360, 170, d) + o(380, 330, 180, d) + o(195, 250, 185, e) + o(60, 60, 130, e) + o(350, 40, 140, e) + shine(150, 200, 90) + shine(160, 510, 90) + shine(340, 290, 80) + shine(0, 320, 70);
  const body = id === 'trunk' ? `<rect width="390" height="844" fill="#8d6038"/>` + [30, 75, 128, 190, 250, 305, 356].map((x, i) => `<path d="M${x} -10C${x + 16} 210 ${x - 18} 420 ${x + (i % 2 ? 10 : -10)} 860" fill="none" stroke="#6b4526" stroke-width="${i % 3 ? 4 : 7}" opacity="0.7"/>`).join('') + `<ellipse cx="98" cy="330" rx="16" ry="30" fill="#6b4526" opacity="0.7"/><ellipse cx="300" cy="560" rx="13" ry="25" fill="#6b4526" opacity="0.7"/>`
    : id === 'roots' ? `<rect width="390" height="844" fill="#7a5638"/><path d="M0 90Q100 60 200 88T390 78V-10H0Z" fill="${season === 'winter' || season === 'night' ? '#dfe9f4' : d}" ${ink()}/>` + [[40, 300, 20], [330, 250, 15], [80, 600, 13], [350, 560, 22], [200, 700, 17], [150, 430, 10], [270, 420, 12]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.7}" fill="#9c8468" ${ink(2)}/>`).join('')
    : id === 'heart' ? `<rect width="390" height="844" fill="#c8975c"/>` + Array.from({ length: 15 }, (_, i) => `<ellipse cx="${195 + (i % 3) * 3}" cy="360" rx="${26 + i * 33}" ry="${34 + i * 38}" fill="none" stroke="#9a6a3c" stroke-width="${i % 4 === 0 ? 5 : 2.6}" opacity="0.5"/>`).join('')
    : id === 'frost' ? `<rect width="390" height="844" fill="#5f7fa6"/>` + [40, 120, 210, 300, 360].map((x) => `<path d="M${x} -10C${x + 14} 260 ${x - 14} 500 ${x} 860" fill="none" stroke="#4a6688" stroke-width="5"/>`).join('') + [[60, 180, 30], [330, 120, 22], [300, 430, 34], [70, 520, 24], [200, 320, 18]].map(([x, y, r]) => `<g opacity="0.3">${flake(x, y, r, '#fff', 3)}</g>`).join('')
    : id === 'cold' ? crown + `<path d="M-10 -10H400V150Q350 190 300 150T200 165T95 150T-10 170Z" fill="${SNOW}" ${ink()}/>` : crown;
  return `<svg class="backdrop" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${body}</svg>`;
}
