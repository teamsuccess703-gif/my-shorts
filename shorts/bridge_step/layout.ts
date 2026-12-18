// Le petit tambour · THE LAYOUT: format, the voice's length and where everything stands (metres). Pure numbers, no three.js.
// Axes: x along the bridge (the army marches towards +x), z across the gorge (the river runs along z), y up. The deck is at y ≈ 0.
export const WIDTH = 1080, HEIGHT = 1920, FPS = 30;
/** the voice (65 s) + a short cut after the last word */
export const FRAMES = 1958;
/** 1 D = 0.5 m (as in oil_storm) */
export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;

/** the bridge: half span, deck width, tower height, the gorge's depth */
export const BRIDGE = { half: 18, width: 2.2, tower: 6.5, gorge: 28 };
/** the deck's resting sag (m) at x */
export const sag = (x: number) => -0.45 * (1 - (x / BRIDGE.half) ** 2);
/** the bridge's motion: amp (m) of the standing wave, n half-waves along the span, phase (rad); roll = sideways tilt (rad) */
export type Wave = { amp: number; n: number; phase: number; roll?: number };
export const STILL: Wave = { amp: 0, n: 1, phase: 0 };
/** the deck height at x (and at z across the deck, with the roll) */
export const deckY = (x: number, w: Wave = STILL, z = 0) => {
  const H = BRIDGE.half, u = Math.max(-1, Math.min(1, x / H)), shape = Math.sin((w.n * Math.PI * (u + 1)) / 2);
  return sag(x) + w.amp * shape * Math.sin(w.phase) + (w.roll ?? 0) * z * Math.sin((Math.PI * (u + 1)) / 2);
};

const smooth = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** ground height: two grassy plateaus at y ≈ 0 and a deep gorge between them, the river at the bottom */
export const groundAt = (x: number, z: number) => {
  const H = BRIDGE.half, g = Math.abs(x) + 1.2 * Math.sin(z / 7) + 0.8 * Math.sin(z / 3.1 + x);
  const wall = smooth(H - 5, H - 0.6, g);                      // 0 in the gorge, 1 on the plateau
  const roll = 0.35 * Math.sin(x / 9 + 1) * Math.sin(z / 8) * smooth(H + 3, H + 12, Math.abs(x));
  const open = 1 - smooth(60, 126, Math.abs(z));                // far up and down the river the gorge opens out into a low valley
  return -BRIDGE.gorge * open * (1 - wall) ** 0.7 + roll;
};
export const RIVER_Y = -BRIDGE.gorge + 0.6;
