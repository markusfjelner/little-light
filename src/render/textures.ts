// All art is drawn here with the 2D canvas API at boot, so the game needs no image files.
// A new chapter adds its own palette and enemy drawings.
import Phaser from 'phaser';
import type { ChapterDef } from '../data/types';

type Ctx = CanvasRenderingContext2D;

function make(scene: Phaser.Scene, key: string, w: number, h: number, draw: (c: Ctx, w: number, h: number) => void) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const tex = scene.textures.createCanvas(key, w, h)!;
  const c = tex.getContext();
  draw(c, w, h);
  tex.refresh();
}

function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

const circle = (c: Ctx, x: number, y: number, r: number, fill: string) => {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill();
};
const ellipse = (c: Ctx, x: number, y: number, rx: number, ry: number, fill: string, rot = 0) => {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fillStyle = fill; c.fill();
};
const radial = (c: Ctx, x: number, y: number, r: number, stops: [number, string][]) => {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
};

export function makeGround(scene: Phaser.Scene, ch: ChapterDef) {
  const W = 720, H = 1280, pal = ch.palette;
  make(scene, 'ground', W, H, (c) => {
    const r = seeded(7);
    c.fillStyle = pal.ground; c.fillRect(0, 0, W, H);
    // soft mottling
    for (let i = 0; i < 260; i++) {
      const x = r() * W, y = r() * H, rr = 30 + r() * 120;
      c.fillStyle = radial(c, x, y, rr, [[0, r() < 0.5 ? pal.ground2 + '55' : '#00000033'], [1, '#00000000']]);
      c.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    }
    // clearing around the tree
    c.fillStyle = radial(c, W / 2, H / 2, 360, [[0, '#6b5a3655'], [0.5, '#4a4a2a22'], [1, '#00000000']]);
    c.fillRect(0, 0, W, H);
    // moss and grass tufts
    for (let i = 0; i < 1400; i++) {
      const x = r() * W, y = r() * H;
      c.strokeStyle = `rgba(${90 + r() * 60},${110 + r() * 60},${50 + r() * 30},${0.15 + r() * 0.25})`;
      c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 6, y - 4 - r() * 6); c.stroke();
    }
    // fallen leaves
    for (let i = 0; i < 520; i++) {
      const x = r() * W, y = r() * H;
      c.save(); c.translate(x, y); c.rotate(r() * Math.PI * 2);
      c.globalAlpha = 0.35 + r() * 0.5;
      ellipse(c, 0, 0, 4 + r() * 4, 2 + r() * 2, pal.leaf[Math.floor(r() * pal.leaf.length)]);
      c.restore();
    }
    // stones
    for (let i = 0; i < 40; i++) {
      const x = r() * W, y = r() * H, s = 4 + r() * 10;
      ellipse(c, x + 2, y + 3, s, s * 0.7, '#00000040');
      ellipse(c, x, y, s, s * 0.7, '#6d6a60');
      ellipse(c, x - s * 0.25, y - s * 0.25, s * 0.5, s * 0.3, '#8f8b7e');
    }
    // dark forest edge with tree crowns
    const edge = c.createRadialGradient(W / 2, H / 2, 470, W / 2, H / 2, 860);
    edge.addColorStop(0, '#00000000'); edge.addColorStop(1, pal.edge + 'ee');
    c.fillStyle = edge; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) {
      const side = r() * 4; let x: number, y: number;
      if (side < 1) { x = r() * W; y = -20 + r() * 50; } else if (side < 2) { x = r() * W; y = H + 20 - r() * 50; }
      else if (side < 3) { x = -20 + r() * 40; y = r() * H; } else { x = W + 20 - r() * 40; y = r() * H; }
      const s = 40 + r() * 50;
      ellipse(c, x + 12, y + 16, s, s * 0.9, '#00000066');
      for (let k = 0; k < 5; k++) circle(c, x + (r() - 0.5) * s * 0.7, y + (r() - 0.5) * s * 0.7, s * (0.45 + r() * 0.25), k % 2 ? '#1c2a18' : '#243520');
      circle(c, x - s * 0.2, y - s * 0.2, s * 0.25, '#4a3a1a55');
    }
  });
}

