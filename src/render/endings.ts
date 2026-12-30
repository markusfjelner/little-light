// The last pictures: one painting for each Ending, put together from the same drawings as the game.
import { artBody } from './art';
import type { EndingId } from '../data/types';

const W = 390, H = 844;
const put = (key: string, x: number, y: number, s: number, extra = '') => `<g transform="translate(${x} ${y}) scale(${s})" ${extra}>${artBody(key)}</g>`;
const rnd = (seed: number) => { let a = seed; return () => ((a = (a * 16807) % 2147483647) - 1) / 2147483646; };
const hill = (y: number, h: number, c: string) => `<path d="M-10 ${y + h * 0.4} Q90 ${y - h * 0.5} 200 ${y} T400 ${y - h * 0.2} V${H + 10} H-10 Z" fill="${c}"/>`;
const wrap = (defs: string, body: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><defs>${defs}</defs>${body}</svg>`;
const grad = (id: string, stops: [number, string][]) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const radial = (id: string, stops: [number, string, number][]) => `<radialGradient id="${id}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;

function spring() {
  const r = rnd(7);
  let snow = '', grass = '', buds = '', tracks = '';
  for (let i = 0; i < 16; i++) snow += `<ellipse cx="${r() * W}" cy="${470 + r() * 330}" rx="${24 + r() * 52}" ry="${7 + r() * 12}" fill="#fbfbf4" opacity="${0.6 + r() * 0.35}"/>`;
  for (let i = 0; i < 60; i++) { const x = r() * W, y = 470 + r() * 340; grass += `<path d="M${x} ${y} l-2 -7 M${x} ${y} l2 -8" stroke="#8aa85a" stroke-width="1.5" stroke-linecap="round"/>`; }
  for (let i = 0; i < 9; i++) { const x = 40 + r() * 310, y = 560 + r() * 220; grass += `<path d="M${x} ${y} v-9" stroke="#7a9a4e" stroke-width="1.6"/><path d="M${x - 3.5} ${y - 9} q3.5 -9 7 0 q-3.5 3 -7 0 z" fill="#ffffff" stroke="#3a2a1e" stroke-width=".7"/>`; }
  for (let i = 0; i < 34; i++) buds += `<circle cx="${42 + r() * 190}" cy="${236 + r() * 135}" r="${2 + r() * 2.4}" fill="#b4d676" stroke="#4e6a34" stroke-width=".7"/>`;
  for (let i = 0; i < 11; i++) tracks += `<path d="M${206 + i * 9} ${560 - i * 7.4} l3 -3 m-3 3 l4 0" stroke="#9a8a7a" stroke-width="1.2" opacity="${0.9 - i * 0.05}"/>`;
  return wrap(grad('sky', [[0, '#7fa8cc'], [0.32, '#f4c9a8'], [0.55, '#ffe6b0']]) + radial('sun', [[0, '#fffbe6', 1], [0.35, '#ffe9a0', 0.9], [1, '#ffd070', 0]]), `
    <rect width="${W}" height="${H}" fill="url(#sky)"/>
    <g class="risen"><circle cx="286" cy="430" r="190" fill="url(#sun)"/><circle cx="286" cy="430" r="40" fill="#fff6cf"/></g>
    ${hill(440, 46, '#b9c4b8')}${hill(478, 40, '#d6dcc4')}
    ${put('house1', 316, 440, 0.55)}${put('house1', 344, 446, 0.5)}${put('house1', 290, 446, 0.45)}
    ${hill(520, 34, '#cfd8a6')}${snow}${grass}
    ${put('trunk', 28, 338, 1.0)}${put('crown_winter', -14, 186, 1.02)}${buds}
    ${put('face_happy', 100, 446, 1.05)}
    ${tracks}
    <g class="walk">${put('mother0', 310, 424, 0.82)}${put('owl_back', 288, 460, 0.36)}</g>
    <g class="risinglight"><circle cx="214" cy="150" r="46" fill="url(#sun)" opacity=".8"/><circle cx="214" cy="150" r="8" fill="#fffdf0"/></g>
    ${put('hedgehog0', 206, 690, 1.3)}${put('hedgehog1', 262, 716, 1.05)}${put('tova0', 118, 640, 1.35)}`);
}

function summer() {
  const r = rnd(11);
  let cracks = '', ash = '';
  for (let i = 0; i < 26; i++) { const x = r() * W, y = 520 + r() * 300, d = 10 + r() * 26; cracks += `<path d="M${x} ${y} l${d} ${r() * 8 - 4} l${d * 0.5} ${6 + r() * 6} M${x + d} ${y} l${d * 0.4} ${-6 - r() * 5}" stroke="#c49a4e" stroke-width="1.5" fill="none" opacity=".7"/>`; }
  for (let i = 0; i < 46; i++) { const a = r() * 6.28, d = 0.86 + r() * 0.26; ash += `<ellipse cx="${195 + Math.cos(a) * 116 * d}" cy="${604 + Math.sin(a) * 44 * d}" rx="${4 + r() * 9}" ry="${2 + r() * 3}" fill="#8e8478" opacity=".6"/>`; }
  return wrap(grad('sky', [[0, '#fff3c0'], [0.4, '#ffe9a6'], [0.6, '#fff8dc']]) + radial('sun', [[0, '#ffffff', 1], [0.4, '#fff6c8', 0.95], [1, '#ffe890', 0]]), `
    <rect width="${W}" height="${H}" fill="url(#sky)"/>
    <g class="blaze"><circle cx="195" cy="170" r="260" fill="url(#sun)"/><circle cx="195" cy="170" r="62" fill="#ffffff"/></g>
    ${hill(470, 40, '#ecd490')}
    <g stroke="#7a5a34" stroke-width="3" fill="none"><path d="M306 470 L322 372 L338 470 M312 440 h20"/><ellipse cx="322" cy="362" rx="22" ry="26" fill="#fffbe8" stroke-width="5"/></g>
    ${put('house0', 30, 440, 0.6)}${put('house0', 66, 448, 0.55)}${put('house0', 104, 444, 0.5)}
    ${hill(510, 30, '#e8c878')}${cracks}
    <ellipse cx="195" cy="604" rx="128" ry="50" fill="#b9ac98" opacity=".55"/><ellipse cx="195" cy="604" rx="92" ry="34" fill="#d8cdb8" opacity=".9"/>${ash}
    <path d="M160 600 Q178 588 196 600 T236 604 L234 614 Q214 616 194 610 T160 611 Z" fill="#ffc83a" stroke="#3a2a1e" stroke-width="1.6"/><path d="M230 606 l12 12 l-8 3 l-9 -9 z" fill="#ffc83a" stroke="#3a2a1e" stroke-width="1.4"/>
    ${put('forgemaster', 262, 610, 1.15)}${put('tova0', 70, 640, 1.25)}`);
}

function winter() {
  const r = rnd(5);
  let stars = '', flakes = '';
  for (let i = 0; i < 70; i++) stars += `<circle cx="${r() * W}" cy="${r() * 420}" r="${0.5 + r() * 1.3}" fill="#fff" opacity="${0.4 + r() * 0.6}"/>`;
  for (let i = 0; i < 90; i++) { const x = r() * W, y = r() * H, s = 1.5 + r() * 3.2; flakes += `<path d="M${x - s} ${y} h${2 * s} M${x} ${y - s} v${2 * s} M${x - s * 0.7} ${y - s * 0.7} l${s * 1.4} ${s * 1.4} M${x + s * 0.7} ${y - s * 0.7} l${-s * 1.4} ${s * 1.4}" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity="${0.5 + r() * 0.5}"/>`; }
  return wrap(grad('sky', [[0, '#0e1a36'], [0.35, '#27406e'], [0.56, '#5a7ca6']]) + radial('pale', [[0, '#ffffff', 1], [0.3, '#d6ecff', 0.8], [1, '#a8ccf0', 0]]) + grad('aur', [[0, '#8ff0d8'], [1, '#5a8cd0']]), `
    <rect width="${W}" height="${H}" fill="url(#sky)"/>${stars}
    <path d="M-20 210 Q80 120 190 190 T410 130 L410 200 Q300 260 190 250 T-20 290 Z" fill="url(#aur)" opacity=".22"/>
    ${hill(450, 46, '#8fa9c8')}
    ${put('house0', 300, 432, 0.6)}${put('house0', 334, 440, 0.52)}${put('house0', 268, 440, 0.46)}
    ${hill(496, 34, '#c6d6e8')}${hill(600, 30, '#e2ebf4')}
    <path d="M118 640 Q136 600 134 556 L232 556 Q232 604 252 640 Q216 654 184 648 Q150 656 118 640 Z" fill="#6f5a48" stroke="#3a2a1e" stroke-width="2"/>
    <ellipse cx="183" cy="556" rx="49" ry="15" fill="#c8a880" stroke="#3a2a1e" stroke-width="2"/><ellipse cx="183" cy="556" rx="34" ry="10" fill="none" stroke="#a07e58" stroke-width="1.4"/><ellipse cx="183" cy="556" rx="19" ry="5.500" fill="none" stroke="#a07e58" stroke-width="1.400"/>
    ${put('owl_back', 146, 476, 0.95)}
    <circle cx="300" cy="566" r="70" fill="url(#pale)"/><circle cx="300" cy="566" r="13" fill="#f6fbff"/>
    <circle cx="62" cy="556" r="56" fill="url(#pale)" opacity=".8"/>${put('voice', 40, 530, 0.55)}
    ${flakes}`);
}

export const endingSvg = (id: EndingId) => (id === 'spring' ? spring() : id === 'summer' ? summer() : winter());
