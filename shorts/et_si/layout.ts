// Et si tu ne sentais jamais le froid ? · THE LAYOUT: format, the voice's length and where everything stands in the village (metres).
// Axes: x along the main street (east +), z towards the lake (north +), y up. The family house is at the origin side of the street.
export const WIDTH = 1920, HEIGHT = 1080, FPS = 30;
/** the whole voice (8 min 44 s) + a short tail */
export const FRAMES = 15740;

/** the frozen lake starts at this z (the shoreline wobbles around it) */
export const SHORE_Z = 18;
export const shoreAt = (x: number) => SHORE_Z + 3 * Math.sin(x / 13) + 1.5 * Math.sin(x / 5.3 + 1);
/** the ice surface height */
export const ICE_Y = -0.45;
/** snow ground height at (x, z): a flat village shelf, a bank down to the lake, hills rising behind the village */
export const groundAt = (x: number, z: number) => {
  const s = shoreAt(x);
  const bank = z > s - 5 ? -Math.min(1.6, ((z - (s - 5)) / 5) ** 1.6 * 0.6) : 0;          // slopes under the ice level past the shore
  const hill = z < -24 ? 0.035 * Math.pow(-z - 24, 1.55) : 0;                              // the slope behind the village (ski area further up)
  const roll = 0.18 * Math.sin(x / 9) * Math.sin(z / 7) + 0.1 * Math.sin(x / 3.7 + z / 4.1);
  return bank + hill + (z < s - 6 ? roll * Math.min(1, Math.max(0, (Math.abs(z) - 4) / 4)) : 0);   // the street (|z| < 4) stays flat
};

/** the family house (front door faces the street, +z) and its garden between the house and the street */
export const HOUSE = { x: 0, z: -9.5, w: 7, d: 6, h: 3.2 };
export const GARDEN = { x0: -3.5, x1: 3.5, z0: -6.4, z1: -3.6 };
export const BUS_STOP = { x: 15, z: 4.2 };
export const SCHOOL = { x: -26, z: -13, w: 16, d: 9, h: 5.5 };
/** the pontoon goes out onto the ice; the swimming hole of New Year is at its end, the buoy inside it */
export const PONTOON = { x: 7, z0: 16, z1: 25, w: 1.8 };
export const SWIM_HOLE = { x0: 4.5, x1: 9.5, z0: 25, z1: 30 };
export const BUOY = { x: 8.4, z: 28.6 };
