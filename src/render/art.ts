// Storybook art as SVG. Characters face right and stand with their feet at the bottom
// centre of their box. Each is drawn in two walking frames.
// To change how something looks, edit its function here; nothing else needs to change.

const O = '#3a2a1e'; // outline
const sw = 'stroke="#3a2a1e" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';

export interface Art { key: string; w: number; h: number; svg: string }
const art = (key: string, w: number, h: number, body: string): Art => ({ key, w, h, svg: body });

function woodcutter(f: number): Art {
  const a = f ? 3 : -3;
  return art(`woodcutter${f}`, 48, 64, `
    <path d="M20 46 L${18 + a} 60" stroke="#4a3a2c" stroke-width="5" stroke-linecap="round"/>
    <path d="M28 46 L${30 - a} 60" stroke="#5a4634" stroke-width="5" stroke-linecap="round"/>
    <path d="M${15 + a} 61 h6 M${27 - a} 61 h6" stroke="#2a1e14" stroke-width="3" stroke-linecap="round"/>
    <rect x="14" y="26" width="20" height="22" rx="7" fill="#c0392b" ${sw}/>
    <path d="M14 33 h20 M14 40 h20 M21 26 v22 M28 26 v22" stroke="#8e2418" stroke-width="1.1" opacity="0.8"/>
    <rect x="14" y="43" width="20" height="3" fill="#4a3424"/>
    <path d="M34 30 L42 12" stroke="#8a6238" stroke-width="3" stroke-linecap="round"/>
    <path d="M38 10 Q46 4 47 14 L42 17 Z" fill="#cfd6dc" ${sw}/>
    <circle cx="34" cy="31" r="3.2" fill="#f0c9a0" ${sw}/>
    <circle cx="24" cy="18" r="8.5" fill="#f0c9a0" ${sw}/>
    <path d="M17 20 Q24 31 31 20 Q28 24 24 24 Q20 24 17 20 Z" fill="#8a5a30" ${sw}/>
    <path d="M15.5 16 Q16 7 24 7 Q32 7 32.5 16 Z" fill="#2f6e8e" ${sw}/>
    <circle cx="24" cy="6" r="2.6" fill="#e8e2d0" ${sw}/>
    <circle cx="27.5" cy="16.5" r="1.2" fill="${O}"/>
  `);
}

function hound(f: number): Art {
  const a = f ? 3 : -3;
  return art(`hound${f}`, 56, 40, `
    <path d="M18 28 L${16 + a} 37 M24 28 L${25 - a} 37 M34 28 L${33 + a} 37 M40 28 L${41 - a} 37" stroke="#5c4a3a" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M12 22 Q4 14 6 10" stroke="#7a6450" stroke-width="3" fill="none" stroke-linecap="round"/>
    <ellipse cx="27" cy="22" rx="16" ry="8" fill="#8a7258" ${sw}/>
    <ellipse cx="24" cy="19" rx="9" ry="3" fill="#a48a6c"/>
    <path d="M38 18 Q42 10 48 12 L54 16 Q54 20 48 21 L42 23 Z" fill="#8a7258" ${sw}/>
    <path d="M41 13 L39 6 L45 11 Z" fill="#5c4a3a" ${sw}/>
    <circle cx="54" cy="16.5" r="1.4" fill="${O}"/>
    <circle cx="46" cy="14.5" r="1.1" fill="${O}"/>
    <rect x="36" y="17" width="5" height="3" rx="1" fill="#b23a2e"/>
  `);
}

function foreman(f: number): Art {
  const a = f ? 2.5 : -2.5;
  return art(`foreman${f}`, 60, 76, `
    <path d="M24 56 L${22 + a} 72 M36 56 L${38 - a} 72" stroke="#3d3a38" stroke-width="7" stroke-linecap="round"/>
    <rect x="14" y="30" width="32" height="28" rx="9" fill="#8d959c" ${sw}/>
    <path d="M18 36 h24 M18 44 h24 M18 52 h24" stroke="#6b737a" stroke-width="1.4"/>
    <circle cx="20" cy="33" r="1.4" fill="#d8dde2"/><circle cx="40" cy="33" r="1.4" fill="#d8dde2"/>
    <path d="M44 40 L56 18" stroke="#6e4e2e" stroke-width="3.6" stroke-linecap="round"/>
    <rect x="49" y="10" width="14" height="10" rx="2" transform="rotate(25 56 15)" fill="#6b737a" ${sw}/>
    <circle cx="44" cy="40" r="4" fill="#8d959c" ${sw}/>
    <circle cx="30" cy="21" r="10" fill="#e8bf98" ${sw}/>
    <path d="M19 21 Q19 9 30 9 Q41 9 41 21 L41 23 L19 23 Z" fill="#6b737a" ${sw}/>
    <rect x="24" y="16" width="16" height="3" rx="1" fill="#3d3a38"/>
    <path d="M22 26 Q30 33 38 26" fill="#5a3a20" ${sw}/>
  `);
}

function jarl(f: number): Art {
  const a = f ? 3 : -3;
  return art(`ironJarl${f}`, 110, 130, `
    <path d="M30 50 Q14 90 22 118 L52 118 Z" fill="#8e1f17" ${sw}/>
    <path d="M44 96 L${40 + a} 124 M66 96 L${70 - a} 124" stroke="#2a2826" stroke-width="12" stroke-linecap="round"/>
    <rect x="28" y="50" width="54" height="50" rx="16" fill="#4a4f56" ${sw}/>
    <path d="M34 62 h42 M34 74 h42 M34 86 h42" stroke="#33373c" stroke-width="2"/>
    <circle cx="38" cy="56" r="2" fill="#c8ced4"/><circle cx="72" cy="56" r="2" fill="#c8ced4"/>
    <path d="M80 72 L104 16" stroke="#5a3d22" stroke-width="6" stroke-linecap="round"/>
    <path d="M96 6 Q118 4 112 34 L100 30 Z" fill="#d4dae0" ${sw}/>
    <circle cx="80" cy="70" r="7" fill="#4a4f56" ${sw}/>
    <circle cx="55" cy="36" r="17" fill="#e8bf98" ${sw}/>
    <path d="M38 40 Q55 66 72 40 Q66 50 55 50 Q44 50 38 40 Z" fill="#c9762e" ${sw}/>
    <path d="M37 34 Q37 16 55 16 Q73 16 73 34 L73 36 L37 36 Z" fill="#33373c" ${sw}/>
    <path d="M38 24 Q26 18 26 6 Q32 16 42 20 Z" fill="#efe6d0" ${sw}/>
    <path d="M72 24 Q84 18 84 6 Q78 16 68 20 Z" fill="#efe6d0" ${sw}/>
    <path d="M42 45 l2 7 l2 -6 M52 50 l2.5 8 l2.5 -8 M64 46 l2 6 l2 -7" fill="#e6f6ff" stroke="#8ab4cc" stroke-width="0.9"/>
    <path d="M40 24 Q55 18 70 24" stroke="#dff2ff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.9"/>
    <path d="M42 60 Q55 72 68 60" stroke="#33281e" stroke-width="2" fill="none"/>
    <path d="M55 64 L61 69 L58 77 L52 77 L49 69 Z" fill="#7fc8ff" ${sw}/><circle cx="53" cy="69" r="1.6" fill="#f0fbff"/>
    <circle cx="62" cy="38" r="2" fill="#4a9ad8"/>
  `);
}
/** The Jarl himself again: no stone at his neck, no ice in his beard, and his own eyes. */
function jarlFree(): Art {
  const a = -3;
  return art('jarl_free', 110, 130, `
    <path d="M30 50 Q14 90 22 118 L52 118 Z" fill="#8e1f17" ${sw}/>
    <path d="M44 96 L${40 + a} 124 M66 96 L${70 - a} 124" stroke="#2a2826" stroke-width="12" stroke-linecap="round"/>
    <rect x="28" y="50" width="54" height="50" rx="16" fill="#4a4f56" ${sw}/>
    <path d="M34 62 h42 M34 74 h42 M34 86 h42" stroke="#33373c" stroke-width="2"/>
    <circle cx="38" cy="56" r="2" fill="#c8ced4"/><circle cx="72" cy="56" r="2" fill="#c8ced4"/>
    <path d="M80 72 L104 16" stroke="#5a3d22" stroke-width="6" stroke-linecap="round"/>
    <path d="M96 6 Q118 4 112 34 L100 30 Z" fill="#d4dae0" ${sw}/>
    <circle cx="80" cy="70" r="7" fill="#4a4f56" ${sw}/>
    <circle cx="55" cy="36" r="17" fill="#e8bf98" ${sw}/>
    <path d="M38 40 Q55 66 72 40 Q66 50 55 50 Q44 50 38 40 Z" fill="#c9762e" ${sw}/>
    <path d="M37 34 Q37 16 55 16 Q73 16 73 34 L73 36 L37 36 Z" fill="#33373c" ${sw}/>
    <path d="M38 24 Q26 18 26 6 Q32 16 42 20 Z" fill="#efe6d0" ${sw}/>
    <path d="M72 24 Q84 18 84 6 Q78 16 68 20 Z" fill="#efe6d0" ${sw}/>
    <circle cx="62" cy="38" r="2" fill="#4a3220"/><circle cx="49" cy="38" r="2" fill="#4a3220"/><path d="M45 33 q4 -2 7 0 M59 33 q4 -2 7 0" stroke="#a85e20" stroke-width="2" fill="none" stroke-linecap="round"/>
  `);
}

function hedgehog(f: number): Art {
  const a = f ? 1.5 : -1.5;
  const spikes = Array.from({ length: 11 }, (_, i) => {
    const t = Math.PI * (1.02 + i * 0.085), x = 22 + Math.cos(t) * 15, y = 24 + Math.sin(t) * 13;
    const x2 = 22 + Math.cos(t) * 21, y2 = 24 + Math.sin(t) * 18;
    return `<path d="M${x - 2} ${y} L${x2} ${y2} L${x + 2} ${y + 1}" fill="#5a3e26" ${sw}/>`;
  }).join('');
  return art(`hedgehog${f}`, 44, 36, `
    <path d="M14 30 L${13 + a} 34 M28 30 L${29 - a} 34" stroke="#3a2a1e" stroke-width="3" stroke-linecap="round"/>
    ${spikes}
    <path d="M7 28 Q8 12 22 11 Q34 11 37 24 Q38 30 30 31 L12 31 Q7 31 7 28 Z" fill="#7a5636" ${sw}/>
    <path d="M30 16 Q40 18 42 26 Q40 30 34 30 Q30 28 29 22 Z" fill="#ecd2a8" ${sw}/>
    <circle cx="42" cy="25.5" r="1.8" fill="${O}"/>
    <circle cx="34.5" cy="21" r="1.4" fill="${O}"/>
    <path d="M31 25 Q33 27 35 26" stroke="#c98a7a" stroke-width="1.2" fill="none"/>
  `);
}

/** Uggla. `grey` 0..5: more grey feathers and heavier eyelids for every step she fades. */
export const owlSvg = (w = 80, grey = 0) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 90" width="${w}" height="${w * 1.125}">
  <ellipse cx="40" cy="86" rx="18" ry="3" fill="#000" opacity="0.15"/>
  <path d="M18 40 Q14 70 26 84 L54 84 Q66 70 62 40 Z" fill="#9c7048" ${sw}/>
  <path d="M26 54 Q40 48 54 54 Q56 72 40 82 Q24 72 26 54 Z" fill="#e8d2ae" ${sw}/>
  <path d="M30 60 q3 3 6 0 M38 64 q3 3 6 0 M30 70 q3 3 6 0 M42 72 q3 3 6 0" stroke="#b08a62" stroke-width="1.3" fill="none"/>
  <path d="M14 46 Q8 62 18 76" stroke="${O}" stroke-width="1.6" fill="#7e5636"/>
  <path d="M66 46 Q72 62 62 76" stroke="${O}" stroke-width="1.6" fill="#7e5636"/>
  <circle cx="40" cy="30" r="22" fill="#a87a4e" ${sw}/>
  <path d="M20 16 L16 2 L28 12 Z M60 16 L64 2 L52 12 Z" fill="#7e5636" ${sw}/>
  <circle cx="31" cy="30" r="10" fill="#f2e6cc" ${sw}/><circle cx="49" cy="30" r="10" fill="#f2e6cc" ${sw}/>
  <circle cx="31" cy="30" r="6" fill="#f2a93a"/><circle cx="49" cy="30" r="6" fill="#f2a93a"/>
  <circle cx="32" cy="30" r="3.2" fill="${O}"/><circle cx="50" cy="30" r="3.2" fill="${O}"/>
  <circle cx="33" cy="28.6" r="1" fill="#fff"/><circle cx="51" cy="28.6" r="1" fill="#fff"/>
  <path d="M37 38 L40 45 L43 38 Z" fill="#e0a040" ${sw}/>
  <path d="M33 84 v4 M38 84 v4 M42 84 v4 M47 84 v4" stroke="#e0a040" stroke-width="2" stroke-linecap="round"/>
  ${[
    '<path d="M24 14 q4 -5 8 -6 M34 9 q5 -2 9 0" stroke="#e8e6e0" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
    '<path d="M17 50 q-2 8 0 15 M63 50 q2 8 0 15" stroke="#dcdad4" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M48 10 q6 1 9 6" stroke="#e8e6e0" stroke-width="2.4" fill="none" stroke-linecap="round"/>',
    '<path d="M20 38 q-1 5 3 9 M60 38 q1 5 -3 9" stroke="#e8e6e0" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M30 78 q10 5 20 0" stroke="#dcdad4" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
    '<path d="M21 26 Q31 19 41 26 L41 23 Q31 15 21 22 Z M39 26 Q49 19 59 26 L59 22 Q49 15 39 23 Z" fill="#c9bfae" stroke="#3a2a1e" stroke-width="1"/>',
    '<path d="M22 28 Q31 22 40 28 L40 24 Q31 16 22 23 Z M40 28 Q49 22 58 28 L58 23 Q49 16 40 24 Z" fill="#d6d0c4" stroke="#3a2a1e" stroke-width="1"/><path d="M18 58 q-1 8 2 14 M62 58 q1 8 -2 14" stroke="#f0eee8" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
  ].slice(0, grey).join('')}
