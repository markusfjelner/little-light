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
    <circle cx="62" cy="38" r="2" fill="#b3261e"/>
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

export const owlSvg = (w = 80) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 90" width="${w}" height="${w * 1.125}">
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

function thrower(f: number): Art {
  const a = f ? 3 : -3;
  return art(`thrower${f}`, 48, 64, `
    <path d="M20 46 L${18 + a} 60" stroke="#3e3a44" stroke-width="5" stroke-linecap="round"/>
    <path d="M28 46 L${30 - a} 60" stroke="#4a4652" stroke-width="5" stroke-linecap="round"/>
    <rect x="14" y="26" width="20" height="22" rx="7" fill="#3f6f8e" ${sw}/>
    <path d="M14 33 h20 M14 40 h20" stroke="#2c5068" stroke-width="1.1"/>
    <path d="M16 28 L32 44" stroke="#8a6238" stroke-width="2.5"/>
    <g transform="rotate(-30 36 18)"><path d="M33 8 L36 26" stroke="#8a6238" stroke-width="2.4" stroke-linecap="round"/><path d="M32 6 Q40 2 41 10 L36 12 Z" fill="#cfd6dc" ${sw}/></g>
    <g transform="rotate(25 12 22)"><path d="M12 12 L12 30" stroke="#8a6238" stroke-width="2.4" stroke-linecap="round"/><path d="M8 10 Q4 4 12 4 L12 12 Z" fill="#cfd6dc" ${sw}/></g>
    <circle cx="24" cy="18" r="8.5" fill="#f0c9a0" ${sw}/>
    <path d="M15.5 17 Q16 6 24 6 Q32 6 32.5 17 L32.5 19 L15.5 19 Z" fill="#9a3b2e" ${sw}/>
    <path d="M15.5 19 L32.5 19" stroke="#e8e2d0" stroke-width="3"/>
    <circle cx="27.5" cy="21" r="1.2" fill="${O}"/>
  `);
}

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

