// Et si · THE ACTING helpers: poses as PURE functions of the frame (no three.js scene). Everything is in D (head widths), in the characters' group.
import { local, DIM, type Pose3, type V3, type Face } from "../../kit/character/skeleton";

/** 1 D = D_SCALE metres (a 15-year-old is ~1.6 m tall) */
export const D_SCALE = 0.6;
export const m2D = (m: number) => m / D_SCALE;
export const towards = (p: [number, number], q: [number, number]) => Math.atan2(q[0] - p[0], q[1] - p[1]);

type Stance = { at: [number, number]; turn: number; weight?: 1 | -1; open?: number; lean?: [number, number]; bend?: [number, number]; head?: Pose3["head"];
  /** hands relative to the hips (right, up, front) … */ handR: V3; handL: V3;
  /** … or absolute (group space, D) */ handRAt?: V3; handLAt?: V3;
  elbowR?: V3; elbowL?: V3; face: Face };
/** the free foot rests on its toe: the ankle lifted exactly so the toe tip lands on the ground */
const FREE_TOE = 0.45, FREE_TOE_LIFT = DIM.foot * Math.sin(FREE_TOE);
/** a resting stance: weight on one leg, the free foot open and a little forward (same as the pirate example) */
export function stance(o: Stance): Pose3 {
  const g = o.turn, w = o.weight ?? 1, c = local([o.at[0], 1.21, o.at[1]], g, 0.1 * w, 0, 0), floor: V3 = [o.at[0], 0.034, o.at[1]];
  const support = { p: local(floor, g, 0.3 * w, 0, 0), heading: g - 0.6 * w }, free = { p: local(floor, g, -(0.36 + (o.open ?? 0)) * w, FREE_TOE_LIFT, 0.22), heading: g + 0.55 * w, toe: FREE_TOE };
  const dl = (right: number, up: number, front: number): V3 => local([0, 0, 0], g, right, up, front);
  const kneeA = dl(0.9 * w, 0, 0.45), kneeB = dl(-0.25 * w, 0, 1);
  return { hips: c, turn: g, lean: o.lean, bend: o.bend, head: o.head, footR: w > 0 ? support : free, footL: w > 0 ? free : support, kneePoleR: w > 0 ? kneeA : kneeB, kneePoleL: w > 0 ? kneeB : kneeA,
    handR: o.handRAt ?? local(c, g, ...o.handR), handL: o.handLAt ?? local(c, g, ...o.handL), elbowPoleR: o.elbowR, elbowPoleL: o.elbowL, face: o.face };
}