export function makeTextures(scene: Phaser.Scene) {
  // Light and particles
  make(scene, 'glow', 256, 256, (c, w) => {
    c.fillStyle = radial(c, w / 2, w / 2, w / 2, [[0, '#ffffffff'], [0.25, '#ffffffaa'], [0.6, '#ffffff33'], [1, '#ffffff00']]);
    c.fillRect(0, 0, w, w);
  });
  make(scene, 'shadow', 64, 64, (c, w) => {
    c.fillStyle = radial(c, w / 2, w / 2, w / 2, [[0, '#000000aa'], [0.6, '#00000055'], [1, '#00000000']]);
    c.fillRect(0, 0, w, w);
  });
  make(scene, 'spark', 16, 16, (c) => { c.fillStyle = radial(c, 8, 8, 8, [[0, '#ffffff'], [0.4, '#ffffffaa'], [1, '#ffffff00']]); c.fillRect(0, 0, 16, 16); });
  make(scene, 'dot', 12, 12, (c) => circle(c, 6, 6, 5, '#ffffff'));
  make(scene, 'leaf', 16, 10, (c) => { ellipse(c, 8, 5, 7, 3.5, '#ffffff'); c.strokeStyle = '#00000044'; c.beginPath(); c.moveTo(2, 5); c.lineTo(14, 5); c.stroke(); });
  make(scene, 'ring', 512, 512, (c, w) => {
    const R = w / 2 - 8;
    c.lineWidth = 10; c.strokeStyle = '#ffffff33'; c.beginPath(); c.arc(w / 2, w / 2, R - 4, 0, Math.PI * 2); c.stroke();
    c.lineWidth = 4; c.strokeStyle = '#ffffffee'; c.beginPath(); c.arc(w / 2, w / 2, R, 0, Math.PI * 2); c.stroke();
    c.lineWidth = 2; c.strokeStyle = '#ffffff66'; c.beginPath(); c.arc(w / 2, w / 2, R - 14, 0, Math.PI * 2); c.stroke();
  });
  make(scene, 'runes', 512, 512, (c, w) => {
    const R = w / 2 - 30;
    c.strokeStyle = '#ffffffcc'; c.lineWidth = 3;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      c.save(); c.translate(w / 2 + Math.cos(a) * R, w / 2 + Math.sin(a) * R); c.rotate(a + Math.PI / 2);
      c.beginPath();
      const k = i % 4;
      if (k === 0) { c.moveTo(0, -8); c.lineTo(0, 8); c.moveTo(0, -2); c.lineTo(6, -8); }
      else if (k === 1) { c.moveTo(-5, 8); c.lineTo(0, -8); c.lineTo(5, 8); }
      else if (k === 2) { c.moveTo(0, -8); c.lineTo(0, 8); c.moveTo(0, -8); c.lineTo(6, -3); c.lineTo(0, 2); }
      else { c.arc(0, 0, 3, 0, Math.PI * 2); }
      c.stroke(); c.restore();
    }
  });
  make(scene, 'disk', 256, 256, (c, w) => {
    c.fillStyle = radial(c, w / 2, w / 2, w / 2, [[0, '#ffffff40'], [0.85, '#ffffff22'], [0.97, '#ffffff55'], [1, '#ffffff00']]);
    c.fillRect(0, 0, w, w);
  });
  make(scene, 'mark', 32, 32, (c) => {
    c.strokeStyle = '#d9b8ff'; c.lineWidth = 3;
    c.beginPath(); c.arc(16, 16, 12, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(16, 2); c.lineTo(16, 9); c.moveTo(16, 23); c.lineTo(16, 30); c.moveTo(2, 16); c.lineTo(9, 16); c.moveTo(23, 16); c.lineTo(30, 16); c.stroke();
  });
  make(scene, 'digspot', 128, 128, (c, w) => {
    c.fillStyle = radial(c, 64, 64, 64, [[0, '#ffe7a0aa'], [0.5, '#ffcf5a33'], [1, '#ffcf5a00']]);
    c.fillRect(0, 0, w, w);
    c.strokeStyle = '#fff1c4'; c.lineWidth = 3;
    c.beginPath(); c.arc(64, 64, 26, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(64, 44); c.lineTo(64, 84); c.moveTo(48, 54); c.lineTo(80, 74); c.moveTo(80, 54); c.lineTo(48, 74); c.stroke();
  });

  // Frost layers: transparent centre, ice at the edges. Half resolution, scaled 2x.
  const frost = (key: string, hole: number, seed: number) => make(scene, key, 360, 640, (c, w, h) => {
    const r = seeded(seed);
    c.fillStyle = '#dff4ff'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) {
      const x = r() * w, y = r() * h;
      c.strokeStyle = `rgba(255,255,255,${0.3 + r() * 0.5})`; c.lineWidth = 0.8 + r();
      c.beginPath(); c.moveTo(x, y);
      const a = r() * Math.PI * 2, l = 4 + r() * 18;
      c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
    }
    c.globalCompositeOperation = 'destination-out';
    c.fillStyle = radial(c, w / 2, h / 2, hole, [[0, '#000f'], [0.7, '#000f'], [1, '#0000']]);
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'source-over';
  });
  frost('frost1', 380, 3);
  frost('frost2', 290, 5);
  frost('frost3', 200, 9);

  makeCreatures(scene);
  makeBuildings(scene);
  makeTree(scene);
}

