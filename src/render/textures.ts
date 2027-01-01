// Textures: the SVG art is rasterised once at boot; the ground and a few soft shapes are
// painted with the canvas API.
import Phaser from 'phaser';
import { allArt, toSvg } from './art';

const RES = 2; // art is rasterised at 2x and drawn at 0.5 scale, so it stays crisp

export function loadArt(scene: Phaser.Scene): Promise<void> {
  return Promise.all(allArt().map((a) => new Promise<void>((resolve) => {
    const img = new Image();
    img.onload = () => { if (!scene.textures.exists(a.key)) scene.textures.addImage(a.key, img); resolve(); };
    img.onerror = () => { console.warn('art failed', a.key); resolve(); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(toSvg(a, RES));
  }))).then(() => undefined);
}
export const ART_SCALE = 1 / RES;

function make(scene: Phaser.Scene, key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const t = scene.textures.createCanvas(key, w, h)!;
  draw(t.getContext());
  t.refresh();
}
function seeded(seed: number) { let s = seed; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }

/** The Frostmarsh: snow, black ice, frozen channels and reeds. */
export function makeMarsh(scene: Phaser.Scene, channels: [number, number][][], persp: number) {
  make(scene, 'ground_frostmarsh', 720, 1280, (c) => {
    const r = seeded(9), W = 720, H = 1280;
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#dfe8ee'); g.addColorStop(0.5, '#eef3f6'); g.addColorStop(1, '#e2eaef');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 80; i++) {
      const x = r() * W, y = r() * H, rx = 40 + r() * 120;
      c.fillStyle = r() < 0.5 ? 'rgba(190,210,222,0.35)' : 'rgba(255,255,255,0.5)';
      c.beginPath(); c.ellipse(x, y, rx, rx * 0.5, 0, 0, Math.PI * 2); c.fill();
    }
    // black ice ponds
    for (let i = 0; i < 9; i++) {
      const x = r() * W, y = 200 + r() * (H - 300), rx = 40 + r() * 70;
      c.fillStyle = 'rgba(70,100,120,0.55)'; c.beginPath(); c.ellipse(x, y, rx, rx * 0.45, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 2; c.beginPath(); c.ellipse(x - rx * 0.2, y - 4, rx * 0.5, rx * 0.12, 0, 0, Math.PI); c.stroke();
    }
    // frozen channels: where the enemies slide in fast
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const ch of channels) {
      for (const [w, col] of [[64, 'rgba(60,90,110,0.55)'], [46, 'rgba(150,200,225,0.9)'], [10, 'rgba(255,255,255,0.8)']] as [number, string][]) {
        c.strokeStyle = col; c.lineWidth = w;
        c.beginPath(); ch.forEach(([x, y], i) => (i ? c.lineTo(x, y * persp) : c.moveTo(x, y * persp))); c.stroke();
      }
    }
    // the dry clearing where the seed was planted
    c.fillStyle = 'rgba(214,200,170,0.6)'; c.beginPath(); c.ellipse(360, 700, 200, 130, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(160,170,120,0.5)'; c.beginPath(); c.ellipse(360, 704, 130, 84, 0, 0, Math.PI * 2); c.fill();
    for (let i = 0; i < 500; i++) {
      const x = r() * W, y = r() * H;
      c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.arc(x, y, 1 + r() * 1.5, 0, Math.PI * 2); c.fill();
    }
    for (let i = 0; i < 300; i++) {
      const x = r() * W, y = r() * H;
      c.strokeStyle = `rgba(${120 + r() * 30},${110 + r() * 30},${70},0.5)`; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - 2, y - 6 - r() * 5); c.moveTo(x, y); c.lineTo(x + 2, y - 6 - r() * 5); c.stroke();
    }
  });
}

