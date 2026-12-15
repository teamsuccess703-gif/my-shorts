// Pirate ship example · LAYOUT: everything about WHERE things are and WHEN, as plain numbers and pure functions (no three.js, no browser).
// The scene reads it to place things; the checkers (checks.ts) read the SAME numbers to measure the shot without rendering it.
// Units: metres on the deck (x = towards the bow, y = up from the deck planks, z = to starboard). Characters work in D (head width): 1 D = D_SCALE m.

export const FPS = 30, FRAMES = 300, WIDTH = 1080, HEIGHT = 1920;
/** 1 D = 0.5 m: a standing character is ~3.3 D without a hat = 1.65 m; the hips (1.21 D) sit at 0.6 m and the bulwark (0.78 m) reaches the waist */
export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;

// ---------- marks on the deck (m) ----------
/** the barrel the captain leans on: standing on the deck, height H, centre of its base at `at` */
export const BARREL = { at: [2.35, -1.25] as [number, number], height: 0.9 };
/** barrel profile: radius at height y above its base (staves bulge in the middle: 0.86 R at the ends, R in the middle, R = 0.34 H) */
export const barrelRadius = (y: number, H = BARREL.height) => { const u = Math.min(0.5, Math.max(-0.5, y / H - 0.5)), R = H * 0.34; return R * (1 - 0.56 * u * u); };
/** top of the lid (m above the deck): the lid sits 1.5 cm below the rim of the staves */
export const barrelLid = (H = BARREL.height) => H - 0.015;
/** radius of the lid you can put a hand on */
export const barrelLidRadius = (H = BARREL.height) => barrelRadius(H, H) * 0.85;

export const CAPTAIN_AT: [number, number] = [1.95, -0.8];
/** the deckhand walks in from aft (behind the mast) and stops near the captain */
export const DECKHAND_FROM: [number, number] = [-1.55, 1.0], DECKHAND_TO: [number, number] = [0.95, -0.02];
export const MAST_AT: [number, number] = [-0.75, 0], MAST_R = 0.17;

// ---------- timing (frames) ----------
export const BEATS = {
  walkStart: 18,          // the deckhand starts walking
  captainTurns: 70,       // the captain turns his head from the sea to the deckhand
  captainTalks: [92, 168] as [number, number],
  point: [112, 128] as [number, number],    // the captain raises his arm to point at the sea (anticipation before, hold after)
  deckhandGrins: 172,
  deckhandTalks: [196, 236] as [number, number],
  salute: [238, 252] as [number, number],
};
/** the captain's words (one word per entry, frames) */
export const CAPTAIN_WORDS = [
  { t: "The", f0: 92, f1: 97 }, { t: "wind", f0: 97, f1: 106 }, { t: "is", f0: 106, f1: 110 }, { t: "ours,", f0: 110, f1: 124 },
  { t: "lad!", f0: 126, f1: 138 }, { t: "Hoist", f0: 144, f1: 154 }, { t: "the", f0: 154, f1: 158 }, { t: "sail!", f0: 158, f1: 168 },
];
export const DECKHAND_WORDS = [{ t: "Aye,", f0: 196, f1: 208 }, { t: "aye,", f0: 208, f1: 218 }, { t: "captain!", f0: 218, f1: 236 }];

// ---------- OIL STORM (the short) ----------
/** the short: 2 019 frames of voice (words_fr.json) + a dead cut ~10 f after the last word */
export const STORM_FRAMES = 2030;
/** storm swell (untested start, DECOR.md §2): higher and shorter than the calm groundswell; the ship pitches and rolls on it */
export const STORM_WAVES = [
  { ang: 0.25, len: 38, amp: 1.25, phase: 0 }, { ang: -0.6, len: 22, amp: 0.7, phase: 1.3 }, { ang: 1.1, len: 13, amp: 0.38, phase: 3.7 }, { ang: -1.35, len: 7, amp: 0.18, phase: 2.2 },
];
/** the moon (storm preset key light direction, world) */
export const MOON_DIR: [number, number, number] = [0.62, 0.5, -0.6];
/** lightning: frames where a flash starts (f0 = the hook's thunder; f975 ≈ "dresse", the giant wave) */
export const FLASHES = [0, 975];
/** flash brightness at frame F: a double flicker over ~7 frames, 0 elsewhere */
export const flashAt = (F: number) => FLASHES.reduce((m, f0) => { const d = F - f0; const v = d < 0 || d > 7 ? 0 : d <= 1 ? 1 : d <= 3 ? 0.35 : d === 4 ? 0.8 : 0.8 * (1 - (d - 4) / 4); return Math.max(m, v); }, 0);
/** lantern swing (rad) at time t: it hangs from its ring, the ship rolls under it */
export const lanternSwing = (t: number, i: number) => 0.32 * Math.sin(t * 1.9 + i * 1.3) + 0.08 * Math.sin(t * 4.3 + i);
/** props on the deck (deck-local metres) */
export const OIL_CAN = { at: [-2.55, 0.85] as [number, number], height: 0.26, radius: 0.085 };
/** the 3 flour sacks hang from the bowsprit: distance along the spar from its heel (m) */
export const SACKS = [{ d: 1.1 }, { d: 2.0 }, { d: 2.9 }];
/** bowsprit axis (ship.ts: heel at bow + (−0.4, −0.1), tilted 0.33 rad up from horizontal… as a unit vector in ship x/y) */
export const BOWSPRIT_DIR: [number, number] = [Math.sin(Math.PI / 2 - 0.33), Math.cos(Math.PI / 2 - 0.33)];
export const SACK = { w: 0.42, h: 0.62, drop: 0.55 };
/** the set still (stop 3): deck-local camera from the stern quarter, looking forward over the deck, the mast, the bow and the sea */
export const decorCam = (F: number): Shot => {
  const k = F / STORM_FRAMES;
  return { pos: [-5.2 + 0.6 * k, 2.35, 1.75], target: [2.8, 1.3, -0.35], fov: 78, roll: 1.5 * Math.sin(F / 45) };
};

/** the cast line-up: camera at chest height (0.6-0.75 × the character's height, look_and_light §3), a slow push */
export const castCam = (F: number): Shot => {
  const k = Math.min(1, F / STORM_FRAMES);
  return { pos: [-5.3 + 0.5 * k, 1.12, 0.45], target: [-2.0, 0.92, 0.25], fov: 72, roll: 1.2 * Math.sin(F / 45) };
};

// ---------- the camera: ONE continuous move, mounted on the ship (it pitches and rolls with the deck) ----------
export type Shot = { pos: [number, number, number]; target: [number, number, number]; fov: number; roll: number };
const lerp3 = (a: number[], b: number[], t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] as [number, number, number];
/** deck-local camera at frame F: starts wide from the bow quarter and pushes in on the two characters while arcing a little to the left.
 *  It moves from the first frame and slows down a little towards the end, but never stops (the checker fails a camera that stands still). */
export const shipCam = (F: number): Shot => {
  const k = Math.min(1, Math.max(0, F / (FRAMES - 1))), e = k * (1.2 - 0.2 * k);
  // from the bow quarter (just over the starboard rail, 2 m above the deck) to 1.8 m from the barrel; a small sideways arc (sin) keeps parallax alive
  const pos = lerp3([5.7, 2.05, 1.45], [3.9, 1.7, 1.25], e); pos[2] += 0.3 * Math.sin(Math.PI * e);
  const target = lerp3([0.9, 0.75, -1.0], [1.35, 0.85, -0.6], e);
  return { pos, target, fov: 50 - 6 * e, roll: 1.2 * Math.sin(k * Math.PI) };
};