</svg>`;

function treeTrunk(): Art {
  return art('trunk', 220, 230, `
    <path d="M86 40 Q80 120 70 180 Q50 196 18 206 Q60 210 84 200 Q96 214 110 220 Q124 214 136 200 Q160 210 202 206 Q170 196 150 180 Q140 120 134 40 Z" fill="#7b5a3c" ${sw}/>
    <path d="M96 60 Q92 120 86 178 M118 70 Q120 120 124 172 M106 100 Q104 140 106 190" stroke="#5e4329" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M90 50 Q88 100 84 150" stroke="#9a7650" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.7"/>
    <path d="M70 180 Q40 190 6 186 M150 180 Q180 190 214 188 M100 204 Q96 222 88 228 M122 204 Q130 222 140 226" stroke="#6a4c30" stroke-width="7" fill="none" stroke-linecap="round"/>
  `);
}

function treeCrown(): Art {
  const blob = (x: number, y: number, r: number, c: string, hl: string) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${sw}/><circle cx="${x - r * 0.3}" cy="${y - r * 0.32}" r="${r * 0.55}" fill="${hl}"/>`;
  const sparkles = [[80, 70], [150, 40], [210, 90], [120, 120], [250, 140], [60, 150], [180, 160], [140, 90], [220, 50], [95, 190]]
    .map(([x, y], i) => `<path d="M${x} ${y - 6} L${x + 1.6} ${y - 1.6} L${x + 6} ${y} L${x + 1.6} ${y + 1.6} L${x} ${y + 6} L${x - 1.6} ${y + 1.6} L${x - 6} ${y} L${x - 1.6} ${y - 1.6} Z" fill="#f4fbff" opacity="${0.75 + (i % 3) * 0.08}"/>`).join('');
  return art('crown', 300, 250, `
    ${blob(70, 160, 52, '#3f7f55', '#4f9466')}
    ${blob(232, 158, 54, '#3f7f55', '#4f9466')}
    ${blob(150, 186, 56, '#3b7650', '#4a8c60')}
    ${blob(104, 104, 62, '#4a9160', '#5ea873')}
    ${blob(200, 100, 60, '#4a9160', '#5ea873')}
    ${blob(150, 64, 56, '#58a46c', '#72bd84')}
    ${blob(150, 128, 50, '#4f9a66', '#66b07a')}
    ${sparkles}
  `);
}

function forestTree(v: number): Art {
  const c1 = v ? '#355f45' : '#2f5a3f', c2 = v ? '#427556' : '#3b6c4c';
  return art(`ftree${v}`, 140, 180, `
    <ellipse cx="70" cy="174" rx="44" ry="7" fill="#000" opacity="0.18"/>
    <path d="M62 120 L60 172 L80 172 L78 120 Z" fill="#6a4c32" ${sw}/>
    <circle cx="44" cy="96" r="34" fill="${c1}" ${sw}/>
    <circle cx="96" cy="96" r="34" fill="${c1}" ${sw}/>
    <circle cx="70" cy="62" r="42" fill="${c2}" ${sw}/>
    <circle cx="58" cy="48" r="18" fill="${v ? '#558b69' : '#4b805e'}"/>
  `);
}

function bush(): Art {
  return art('bush', 70, 44, `
    <ellipse cx="35" cy="41" rx="28" ry="3.5" fill="#000" opacity="0.16"/>
    <circle cx="20" cy="28" r="14" fill="#4e8a5a" ${sw}/><circle cx="50" cy="28" r="14" fill="#4e8a5a" ${sw}/>
    <circle cx="35" cy="20" r="17" fill="#5c9c68" ${sw}/>
    <circle cx="28" cy="18" r="2.5" fill="#f4e7f0"/><circle cx="44" cy="26" r="2.5" fill="#f4e7f0"/><circle cx="18" cy="30" r="2.5" fill="#f4e7f0"/>
  `);
}

function burrow(): Art {
  return art('burrow', 90, 50, `
    <ellipse cx="45" cy="40" rx="42" ry="10" fill="#000" opacity="0.15"/>
    <path d="M6 42 Q14 10 45 10 Q76 10 84 42 Z" fill="#8a6a44" ${sw}/>
    <ellipse cx="45" cy="36" rx="14" ry="9" fill="#2e2016" ${sw}/>
    <path d="M14 30 q4 -4 8 0 M64 26 q4 -4 8 0 M36 16 q4 -4 8 0" stroke="#5e8f4e" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  `);
}

function digSpot(): Art {
  return art('digspot', 70, 40, `
    <ellipse cx="35" cy="22" rx="30" ry="15" fill="#fff6c8" opacity="0.55"/>
    <ellipse cx="35" cy="22" rx="18" ry="9" fill="#fff9e0" opacity="0.8"/>
    <path d="M35 10 L37 19 L46 22 L37 25 L35 34 L33 25 L24 22 L33 19 Z" fill="#ffffff"/>
  `);
}


function bee(f: number): Art {
  const w = f ? 'M9 6 Q4 -1 2 4 Q4 8 9 7 M11 6 Q14 -1 18 3 Q16 8 11 7' : 'M9 6 Q3 2 1 7 Q4 10 9 7 M11 6 Q16 2 19 6 Q16 10 11 7';
  return art(`bee${f}`, 22, 16, `
    <path d="${w}" fill="#eef6ff" stroke="#3a2a1e" stroke-width="0.9" opacity="0.9"/>
    <ellipse cx="10" cy="10" rx="7" ry="4.6" fill="#f2c23a" stroke="#3a2a1e" stroke-width="1.1"/>
    <path d="M8 6 v8 M11 5.6 v8.6" stroke="#3a2a1e" stroke-width="1.6"/>
    <circle cx="17" cy="9.5" r="2.6" fill="#3a2a1e"/>
    <path d="M3 10 L1 10" stroke="#3a2a1e" stroke-width="1.2"/>
  `);
}

function hive(): Art {
  return art('hive', 44, 58, `
    <path d="M22 0 V6" stroke="#5e4329" stroke-width="2.5"/>
    <path d="M22 6 C40 6 42 30 38 42 C34 54 10 54 6 42 C2 30 4 6 22 6 Z" fill="#e2b04a" ${sw}/>
    <path d="M7 18 Q22 22 37 18 M5 28 Q22 33 39 28 M6 38 Q22 43 38 38" stroke="#b88324" stroke-width="1.6" fill="none"/>
    <ellipse cx="22" cy="44" rx="5" ry="4" fill="#3a2a1e"/>
  `);
}