function makeTree(scene: Phaser.Scene) {
  make(scene, 'tree', 320, 320, (c, w) => {
    const r = seeded(11), cx = w / 2, cy = w / 2;
    ellipse(c, cx + 14, cy + 20, 140, 128, '#00000066');
    // roots: tapered, curving, lit from the top left
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + r() * 0.4, len = 118 + r() * 34, bend = (r() - 0.5) * 0.7, w0 = 13 + r() * 5;
      const pts: [number, number, number][] = [];
      for (let k = 0; k <= 12; k++) {
        const f = k / 12, aa = a + bend * f * f;
        pts.push([cx + Math.cos(aa) * len * f, cy + Math.sin(aa) * len * f, w0 * (1 - f * 0.92)]);
      }
      for (const [col, off] of [['#2a1a0e', 2], ['#5a3a20', 0], ['#7a5232', -1.5]] as [string, number][]) {
        c.beginPath();
        pts.forEach(([x, y, w], k) => { const nx = -Math.sin(a), ny = Math.cos(a); const px = x + nx * (w * (col === '#7a5232' ? 0.35 : 1)) + off, py = y + ny * w * (col === '#7a5232' ? 0.35 : 1) + off; k ? c.lineTo(px, py) : c.moveTo(px, py); });
        for (let k = pts.length - 1; k >= 0; k--) { const [x, y, w] = pts[k]; const nx = -Math.sin(a), ny = Math.cos(a); c.lineTo(x - nx * w * (col === '#7a5232' ? 0.1 : 1) + off, y - ny * w * (col === '#7a5232' ? 0.1 : 1) + off); }
        c.closePath(); c.fillStyle = col; c.fill();
      }
    }
    // crown: leaf clusters, each shaded from a dark rim to a lit centre (light from the top left)
    const cluster = (x: number, y: number, R: number, dark: string, mid: string, lit: string) => {
      circle(c, x + R * 0.12, y + R * 0.16, R, '#00000033');
      const g = c.createRadialGradient(x - R * 0.35, y - R * 0.35, R * 0.1, x, y, R);
      g.addColorStop(0, lit); g.addColorStop(0.55, mid); g.addColorStop(1, dark);
      circle(c, x, y, R, g as unknown as string);
    };
    circle(c, cx, cy, 112, '#3e170b');
    const tones: [string, string, string][] = [
      ['#4a1a0c', '#8a3214', '#b8501c'],
      ['#5a210e', '#a5421a', '#d06a24'],
      ['#6b2a10', '#bf5a20', '#e8913a'],
      ['#7a3512', '#d07428', '#f3b04e'],
    ];
    tones.forEach(([d, m, l], k) => {
      const n = 16 - k * 3, R = 104 - k * 20;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + r() * 0.5, dd = R * (0.55 + r() * 0.35);
        cluster(cx + Math.cos(a) * dd * 0.8 - k * 4, cy + Math.sin(a) * dd * 0.8 - k * 4, 30 - k * 3 + r() * 8, d, m, l);
      }
    });
    cluster(cx - 14, cy - 14, 30, '#8a3e14', '#e08a30', '#ffd27a');
    // individual leaves for texture
    for (let i = 0; i < 70; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 108;
      c.globalAlpha = 0.3 + r() * 0.4;
      ellipse(c, cx + Math.cos(a) * d, cy + Math.sin(a) * d, 4.5, 2.5, ['#ffd27a', '#f39a3a', '#c8501c', '#7a2c12'][Math.floor(r() * 4)], r() * 3);
    }
    c.globalAlpha = 1;
  });
}