export function makeTextures(scene: Phaser.Scene) {
  // Fog at the edges of the map (the Frostmarsh).
  make(scene, 'fog', 360, 640, (c) => {
    const g = c.createRadialGradient(180, 330, 120, 180, 330, 420);
    g.addColorStop(0, 'rgba(236,243,248,0)'); g.addColorStop(0.4, 'rgba(236,243,248,0.7)'); g.addColorStop(1, 'rgba(236,243,248,1)');
    c.fillStyle = g; c.fillRect(0, 0, 360, 640);
  });
  make(scene, 'shadow', 64, 32, (c) => {
    c.save(); c.scale(1, 0.5);
    const g = c.createRadialGradient(32, 32, 2, 32, 32, 31);
    g.addColorStop(0, 'rgba(40,36,24,0.5)'); g.addColorStop(0.65, 'rgba(40,36,24,0.3)'); g.addColorStop(1, 'rgba(40,36,24,0)');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64); c.restore();
  });
  make(scene, 'beam', 64, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, 'rgba(255,250,215,0)'); g.addColorStop(0.6, 'rgba(255,240,170,0.6)'); g.addColorStop(1, 'rgba(255,250,220,0.95)');
    c.fillStyle = g; c.beginPath(); c.moveTo(20, 0); c.lineTo(44, 0); c.lineTo(60, 256); c.lineTo(4, 256); c.closePath(); c.fill();
  });
  // Meadow seen at an angle: lighter clearing around the tree, grass, flowers, stones.
  make(scene, 'ground_grove', 720, 1280, (c) => {
    const r = seeded(5), W = 720, H = 1280;
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#9fb57a'); g.addColorStop(0.5, '#b4c788'); g.addColorStop(1, '#a6bb7e');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) {
      const x = r() * W, y = r() * H, rx = 40 + r() * 110;
      c.fillStyle = r() < 0.5 ? 'rgba(140,165,100,0.35)' : 'rgba(200,210,150,0.3)';
      c.beginPath(); c.ellipse(x, y, rx, rx * 0.55, 0, 0, Math.PI * 2); c.fill();
    }
    // the clearing
    c.fillStyle = 'rgba(214,210,160,0.55)';
    c.beginPath(); c.ellipse(360, 700, 250, 170, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(226,220,170,0.5)';
    c.beginPath(); c.ellipse(360, 704, 160, 105, 0, 0, Math.PI * 2); c.fill();
    // grass tufts
    for (let i = 0; i < 900; i++) {
      const x = r() * W, y = r() * H;
      c.strokeStyle = `rgba(${70 + r() * 40},${110 + r() * 40},${60 + r() * 20},0.55)`;
      c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - 2, y - 5 - r() * 4); c.moveTo(x, y); c.lineTo(x + 2, y - 5 - r() * 4); c.stroke();
    }
    // flowers
    for (let i = 0; i < 260; i++) {
      const x = r() * W, y = r() * H;
      c.fillStyle = ['#fffaf0', '#f6d860', '#f2b6c6', '#c9b6f2'][Math.floor(r() * 4)];
      c.beginPath(); c.arc(x, y, 2 + r() * 1.5, 0, Math.PI * 2); c.fill();
    }
    // stones
    for (let i = 0; i < 26; i++) {
      const x = r() * W, y = r() * H, s = 5 + r() * 8;
      c.fillStyle = 'rgba(0,0,0,0.12)'; c.beginPath(); c.ellipse(x + 2, y + 3, s, s * 0.6, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#b9b4a4'; c.beginPath(); c.ellipse(x, y, s, s * 0.6, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#d6d1c2'; c.beginPath(); c.ellipse(x - s * 0.3, y - s * 0.2, s * 0.45, s * 0.25, 0, 0, Math.PI * 2); c.fill();
    }
  });
  // Autumn: the same meadow, gone gold and brown, with fallen leaves instead of flowers.
  make(scene, 'ground_autumn', 720, 1280, (c) => {
    const r = seeded(9), W = 720, H = 1280;
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#a8a066'); g.addColorStop(0.5, '#bdae72'); g.addColorStop(1, '#a49660');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) {
      const x = r() * W, y = r() * H, rx = 40 + r() * 110;
      c.fillStyle = r() < 0.5 ? 'rgba(150,130,80,0.35)' : 'rgba(210,190,130,0.3)';
      c.beginPath(); c.ellipse(x, y, rx, rx * 0.55, 0, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = 'rgba(214,196,150,0.55)';
    c.beginPath(); c.ellipse(360, 700, 250, 170, 0, 0, Math.PI * 2); c.fill();
    for (let i = 0; i < 700; i++) {
      const x = r() * W, y = r() * H;
      c.strokeStyle = `rgba(${120 + r() * 40},${110 + r() * 30},${50 + r() * 20},0.5)`;
      c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - 2, y - 5 - r() * 4); c.moveTo(x, y); c.lineTo(x + 2, y - 5 - r() * 4); c.stroke();
    }
    for (let i = 0; i < 420; i++) {
      const x = r() * W, y = r() * H;
      c.fillStyle = ['#d9822b', '#c4561f', '#e8b040', '#9a5a2a'][Math.floor(r() * 4)];
      c.beginPath(); c.ellipse(x, y, 3 + r() * 2, 1.6 + r(), r() * 3, 0, Math.PI * 2); c.fill();
    }
    for (let i = 0; i < 26; i++) {
      const x = r() * W, y = r() * H, s = 5 + r() * 8;
      c.fillStyle = 'rgba(0,0,0,0.12)'; c.beginPath(); c.ellipse(x + 2, y + 3, s, s * 0.6, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#b0aa98'; c.beginPath(); c.ellipse(x, y, s, s * 0.6, 0, 0, Math.PI * 2); c.fill();
    }
  });
  // Early Winter: thin snow over sleeping grass, trodden brown around the tree where the village has moved in.
  make(scene, 'ground_earlyWinter', 720, 1280, (c) => {
    const r = seeded(23), W = 720, H = 1280;
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#d3d9d6'); g.addColorStop(0.5, '#e6e6dc'); g.addColorStop(1, '#d6dcda');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 110; i++) {
      const x = r() * W, y = r() * H, rx = 30 + r() * 100;
      c.fillStyle = r() < 0.45 ? 'rgba(168,170,140,0.28)' : 'rgba(255,255,255,0.45)';
      c.beginPath(); c.ellipse(x, y, rx, rx * 0.5, 0, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = 'rgba(186,164,122,0.5)'; c.beginPath(); c.ellipse(360, 702, 230, 150, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(166,146,100,0.45)'; c.beginPath(); c.ellipse(360, 704, 150, 98, 0, 0, Math.PI * 2); c.fill();
    for (let i = 0; i < 420; i++) {
      const x = r() * W, y = r() * H;
      c.strokeStyle = `rgba(${130 + r() * 30},${125 + r() * 25},${84},0.5)`; c.lineWidth = 1.3;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x - 2, y - 5 - r() * 4); c.moveTo(x, y); c.lineTo(x + 2, y - 5 - r() * 4); c.stroke();
    }
    // Footprints, from the hearths to the tree and back.
    for (const [ax, ay] of [[142, 585], [590, 789], [214, 958], [30, 700], [690, 640]]) for (let i = 0; i < 16; i++) {
      const k = i / 16, x = ax + (360 - ax) * k + (i % 2 ? 5 : -5), y = ay + (704 - ay) * k;
      c.fillStyle = 'rgba(120,130,140,0.3)'; c.beginPath(); c.ellipse(x, y, 4, 2.4, 0.4, 0, Math.PI * 2); c.fill();
    }
    for (let i = 0; i < 26; i++) {
      const x = r() * W, y = r() * H, s = 5 + r() * 8;
      c.fillStyle = '#a8a69e'; c.beginPath(); c.ellipse(x, y, s, s * 0.6, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fbfdfd'; c.beginPath(); c.ellipse(x, y - s * 0.22, s * 0.9, s * 0.4, 0, 0, Math.PI * 2); c.fill();
    }
  });
  // Midwinter: deep snow, blue in the dark, and somebody's old ring of footprints round the tree.
  make(scene, 'ground_midwinter', 720, 1280, (c) => {
    const r = seeded(41), W = 720, H = 1280;
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#b4c6de'); g.addColorStop(0.5, '#d2deec'); g.addColorStop(1, '#bccde2');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 120; i++) {
      const x = r() * W, y = r() * H, rx = 40 + r() * 110;
      c.fillStyle = r() < 0.5 ? 'rgba(138,164,200,0.2)' : 'rgba(250,253,255,0.4)';
      c.beginPath(); c.ellipse(x, y, rx, rx * 0.4, 0, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = 'rgba(246,236,206,0.5)'; c.beginPath(); c.ellipse(360, 704, 210, 138, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(190,176,146,0.4)'; c.beginPath(); c.ellipse(360, 706, 120, 78, 0, 0, Math.PI * 2); c.fill();
    for (let i = 0; i < 64; i++) { const a = (i / 64) * Math.PI * 2, d = 245 + (i % 2 ? 9 : -9); c.fillStyle = 'rgba(92,118,156,0.32)'; c.beginPath(); c.ellipse(360 + Math.cos(a) * d, 702 + Math.sin(a) * d * 0.72, 5, 3, a + 1.57, 0, Math.PI * 2); c.fill(); }
    for (let i = 0; i < 90; i++) { c.fillStyle = 'rgba(255,255,255,0.9)'; c.fillRect(r() * W, r() * H, 2, 2); }
  });
  // A cross-section of the soil under the tree, shown between rounds for the root buds.
  make(scene, 'soil', 860, 560, (c) => {
    const r = seeded(17), W = 860, H = 560;
    c.save();
    c.beginPath(); c.moveTo(0, 26);
    for (let x = 0; x <= W; x += 20) c.lineTo(x, 18 + Math.sin(x / 37) * 7 + r() * 4);
    c.lineTo(W, H - 40); c.quadraticCurveTo(W, H, W - 40, H); c.lineTo(40, H); c.quadraticCurveTo(0, H, 0, H - 40); c.closePath();
    c.clip();
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#9a7650'); g.addColorStop(0.35, '#80603f'); g.addColorStop(1, '#5e4429');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 4; i++) { c.fillStyle = `rgba(0,0,0,${0.05 + i * 0.02})`; c.fillRect(0, 90 + i * 80, W, 3); }
    for (let i = 0; i < 130; i++) {
      const x = r() * W, y = 40 + r() * (H - 50), sz = 3 + r() * 8;
      c.fillStyle = r() < 0.5 ? '#a89a86' : '#6e5a44';
      c.beginPath(); c.ellipse(x, y, sz, sz * 0.7, r() * 3, 0, Math.PI * 2); c.fill();
    }
    // roots
    c.strokeStyle = '#5a3d22'; c.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * (0.12 + 0.76 * (i / 8)), len = 160 + r() * 140;
      c.lineWidth = 12 - Math.abs(i - 4) * 1.5;
      c.beginPath(); c.moveTo(W / 2, 0);
      c.quadraticCurveTo(W / 2 + Math.cos(a) * len * 0.4, Math.sin(a) * len * 0.5, W / 2 + Math.cos(a) * len, Math.sin(a) * len);
      c.stroke();
    }
    c.restore();
    c.strokeStyle = '#3a2a1e'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, 26);
    for (let x = 0; x <= W; x += 20) c.lineTo(x, 18 + Math.sin(x / 37) * 7);
    c.stroke();
  });
  // The light: a soft disc and a ring, drawn as circles and squashed by the scene.
  make(scene, 'lightDisc', 256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(255,250,215,0.55)'); g.addColorStop(0.75, 'rgba(255,240,180,0.35)');
    g.addColorStop(0.95, 'rgba(255,236,160,0.5)'); g.addColorStop(1, 'rgba(255,236,160,0)');
    c.fillStyle = g; c.fillRect(0, 0, 256, 256);
  });
  make(scene, 'lightRing', 512, 512, (c) => {
    c.strokeStyle = 'rgba(255,248,214,0.95)'; c.lineWidth = 7;
    c.beginPath(); c.arc(256, 256, 248, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = 'rgba(255,214,120,0.8)'; c.lineWidth = 3; c.setLineDash([14, 18]);
    c.beginPath(); c.arc(256, 256, 228, 0, Math.PI * 2); c.stroke();
  });
  make(scene, 'glow', 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  });
  make(scene, 'dot', 12, 12, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(6, 6, 5, 0, Math.PI * 2); c.fill(); });
  make(scene, 'leaf', 16, 10, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(8, 5, 7, 3.5, 0, 0, Math.PI * 2); c.fill(); });
  make(scene, 'star', 24, 24, (c) => {
    c.fillStyle = '#fff'; c.beginPath();
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r = i % 2 ? 4 : 11; c.lineTo(12 + Math.cos(a) * r, 12 + Math.sin(a) * r); }
    c.closePath(); c.fill();
  });
}