/** The tree's face, drawn onto the bark. */
function face(kind: 'calm' | 'worried' | 'scared' | 'happy' | 'blink'): Art {
  const eye = (x: number) => kind === 'blink'
    ? `<path d="M${x - 5} 12 Q${x} 15 ${x + 5} 12" stroke="#2e1f12" stroke-width="2" fill="none" stroke-linecap="round"/>`
    : kind === 'happy'
      ? `<path d="M${x - 5} 13 Q${x} 7 ${x + 5} 13" stroke="#2e1f12" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
      : `<ellipse cx="${x}" cy="12" rx="${kind === 'scared' ? 4.4 : 3.6}" ry="${kind === 'scared' ? 5.4 : 4.4}" fill="#2e1f12"/><circle cx="${x + 1.2}" cy="10.6" r="1.2" fill="#fff"/>`;
  const brow = kind === 'worried' || kind === 'scared'
    ? `<path d="M10 4 L18 6 M38 4 L30 6" stroke="#2e1f12" stroke-width="2" stroke-linecap="round"/>` : '';
  const mouth = {
    calm: '<path d="M18 24 Q24 28 30 24" stroke="#2e1f12" stroke-width="2" fill="none" stroke-linecap="round"/>',
    blink: '<path d="M18 24 Q24 28 30 24" stroke="#2e1f12" stroke-width="2" fill="none" stroke-linecap="round"/>',
    happy: '<path d="M16 22 Q24 32 32 22 Z" fill="#2e1f12"/>',
    worried: '<path d="M18 27 Q24 23 30 27" stroke="#2e1f12" stroke-width="2" fill="none" stroke-linecap="round"/>',
    scared: '<ellipse cx="24" cy="26" rx="4" ry="5" fill="#2e1f12"/>',
  }[kind];
  return art(`face_${kind}`, 48, 34, `${brow}${eye(14)}${eye(34)}${mouth}`);
}

function shield(): Art {
  return art('shield', 40, 44, `
    <path d="M20 2 L37 8 Q37 30 20 42 Q3 30 3 8 Z" fill="#9aa3ab" ${sw}/>
    <path d="M20 7 L32 11 Q32 27 20 36 Z" fill="#c9d0d6"/>
    <path d="M11 9 L15 5 M8 15 L18 5" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>
  `);
}

function horn(): Art {
  return art('horn', 48, 36, `
    <path d="M4 28 Q8 8 30 6 L44 2 L42 18 L30 14 Q16 16 12 30 Z" fill="#efe1c0" ${sw}/>
    <path d="M30 6 L30 14" stroke="#b9a37a" stroke-width="2"/>
    <path d="M38 -2 q4 4 0 8 M44 -4 q6 7 0 14" stroke="#fff3c4" stroke-width="2" fill="none" stroke-linecap="round"/>
  `);
}

function hand(): Art {
  return art('hand', 48, 60, `
    <path d="M18 30 V8 Q18 3 22.5 3 Q27 3 27 8 V24 Q28 20 32 21 Q36 22 35.5 27 Q37 24 41 25.5 Q44 27 43 32 L42 44 Q41 54 32 57 L22 57 Q14 55 10 46 L5 36 Q3 31 7.5 30 Q11 29 13.5 33 L18 39 Z" fill="#fffaf0" ${sw}/>
    <path d="M27 24 V33 M35.5 27 V34" stroke="#3a2a1e" stroke-width="1.4" stroke-linecap="round"/>
  `);
}

/** A frost thrower: hood up, a sling of ice over his shoulder, an arm drawn back. */
function thrower(f: number): Art {
  const a = f ? 3 : -3;
  return art(`thrower${f}`, 54, 64, `
    <path d="M20 46 L${18 + a} 60" stroke="#3e3a44" stroke-width="5" stroke-linecap="round"/>
    <path d="M28 46 L${30 - a} 60" stroke="#4a4652" stroke-width="5" stroke-linecap="round"/>
    <rect x="14" y="26" width="20" height="22" rx="7" fill="#4b5f8e" ${sw}/>
    <path d="M14 34 h20 M14 41 h20" stroke="#34446a" stroke-width="1.1"/>
    <path d="M15 27 L33 45" stroke="#8a6238" stroke-width="3"/>
    <path d="M12 38 q-8 4 -4 11 q8 3 11 -3 z" fill="#a98a5a" ${sw}/><circle cx="9" cy="40" r="3.4" fill="#dff4ff" ${sw}/><circle cx="14" cy="38.5" r="3" fill="#c4e8fb" ${sw}/>
    <path d="M33 30 L42 ${f ? 18 : 21}" stroke="#4b5f8e" stroke-width="6" stroke-linecap="round"/><circle cx="44" cy="${f ? 13 : 16}" r="6.4" fill="#dff4ff" stroke="#4a7a98" stroke-width="1.8"/><path d="M41 ${f ? 11 : 14} l3 -2" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M13 22 Q12 5 24 5 Q36 5 35 22 Q30 28 24 28 Q18 28 13 22 Z" fill="#34446a" ${sw}/>
    <ellipse cx="25" cy="18" rx="7.4" ry="7.6" fill="#f0c9a0" ${sw}/>
    <circle cx="28" cy="17" r="1.2" fill="${O}"/><path d="M24 22 h5" stroke="${O}" stroke-width="1.2"/>
  `);
}
/** A snuffer: a small one in a pointed hood, a big snuffer on a stick, and a pail of snow. */
function snuffer(f: number): Art {
  const a = f ? 3 : -3;
  return art(`snuffer${f}`, 44, 52, `
    <path d="M18 38 L${16 + a} 49 M25 38 L${27 - a} 49" stroke="#3b4048" stroke-width="4.4" stroke-linecap="round"/>
    <path d="M12 40 Q12 22 21 20 Q31 22 31 40 Z" fill="#6a7f9c" ${sw}/>
    <path d="M12 34 h19" stroke="#4b5c74" stroke-width="1.6"/>
    <path d="M32 40 L38 8" stroke="#8a6238" stroke-width="2.6" stroke-linecap="round"/><path d="M33 12 L43 13 L39 3 Z" fill="#8d959c" ${sw}/>
    <path d="M4 34 h11 l-2 9 h-7 z" fill="#8a6238" ${sw}/><path d="M4 34 q5 -6 11 0 z" fill="#f7fcff" ${sw}/>
    <path d="M11 24 Q10 12 23 2 Q32 14 31 24 Q21 30 11 24 Z" fill="#506684" ${sw}/>
    <ellipse cx="22" cy="20" rx="6.4" ry="5.6" fill="#f0c9a0" ${sw}/><circle cx="20.4" cy="20" r="1.1" fill="${O}"/><circle cx="25" cy="20" r="1.1" fill="${O}"/>
  `);
}
/** A villager: bobble hat, a yellow scarf, a lantern, and a small sled behind. Nothing sharp anywhere. */
function villager(f: number): Art {
  const a = f ? 3 : -3;
  return art(`villager${f}`, 78, 64, `
    <path d="M4 58 H30 Q35 58 34 52" stroke="#8a4a2a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M8 52 H28 M10 52 V58 M25 52 V58" stroke="#b0703e" stroke-width="3" stroke-linecap="round"/><path d="M33 53 L46 40" stroke="#6e5a40" stroke-width="1.6"/>
    <path d="M46 48 L${44 + a} 60 M54 48 L${56 - a} 60" stroke="#5a4634" stroke-width="5" stroke-linecap="round"/>
    <path d="M38 52 Q38 28 50 27 Q62 28 62 52 Z" fill="#b8643e" ${sw}/><path d="M50 30 V52" stroke="#8a4526" stroke-width="1.4"/><circle cx="53" cy="38" r="1.3" fill="#f2d8a0"/><circle cx="53" cy="45" r="1.3" fill="#f2d8a0"/>
    <path d="M60 37 L68 40" stroke="#b8643e" stroke-width="5" stroke-linecap="round"/><path d="M69 40 V44" stroke="${O}" stroke-width="1.4"/><rect x="65" y="44" width="9" height="11" rx="2" fill="#ffd76a" ${sw}/><circle cx="69.5" cy="49.500" r="9" fill="#ffe9a0" opacity="0.4"/>
    <circle cx="50" cy="19" r="8.6" fill="#f0c9a0" ${sw}/><circle cx="46" cy="22" r="1.9" fill="#e88a72" opacity="0.8"/><circle cx="56" cy="22" r="1.9" fill="#e88a72" opacity="0.8"/>
    <path d="M41 16 Q41 7 50 7 Q59 7 59 16 Z" fill="#3f8a6a" ${sw}/><path d="M41 16 H59" stroke="#f4ead6" stroke-width="3.6" stroke-linecap="round"/><circle cx="50" cy="5.500" r="3.2" fill="#f4ead6" ${sw}/>
    <circle cx="53.500" cy="19" r="1.2" fill="${O}"/><path d="M50 23 q3 2 5 0" stroke="${O}" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    <path d="M41 27 Q50 33 60 27 L59 31.500 Q50 36 42 31.500 Z" fill="#ffc83a" ${sw}/><path d="M43 31 l-3 10 l5 -1 l1 -8 z" fill="#ffc83a" ${sw}/>
  `);
}
/** One of the villagers who fights beside you: the same scarf, and a frying pan or a pitchfork. */
function militia(f: number): Art {
  const a = f ? 3 : -3;
  return art(`militia${f}`, 50, 64, `
    <ellipse cx="24" cy="38" rx="20" ry="25" fill="#ffe28a" opacity="0.28"/>
    <path d="M20 46 L${18 + a} 60 M28 46 L${30 - a} 60" stroke="#5a4634" stroke-width="5" stroke-linecap="round"/>
    <path d="M13 50 Q13 27 24 26 Q35 27 35 50 Z" fill="#5a8a6a" ${sw}/>
    <path d="M34 34 L41 24" stroke="#4a4f56" stroke-width="3.4" stroke-linecap="round"/><ellipse cx="43" cy="16" rx="6.6" ry="8" fill="#4a4f56" ${sw}/><ellipse cx="42" cy="15" rx="3.6" ry="5" fill="#6b737a"/>
    <circle cx="33" cy="34" r="3.2" fill="#e8bd92" ${sw}/><circle cx="24" cy="17" r="8.5" fill="#e8bd92" ${sw}/>
    <path d="M15 15 Q15 6 24 6 Q33 6 33 15 Z" fill="#a8443a" ${sw}/><path d="M15 15 H33" stroke="#f4ead6" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M15 25 Q24 31 33 25 L32 29.500 Q24 34 16 29.500 Z" fill="#ffc83a" ${sw}/>
    <circle cx="27.500" cy="18" r="1.2" fill="${O}"/><path d="M24 22 q3 1 5 -1" stroke="${O}" stroke-width="1.1" fill="none"/>
  `);
}
/** The night watch: a long grey coat. The shield is drawn on its own, so that it can melt. */
function shieldman(f: number): Art {
  const a = f ? 3 : -3;
  return art(`shieldman${f}`, 50, 68, `
    <path d="M20 50 L${18 + a} 64 M29 50 L${31 - a} 64" stroke="#2e3440" stroke-width="5.4" stroke-linecap="round"/>
    <path d="M12 54 Q13 27 25 26 Q37 27 38 54 Z" fill="#56657e" ${sw}/><path d="M25 28 V54" stroke="#3e4a60" stroke-width="1.6"/><path d="M13 42 H37" stroke="#8a6238" stroke-width="3.400"/>
    <circle cx="25" cy="18" r="8.600" fill="#dfc4aa" ${sw}/>
    <path d="M14 16 Q15 5 25 5 Q35 5 36 16 Z" fill="#3e4a60" ${sw}/><path d="M12 16 H38" stroke="#3a2a1e" stroke-width="4.600" stroke-linecap="round"/><path d="M13 16 H37" stroke="#6b7a94" stroke-width="2.200" stroke-linecap="round"/><circle cx="25" cy="10" r="2" fill="#f2c04a"/>
    <path d="M21 20 h3 M28 20 h3" stroke="${O}" stroke-width="1.600" stroke-linecap="round"/><path d="M19 25 Q25 30 31 25 Q28 27 25 27 Q22 27 19 25" fill="#e9f3fa" stroke="#8fa8ba" stroke-width="0.800"/>
  `);
}
function iceShield(): Art {
  return art('iceshield', 46, 56, `
    <path d="M23 2 L42 9 L41 34 Q36 48 23 54 Q10 48 5 34 L4 9 Z" fill="#bfe8ff" stroke="#3f7a9c" stroke-width="2.600" stroke-linejoin="round" opacity="0.94"/>
    <path d="M23 8 L36 13 L35 32 Q32 42 23 47 Z" fill="#e8f8ff" opacity="0.8"/><path d="M11 16 L19 26 M14 34 L20 30 M28 38 L33 28" stroke="#ffffff" stroke-width="2.200" stroke-linecap="round"/>
    <path d="M23 17 v18 M15 22 l16 9 M31 22 l-16 9" stroke="#7fbfe0" stroke-width="2.200" stroke-linecap="round"/>
  `);
}
/** Captain Vide of the night watch: tall, upright, a frozen greatcoat, a lantern that no longer burns. Tired more than cruel. */
function vide(f: number): Art {
  const a = f ? 3 : -3;
  return art(`vide${f}`, 100, 128, `
    <path d="M40 92 L${37 + a} 120 M58 92 L${61 - a} 120" stroke="#2a303c" stroke-width="11" stroke-linecap="round"/>
    <path d="M22 104 Q20 50 48 46 Q78 50 78 104 L66 98 L58 106 L48 98 L38 106 L32 98 Z" fill="#46557a" ${sw}/>
    <path d="M48 50 V98" stroke="#303c5a" stroke-width="2.400"/>${[58, 68, 78, 88].map((y) => `<circle cx="42" cy="${y}" r="2.100" fill="#e2b84a"/><circle cx="54" cy="${y}" r="2.100" fill="#e2b84a"/>`).join('')}
    <path d="M24 78 H76" stroke="#7a5a34" stroke-width="5"/><rect x="43" y="74.500" width="10" height="7.500" rx="1.500" fill="#e2b84a" ${sw}/>
    <path d="M20 58 Q34 40 48 50 Q64 40 78 58 L72 66 Q60 54 48 60 Q36 54 26 66 Z" fill="#e6f4fb" stroke="#6f98b2" stroke-width="2.200" stroke-linejoin="round"/><path d="M26 66 l2 10 l4 -8 M70 64 l-2 11 l-4 -8 M44 60 l3 8 l3 -8" fill="#d2ecfa" stroke="#6f98b2" stroke-width="1.500" stroke-linejoin="round"/>
    <path d="M76 62 Q90 66 88 80" stroke="#46557a" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M88 82 V90" stroke="${O}" stroke-width="2.200"/><path d="M81 90 h14 l-2 17 h-10 z" fill="#9fb8c8" ${sw}/><path d="M84 93 h8 M85 100 h6" stroke="#e6f4fb" stroke-width="1.800"/>
    <path d="M24 62 Q12 74 16 92" stroke="#46557a" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M17 112 L17 30" stroke="#6e5a40" stroke-width="4.500" stroke-linecap="round"/><path d="M8 34 Q17 8 26 34 L17 40 Z" fill="#cfe6f2" ${sw}/><circle cx="17" cy="92" r="5.500" fill="#d8c2ac" ${sw}/>
    <circle cx="48" cy="32" r="14.500" fill="#d8c2ac" ${sw}/>
    <path d="M37 38 Q48 58 60 38 Q55 43 48 43 Q41 43 37 38 Z" fill="#f2f9fd" stroke="#8fb0c4" stroke-width="1.800"/><path d="M43 50 l2 6 l3 -5 l3 5 l2 -7" stroke="#bfe0f0" stroke-width="1.800" fill="none"/>
    <path d="M39 30 q3.400 2.200 6 0 M51 30 q3.400 2.200 6 0" stroke="${O}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M38 25.500 l7 1.500 M58 25.500 l-7 1.500" stroke="#f2f9fd" stroke-width="3" stroke-linecap="round"/><path d="M39 34.500 q3 1.800 6 0 M51 34.500 q3 1.800 6 0" stroke="#a88a94" stroke-width="1.600" fill="none"/>
    <path d="M30 22 Q30 5 48 5 Q66 5 66 22 Z" fill="#303c5a" ${sw}/><path d="M27 22 H69" stroke="${O}" stroke-width="7.500" stroke-linecap="round"/><path d="M28 22 H68" stroke="#53648c" stroke-width="4" stroke-linecap="round"/><path d="M48 9 l2 4.200 4.600 .5 -3.400 3.100 1 4.500 -4.200 -2.300 -4.200 2.300 1 -4.500 -3.400 -3.100 4.600 -.5 z" fill="#e2b84a" stroke="${O}" stroke-width="1"/><path d="M31 21 l2 5 l3 -5 M60 21 l2 5 l3 -5" fill="#e6f4fb"/>
  `);
}
/** Tova: seven or so, a coat far too big, a red hat, a lantern as big as her head. */
function tova(f: number): Art {
  const a = f ? 2 : -2;
  return art(`tova${f}`, 60, 72, `
    <circle cx="48" cy="42" r="15" fill="#ffe9a0" opacity="0.4"/>
    <path d="M23 58 L${21 + a} 68 M33 58 L${35 - a} 68" stroke="#7a3a2a" stroke-width="6" stroke-linecap="round"/>
    <path d="M12 60 Q14 33 28 32 Q42 33 44 60 Z" fill="#d8a23e" ${sw}/><path d="M28 36 V60" stroke="#a87820" stroke-width="1.600"/><circle cx="31.500" cy="44" r="1.700" fill="#7a4e1a"/><circle cx="31.500" cy="52" r="1.700" fill="#7a4e1a"/><path d="M12 60 H44" stroke="#f4ead6" stroke-width="3.600" stroke-linecap="round"/>
    <path d="M16 40 Q8 46 9 53" stroke="#d8a23e" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M40 40 Q46 40 47 34" stroke="#d8a23e" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M48 33 V37" stroke="${O}" stroke-width="1.600"/><path d="M42 37 h12 l-1.500 13 h-9 z" fill="#ffd76a" ${sw}/><path d="M48 47 q-3 -3 0 -7 q3 4 0 7 z" fill="#ff9a3a"/>
    <circle cx="28" cy="22" r="11" fill="#f4cda6" ${sw}/><circle cx="22" cy="26" r="2.700" fill="#ec8f78" opacity="0.800"/><circle cx="35" cy="26" r="2.700" fill="#ec8f78" opacity="0.800"/>
    <path d="M17 22 Q14 32 19 35 M39 22 Q42 32 37 35" stroke="#b0602e" stroke-width="4.200" fill="none" stroke-linecap="round"/><circle cx="19" cy="36" r="2" fill="#4f9ad0"/><circle cx="37" cy="36" r="2" fill="#4f9ad0"/>
    <path d="M16.500 18 Q16 5 28 5 Q40 5 39.500 18 Z" fill="#c8402e" ${sw}/><path d="M16.500 18 H39.500" stroke="#f4ead6" stroke-width="4.600" stroke-linecap="round"/><circle cx="28" cy="4.500" r="3.800" fill="#f4ead6" ${sw}/>
    <circle cx="24.500" cy="23" r="1.700" fill="${O}"/><circle cx="32.500" cy="23" r="1.700" fill="${O}"/><circle cx="25" cy="22.400" r=".6" fill="#fff"/><circle cx="33" cy="22.400" r=".6" fill="#fff"/><path d="M25.500 28 q3 2.600 6 0" stroke="${O}" stroke-width="1.400" fill="none" stroke-linecap="round"/>
  `);
}
/** Mother Rime: an old woman in white and grey, bent, with a staff and an empty basket. Calm. She has all the time there is. */
function mother(f: number): Art {
  const a = f ? 2 : -2;
  return art(`mother${f}`, 84, 104, `
    <path d="M20 100 Q16 52 40 44 Q62 50 64 100 Q${52 + a} 94 42 100 Q${30 - a} 94 20 100 Z" fill="#dfe8ee" ${sw}/>
    <path d="M40 48 Q36 74 40 98 M52 60 Q56 80 54 96 M28 62 Q24 80 27 96" stroke="#a9bcc8" stroke-width="1.800" fill="none"/>
    <path d="M22 62 Q28 38 44 38 Q60 40 62 64 Q52 56 42 60 Q32 56 22 62 Z" fill="#8fa3b4" ${sw}/><path d="M24 62 l-1 7 M31 59 l-1 7 M42 60 v7 M52 58 l1 7 M60 63 l2 6" stroke="#8fa3b4" stroke-width="2" stroke-linecap="round"/>
    <path d="M60 60 Q68 62 70 56" stroke="#8fa3b4" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M71 98 L70 26 Q70 16 61 18" stroke="#6e5a48" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="70.500" cy="56" r="4" fill="#e8d6c8" ${sw}/>
    <path d="M12 70 Q21 64 30 70 L27 84 H15 Z" fill="#b89868" ${sw}/><path d="M13 75 H29 M14 80 H28" stroke="#8a6a3e" stroke-width="1.300"/><path d="M14 70 Q21 52 28 70" stroke="#8a6a3e" stroke-width="2.600" fill="none"/>
    <path d="M28 34 Q24 12 44 10 Q62 12 60 36 Q54 46 44 46 Q33 46 28 34 Z" fill="#f4f8fa" ${sw}/>
    <ellipse cx="46" cy="30" rx="10.500" ry="11.500" fill="#ecdccf" ${sw}/><path d="M36 26 Q40 15 52 19 Q57 22 56 27 Q48 21 36 26 Z" fill="#ffffff" stroke="#b8c8d2" stroke-width="1.200"/>
    <circle cx="43" cy="31" r="1.500" fill="#4a6a80"/><circle cx="51.500" cy="31" r="1.500" fill="#4a6a80"/><path d="M40 34.500 q3 1.500 5.500 0 M49 34.500 q3 1.500 5 0 M39 27.500 l4 -1 M54 27.500 l-3.500 -1" stroke="#b09c94" stroke-width="1.100" fill="none"/><path d="M43.500 38 q4 1.800 7 0" stroke="${O}" stroke-width="1.300" fill="none" stroke-linecap="round"/>
  `);
}
/** Who speaks in the snow: you never quite see him. Two pale lights, and flakes that have stopped falling. */
function voice(): Art {
  const flakes = [[14, 16], [66, 20], [10, 50], [70, 58], [24, 74], [58, 80], [40, 8], [74, 38]].map(([x, y]) => `<path d="M${x - 3} ${y} h6 M${x} ${y - 3} v6 M${x - 2} ${y - 2} l4 4 M${x + 2} ${y - 2} l-4 4" stroke="#ffffff" stroke-width="1.200" stroke-linecap="round"/>`).join('');
  return art('voice', 80, 90, `
    <circle cx="40" cy="44" r="38" fill="#54769c" opacity="0.300"/><circle cx="40" cy="44" r="29" fill="#7fa6cc" opacity="0.450"/><circle cx="40" cy="44" r="19" fill="#c4e2f7" opacity="0.850"/><circle cx="40" cy="44" r="12" fill="#f4fbff"/>
    <ellipse cx="35.500" cy="43" rx="1.700" ry="2.600" fill="#3a5a7c"/><ellipse cx="44.500" cy="43" rx="1.700" ry="2.600" fill="#3a5a7c"/>${flakes}
  `);
}
/** A hearth the village has built: a ring of stones, a pot on a hook, a lean-to. Cold, or burning (two frames). */
function hearth(k: 0 | 1 | 2): Art {
  const flame = k === 1 ? 'M50 60 Q38 48 48 34 Q49 42 54 40 Q50 28 60 20 Q59 34 68 42 Q74 52 66 61 Z' : 'M50 60 Q40 50 45 38 Q50 44 52 36 Q53 24 62 24 Q57 34 67 40 Q76 50 66 61 Z';
  const inner = k === 1 ? 'M54 60 Q48 52 55 44 Q57 50 61 42 Q68 52 63 60 Z' : 'M54 60 Q50 54 53 47 Q58 50 58 41 Q68 50 63 60 Z';
  return art(`hearth${k}`, 116, 82, `
    <path d="M4 68 L18 26 L46 34 L40 70 Z" fill="${k ? '#b88a56' : '#8a7a68'}" ${sw}/><path d="M18 26 L46 34 M12 44 L44 50 M8 57 L42 60" stroke="#6e4e2e" stroke-width="1.800"/><path d="M14 30 Q30 20 48 33 L46 38 Q30 28 16 35 Z" fill="#f7fcff" stroke="#b8ccd8" stroke-width="1.200"/>
    ${k ? '' : '<path d="M52 58 l14 4 M66 57 l-13 5" stroke="#4a3a2c" stroke-width="5" stroke-linecap="round"/><path d="M48 60 Q58 52 70 60 Z" fill="#f7fcff" opacity="0.900"/>'}
    ${k ? `<path d="M46 63 l24 5 M71 62 l-24 6" stroke="#6e4326" stroke-width="6" stroke-linecap="round"/><path d="${flame}" fill="#ff8a2a" stroke="#b8481a" stroke-width="1.600"/><path d="${inner}" fill="#ffd84a"/>` : ''}
    <path d="M78 74 L88 24 M98 74 L88 24" stroke="#6e5a40" stroke-width="3.600" stroke-linecap="round"/><path d="M88 26 V44" stroke="${O}" stroke-width="1.600"/><path d="M79 45 h18 q1 13 -9 13 q-10 0 -9 -13 z" fill="#4a4f56" ${sw}/>
    ${[40, 49, 58, 67, 76].map((x, i) => `<ellipse cx="${x}" cy="${[69, 73, 75, 73, 69][i]}" rx="6.200" ry="4.600" fill="${i % 2 ? '#a9a59a' : '#c2beb2'}" ${sw}/>`).join('')}
  `);
}
/** A little house down in the village, with a lit window or a dark one. */
function house(lit: boolean): Art {
  return art(lit ? 'house1' : 'house0', 62, 58, `
    <rect x="42" y="10" width="7" height="14" fill="#8a6a5a" ${sw}/><path d="M10 30 H52 V54 H10 Z" fill="${lit ? '#c98a5a' : '#8a7f86'}" ${sw}/><path d="M4 32 L31 8 L58 32 Z" fill="#f4fafd" ${sw}/><path d="M4 32 H58" stroke="#c4d8e4" stroke-width="3"/>
    <rect x="17" y="36" width="10" height="10" fill="${lit ? '#ffdf7a' : '#4a4a5c'}" ${sw}/><path d="M22 36 v10 M17 41 h10" stroke="${O}" stroke-width="1.200"/><rect x="34" y="38" width="9" height="16" fill="${lit ? '#8a4a2a' : '#5e5660'}" ${sw}/>${lit ? '<circle cx="22" cy="41" r="11" fill="#ffe08a" opacity="0.300"/>' : ''}
  `);
}
/** A snowball with ice in it. */
function iceball(): Art { return art('iceball', 24, 24, `<circle cx="12" cy="12" r="9" fill="#dff4ff" stroke="#4a7a98" stroke-width="2"/><path d="M8 9 l3 -2 M14 16 l3 -2" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>`); }


function helmet(f: number): Art {
  const a = f ? 2.5 : -2.5;
  return art(`helmet${f}`, 52, 66, `
    <path d="M21 50 L${19 + a} 64 M31 50 L${33 - a} 64" stroke="#3a3430" stroke-width="6" stroke-linecap="round"/>
    <rect x="13" y="30" width="26" height="22" rx="8" fill="#6e7d4a" ${sw}/>
    <path d="M38 38 L48 30" stroke="#6e4e2e" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="49" cy="29" r="4.5" fill="#6b737a" ${sw}/>
    <circle cx="26" cy="26" r="9" fill="#e8bf98" ${sw}/>
    <path d="M8 26 Q8 6 26 6 Q44 6 44 26 Z" fill="#8d959c" ${sw}/>
    <path d="M6 26 H46" stroke="#3a2a1e" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M14 12 Q20 8 26 8" stroke="#dfe4e8" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <circle cx="30" cy="29" r="1.3" fill="${O}"/>
  `);
}

function wisp(f: number): Art {
  const w = f ? 'M12 30 Q8 40 14 46 Q16 38 20 44 Q22 36 26 44 Q30 38 32 46 Q38 40 34 30' : 'M12 30 Q6 38 12 46 Q16 40 20 46 Q24 38 26 46 Q30 40 34 46 Q40 38 34 30';
  return art(`wisp${f}`, 46, 50, `
    <path d="${w} Z" fill="#cfefff" stroke="#5a8aa8" stroke-width="1.4" stroke-linejoin="round" opacity="0.92"/>
    <circle cx="23" cy="22" r="13" fill="#e8f8ff" stroke="#5a8aa8" stroke-width="1.6" opacity="0.95"/>
    <ellipse cx="19" cy="21" rx="2.2" ry="3.2" fill="#2e5a78"/><ellipse cx="28" cy="21" rx="2.2" ry="3.2" fill="#2e5a78"/>
    <path d="M20 28 Q23.5 26 27 28" stroke="#2e5a78" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <path d="M10 12 l2 3 M36 10 l-2 3 M23 4 v3" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round"/>
  `);
}

function hag(f: number): Art {
  const a = f ? 3 : -3;
  return art(`rimeHag${f}`, 96, 124, `
    <path d="M30 40 Q18 80 ${22 + a} 120 L74 120 Q${78 - a} 80 66 40 Z" fill="#dfe9f0" ${sw}/>
    <path d="M30 40 Q22 80 26 118 M66 40 Q74 80 70 118 M48 44 V118" stroke="#a8c0d0" stroke-width="2" fill="none"/>
    <path d="M${26 + a} 120 l6 -10 l6 10 l6 -10 l6 10 l6 -10 l6 10 l6 -10 l6 10" stroke="${O}" stroke-width="1.6" fill="#dfe9f0"/>
    <path d="M66 54 L88 24" stroke="#7a8a9a" stroke-width="4" stroke-linecap="round"/>
    <path d="M86 26 l4 -12 l4 12 l-4 4 z" fill="#bfe8ff" ${sw}/>
    <circle cx="48" cy="30" r="15" fill="#c9d8e4" ${sw}/>
    <path d="M33 30 Q30 50 40 58 Q48 46 56 58 Q66 50 63 30" fill="#f4f8fb" ${sw}/>
    <path d="M34 18 l3 -14 l4 12 l4 -16 l4 16 l4 -12 l4 14 Z" fill="#bfe8ff" ${sw}/>
    <ellipse cx="43" cy="30" rx="2.4" ry="3" fill="#2a5a8a"/><ellipse cx="53" cy="30" rx="2.4" ry="3" fill="#2a5a8a"/>
    <path d="M44 38 Q48 36 52 38" stroke="${O}" stroke-width="1.4" fill="none"/>
  `);
}

function crow(f: number): Art {
  const w = f ? 'M20 18 Q10 4 2 8 Q10 14 14 20 M28 18 Q38 4 46 8 Q38 14 34 20' : 'M20 20 Q8 22 2 30 Q12 26 16 24 M28 20 Q40 22 46 30 Q36 26 32 24';
  return art(`crow${f}`, 48, 34, `
    <path d="${w}" fill="#2a2a34" stroke="#2a2a34" stroke-width="3" stroke-linejoin="round"/>
    <ellipse cx="24" cy="21" rx="10" ry="6.5" fill="#33333f" ${sw}/>
    <circle cx="34" cy="17" r="5" fill="#33333f" ${sw}/>
    <path d="M38 16 L45 18 L38 20 Z" fill="#e0a040" ${sw}/>
    <circle cx="35.5" cy="15.8" r="1.3" fill="#bfe8ff"/>
  `);
}

function fox(f: number): Art {
  const a = f ? 3 : -3;
  return art(`fox${f}`, 60, 40, `
    <path d="M10 22 Q-2 14 4 6 Q8 16 16 18" fill="#e07a2e" ${sw}/>
    <path d="M4 6 Q2 2 6 4" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
    <path d="M18 28 L${16 + a} 38 M24 28 L${25 - a} 38 M36 28 L${35 + a} 38 M42 28 L${43 - a} 38" stroke="#3a2a1e" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="30" cy="22" rx="16" ry="8" fill="#e07a2e" ${sw}/>
    <path d="M24 26 Q30 30 38 26" stroke="#fff4e0" stroke-width="3" fill="none"/>
    <path d="M42 18 Q48 10 56 16 L58 20 Q54 24 48 24 Z" fill="#e07a2e" ${sw}/>
    <path d="M46 13 L45 5 L50 11 Z M51 12 L53 5 L55 13 Z" fill="#e07a2e" ${sw}/>
    <path d="M50 22 Q55 23 58 20" stroke="#fff4e0" stroke-width="2" fill="none"/>
    <circle cx="58" cy="19.5" r="1.4" fill="${O}"/><circle cx="51" cy="16" r="1.2" fill="${O}"/>
  `);
}

function pine(v: number): Art {
  const g = v ? '#3c6a5a' : '#355f52';
  return art(`pine${v}`, 110, 190, `
    <ellipse cx="55" cy="184" rx="34" ry="6" fill="#000" opacity="0.15"/>
    <rect x="49" y="150" width="12" height="34" fill="#6a4c32" ${sw}/>
    <path d="M55 92 L96 160 L14 160 Z" fill="${g}" ${sw}/>
    <path d="M55 52 L88 116 L22 116 Z" fill="${g}" ${sw}/>
    <path d="M55 12 L80 72 L30 72 Z" fill="${g}" ${sw}/>
    <path d="M55 12 L66 38 Q58 34 55 40 Q50 34 44 38 Z M55 52 L72 84 Q62 78 56 86 Q48 78 38 84 Z M55 92 L78 130 Q66 122 56 132 Q44 122 32 130 Z" fill="#f4f8fb"/>
    <path d="M14 160 Q30 152 40 160 Q55 150 70 160 Q82 152 96 160" fill="#f4f8fb" ${sw}/>
  `);
}

function reeds(): Art {
  return art('reeds', 60, 60, `
    <ellipse cx="30" cy="56" rx="24" ry="4" fill="#000" opacity="0.12"/>
    <path d="M18 56 Q16 30 12 14 M26 56 Q26 26 24 8 M34 56 Q36 30 40 12 M42 56 Q46 36 52 22" stroke="#8a7a4a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <ellipse cx="24" cy="14" rx="3" ry="7" fill="#6a4a2a" ${sw}/><ellipse cx="40" cy="16" rx="3" ry="7" fill="#6a4a2a" ${sw}/>
    <path d="M10 56 Q30 50 50 56" stroke="#f4f8fb" stroke-width="4" fill="none" stroke-linecap="round"/>
  `);
}

function snowcap(): Art {
  return art('snowcap', 300, 250, `
    <path d="M48 120 Q50 80 80 64 Q96 40 130 22 Q150 10 172 22 Q206 34 220 62 Q252 76 256 116 Q240 96 220 102 Q212 80 196 86 Q180 62 160 74 Q150 56 136 70 Q118 60 104 82 Q86 76 80 98 Q60 96 48 120 Z" fill="#f6fbff" stroke="#3a2a1e" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M70 92 Q74 84 82 82 M120 40 Q130 32 142 32 M196 52 Q208 56 214 66" stroke="#cfe2ee" stroke-width="3" fill="none" stroke-linecap="round"/>
  `);
}

function axe(): Art {
  return art('axe', 30, 30, `
    <path d="M8 26 L22 6" stroke="#8a6238" stroke-width="3" stroke-linecap="round"/>
    <path d="M18 4 Q28 2 28 12 L22 12 Z" fill="#cfd6dc" ${sw}/>
  `);
}

function ice(): Art {
  return art('ice', 50, 50, `
    <path d="M8 44 L4 18 L16 6 L36 4 L46 16 L44 42 L28 48 Z" fill="#cfefff" stroke="#5a8aa8" stroke-width="1.8" opacity="0.75"/>
    <path d="M14 14 L20 10 M38 12 L42 18 M12 30 L16 36" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
  `);
}

function heat(): Art {
  return art('heat', 30, 26, `
    <path d="M6 24 Q2 18 6 13 Q10 8 6 2 M15 24 Q11 18 15 13 Q19 8 15 2 M24 24 Q20 18 24 13 Q28 8 24 2" stroke="#ff7a3a" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  `);
}

/** Roots wrapped around a trapped enemy's legs (green amber). */
function snare(): Art {
  return art('snare', 64, 40, `
    <path d="M4 36 Q14 22 10 8 Q20 18 24 34" fill="#7a5a34" stroke="${O}" stroke-width="2"/>
    <path d="M60 36 Q50 20 56 6 Q44 18 40 34" fill="#7a5a34" stroke="${O}" stroke-width="2"/>
    <path d="M10 26 Q32 14 54 26 Q32 34 10 26 Z" fill="#8f6a3c" stroke="${O}" stroke-width="2"/>
    <path d="M16 18 Q32 8 48 18" fill="none" stroke="#8f6a3c" stroke-width="5" stroke-linecap="round"/>
    <path d="M16 18 Q32 8 48 18" fill="none" stroke="${O}" stroke-width="1.5" stroke-linecap="round" opacity="0.6"/>
    <circle cx="14" cy="12" r="3.5" fill="#6dbb5a" stroke="${O}" stroke-width="1.2"/>
    <circle cx="52" cy="10" r="3.5" fill="#6dbb5a" stroke="${O}" stroke-width="1.2"/>
  `);
}

/** Dizzy stars over a stunned friend. */
function dizzy(): Art {
  return art('dizzy', 44, 20, `
    <ellipse cx="22" cy="10" rx="19" ry="7" fill="none" stroke="#fff3c4" stroke-width="1.5" opacity="0.7"/>
    <path d="M6 10 l2-5 2 5 5 0-4 3 2 5-5-3-5 3 2-5-4-3z" fill="#ffd34a" stroke="${O}" stroke-width="1"/>
    <path d="M30 4 l1.6-4 1.6 4 4 0-3 2.4 1.6 4-4.2-2.4-4.2 2.4 1.6-4-3-2.4z" fill="#ffd34a" stroke="${O}" stroke-width="1"/>
  `);
}

/** A Log: a piece of the Guardian Tree's own wood. */
function logItem(): Art {
  return art('logitem', 64, 28, `
    <rect x="8" y="5" width="46" height="18" rx="4" fill="#8a5a32" stroke="${O}" stroke-width="2.2"/>
    <path d="M14 10 H44 M18 17 H48" stroke="#6a4224" stroke-width="1.6" stroke-linecap="round"/>
    <ellipse cx="54" cy="14" rx="6" ry="9" fill="#e6c48a" stroke="${O}" stroke-width="2"/>
    <ellipse cx="54" cy="14" rx="2.6" ry="4.4" fill="none" stroke="#b88a4a" stroke-width="1.4"/>
    <path d="M26 5 Q30 0 34 4" fill="#6dbb5a" stroke="${O}" stroke-width="1.4"/>
  `);
}

/** The Ironworks camp, the Faction's Home. It grows: tents, a log yard, a sawmill, the works. */
function camp(level: number): Art {
  const tent = (x: number, y: number, c: string) => `
    <path d="M${x} ${y} L${x + 30} ${y - 44} L${x + 60} ${y} Z" fill="${c}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M${x + 30} ${y - 44} L${x + 24} ${y} L${x + 36} ${y} Z" fill="#3a2a1e" opacity="0.8"/>
    <path d="M${x + 30} ${y - 44} L${x + 30} ${y - 54}" stroke="${O}" stroke-width="2"/>`;
  const fire = `<path d="M118 132 l10 -4 10 4" stroke="#5a3a22" stroke-width="5" stroke-linecap="round"/>
    <path d="M128 128 Q120 116 128 104 Q136 116 128 128 Z" fill="#ffb040" stroke="${O}" stroke-width="1.6"/>
    <path d="M128 126 Q124 118 128 112 Q132 118 128 126 Z" fill="#fff0a0"/>`;
  const pile = `<g stroke="${O}" stroke-width="2">
    ${[0, 1, 2].map((i) => `<rect x="${156 + i * 4}" y="${120 - i * 12}" width="${54 - i * 8}" height="12" rx="4" fill="#8a5a32"/><ellipse cx="${210 - i * 4}" cy="${126 - i * 12}" rx="4" ry="6" fill="#e6c48a"/>`).join('')}</g>`;
  const mill = `<g stroke="${O}" stroke-width="2.4" stroke-linejoin="round">
    <path d="M150 96 L180 70 L232 70 L232 96 Z" fill="#7a5a3a"/>
    <rect x="156" y="96" width="70" height="40" fill="#a07a52"/>
    <rect x="182" y="110" width="18" height="26" fill="#3a2a1e"/>
    <circle cx="160" cy="118" r="18" fill="#b8bcc0"/>
    <circle cx="160" cy="118" r="5" fill="#6a6e72"/>
    <path d="M160 100 l4 -6 M174 106 l6 -3 M178 118 l7 0 M146 106 l-6 -3" stroke-width="2"/></g>`;
  const works = `<g stroke="${O}" stroke-width="2.4" stroke-linejoin="round">
    <rect x="40" y="38" width="22" height="60" fill="#9a4a36"/>
    <path d="M40 50 H62 M40 64 H62 M40 78 H62" stroke-width="1.4" opacity="0.6"/>
    <rect x="36" y="32" width="30" height="8" fill="#7a3a2a"/>
    <path d="M20 98 H92 V136 H20 Z" fill="#6a6e72"/>
    <rect x="34" y="108" width="14" height="14" fill="#ffb040"/><rect x="62" y="108" width="14" height="14" fill="#ffb040"/></g>`;
  return art(`camp${level}`, 240, 150, `
    <ellipse cx="124" cy="134" rx="116" ry="14" fill="#6a5a3a" opacity="0.35"/>
    ${level >= 3 ? works : ''}
    ${tent(level >= 3 ? 96 : 30, 132, '#d8c8a0')}
    ${level >= 2 ? mill : tent(150, 128, '#c8b48a')}
    ${level >= 1 ? pile : ''}
    ${fire}
    <path d="M96 140 L104 120 M100 142 L110 124" stroke="#4a3a2c" stroke-width="3" stroke-linecap="round"/>
  `);
}

// ── Autumn: the Sleepless ──
/** Grandmother Hild: far too big and far too tired. Shawl, apron, a candle, and slippers. */
function hild(f: number): Art {
  const a = f ? 3 : -3;
  return art(`hild${f}`, 104, 128, `
    <circle cx="90" cy="36" r="17" fill="#ffe28a" opacity="0.38"/>
    <path d="M${34 + a} 122 h14 M${58 - a} 122 h14" stroke="#b0564a" stroke-width="7" stroke-linecap="round"/>
    <path d="M24 60 Q8 96 ${16 + a} 118 L88 118 Q${96 - a} 96 80 60 Z" fill="#7a5a78" ${sw}/>
    <path d="M36 66 L68 66 L74 112 Q52 118 30 112 Z" fill="#f4ead6" ${sw}/><path d="M36 92 h32" stroke="#c9b89a" stroke-width="1.6"/><path d="M42 74 h20 v12 h-20 z" fill="#e8dcc2" stroke="#c9b89a" stroke-width="1.4"/>
    <path d="M18 74 Q16 46 52 44 Q88 46 86 74 L70 66 L52 84 L34 66 Z" fill="#b8503e" ${sw}/>
    <path d="M24 66 l7 -6 M34 58 l6 -6 M80 66 l-7 -6 M70 58 l-6 -6 M52 76 v-10" stroke="#e8b070" stroke-width="2" stroke-linecap="round"/>
    <path d="M18 74 l3 8 M23 73 l2 8 M86 74 l-3 8 M81 73 l-2 8" stroke="#b8503e" stroke-width="2" stroke-linecap="round"/>
    <path d="M76 66 Q86 64 88 58" stroke="#7a5a78" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="89" cy="56" r="5" fill="#ecd0b4" ${sw}/>
    <path d="M83 53 h14 l-2 5 h-10 z" fill="#c9883a" ${sw}/><rect x="87" y="38" width="6" height="15" fill="#fbf6e8" ${sw}/><path d="M90 37 q-5 -6 0 -13 q5 7 0 13 z" fill="#ffb040" stroke="${O}" stroke-width="1"/>
    <circle cx="52" cy="13" r="8" fill="#e8e6e2" ${sw}/>
    <path d="M32 32 Q30 12 52 12 Q74 12 72 32 Z" fill="#e8e6e2" ${sw}/>
    <circle cx="52" cy="32" r="16.5" fill="#ecd0b4" ${sw}/>
    <path d="M35.5 30 Q38 17 52 18 Q66 17 68.5 30 Q60 22 52 23 Q44 22 35.5 30 Z" fill="#e8e6e2" ${sw}/>
    <path d="M42 32 q3.4 2.4 6.4 0 M55.6 32 q3.4 2.4 6.4 0" stroke="${O}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <path d="M41.5 36.5 q3.5 2 7 0 M55.5 36.5 q3.5 2 7 0" stroke="#a98a94" stroke-width="1.7" fill="none"/>
    <circle cx="42" cy="40" r="3" fill="#e89a86" opacity="0.6"/><circle cx="62" cy="40" r="3" fill="#e89a86" opacity="0.6"/>
    <path d="M46 42.5 Q52 45.5 58 42.5" stroke="${O}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  `);
}
/** The log crew: green coats, a two-man saw over the shoulder, and a cushion for the Log. */
function logger(f: number): Art {
  const a = woodcutter(f);
  const svg = a.svg.replace(/#c0392b/g, '#4f7a4a').replace(/#8e2418/g, '#35562f').replace(/#2f6e8e/g, '#8a5a30').replace(/#e8e2d0/g, '#c98a3a')
    .replace(/<path d="M34 30 L42 12"[^>]*\/>\s*<path d="M38 10[^>]*\/>/, `<path d="M4 34 L46 14 L47 20 L6 40 Z" fill="#cfd6dc" ${sw}/><path d="M7 40 l3 3 l3 -6 l3 3 l3 -6 l4 3 l3 -6 l4 3 l3 -6 l4 2 l3 -6 l3 2" stroke="${O}" stroke-width="1.3" fill="none"/>`);
  return { ...a, key: `logger${f}`, svg };
}
/** Where the rebels sleep, among the roots: a small tent and a yellow flag. */
function rebelTent(): Art {
  return art('rebeltent', 64, 56, `<path d="M6 50 L28 14 L50 50 Z" fill="#d8b070" ${sw}/><path d="M22 50 L28 28 L36 50 Z" fill="#5a4028" ${sw}/><path d="M28 14 V3" stroke="#6e5a40" stroke-width="3" stroke-linecap="round"/><path d="M28 3 L44 8 L28 13 Z" fill="#ffd84a" ${sw}/><path d="M50 50 l8 -10 l4 10 Z" fill="#8a6238" ${sw}/>`);
}

// ── Late Summer: the rebellion ──
/** A rebel: one of the Forge-master's people. Leather apron, yellow scarf, a hammer, no beard, no axe. */
function rebel(f: number): Art {
  const a = f ? 3 : -3;
  return art(`rebel${f}`, 48, 64, `
    <ellipse cx="24" cy="38" rx="20" ry="25" fill="#ffe28a" opacity="0.28"/>
    <path d="M20 46 L${18 + a} 60 M28 46 L${30 - a} 60" stroke="#3d4a52" stroke-width="5" stroke-linecap="round"/>
    <rect x="14" y="26" width="20" height="22" rx="7" fill="#5f7f94" ${sw}/>
    <path d="M17 32 h14 v18 h-14 z" fill="#9a6a40" ${sw}/>
    <path d="M34 32 L43 20" stroke="#6e4e2e" stroke-width="3" stroke-linecap="round"/>
    <rect x="37" y="11" width="12" height="8" rx="1.5" transform="rotate(35 43 15)" fill="#8d959c" ${sw}/>
    <circle cx="34" cy="32" r="3.2" fill="#d9a878" ${sw}/>
    <circle cx="24" cy="17" r="8.5" fill="#d9a878" ${sw}/>
    <path d="M15.5 15 Q16 6 24 6 Q32 6 32.5 15 Q28 11 24 11 Q20 11 15.5 15 Z" fill="#4a3424" ${sw}/>
    <path d="M15 24 Q24 31 33 24 L32 29 Q24 34 16 29 Z" fill="#ffc83a" ${sw}/><path d="M16 28 L10 36 L15 35 Z" fill="#ffc83a" ${sw}/>
    <circle cx="27.5" cy="17" r="1.2" fill="${O}"/><path d="M24 21 q3 1 5 -1" stroke="${O}" stroke-width="1.1" fill="none"/>
  `);
}
/** The Forge-master's war machine: an iron catapult on wheels. */
function machine(f: number): Art {
  const r = f ? 22 : 0, wheel = (x: number) => `<g transform="rotate(${r} ${x} 84)"><circle cx="${x}" cy="84" r="13" fill="#7a5a3a" ${sw}/><path d="M${x - 12} 84 h24 M${x} 72 v24" stroke="${O}" stroke-width="2"/><circle cx="${x}" cy="84" r="4" fill="#4a4f56" ${sw}/></g>`;
  return art(`machine${f}`, 120, 100, `
    <path d="M14 66 h84 v16 h-84 z" fill="#5a6068" ${sw}/>
    <path d="M18 70 h76" stroke="#8a929a" stroke-width="2"/>
    ${[22, 40, 58, 76, 92].map((x) => `<circle cx="${x}" cy="76" r="1.8" fill="#c8ced4"/>`).join('')}
    <path d="M36 66 L54 34 L72 66 Z" fill="none" stroke="#4a4f56" stroke-width="6" stroke-linejoin="round"/>
    <path d="M22 58 L96 18" stroke="#7a5a3a" stroke-width="7" stroke-linecap="round"/><path d="M22 58 L96 18" stroke="${O}" stroke-width="1" opacity="0.4"/>
    <path d="M88 26 Q92 8 108 10 Q112 22 100 28 Z" fill="#4a4f56" ${sw}/>
    <circle cx="101" cy="11" r="7" fill="#33373c" ${sw}/><circle cx="99" cy="9" r="2" fill="#8a929a"/>
    <rect x="12" y="52" width="16" height="14" rx="2" fill="#8d959c" ${sw}/>
    ${wheel(30)}${wheel(84)}
  `);
}
/** Iron thrown by the war machine. */
function ironBall(): Art { return art('ironball', 26, 26, `<circle cx="13" cy="13" r="10" fill="#33373c" ${sw}/><circle cx="9" cy="9" r="3" fill="#8a929a"/>`); }
/** The Forge-master's signal lamp on its post. */
function signalLamp(lit: boolean): Art {
  return art(lit ? 'lamp1' : 'lamp0', 40, 80, `
    ${lit ? '<circle cx="24" cy="24" r="16" fill="#ffd45a" opacity="0.4"/>' : ''}
    <path d="M12 78 V14 H24" stroke="#5a3d22" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M24 12 v4" stroke="${O}" stroke-width="2"/>
    <path d="M17 18 h14 l-2 16 h-10 z" fill="${lit ? '#ffe28a' : '#8a8f94'}" ${sw}/><path d="M16 18 h16 M18 34 h12" stroke="${O}" stroke-width="3" stroke-linecap="round"/>
    ${lit ? '<path d="M24 31 Q20 26 24 21 Q28 26 24 31 Z" fill="#ff8a2a"/>' : ''}
  `);
}

// ── Autumn ──
/** A frost digger: hooded, a spade, a sack for what he finds. */
function digger(f: number): Art {
  const a = f ? 3 : -3;
  return art(`digger${f}`, 52, 66, `
    <path d="M22 48 L${20 + a} 62 M30 48 L${32 - a} 62" stroke="#3e4650" stroke-width="5" stroke-linecap="round"/>
    <path d="M6 32 Q4 48 14 50 Q20 48 18 34 Q12 28 6 32 Z" fill="#a08a66" ${sw}/><path d="M9 32 q4 3 8 1" stroke="${O}" stroke-width="1.3" fill="none"/>
    <path d="M15 30 Q14 48 18 52 L34 52 Q38 48 36 30 Q30 24 26 24 Q20 24 15 30 Z" fill="#4e6a86" ${sw}/>
    <path d="M37 50 L46 18" stroke="#8a6238" stroke-width="3" stroke-linecap="round"/>
    <path d="M42 20 L45 6 Q51 5 53 10 L49 22 Z" fill="#cfd6dc" ${sw}/>
    <circle cx="39" cy="40" r="3.2" fill="#e8d2bc" ${sw}/>
    <path d="M15 22 Q14 6 26 6 Q38 6 37 22 Q32 30 26 30 Q20 30 15 22 Z" fill="#5c7c9c" ${sw}/>
    <path d="M19 20 Q20 11 27 11 Q34 11 34 20 Q31 26 27 26 Q22 26 19 20 Z" fill="#e8d2bc" ${sw}/>
    <circle cx="30.5" cy="18.5" r="1.2" fill="${O}"/><circle cx="24.5" cy="18.5" r="1.2" fill="${O}"/>
    <path d="M25 23 q2 -1.4 4 0" stroke="${O}" stroke-width="1.1" fill="none"/>
  `);
}
/** Rime on somebody: ice over the shoulders and boots. Melts as your light thaws it. */
function rime(): Art {
  return art('rime', 60, 66, `
    <path d="M8 60 L4 30 L14 10 L30 4 L47 11 L56 32 L52 60 L30 64 Z" fill="#cfefff" opacity="0.42"/>
    <path d="M8 60 L4 30 L14 10 L30 4 L47 11 L56 32 L52 60 L30 64 Z" fill="none" stroke="#f4fcff" stroke-width="2.4" stroke-linejoin="round" opacity="0.95"/>
    <path d="M12 28 L20 14 M40 14 L48 30 M16 52 L22 58 M44 50 L38 58" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M14 10 l-3 -6 M30 4 v-4 M47 11 l4 -6" stroke="#e4f6ff" stroke-width="2.4" stroke-linecap="round"/>
  `);
}
/** Old Halvar: broad, a white beard, a nightcap he has never had any use for, and the hammer. */
function halvar(f: number): Art {
  const a = f ? 2.5 : -2.5;
  return art(`halvar${f}`, 90, 92, `
    <path d="M30 68 L${28 + a} 88 M48 68 L${50 - a} 88" stroke="#4a4a42" stroke-width="9" stroke-linecap="round"/>
    <path d="M16 40 Q12 68 20 74 L58 74 Q66 68 62 40 Q54 30 39 30 Q24 30 16 40 Z" fill="#7a6a52" ${sw}/>
    <path d="M24 42 h30 v24 h-30 z" fill="#8a5a3a" ${sw}/><path d="M24 50 h30 M24 58 h30" stroke="#a5582e" stroke-width="1.6"/>
    
    <path d="M60 52 L72 22" stroke="#6e5a40" stroke-width="5" stroke-linecap="round"/>
    <rect x="58" y="8" width="24" height="14" rx="3" transform="rotate(20 70 15)" fill="#6b737a" ${sw}/><path d="M62 9 l16 6" stroke="#ffb35a" stroke-width="3" stroke-linecap="round" opacity="0.85"/>
    <circle cx="61" cy="51" r="5" fill="#e6d0b8" ${sw}/>
    <circle cx="39" cy="22" r="13" fill="#e6d0b8" ${sw}/>
    <path d="M26 24 Q28 48 39 50 Q50 48 52 24 Q48 32 39 32 Q30 32 26 24 Z" fill="#e4e4da" ${sw}/>
    <path d="M26 17 Q28 5 40 4 Q54 4 60 18 Q53 15 51 17 Z" fill="#b9c4d8" ${sw}/><path d="M26 17 H52" stroke="#f2ece0" stroke-width="4.4" stroke-linecap="round"/><circle cx="61" cy="20" r="3.6" fill="#f2ece0" ${sw}/>
    <circle cx="35" cy="23.5" r="1.7" fill="${O}"/><circle cx="44" cy="23.5" r="1.7" fill="${O}"/><path d="M32.5 27 q2.5 1.6 5 0 M41.5 27 q2.5 1.6 5 0" stroke="#a98a94" stroke-width="1.5" fill="none"/>
    
  `);
}
/** Signe: a long blue-grey shawl, hands out, singing with her eyes closed. */
function signe(f: number): Art {
  const a = f ? 2 : -2;
  return art(`signe${f}`, 64, 92, `
    <path d="M20 40 Q10 72 ${14 + a} 88 L50 88 Q${54 - a} 72 44 40 Z" fill="#6f86a8" ${sw}/>
    <path d="M22 46 Q18 70 22 86 M32 44 V86 M42 46 Q46 70 42 86" stroke="#546a8c" stroke-width="1.8" fill="none"/>
    <path d="M40 48 Q52 50 56 44" stroke="#6f86a8" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="57" cy="43" r="3" fill="#ead6c4" ${sw}/>
    <path d="M57 45 q2 8 -2 13 M58 45 q5 6 3 12" stroke="#d8d4cc" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M14 30 Q12 6 32 6 Q52 6 50 30 Q50 46 44 52 Q32 44 20 52 Q14 46 14 30 Z" fill="#93a8c6" ${sw}/>
    <path d="M22 28 Q22 14 32 14 Q42 14 42 28 Q40 39 32 39 Q24 39 22 28 Z" fill="#ead6c4" ${sw}/>
    <path d="M26 27 q2.4 2.4 5 0 M34 27 q2.4 2.4 5 0" stroke="${O}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    
    <ellipse cx="32.5" cy="34.5" rx="2.2" ry="2.8" fill="#7a3a34" stroke="${O}" stroke-width="1"/>
  `);
}
/** Master Lykt: tall and thin, a top hat with a dent in it, a lamp on a long pole. */
function lykt(f: number): Art {
  const a = f ? 3 : -3;
  return art(`lykt${f}`, 72, 100, `
    <circle cx="60" cy="20" r="15" fill="#ffe28a" opacity="0.4"/>
    <path d="M26 72 L${23 + a} 96 M36 72 L${39 - a} 96" stroke="#3a3a48" stroke-width="5" stroke-linecap="round"/>
    <path d="M20 42 Q16 72 20 80 L30 74 L42 80 Q46 72 42 42 Q36 36 31 36 Q26 36 20 42 Z" fill="#5a4a6a" ${sw}/>
    <path d="M31 40 V72" stroke="#443852" stroke-width="1.6"/><circle cx="34" cy="50" r="1.4" fill="#e8c86a"/><circle cx="34" cy="58" r="1.4" fill="#e8c86a"/>
    <path d="M48 84 L60 26" stroke="#6e5a40" stroke-width="3" stroke-linecap="round"/>
    <path d="M54 12 h12 l-2 14 h-8 z" fill="#fff2b0" ${sw}/><path d="M53 12 h14 M60 6 v5" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/><path d="M60 24 q-3 -4 0 -8 q3 4 0 8z" fill="#ff9a3a"/>
    <circle cx="51" cy="66" r="3.4" fill="#e6d3bf" ${sw}/><path d="M40 48 Q48 54 50 64" stroke="#5a4a6a" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="31" cy="26" r="9.5" fill="#e6d3bf" ${sw}/>
    <path d="M18 18 h26" stroke="${O}" stroke-width="4" stroke-linecap="round"/><path d="M23 17 L22 2 Q31 5 40 1 L39 17 Z" fill="#3a3048" ${sw}/><path d="M23 13 h16" stroke="#a5582e" stroke-width="2.4"/>
    <circle cx="28" cy="26" r="1.5" fill="${O}"/><circle cx="35" cy="26" r="1.5" fill="${O}"/>
    <path d="M26 31 Q31 35 37 30" stroke="${O}" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M25 30 q-3 4 -1 7 M38 29 q3 4 1 7" stroke="#e8e8e0" stroke-width="2" fill="none"/>
  `);
}
/** A door in the hill, with a bed behind it: open and lit, closed for the night (a flower by the door), or the small one lined with feathers. */
function mound(kind: 'open' | 'rest' | 'empty'): Art {
  const door = '<path d="M46 72 L46 50 Q60 36 74 50 L74 72 Z"';
  return art(`mound_${kind}`, 120, 80, `
    <path d="M6 72 Q22 14 60 12 Q98 14 114 72 Z" fill="${kind === 'rest' ? '#8aa05a' : '#7a8a52'}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M26 40 q4 -6 8 0 M84 34 q4 -6 8 0 M50 20 q4 -5 8 0" stroke="#5e6e3e" stroke-width="2" fill="none"/>
    ${kind === 'rest'
    ? `${door} fill="#9a6a3e" stroke="${O}" stroke-width="2.4"/><path d="M53 45 V72 M60 42 V72 M67 45 V72" stroke="#7a4e2a" stroke-width="1.5"/><circle cx="69" cy="60" r="1.8" fill="#f2c04a"/>
      <path d="M86 72 V60" stroke="#4f8a5a" stroke-width="2"/><g fill="#ffd84a" stroke="${O}" stroke-width="0.9"><circle cx="86" cy="54" r="3.4"/><circle cx="81.5" cy="58" r="3.4"/><circle cx="90.5" cy="58" r="3.4"/></g>`
    : `${door} fill="#ffcf7a" stroke="${O}" stroke-width="2.4"/><path d="M74 72 L74 50 L88 55 L88 77 Z" fill="#9a6a3e" stroke="${O}" stroke-width="2"/>
      <path d="M49 72 V60 h22 v12" stroke="#7a4e2a" stroke-width="2.6" fill="none"/><path d="M50 66 h20 v5 h-20 z" fill="${kind === 'empty' ? '#fbf6e8' : '#b8503e'}"/><path d="M50 62 h7 v5 h-7 z" fill="#fbf6e8"/>`}
    ${kind === 'empty' ? '<path d="M56 65 q4 -8 9 -5 M61 66 q5 -8 9 -3 M57 68 q2 -7 7 -7" stroke="#c9a27a" stroke-width="2.4" fill="none" stroke-linecap="round"/>' : ''}
  `);
}
/** The frost gate, far off in the north: two stones and cold light. */
function frostGate(): Art {
  return art('frostgate', 90, 90, `
    <ellipse cx="45" cy="84" rx="40" ry="5" fill="#dff2ff" opacity="0.7"/>
    <path d="M24 84 L26 22 Q45 4 64 22 L66 84 Z" fill="#bfe8ff" opacity="0.75"/><path d="M34 84 L36 34 Q45 24 54 34 L56 84 Z" fill="#f4fcff" opacity="0.8"/>
    <path d="M10 84 L14 16 L28 12 L28 84 Z M80 84 L76 16 L62 12 L62 84 Z" fill="#7a8894" ${sw}/>
    <path d="M10 14 L45 2 L80 14 L74 24 L45 14 L16 24 Z" fill="#8a98a4" ${sw}/>
    <path d="M16 40 h8 M66 40 h8 M15 60 h9 M66 60 h9" stroke="#4a4f56" stroke-width="4"/>
    <path d="M14 16 l3 -8 l4 7 M68 14 l4 -8 l4 9" stroke="#e8f8ff" stroke-width="3" fill="none" stroke-linecap="round"/>
  `);
}
const PIECE: Record<string, [string, string, string]> = { gold: ['#f2b632', '#c98a1a', '#fff4c0'], green: ['#6dbb5a', '#3f7f34', '#e6ffd0'], white: ['#e8eef2', '#9aa8b4', '#ffffff'], red: ['#e8502a', '#9a2a10', '#ffd0a0'] };
/** Amber, dropped or carried, in its own colour (red: one of the Sleepless' last summers). */
function amberItem(k: string): Art {
  const [c, d, h] = PIECE[k];
  return art(`amber_${k}`, 30, 26, `<path d="M15 2 L27 10 L22 24 L8 24 L3 10 Z" fill="${c}" ${sw}/><path d="M15 2 L15 24 M3 10 L27 10" stroke="${d}" stroke-width="1.2"/><circle cx="11" cy="9" r="2.4" fill="${h}"/>`);
}
function shard(k: string): Art {
  const [c, , h] = PIECE[k];
  return art(`shard_${k}`, 20, 22, `<path d="M9 1 L18 9 L12 21 L3 13 Z" fill="${c}" ${sw}/><path d="M9 4 L8 13" stroke="${h}" stroke-width="2" stroke-linecap="round"/>`);
}
/** Rot on the trunk. */
function rot(): Art {
  return art('rot', 40, 34, `<path d="M6 18 Q4 6 16 6 Q22 0 30 7 Q40 12 34 22 Q32 32 20 29 Q8 32 6 18 Z" fill="#3b2f45" opacity="0.92" ${sw}/><circle cx="15" cy="15" r="4" fill="#6a4f7e"/><circle cx="26" cy="19" r="5" fill="#584168"/><circle cx="21" cy="11" r="2" fill="#a07cc0"/><path d="M12 28 q-1 5 1 6 M28 27 q1 5 -1 7" stroke="#3b2f45" stroke-width="3" stroke-linecap="round"/>`);
}

/** The Forge-master: the smith of the Ironworks. Leather apron, sooty cheeks, a red scarf, a hammer. */
function forgeMaster(): Art {
  return art('forgemaster', 60, 76, `
    <path d="M24 58 L22 72 M36 58 L38 72" stroke="#3d3a38" stroke-width="6" stroke-linecap="round"/>
    <path d="M16 34 Q14 58 18 62 L42 62 Q46 58 44 34 Q38 28 30 28 Q22 28 16 34 Z" fill="#6e4a30" ${sw}/>
    <path d="M22 38 Q30 42 38 38 L38 60 L22 60 Z" fill="#8c5e3a" ${sw}/>
    <circle cx="24" cy="38" r="1.2" fill="#c8ced4"/><circle cx="36" cy="38" r="1.2" fill="#c8ced4"/>
    <path d="M44 40 L54 26" stroke="#5a3d22" stroke-width="3.4" stroke-linecap="round"/>
    <rect x="48" y="18" width="12" height="8" rx="1.5" transform="rotate(-35 54 22)" fill="#4a4f56" ${sw}/>
    <circle cx="44" cy="41" r="3.6" fill="#e2b48e" ${sw}/>
    <circle cx="30" cy="20" r="10" fill="#e2b48e" ${sw}/>
    <path d="M19 19 Q20 8 30 8 Q40 8 41 19 Q36 14 30 14 Q24 14 19 19 Z" fill="#b83224" ${sw}/>
    <path d="M40 17 Q46 20 44 26" stroke="#b83224" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M22 22 Q24 25 26 22" fill="#8a8a8a" opacity="0.5"/><path d="M34 24 q3 1 5 -1" stroke="#555" stroke-width="1" opacity="0.5" fill="none"/>
    <circle cx="26" cy="19.5" r="1.2" fill="${O}"/><circle cx="34" cy="19.5" r="1.2" fill="${O}"/>
    <path d="M26 25 Q30 27 34 24" stroke="${O}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
  `);
}

/** Iron on the Guardian Tree: Marks of the Pact with the Forge-master. */
function ironBand(): Art {
  const rivets = [10, 26, 42, 58, 74].map((x) => `<circle cx="${x}" cy="11" r="1.8" fill="#c8ced4"/>`).join('');
  return art('ironband', 84, 22, `<path d="M2 6 Q42 0 82 6 L82 16 Q42 22 2 16 Z" fill="#4a4f56" ${sw}/><path d="M4 8 Q42 3 80 8" stroke="#6b737a" stroke-width="1.6" fill="none"/>${rivets}`);
}

/** The crown in Autumn: the same tree, gone gold and rust. */
function treeCrownAutumn(): Art {
  const map: Record<string, string> = {
    '#3b7650': '#a8542a', '#3f7f55': '#b0602e', '#4a8c60': '#c27434', '#4a9160': '#c97a36', '#4f9466': '#d0843a',
    '#4f9a66': '#d68c3e', '#58a46c': '#de9a46', '#5ea873': '#e4a64e', '#66b07a': '#eab45a', '#72bd84': '#f2c46a',
  };
  const c = treeCrown();
  return art('crown_autumn', c.w, c.h, c.svg.replace(/#[0-9a-fA-F]{6}/g, (h) => map[h.toLowerCase()] ?? h));
}

/** The crown in Early Winter: the leaves that are left, dark and rust, under the snow. */
function treeCrownWinter(): Art {
  const map: Record<string, string> = {
    '#3b7650': '#4e5a5c', '#3f7f55': '#566466', '#4a8c60': '#647270', '#4a9160': '#6c7a76', '#4f9466': '#74827c',
    '#4f9a66': '#7a8882', '#58a46c': '#86938a', '#5ea873': '#909c92', '#66b07a': '#9ca69a', '#72bd84': '#aeb6a8',
  };
  const c = treeCrown();
  return art('crown_winter', c.w, c.h, c.svg.replace(/#[0-9a-fA-F]{6}/g, (h) => map[h.toLowerCase()] ?? h));
}

// ── Midwinter ──
/** A snowman somebody has rolled in the night. Coal eyes, twig arms, and always turned towards the tree. */
function snowman(f: number): Art {
  const a = f ? 2.5 : -2.5;
  return art(`snowman${f}`, 52, 66, `
    <g transform="rotate(${a} 26 60)">
    <circle cx="26" cy="48" r="15" fill="#e6f0f8" stroke="#46627e" stroke-width="1.8"/><circle cx="21" cy="43" r="8" fill="#ffffff"/>
    <path d="M14 32 L3 ${24 + a} M6 ${26 + a} l-3 -5 M38 32 L49 ${22 - a} M46 ${24 - a} l4 -3" stroke="#5a4634" stroke-width="2.4" stroke-linecap="round"/>
    <circle cx="26" cy="29" r="11" fill="#eef5fb" stroke="#46627e" stroke-width="1.8"/><circle cx="22" cy="26" r="5.5" fill="#ffffff"/>
    <circle cx="26" cy="14" r="8.6" fill="#f6fafd" stroke="#46627e" stroke-width="1.8"/>
    <path d="M17 8 Q26 -2 35 8 Z" fill="#5f86ae" stroke="#46627e" stroke-width="1.6"/>
    <circle cx="25" cy="12.500" r="1.500" fill="#1e2c3c"/><circle cx="31" cy="12.500" r="1.500" fill="#1e2c3c"/><path d="M28.500 15 l8 2 l-8 1.600 z" fill="#e88a3a" stroke="#46627e" stroke-width=".8"/>
    <circle cx="28" cy="27" r="1.400" fill="#1e2c3c"/><circle cx="28" cy="33" r="1.400" fill="#1e2c3c"/></g>
  `);
}
function giant(f: number): Art {
  const a = f ? 2 : -2;
  return art(`giant${f}`, 92, 112, `
    <g transform="rotate(${a} 46 106)">
    <circle cx="46" cy="82" r="27" fill="#d8e6f2" stroke="#46627e" stroke-width="2.4"/><circle cx="37" cy="73" r="15" fill="#f2f8fd"/>
    <path d="M24 54 L4 ${36 + a} M9 ${41 + a} l-7 -3 M8 ${40 + a} l0 -9 M68 54 L88 ${34 - a} M83 ${39 - a} l7 -2 M84 ${38 - a} l0 -9" stroke="#4e3c2c" stroke-width="4.200" stroke-linecap="round"/>
    <circle cx="46" cy="50" r="20" fill="#e4eef7" stroke="#46627e" stroke-width="2.4"/><circle cx="39" cy="44" r="10" fill="#fafdff"/>
    <circle cx="46" cy="24" r="15" fill="#f0f6fb" stroke="#46627e" stroke-width="2.4"/>
    <path d="M30 18 L34 4 L40 13 L46 0 L52 13 L59 4 L62 18 Q46 11 30 18 Z" fill="#a8d6f4" stroke="#46627e" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M38 19 l8 3 M58 19 l-8 3" stroke="#1e2c3c" stroke-width="2.400" stroke-linecap="round"/><circle cx="44" cy="24.500" r="2.300" fill="#1e2c3c"/><circle cx="54" cy="24.500" r="2.300" fill="#1e2c3c"/><path d="M50 27 l14 4 l-14 2.600 z" fill="#e88a3a" stroke="#46627e" stroke-width="1"/>
    <circle cx="50" cy="46" r="2.200" fill="#1e2c3c"/><circle cx="50" cy="56" r="2.200" fill="#1e2c3c"/></g>
  `);
}
/** Somebody has built it upside down. The hat is under it, the head is at the bottom, and it has more arms than it needs. */
function topsy(f: number): Art {
  const a = f ? 4 : -4, w = f ? 3 : -3;
  return art(`topsy${f}`, 104, 128, `
    <g transform="rotate(${a} 52 122)">
    <path d="M36 118 L68 118 L62 98 L42 98 Z" fill="#33405a" stroke="#24344e" stroke-width="2"/><path d="M28 99 H76" stroke="#24344e" stroke-width="6" stroke-linecap="round"/><path d="M41 104 H63" stroke="#b8433c" stroke-width="4"/>
    <circle cx="52" cy="84" r="17" fill="#eef5fb" stroke="#46627e" stroke-width="2.4"/><circle cx="46" cy="78" r="8" fill="#ffffff"/>
    <circle cx="45" cy="90" r="2.800" fill="#1e2c3c"/><circle cx="59" cy="90" r="2.800" fill="#1e2c3c"/><path d="M50 84 l5 0 l-2 -13 z" fill="#e88a3a" stroke="#46627e" stroke-width="1"/>
    <path d="M40 76 Q52 63 65 76" stroke="#1e2c3c" stroke-width="2.600" fill="none" stroke-linecap="round"/><path d="M43 73 l1 4 M48 69.500 l.5 4.500 M57 69.500 l-.5 4.500 M62 73 l-1 4" stroke="#1e2c3c" stroke-width="1.600" stroke-linecap="round"/>
    <path d="M30 56 L8 ${70 + w} M14 ${66 + w} l-9 -3 M74 56 L97 ${68 - w} M91 ${65 - w} l9 -4 M28 40 L6 ${30 - w} M12 ${33 - w} l-3 -9 M76 40 L99 ${27 + w} M93 ${30 + w} l1 -10 M40 14 L30 ${1 + w / 2} M64 14 L76 ${2 - w / 2}" stroke="#4e3c2c" stroke-width="4" stroke-linecap="round"/>
    <circle cx="52" cy="52" r="22" fill="#e0ebf5" stroke="#46627e" stroke-width="2.4"/><circle cx="44" cy="44" r="11" fill="#f8fcff"/>
    <circle cx="52" cy="22" r="19" fill="#d4e3f0" stroke="#46627e" stroke-width="2.4"/><circle cx="46" cy="16" r="9" fill="#f2f8fd"/>
    <circle cx="52" cy="60" r="2.200" fill="#1e2c3c"/><circle cx="52" cy="49" r="2.200" fill="#1e2c3c"/><circle cx="53" cy="27" r="2.200" fill="#1e2c3c"/></g>
  `);
}
/** The camp, the morning after: one enormous heap of snow, with a chimney sticking up out of it. */
const campSnow = (): Art => art('camp_snow', 200, 130, `
    <ellipse cx="100" cy="118" rx="94" ry="10" fill="#000" opacity=".12"/>
    <path d="M44 74 V22 H62 V74 Z" fill="#8a4a3a" ${sw}/><path d="M44 34 H62 M44 46 H62 M44 58 H62" stroke="#5e2e24" stroke-width="1.600"/><path d="M40 24 Q42 12 53 12 Q65 12 66 24 Z" fill="#f4f9fd" stroke="#7d9ab8" stroke-width="2"/>
    <path d="M148 70 L162 26" stroke="#5a3d22" stroke-width="4" stroke-linecap="round"/><path d="M162 28 L184 36 L160 46 Z" fill="#d8a03a" ${sw}/>
    <path d="M8 118 Q6 92 34 84 Q42 58 72 62 Q92 40 116 58 Q140 50 152 74 Q190 80 192 118 Q100 130 8 118 Z" fill="#e4edf6" stroke="#7d9ab8" stroke-width="2.4"/>
    <path d="M26 100 Q40 84 60 88 M82 70 Q100 58 116 70 M132 88 Q150 82 166 96" stroke="#ffffff" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M20 114 Q60 104 100 112 T184 112" stroke="#bccde0" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M94 98 L128 92 M97 105 L131 99" stroke="#8a6644" stroke-width="6" stroke-linecap="round"/>`);
/** A hearth, or a tent, under the snow. */
const drift = (): Art => art('drift', 92, 60, `
    <ellipse cx="46" cy="54" rx="42" ry="5" fill="#000" opacity=".12"/><path d="M58 30 L70 12 M50 30 L44 14" stroke="#4e3a2a" stroke-width="6" stroke-linecap="round"/>
    <path d="M4 53 Q8 34 28 32 Q40 18 56 28 Q80 30 88 53 Q46 60 4 53 Z" fill="#e4edf6" stroke="#7d9ab8" stroke-width="2"/><path d="M20 44 Q32 34 46 38" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M58 47 h14 M62 42 l4 0" stroke="#5c6c7e" stroke-width="3" stroke-linecap="round"/>`);
/** The Winter King: a tall, thin cloak of ice and snow, a crown, and a light where the face should be. */
function winterKing(f: number): Art {
  const a = f ? 3 : -3;
  return art(`king${f}`, 116, 152, `
    <ellipse cx="58" cy="52" rx="42" ry="46" fill="#bfe0fa" opacity=".22"/>
    <path d="M58 42 Q34 54 28 92 Q24 122 ${12 + a} 146 Q30 140 38 149 Q48 141 58 149 Q68 141 78 149 Q86 140 ${104 - a} 146 Q92 122 88 92 Q82 54 58 42 Z" fill="#6f95c0" stroke="#24405e" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M58 48 Q44 66 42 100 Q40 126 46 143 Q58 137 70 143 Q76 126 74 100 Q72 66 58 48 Z" fill="#cfe6f8" stroke="#24405e" stroke-width="1.8"/>
    <path d="M34 82 Q30 112 24 134 M82 82 Q86 112 92 134 M52 78 Q50 108 52 134 M64 78 Q66 108 64 134" stroke="#f2faff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>
    <path d="M30 66 Q58 50 86 66 Q90 74 84 78 Q58 64 32 78 Q26 74 30 66 Z" fill="#f8fcff" stroke="#24405e" stroke-width="1.8"/>
    <circle cx="58" cy="40" r="17" fill="#dff1ff" stroke="#24405e" stroke-width="2"/><circle cx="58" cy="40" r="11" fill="#ffffff"/>
    <ellipse cx="54" cy="39.500" rx="1.800" ry="2.800" fill="#2e4e74"/><ellipse cx="63" cy="39.500" rx="1.800" ry="2.800" fill="#2e4e74"/><path d="M55 46 q3.500 -1.800 7 0" stroke="#2e4e74" stroke-width="1.400" fill="none" stroke-linecap="round"/>
    <path d="M38 31 L34 6 L45 20 L50 1 L58 18 L66 1 L71 20 L82 6 L78 31 Q58 22 38 31 Z" fill="#a4d8fa" stroke="#24405e" stroke-width="2" stroke-linejoin="round"/><path d="M42 27 L40 16 M58 23 V13 M74 27 L76 16" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
  `);
}
/** Glim without the crown: a small light, with some frost left on him. And you. And a memory. */
const small = (key: string, outer: string, mid: string, core: string, eye: string, more = ''): Art => art(key, 80, 90, `
    <circle cx="40" cy="46" r="38" fill="${outer}" opacity=".25"/><circle cx="40" cy="46" r="28" fill="${mid}" opacity=".5"/><circle cx="40" cy="46" r="18" fill="${core}"/><circle cx="40" cy="46" r="11" fill="#ffffff"/>
    <ellipse cx="36" cy="45" rx="1.900" ry="2.700" fill="${eye}"/><ellipse cx="44.500" cy="45" rx="1.900" ry="2.700" fill="${eye}"/><path d="M36.500 51 q3.700 3 7.400 0" stroke="${eye}" stroke-width="1.500" fill="none" stroke-linecap="round"/>${more}`);
const memory = (): Art => art('memory', 80, 90, `
    <circle cx="40" cy="46" r="38" fill="#ffcf6a" opacity=".22"/><circle cx="40" cy="46" r="27" fill="#ffdf94" opacity=".55"/><circle cx="40" cy="46" r="19" fill="#fff2cc" stroke="#c98a2a" stroke-width="2"/>
    <path d="M26 54 Q34 46 41 51 T56 47" stroke="#8a5a30" stroke-width="2.600" fill="none" stroke-linecap="round"/><path d="M33 47 q-3 -7 3 -8 q6 1 3 9 z" fill="#a87a4e" stroke="#3a2a1e" stroke-width="1"/><circle cx="48" cy="41" r="3.600" fill="#ffffff" stroke="#e8b040" stroke-width="1.200"/>
    <path d="M14 20 l2 4 l4 2 l-4 2 l-2 4 l-2 -4 l-4 -2 l4 -2 z M64 66 l1.500 3 l3 1.500 l-3 1.500 l-1.500 3 l-1.500 -3 l-3 -1.500 l3 -1.500 z M66 16 l1.500 3 l3 1.500 l-3 1.500 l-1.500 3 l-1.500 -3 l-3 -1.500 l3 -1.500 z" fill="#fff6d0"/>`);
/** Uggla, seen from behind. */
const owlBack = (): Art => art('owl_back', 80, 90, `
    <ellipse cx="40" cy="86" rx="18" ry="3" fill="#000" opacity="0.15"/><path d="M18 40 Q14 70 26 84 L54 84 Q66 70 62 40 Z" fill="#8f6540" ${sw}/>
    <path d="M14 46 Q8 62 20 78 Q30 66 28 48 Z M66 46 Q72 62 60 78 Q50 66 52 48 Z" fill="#7e5636" ${sw}/><path d="M34 80 L36 89 H44 L46 80 Z" fill="#6e4a2e" ${sw}/>
    <circle cx="40" cy="30" r="22" fill="#a07146" ${sw}/><path d="M20 16 L16 2 L28 12 Z M60 16 L64 2 L52 12 Z" fill="#7e5636" ${sw}/>
    <path d="M28 26 q4 4 8 0 M42 22 q4 4 8 0 M34 38 q4 4 8 0 M33 54 q4 4 8 0 M42 62 q4 4 7 0 M34 70 q4 4 7 0" stroke="#7a5232" stroke-width="1.700" fill="none" stroke-linecap="round"/>`);
/** A very small owl, very surprised. */
/** One of Uggla's. There is one for every time the tree has fallen. */
const feather = (): Art => art('feather', 44, 20, `<path d="M3 14 Q14 1 38 5 Q42 7 36 11 Q22 19 8 15 Z" fill="#cfcac0" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/><path d="M1 16 Q16 11 35 7" stroke="#8d8578" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M14 12 L17 6 M21 10.500 L25 5 M20 14 L16 11" stroke="#a49c8e" stroke-width="1.3" stroke-linecap="round"/>`);
const owlet = (): Art => art('owlet', 80, 90, `
    <ellipse cx="40" cy="86" rx="17" ry="3" fill="#000" opacity=".15"/><path d="M20 58 Q18 84 40 86 Q62 84 60 58 Z" fill="#cdb492" ${sw}/><path d="M28 64 q3 4 6 0 M37 66 q3 4 6 0 M46 64 q3 4 6 0 M32 74 q3 4 6 0 M42 74 q3 4 6 0" stroke="#a88a64" stroke-width="1.400" fill="none"/>
    <path d="M18 60 q-9 -2 -8 8 q6 4 10 0 z M62 60 q9 -2 8 8 q-6 4 -10 0 z" fill="#b89a74" ${sw}/><circle cx="40" cy="42" r="23" fill="#dcc6a6" ${sw}/><path d="M22 26 l-3 -7 l8 3 M58 26 l3 -7 l-8 3 M36 19 l2 -7 l3 5 l4 -5 l0 7" fill="#dcc6a6" ${sw}/>
    <circle cx="30" cy="42" r="11.500" fill="#fff8e8" ${sw}/><circle cx="50" cy="42" r="11.500" fill="#fff8e8" ${sw}/><circle cx="30" cy="42" r="8" fill="#f2a93a"/><circle cx="50" cy="42" r="8" fill="#f2a93a"/><circle cx="31" cy="42" r="4.800" fill="${O}"/><circle cx="51" cy="42" r="4.800" fill="${O}"/><circle cx="33" cy="39.500" r="1.800" fill="#fff"/><circle cx="53" cy="39.500" r="1.800" fill="#fff"/>
    <path d="M37 50 L40 56 L43 50 Z" fill="#e0a040" ${sw}/>`);
const sunrise = (): Art => art('sunrise', 80, 90, `<circle cx="40" cy="50" r="38" fill="#ffd98a" opacity=".5"/><path d="M40 8 V18 M12 22 L20 30 M68 22 L60 30 M4 50 H12 M76 50 H68" stroke="#f2b040" stroke-width="4" stroke-linecap="round"/><path d="M18 58 A22 22 0 0 1 62 58 Z" fill="#fff0b0" ${sw}/><path d="M6 58 Q24 50 40 58 T74 58 V74 Q40 82 6 74 Z" fill="#e8efe6" ${sw}/>`);
const lens = (): Art => art('lens', 80, 90, `<circle cx="40" cy="38" r="36" fill="#ffe28a" opacity=".45"/><path d="M28 86 L36 58 M52 86 L44 58 M30 78 H50" stroke="#7a5a34" stroke-width="4" stroke-linecap="round"/><circle cx="40" cy="38" r="23" fill="#fff8d8" stroke="#7a5a34" stroke-width="5"/><circle cx="40" cy="38" r="23" fill="none" ${sw}/><path d="M28 32 Q32 24 41 22" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="40" cy="38" r="9" fill="#ffffff"/>`);
const flame = (f: number): Art => art(`flame${f}`, 30, 40, f ? `<path d="M15 38 Q3 34 6 22 Q9 24 10 19 Q10 9 17 3 Q17 12 22 16 Q28 23 25 31 Q22 38 15 38 Z" fill="#ff8a2a" opacity=".92"/><path d="M15 38 Q8 35 10 28 Q13 29 14 23 Q21 28 20 33 Q19 38 15 38 Z" fill="#ffe27a"/>` : `<path d="M15 38 Q4 35 5 25 Q6 18 11 14 Q12 18 14 17 Q15 9 21 5 Q20 12 24 18 Q27 25 24 32 Q21 38 15 38 Z" fill="#ff7a22" opacity=".92"/><path d="M15 38 Q9 36 11 30 Q12 26 16 23 Q17 27 20 30 Q20 37 15 38 Z" fill="#ffd45a"/>`);
/** A small tree with a very determined face. */
const sapling = (f: number): Art => art(`sapling${f}`, 54, 70, `
    <path d="M23 66 Q25 52 24 42 L31 42 Q30 54 33 66 Z" fill="#8a6644" ${sw}/><path d="M16 67 Q28 61 40 67" stroke="#6a4c30" stroke-width="3" fill="none" stroke-linecap="round"/>
    <g transform="rotate(${f ? 2.5 : -2.5} 27 46)"><circle cx="17" cy="32" r="12" fill="#5a9a6a" ${sw}/><circle cx="38" cy="32" r="12" fill="#5a9a6a" ${sw}/><circle cx="27" cy="19" r="15" fill="#74bb80" ${sw}/><circle cx="22" cy="14" r="7" fill="#96d29c"/><path d="M27 4 q2 -6 8 -5 q-1 6 -8 5 z" fill="#b6e08a" ${sw}/>
    <circle cx="23" cy="26" r="1.700" fill="${O}"/><circle cx="33" cy="26" r="1.700" fill="${O}"/><path d="M20 22 l5 1.600 M36 22 l-5 1.600 M25 32 q3 -2 6 0" stroke="${O}" stroke-width="1.400" fill="none" stroke-linecap="round"/></g>`);

/** The drawing itself, without its frame: for pictures made of several. */
let bodies: Record<string, string> | null = null;
export const artBody = (key: string) => (bodies ??= Object.fromEntries(allArt().map((x) => [x.key, x.svg])))[key] ?? '';

export function allArt(): Art[] {
  return [
    woodcutter(0), woodcutter(1), hound(0), hound(1), foreman(0), foreman(1), jarl(0), jarl(1), jarlFree(), topsy(0), topsy(1), campSnow(), drift(),
    hedgehog(0), hedgehog(1), treeTrunk(), treeCrown(), treeCrownAutumn(), forestTree(0), forestTree(1), bush(), burrow(), digSpot(),
    bee(0), bee(1), hive(), hand(),
    thrower(0), thrower(1), snuffer(0), snuffer(1), villager(0), villager(1), militia(0), militia(1), shieldman(0), shieldman(1), iceShield(), vide(0), vide(1), tova(0), tova(1), mother(0), mother(1), voice(), hearth(0), hearth(1), hearth(2), house(true), house(false), iceball(), treeCrownWinter(), helmet(0), helmet(1), wisp(0), wisp(1), hag(0), hag(1), crow(0), crow(1), fox(0), fox(1),
    pine(0), pine(1), reeds(), snowcap(), axe(), ice(), heat(), snare(), dizzy(), logItem(), camp(0), camp(1), camp(2), camp(3), face('calm'), face('worried'), face('scared'), face('happy'), face('blink'), shield(), horn(), forgeMaster(), ironBand(),
    hild(0), hild(1), logger(0), logger(1), rebelTent(), rebel(0), rebel(1), machine(0), machine(1), ironBall(), signalLamp(false), signalLamp(true), digger(0), digger(1), rime(),
    halvar(0), halvar(1), signe(0), signe(1), lykt(0), lykt(1), mound('open'), mound('rest'), mound('empty'), frostGate(), rot(),
    snowman(0), snowman(1), giant(0), giant(1), winterKing(0), winterKing(1), memory(), feather(), owlBack(), owlet(), sunrise(), lens(), flame(0), flame(1), sapling(0), sapling(1),
    small('glim', '#8fbce8', '#b4d8f6', '#e2f2ff', '#3a5a7c', '<path d="M20 30 l5 -8 l4 6 l6 -9 l5 8 l6 -8 l5 8 l5 -6 l4 9" stroke="#c8e6fb" stroke-width="2.500" fill="none" stroke-linejoin="round" opacity=".9"/>'), small('lightling', '#ffd46a', '#ffe7a0', '#fff6d4', '#5a3a1a'),
    ...Object.keys(PIECE).map(amberItem), ...['gold', 'green', 'white'].map(shard),
    // Uggla asleep, with Tova's scarf round her.
    { key: 'owl_sleep', w: 80, h: 90, svg: owlSvg(80, 5).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '') + `<circle cx="31" cy="30" r="9.6" fill="#d6d0c4"/><circle cx="49" cy="30" r="9.6" fill="#d6d0c4"/><path d="M23 31 q8 6 16 0 M41 31 q8 6 16 0" stroke="${O}" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M37 38 L40 45 L43 38 Z" fill="#e0a040" ${sw}/><path d="M18 48 Q40 60 62 48 L61 55 Q40 67 19 55 Z" fill="#ffc83a" ${sw}/><path d="M48 56 l5 16 l7 -3 l-6 -15 z" fill="#ffc83a" ${sw}/>` },
    ...[0, 1, 2, 3, 4, 5].map((g) => ({ key: `owl${g}`, w: 80, h: 90, svg: owlSvg(80, g).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '') })),
  ];
}

export function toSvg(a: Art, scale: number) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${a.w} ${a.h}" width="${a.w * scale}" height="${a.h * scale}">${a.svg}</svg>`;
}

/** A character as a small picture for HTML cards (the Forge-master, the Iron Jarl). */
export function portraitSvg(key: string, scale = 1.6) {
  const a = allArt().find((x) => x.key === key);
  return a ? toSvg(a, scale) : '';
}