function makeCreatures(scene: Phaser.Scene) {
  const S = 2; // drawn at 2x, displayed at 0.5 scale
  // Woodcutter: plaid shirt, knit cap, axe. Faces +x.
  make(scene, 'woodcutter', 80, 80, (c) => {
    c.scale(S, S);
    c.save(); c.translate(26, 26); c.rotate(-0.4);
    c.fillStyle = '#7a5530'; c.fillRect(0, -1.5, 15, 3); // handle
    c.beginPath(); c.moveTo(12, -2); c.lineTo(18, -8); c.lineTo(19, 2); c.closePath(); c.fillStyle = '#c9ced4'; c.fill();
    c.restore();
    ellipse(c, 19, 20, 9, 13, '#9b2c26');
    c.strokeStyle = '#5e1614'; c.lineWidth = 1.2;
    for (let i = -10; i <= 10; i += 4) { c.beginPath(); c.moveTo(12, 20 + i); c.lineTo(27, 20 + i); c.stroke(); }
    c.beginPath(); c.moveTo(19, 7); c.lineTo(19, 33); c.stroke();
    circle(c, 22, 20, 6.5, '#e2b48d');
    ellipse(c, 21, 20, 6, 6.3, '#2f5a4a');
    circle(c, 16, 20, 2.2, '#d8d1c0');
  });
  make(scene, 'hound', 64, 48, (c) => {
    c.scale(S, S);
    c.strokeStyle = '#5b4a3c'; c.lineWidth = 2.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(6, 12); c.quadraticCurveTo(2, 6, 1, 10); c.stroke();
    ellipse(c, 14, 12, 9, 5.5, '#6e5a48');
    ellipse(c, 13, 11, 6, 3, '#86705a');
    circle(c, 24, 12, 4.6, '#6e5a48');
    ellipse(c, 28, 12, 2.6, 2, '#4a3a2e');
    c.fillStyle = '#3e3026';
    c.beginPath(); c.moveTo(22, 8); c.lineTo(19, 4); c.lineTo(24, 7); c.fill();
    c.beginPath(); c.moveTo(22, 16); c.lineTo(19, 20); c.lineTo(24, 17); c.fill();
    circle(c, 29.5, 12, 1, '#111');
  });
  make(scene, 'foreman', 104, 104, (c) => {
    c.scale(S, S);
    c.fillStyle = '#6b4a2a'; c.fillRect(30, 24, 18, 4);
    c.fillStyle = '#8b8f96'; c.fillRect(42, 18, 8, 16);
    ellipse(c, 24, 26, 13, 19, '#4b5058');
    ellipse(c, 24, 26, 11, 17, '#6a7079');
    for (const [x, y] of [[16, 14], [16, 38], [32, 14], [32, 38]]) circle(c, x, y, 1.6, '#c2c6cc');
    circle(c, 27, 26, 9, '#7c838c');
    ellipse(c, 27, 26, 9, 2.2, '#9aa1aa');
    circle(c, 31, 26, 2, '#2a2d31');
  });
  make(scene, 'ironJarl', 180, 180, (c) => {
    c.scale(S, S);
    // cloak
    c.beginPath(); c.arc(40, 45, 30, Math.PI * 0.5, Math.PI * 1.5); c.fillStyle = '#6e1a16'; c.fill();
    // axe
    c.fillStyle = '#5b3d22'; c.fillRect(48, 20, 30, 5);
    c.beginPath(); c.moveTo(68, 18); c.quadraticCurveTo(86, 6, 84, 22); c.lineTo(70, 26); c.closePath(); c.fillStyle = '#b9bec6'; c.fill();
    ellipse(c, 44, 45, 20, 31, '#2c2f35');
    ellipse(c, 44, 24, 11, 9, '#4a4f58'); ellipse(c, 44, 66, 11, 9, '#4a4f58');
    for (let i = 0; i < 6; i++) circle(c, 36 + (i % 3) * 7, 36 + Math.floor(i / 3) * 18, 1.8, '#9aa1aa');
    circle(c, 50, 45, 13, '#3a3e46');
    // horns
    c.fillStyle = '#e6dcc4';
    c.beginPath(); c.moveTo(46, 34); c.quadraticCurveTo(40, 20, 52, 18); c.quadraticCurveTo(46, 26, 52, 34); c.fill();
    c.beginPath(); c.moveTo(46, 56); c.quadraticCurveTo(40, 70, 52, 72); c.quadraticCurveTo(46, 64, 52, 56); c.fill();
    circle(c, 58, 41, 2.2, '#ff3a2a'); circle(c, 58, 49, 2.2, '#ff3a2a');
  });
  make(scene, 'hedgehog', 64, 56, (c) => {
    c.scale(S, S);
    c.fillStyle = '#4a3220';
    for (let i = 0; i < 26; i++) {
      const ang = Math.PI * 0.3 + (i / 25) * Math.PI * 1.4; // the back half (the face points to +x)
      const x = 14 + Math.cos(ang) * 9, y = 14 + Math.sin(ang) * 8;
      c.beginPath(); c.moveTo(14 + Math.cos(ang - 0.2) * 6, 14 + Math.sin(ang - 0.2) * 6);
      c.lineTo(x + Math.cos(ang) * 4, y + Math.sin(ang) * 4); c.lineTo(14 + Math.cos(ang + 0.2) * 6, 14 + Math.sin(ang + 0.2) * 6); c.fill();
    }
    ellipse(c, 14, 14, 10, 8.5, '#6b4a2e');
    c.strokeStyle = '#3a2616'; c.lineWidth = 0.8;
    for (let i = 0; i < 14; i++) { const a = Math.PI * 0.45 + (i / 13) * Math.PI * 1.1; c.beginPath(); c.moveTo(14, 14); c.lineTo(14 + Math.cos(a) * 9, 14 + Math.sin(a) * 8); c.stroke(); }
    ellipse(c, 23, 14, 6, 5, '#d9b68c');
    circle(c, 28.5, 14, 1.6, '#1a1a1a');
    circle(c, 24, 11.5, 1, '#1a1a1a'); circle(c, 24, 16.5, 1, '#1a1a1a');
  });
  make(scene, 'badger', 80, 64, (c) => {
    c.scale(S, S);
    ellipse(c, 16, 16, 13, 10, '#5d5a57');
    ellipse(c, 15, 16, 10, 7, '#77736f');
    ellipse(c, 30, 16, 7, 6, '#f1ede6');
    c.fillStyle = '#1e1d1c';
    c.beginPath(); c.ellipse(31, 12.8, 6, 1.8, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(31, 19.2, 6, 1.8, 0, 0, Math.PI * 2); c.fill();
    circle(c, 36.5, 16, 1.6, '#111');
    circle(c, 26, 10, 2, '#2a2928'); circle(c, 26, 22, 2, '#2a2928');
  });
  make(scene, 'owl', 72, 72, (c) => {
    c.scale(S, S);
    ellipse(c, 14, 18, 7, 15, '#7a5a3a', -0.25);
    ellipse(c, 22, 18, 7, 15, '#7a5a3a', 0.25);
    circle(c, 18, 18, 10, '#a67c52');
    circle(c, 18, 18, 7.5, '#e9d7b8');
    circle(c, 21, 14.5, 3, '#ffcf3a'); circle(c, 21, 21.5, 3, '#ffcf3a');
    circle(c, 21.6, 14.5, 1.5, '#111'); circle(c, 21.6, 21.5, 1.5, '#111');
    c.fillStyle = '#5a3c1e'; c.beginPath(); c.moveTo(24, 17); c.lineTo(27, 18); c.lineTo(24, 19); c.fill();
  });
}

function makeBuildings(scene: Phaser.Scene) {
  make(scene, 'b_burrow', 96, 96, (c) => {
    ellipse(c, 52, 56, 38, 30, '#00000055');
    ellipse(c, 48, 50, 38, 30, '#5a4026'); ellipse(c, 46, 46, 30, 22, '#6f5232');
    ellipse(c, 50, 54, 14, 10, '#1b120a');
    for (let i = 0; i < 12; i++) circle(c, 22 + i * 5, 30 + Math.sin(i) * 6, 3, '#3f6a2c');
  });
  make(scene, 'b_sett', 96, 96, (c) => {
    ellipse(c, 52, 56, 42, 32, '#00000055');
    ellipse(c, 48, 50, 42, 32, '#4c4a3e'); ellipse(c, 46, 44, 32, 22, '#636052');
    ellipse(c, 36, 56, 10, 8, '#141310'); ellipse(c, 62, 56, 10, 8, '#141310');
    for (const [x, y, s] of [[20, 34, 6], [70, 30, 8], [48, 26, 5]]) { ellipse(c, x, y, s, s * 0.7, '#8b877a'); }
  });
  make(scene, 'b_bakery', 96, 96, (c) => {
    ellipse(c, 54, 58, 36, 30, '#00000055');
    c.fillStyle = '#b1764a'; c.fillRect(18, 24, 60, 50);
    c.fillStyle = '#7d2d1d';
    c.beginPath(); c.moveTo(12, 30); c.lineTo(48, 12); c.lineTo(84, 30); c.lineTo(84, 52); c.lineTo(48, 36); c.lineTo(12, 52); c.closePath(); c.fill();
    c.fillStyle = '#9c3b26'; c.beginPath(); c.moveTo(12, 52); c.lineTo(48, 36); c.lineTo(84, 52); c.lineTo(84, 74); c.lineTo(12, 74); c.closePath(); c.fill();
    c.fillStyle = '#5a5248'; c.fillRect(62, 14, 10, 14);
    c.fillStyle = radial(c, 67, 14, 14, [[0, '#ffd27aee'], [1, '#ffd27a00']]); c.fillRect(50, 0, 34, 30);
  });
  make(scene, 'b_shrine', 96, 96, (c) => {
    ellipse(c, 52, 60, 30, 22, '#00000055');
    ellipse(c, 48, 56, 30, 22, '#77746a'); ellipse(c, 48, 52, 22, 16, '#97938a');
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; circle(c, 48 + Math.cos(a) * 24, 54 + Math.sin(a) * 17, 4, '#6a675e'); }
    c.fillStyle = radial(c, 48, 48, 26, [[0, '#fff3c4'], [0.3, '#ffb347dd'], [1, '#ff6a0000']]); c.fillRect(10, 10, 76, 76);
  });
  make(scene, 'b_nest', 96, 96, (c) => {
    ellipse(c, 52, 58, 34, 28, '#00000055');
    circle(c, 48, 50, 30, '#5b3f26'); circle(c, 48, 50, 24, '#6f4e30');
    c.strokeStyle = '#4a321d'; c.lineWidth = 1;
    for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(48, 50, 4 + i * 3, 0, Math.PI * 2); c.stroke(); }
    ellipse(c, 48, 50, 16, 12, '#2e1f12');
    circle(c, 44, 48, 4, '#e8dcc6'); circle(c, 52, 52, 4, '#e8dcc6');
  });
}
