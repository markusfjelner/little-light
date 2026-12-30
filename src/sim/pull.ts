// Something wants the light, and the light wants to go. The finger pulls against it. See docs/STORY.md, "How the Ending is decided".
export interface Pulled { x: number; y: number; tx: number; ty: number }

/** How fast a finger can move the light against a pull, and how the pull grows with what you have done (0: a breath of wind. 1: almost all of it). */
export const PULL = { grip: 190, slack: 60, least: 0.08, most: 0.85, gust: 0.12, ramp: 4, from: 0.55, lamp: 0.5, lampR: 85, glide: [9, 9] };

/** The pull, in units a second, `t` seconds in. It comes in gusts, longer and heavier the stronger it is. */
export function pullAt(strength: number, t: number, eased = 1) {
  const s = Math.max(0, Math.min(1, strength)), ramp = Math.min(1, PULL.from + (1 - PULL.from) * (t / PULL.ramp));
  return PULL.grip * (PULL.least + (PULL.most - PULL.least) * Math.pow(s, 0.7) + PULL.gust * s * Math.sin(t * 1.9)) * ramp * eased;
}

/** Left alone, it only glides: it is you who makes it a struggle. */
export const glideAt = (strength: number, t: number) => (PULL.glide[0] + PULL.glide[1] * Math.max(0, Math.min(1, strength))) * Math.min(1, 0.4 + t / 6);

/** One step: towards `to` by itself, and towards the finger if there is one. The further ahead the finger is, the harder it pulls. */
export function pullStep(l: Pulled, to: { x: number; y: number }, strength: number, t: number, held: boolean, dt: number, eased = 1) {
  const dx = to.x - l.x, dy = to.y - l.y, d = Math.hypot(dx, dy) || 1, p = Math.min(d, (held ? pullAt(strength, t, eased) : glideAt(strength, t)) * dt);
  let mx = (dx / d) * p, my = (dy / d) * p;
  if (held) {
    const fx = l.tx - l.x, fy = l.ty - l.y, f = Math.hypot(fx, fy) || 1, g = Math.min(f, PULL.grip * Math.min(1, f / PULL.slack) * dt);
    mx += (fx / f) * g; my += (fy / f) * g;
  }
  l.x += mx; l.y += my;
  if (!held) { l.tx = l.x; l.ty = l.y; }
}
