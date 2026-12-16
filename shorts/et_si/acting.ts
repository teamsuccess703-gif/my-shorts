// Et si · THE ACTING helpers: poses as PURE functions of the frame (no three.js scene). Everything is in D (head widths), in the characters' group.
import { local, DIM, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { stepWalk, mix, type StepPlan } from "../../kit/character/motion";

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

/** SEATED: the bottom on the seat (seatY in D, the hem sits on it), back upright, feet flat on the floor in front, knees bent.
 *  at/turn as for stance; floorY = floor height in D (0 for a floor at the group's level); feetOut = how far forward the feet go (D) */
export function sit(o: { at: [number, number]; turn: number; seatY: number; floorY?: number; feetOut?: number; lean?: number; head?: Pose3["head"]; handR: V3; handL: V3; handRAt?: V3; handLAt?: V3; face: Face; legsStraight?: boolean }): Pose3 {
  const g = o.turn, fl = o.floorY ?? 0, c: V3 = [o.at[0], o.seatY, o.at[1]];
  const out = o.feetOut ?? Math.max(0.5, Math.sqrt(Math.max(0.05, 1.3 * 1.3 * 0.92 - (o.seatY - fl) ** 2)));
  const foot = (side: number) => ({ p: local([o.at[0], o.legsStraight ? o.seatY + 0.05 : fl + 0.034, o.at[1]], g, side * 0.17, 0, out), heading: g, toe: o.legsStraight ? -0.9 : 0 });
  const knee = (side: number): V3 => local([0, 0, 0], g, side * 0.25, 1.0, 1.0);
  const lean = o.lean ?? -0.08;
  return { hips: c, turn: g, lean: [Math.sin(g) * lean, Math.cos(g) * lean], head: o.head, footR: foot(1), footL: foot(-1), kneePoleR: knee(1), kneePoleL: knee(-1),
    handR: o.handRAt ?? local(c, g, ...o.handR), handL: o.handLAt ?? local(c, g, ...o.handL), face: o.face };
}

/** a straight walk from A to B (D) starting at f0: returns the pose fields of the legs and the hips (use with arms swinging) */
export function walkLine(from: [number, number], to: [number, number], f0: number, f: number, stride = 0.62) {
  const d = Math.hypot(to[0] - from[0], to[1] - from[1]), steps = Math.max(2, Math.round(d / stride) + 1), heading = Math.atan2(to[0] - from[0], to[1] - from[1]);
  const plan: StepPlan = { f0, origin: from, heading, L: (d - 0.07) / (steps - 1), width: 0.17, steps, height: 1.21, drop: 0.12 };
  const w = stepWalk(plan, f), end = f0 + Math.ceil(steps * 10.6);
  return { ...w, heading, end, walking: f >= f0 && f < end };
}
export { mix };