// ── Autumn: the Barrow Folk ──
/** A Barrow-walker: a pale old farmer in rusty grave iron, with a spade. */
function walker(f: number): Art {
  const a = f ? 2.5 : -2.5;
  return art(`walker${f}`, 56, 72, `
    <path d="M22 52 L${20 + a} 68 M34 52 L${36 - a} 68" stroke="#4a4a42" stroke-width="6" stroke-linecap="round"/>
    <path d="M14 30 Q12 50 16 56 L40 56 Q44 50 42 30 Q36 24 28 24 Q20 24 14 30 Z" fill="#8a6a4a" ${sw}/>
    <path d="M16 34 h24 M15 42 h26 M16 50 h24" stroke="#a5582e" stroke-width="1.6" opacity="0.8"/>
    <circle cx="19" cy="37" r="1.3" fill="#c9764a"/><circle cx="37" cy="45" r="1.3" fill="#c9764a"/>
    <path d="M42 36 L52 10" stroke="#6e5a40" stroke-width="3" stroke-linecap="round"/>
    <path d="M48 6 Q56 4 55 12 L51 15 Q46 12 48 6 Z" fill="#8c8478" ${sw}/>
    <circle cx="42" cy="37" r="3.4" fill="#c9d6c4" ${sw}/>
    <circle cx="28" cy="16" r="9.5" fill="#c9d6c4" ${sw}/>
    <path d="M18 14 Q18 4 28 4 Q38 4 38 14 L38 16 L18 16 Z" fill="#7a5a3a" ${sw}/>
    <path d="M18 15 h20" stroke="#a5582e" stroke-width="2"/>
    <circle cx="24.5" cy="19" r="1.6" fill="#e8f080"/><circle cx="31.5" cy="19" r="1.6" fill="#e8f080"/>
    <path d="M24 24 Q28 22 32 24" stroke="${O}" stroke-width="1.2" fill="none"/>
  `);
}
/** A Barrow light: a warm, sickly glow on a little tail, smiling too much. */
function barrowLight(f: number): Art {
  const w = f ? 'M12 30 Q8 40 14 46 Q16 38 20 44 Q22 36 26 44 Q30 38 32 46 Q38 40 34 30' : 'M12 30 Q6 38 12 46 Q16 40 20 46 Q24 38 26 46 Q30 40 34 46 Q40 38 34 30';
  return art(`barrowLight${f}`, 46, 50, `
    <path d="${w} Z" fill="#e6f0a0" stroke="#8a9a3a" stroke-width="1.4" stroke-linejoin="round" opacity="0.85"/>
    <circle cx="23" cy="22" r="13" fill="#f4f8c0" stroke="#8a9a3a" stroke-width="1.6" opacity="0.95"/>
    <circle cx="23" cy="22" r="7" fill="#fffbe0"/>
    <ellipse cx="19" cy="20" rx="1.8" ry="2.6" fill="#4a5a1a"/><ellipse cx="27.5" cy="20" rx="1.8" ry="2.6" fill="#4a5a1a"/>
    <path d="M17 26 Q23 31 29 26" stroke="#4a5a1a" stroke-width="1.4" fill="none" stroke-linecap="round"/>
  `);
}
/** The Risen: a woodcutter from last summer, pale and mossy. */
function risen(f: number): Art {
  const w = woodcutter(f);
  const svg = w.svg.replace(/#c0392b/g, '#6f7f5a').replace(/#8e2418/g, '#56664a').replace(/#f0c9a0/g, '#c4d4b8').replace(/#2f6e8e/g, '#4a5a44').replace(/#8a5a30/g, '#7d8a72');
  return art(`risen${f}`, w.w, w.h, svg + '<circle cx="27.5" cy="16.5" r="1.6" fill="#e8f080"/>');
}
/** The Barrow Queen: tall, grey-green, a crown of dry leaves, a lantern of cold light. */
function barrowQueen(f: number): Art {
  const a = f ? 3 : -3;
  return art(`barrowQueen${f}`, 96, 128, `
    <path d="M30 44 Q16 84 ${22 + a} 124 L74 124 Q${80 - a} 84 66 44 Z" fill="#5e6a52" ${sw}/>
    <path d="M32 48 Q24 86 28 122 M64 48 Q72 86 68 122 M48 50 V122" stroke="#46503e" stroke-width="2" fill="none"/>
    <path d="M${24 + a} 124 l6 -8 l6 8 l6 -8 l6 8 l6 -8 l6 8 l6 -8 l6 8 l6 -8 l6 8" stroke="${O}" stroke-width="1.6" fill="#5e6a52"/>
    <path d="M66 58 L84 40" stroke="#4a3a2c" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M80 40 h12 v16 h-12 z" fill="#e8f4ff" ${sw}/><circle cx="86" cy="48" r="4" fill="#bfe8ff"/>
    <circle cx="48" cy="32" r="15" fill="#c4d0bc" ${sw}/>
    <path d="M33 30 Q30 54 40 62 Q48 50 56 62 Q66 54 63 30" fill="#8a9a80" ${sw}/>
    <path d="M32 20 l4 -12 l4 10 l4 -14 l4 14 l4 -10 l4 12 Z" fill="#c9883a" ${sw}/>
    <path d="M38 12 l-3 -5 M58 12 l3 -5" stroke="#a5582e" stroke-width="2" stroke-linecap="round"/>
    <path d="M41 32 q2.5 -2 5 0 M51 32 q2.5 -2 5 0" stroke="${O}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <path d="M44 40 Q48 42 52 40" stroke="${O}" stroke-width="1.4" fill="none"/>
  `);
}
/** A Risen friend: one of your own driven-off enemies, risen for the tree: pale, with a golden glow. */
function risenFriend(f: number): Art {
  const r = risen(f);
  return art(`risenf${f}`, r.w, r.h, `<ellipse cx="24" cy="36" rx="20" ry="28" fill="#fff0a0" opacity="0.35"/>` + r.svg);
}
/** Amber, dropped or carried. */
function amberItem(): Art {
  return art('amberitem', 30, 26, `<path d="M15 2 L27 10 L22 24 L8 24 L3 10 Z" fill="#f2b632" ${sw}/><path d="M15 2 L15 24 M3 10 L27 10" stroke="#c98a1a" stroke-width="1.2"/><circle cx="11" cy="9" r="2.4" fill="#fff4c0"/>`);
}
/** The barrows: grassy mounds with a stone door, waking with every piece of Amber that gets home. */
function barrows(level: number): Art {
  const mound = (x: number, w: number, h: number, open: boolean) => `
    <path d="M${x - w} 100 Q${x - w * 0.6} ${100 - h} ${x} ${100 - h} Q${x + w * 0.6} ${100 - h} ${x + w} 100 Z" fill="#7a8a52" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M${x - w * 0.6} ${100 - h * 0.6} q4 -6 8 0 M${x + w * 0.3} ${100 - h * 0.8} q4 -6 8 0" stroke="#5e6e3e" stroke-width="2" fill="none"/>
    <path d="M${x - 12} 100 L${x - 12} 80 Q${x} 70 ${x + 12} 80 L${x + 12} 100 Z" fill="${open ? '#2a2a1e' : '#9a9486'}" stroke="${O}" stroke-width="2"/>
    ${open ? `<path d="M${x - 8} 99 L${x - 8} 84 Q${x} 77 ${x + 8} 84 L${x + 8} 99 Z" fill="#e6f0a0" opacity="${0.35 + level * 0.15}"/>` : `<path d="M${x - 10} 88 h20" stroke="#7a7466" stroke-width="1.6"/>`}`;
  return art(`barrows${level}`, 320, 110, `${mound(70, 60, 50, level >= 2)}${mound(160, 80, 70, level >= 1)}${mound(255, 56, 44, level >= 3)}`);
}
/** A Wakeful, for the Deal card: a pale girl in a summer dress, with a wreath of wilted flowers. */
function wakeful(): Art {
  return art('wakeful', 60, 76, `
    <path d="M24 60 L23 72 M36 60 L37 72" stroke="#8a9a80" stroke-width="5" stroke-linecap="round"/>
    <path d="M18 34 Q12 58 16 62 L44 62 Q48 58 42 34 Q36 28 30 28 Q24 28 18 34 Z" fill="#e8e0b0" ${sw}/>
    <path d="M20 46 Q30 50 40 46" stroke="#c9b870" stroke-width="1.4" fill="none"/>
    <circle cx="30" cy="20" r="10" fill="#d4dcc8" ${sw}/>
    <path d="M20 16 Q22 6 30 6 Q38 6 40 16 Q40 26 42 32 Q36 26 36 18 Q30 14 24 18 Q24 26 18 32 Q20 26 20 16 Z" fill="#c9a860" ${sw}/>
    ${[22, 27, 33, 38].map((x, i) => `<circle cx="${x}" cy="${9 + (i % 2) * 2}" r="2.6" fill="${['#d8a0b0', '#e8d080', '#b0a0c8', '#d8a0b0'][i]}" stroke="${O}" stroke-width="0.8" opacity="0.8"/>`).join('')}
    <circle cx="26" cy="21" r="1.4" fill="#e8f080"/><circle cx="34" cy="21" r="1.4" fill="#e8f080"/>
    <path d="M26 26 Q30 28 34 26" stroke="${O}" stroke-width="1.2" fill="none" stroke-linecap="round"/>
  `);
}

/** The Forge-master: the Ironworks' hungry Voice. Leather apron, sooty cheeks, a red scarf, a hammer. */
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

/** Iron on the Guardian Tree: Marks of the Ironworks' Deals. */
function ironBand(): Art {
  const rivets = [10, 26, 42, 58, 74].map((x) => `<circle cx="${x}" cy="11" r="1.8" fill="#c8ced4"/>`).join('');
  return art('ironband', 84, 22, `<path d="M2 6 Q42 0 82 6 L82 16 Q42 22 2 16 Z" fill="#4a4f56" ${sw}/><path d="M4 8 Q42 3 80 8" stroke="#6b737a" stroke-width="1.6" fill="none"/>${rivets}`);
}
function ironTap(): Art {
  return art('irontap', 40, 44, `
    <rect x="2" y="6" width="14" height="10" rx="2" fill="#4a4f56" ${sw}/>
    <path d="M14 10 L28 10 Q32 10 32 14 L32 18" stroke="#3a3f46" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M32 22 q-1.5 3 0 4 q1.5 -1 0 -4" fill="#c8a25a"/>
    <path d="M22 28 L38 28 L36 42 L24 42 Z" fill="#8a6238" ${sw}/><path d="M23 32 h14 M23.5 37 h13" stroke="#5a3d22" stroke-width="1.4"/>
  `);
}
function ironSpikes(): Art {
  const spike = (x: number, y: number, d: number) => `<path d="M${x} ${y - 3} L${x + d * 14} ${y} L${x} ${y + 3} Z" fill="#6b737a" ${sw}/>`;
  return art('ironspikes', 130, 60, `${spike(26, 12, -1)}${spike(22, 34, -1)}${spike(28, 52, -1)}${spike(104, 14, 1)}${spike(108, 34, 1)}${spike(102, 52, 1)}`);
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

export function allArt(): Art[] {
  return [
    woodcutter(0), woodcutter(1), hound(0), hound(1), foreman(0), foreman(1), jarl(0), jarl(1),
    hedgehog(0), hedgehog(1), treeTrunk(), treeCrown(), treeCrownAutumn(), forestTree(0), forestTree(1), bush(), burrow(), digSpot(),
    bee(0), bee(1), hive(), hand(),
    thrower(0), thrower(1), helmet(0), helmet(1), wisp(0), wisp(1), hag(0), hag(1), crow(0), crow(1), fox(0), fox(1),
    pine(0), pine(1), reeds(), snowcap(), axe(), ice(), heat(), snare(), dizzy(), logItem(), camp(0), camp(1), camp(2), camp(3), face('calm'), face('worried'), face('scared'), face('happy'), face('blink'), shield(), horn(), forgeMaster(), ironBand(), ironTap(), ironSpikes(),
    walker(0), walker(1), barrowLight(0), barrowLight(1), risen(0), risen(1), barrowQueen(0), barrowQueen(1), risenFriend(0), risenFriend(1), amberItem(), barrows(0), barrows(1), barrows(2), barrows(3), wakeful(),
    { key: 'owl', w: 80, h: 90, svg: owlSvg().replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '') },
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
