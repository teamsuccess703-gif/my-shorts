// Oil storm · CAST LINE-UP: the four characters standing in a row on the deck, facing the set camera, breathing and blinking.
// Only to approve the designs in the approved storm set (no acting yet). Pure function of the frame, in D (group space).
import type { Pose3, V3 } from "../../kit/character/skeleton";
import { blinkAt } from "../../kit/character/motion";
import { stance } from "./acting";
import { COOK, BOSUN, SAILOR_A, SAILOR_B, type CastMember } from "./cast";
import { castCam, m2D } from "./layout";

const CAM = castCam(0).pos.map(m2D) as V3;
const towards = (p: [number, number], q: [number, number]) => Math.atan2(q[0] - p[0], q[1] - p[1]);
/** deck marks (m): a loose row 2.6-3.4 m in front of the camera, the cook in the middle */
const MARKS: { m: CastMember; at: [number, number]; w: 1 | -1 }[] = [
  { m: SAILOR_A, at: [-1.6, -0.95], w: -1 }, { m: BOSUN, at: [-2.2, -0.35], w: 1 }, { m: COOK, at: [-2.45, 0.28], w: -1 }, { m: SAILOR_B, at: [-1.75, 1.15], w: 1 },
];

/** measured on the first line-up render: facing exactly at the camera came out turned ~45° towards +z (screen right); this brings the faces back to camera */
const TURN_FIX = -0.75;
/** a blink every ~3.5 s (frames), shifted per character */
const BLINKS = Array.from({ length: 20 }, (_, k) => 50 + k * 105);

export const LINEUP =MARKS.map(({ m, at, w }, i) => {
  const p = [m2D(at[0]), m2D(at[1])] as [number, number], turn = towards(p, [CAM[0], CAM[2]]) + TURN_FIX;
  return { id: m.id, style: m.style, pose: (f: number): Pose3 => {
    const br = Math.sin(f / 22 + i * 1.7);   // breathing
    return stance({ at: p, turn, weight: w, open: 0.06, lean: [0, 0.01 * br], head: { turn: 0.08 * Math.sin(f / 60 + i), tilt: 0.03 * br, dy: 0 },
      handR: [0.5, 0.02 + 0.01 * br, 0.08], handL: [-0.5, 0.02 + 0.01 * br, 0.08], face: { ...m.face, blink: blinkAt(f, BLINKS.map((b) => b + i * 37)) } });
  } };
});
