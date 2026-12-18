// Le petit tambour · THE FILM: the cut list (shots in frames, the voice is the clock), each shot's camera, who is in it and how they act, and the props.
// Everything is a pure function of the frame. World metres for cameras and props; characters in D (m2D) on a group at the deck height.
// The army marches along +x over the bridge: the captain leads, the drummer behind him, then 6 rows of 2 soldiers.
import type { Pose3, V3, Face } from "../../kit/character/skeleton";
import { local } from "../../kit/character/skeleton";
import { blinkAt, ramp, mix, talk, type Word } from "../../kit/character/motion";
import type { Style3 } from "../../kit/character/build";
import { stance, walkLine, towards } from "../et_si/acting";
import { DRUMMER, CAPTAIN, SOLDIER_A, SOLDIER_B, SOLDIER_C, type CastMember } from "./cast";
import { BRIDGE, deckY, groundAt, STILL, D_SCALE, m2D, type Wave } from "./layout";
import { WORDS_FR } from "./words_fr";

export type Cam = { pos: V3; target: V3; fov: number; roll?: number };
export type Actor = { id: string; style: Style3; pose: Pose3; y: number };
export type Prop = { kind: "drum"; at: V3; turn: number; s: number } | { kind: "stick"; from: V3; to: V3 } | { kind: "puff"; at: V3; s: number };
export type World = { wave?: Wave };
export type Shot = { id: string; f0: number; f1: number; cam: (F: number) => Cam; actors: (F: number) => Actor[]; props?: (F: number, actors: Actor[]) => Prop[]; world?: (F: number) => World };

// ---------- helpers ----------
const L3 = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
/** camera easing from key A to key B over the shot (already moving on the first frame), a slow small roll */
const move = (f0: number, f1: number, a: [V3, V3, number], b: [V3, V3, number], roll = 0.6) => (F: number): Cam => {
  const k = Math.min(1, Math.max(0, (F - f0) / (f1 - f0))), e = k * (1.6 - 0.6 * k);
  return { pos: L3(a[0], b[0], e), target: L3(a[1], b[1], e), fov: mix(a[2], b[2], e), roll: roll * Math.sin(F / 45) };
};
const wordsIn = (a: number, b: number): Word[] => WORDS_FR.filter((w) => w.f0 >= a && w.f0 < b);
const D2 = (p: [number, number]): [number, number] => [m2D(p[0]), m2D(p[1])];
const BL = Array.from({ length: 60 }, (_, k) => 22 + k * 71);
const speak = (base: Face, F: number, words: Word[]): Face => { const t = talk(F, words); return t.talking ? { ...base, mouth: "talk", talk: t.mouth } : base; };
const mixHex = (a: string, b: string, t: number) => { const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b); return "#" + A.map((v, i) => Math.round(mix(v, B[i], Math.min(1, Math.max(0, t)))).toString(16).padStart(2, "0")).join(""); };

// faces
const F_PROUD: Face = { eyes: "moon", lid: 0.4, mouth: "smile", brows: { ang: -0.1, height: 0 }, eyesY: 0.035 };
const F_ANGRY: Face = { eyes: "moon", lid: 0.3, mouth: "line", brows: { ang: -0.32, height: -0.02 }, eyesY: 0.035 };
const F_SHOUT: Face = { eyes: "O", mouth: "o", brows: { ang: -0.3, height: -0.02 }, eyesY: 0.035 };
const F_FIRM: Face = { eyes: "moon", lid: 0.5, mouth: "line", brows: { ang: -0.06, height: 0 }, eyesY: 0.03 };
const F_FOCUS: Face = { eyes: "O", mouth: "smile", brows: { ang: -0.04, height: 0.02 }, eyesY: 0.03 };
const F_LAUGH = (F: number): Face => ({ eyes: "arc", mouth: "laugh", mouthOpen: [0.55, 0.95, 0.75][Math.floor(F / 5) % 3], brows: { ang: 0.2, height: 0.05 }, eyesY: 0.03 });
const RED_SKIN = "#ff6a50";

/** height of what they stand on: the deck planks on the bridge, the grass beyond */
export const floorAt = (x: number, z: number, w: Wave = STILL) => (Math.abs(x) <= BRIDGE.half ? deckY(x, w, z) + 0.035 : groundAt(x, z));

// ---------- the army ----------
/** formation: offset from the captain (x back, z across), in metres */
type Member = { m: CastMember; off: [number, number]; idx: number };
const SOLDIERS = [SOLDIER_A, SOLDIER_B, SOLDIER_C];
export const ARMY: Member[] = [
  { m: CAPTAIN, off: [0, 0], idx: 0 }, { m: DRUMMER, off: [-1.1, 0], idx: 1 },
  ...Array.from({ length: 12 }, (_, k) => ({ m: { ...SOLDIERS[k % 3], id: `soldier${k}` }, off: [-2.1 - Math.floor(k / 2) * 1.0, k % 2 ? 0.45 : -0.45] as [number, number], idx: k + 2 })),
];
/** where the column halts in the middle of the bridge (the captain's x) */
export const HALT = 2.0;
export const at0 = (mb: Member, front: number): [number, number] => [front + mb.off[0], mb.off[1]];

type Act = { face?: Face; hands?: (hips: V3, turn: number, F: number) => [V3, V3]; skin?: [string, number]; turn?: number; head?: { turn?: number; tilt?: number }; lean?: [number, number]; jitter?: number };
const styleOf = (m: CastMember, o: Act): Style3 => (o.skin && o.skin[1] > 0 ? { ...m.style, skin: mixHex(m.style.skin, o.skin[0], o.skin[1]) } : m.style);
const faceOf = (m: CastMember, o: Act, F: number, idx: number): Face => { const f = o.face ?? m.face; return { ...f, blink: f.eyes === "arc" ? 0 : blinkAt(F, BL.map((b) => b + idx * 7)) }; };

/** MARKING TIME: stepping on the spot, knees up, in step with everyone (2 steps a second: one boot lands every 15 frames, on frames that are multiples of 15 when off = 0) */
export const STEP = 15;
export function markPose(at: [number, number], turn: number, F: number, off: number, face: Face, o: Act = {}): Pose3 {
  const ph = (2 * Math.PI * (F + off)) / (2 * STEP), s = Math.sin(ph), lR = Math.max(0, s) * 0.42, lL = Math.max(0, -s) * 0.42;
  const floor: V3 = [at[0], 0.034, at[1]], hips: V3 = [at[0], 1.21 - 0.05 * (1 - Math.abs(s)), at[1]];
  const [hR, hL] = o.hands ? o.hands(hips, turn, F) : [local(hips, turn, 0.5, 0.28, 0.12 + 0.2 * s), local(hips, turn, -0.5, 0.28, 0.12 - 0.2 * s)];
  return { hips, turn, lean: o.lean, head: { turn: turn + (o.head?.turn ?? 0), tilt: o.head?.tilt ?? 0.02, dy: 0 },
    footR: { p: local(floor, turn, 0.17, lR, lR * 0.35), heading: turn, toe: lR * 0.5 }, footL: { p: local(floor, turn, -0.17, lL, lL * 0.35), heading: turn, toe: lL * 0.5 },
    kneePoleR: local([0, 0, 0], turn, 0.2, 0, 1), kneePoleL: local([0, 0, 0], turn, -0.2, 0, 1), handR: hR, handL: hL,
    elbowPoleR: local([0, 0, 0], turn, 1, -0.3, -0.4), elbowPoleL: local([0, 0, 0], turn, -1, -0.3, -0.4), face };
}
/** which boot just landed and how many frames ago (for the dust puffs and the thuds) */
export const landed = (F: number, off = 0) => { const p = (((F + off) % (2 * STEP)) + 2 * STEP) % (2 * STEP); return { side: p < STEP ? "L" : "R", age: p % STEP }; };

/** one member: walking from front A to front B (captain's x) from f0, then marking time ("mark") or standing ("stand") */
export function member(mb: Member, F: number, plan: { from: number; to: number; f0: number; after: "mark" | "stand" }, w: Wave = STILL, o: Act = {}): Actor {
  const A = at0(mb, plan.from), B = at0(mb, plan.to), face = faceOf(mb.m, o, F, mb.idx), style = styleOf(mb.m, o);
  const wl = walkLine(D2(A), D2(B), plan.f0, Math.max(plan.f0, F));
  if (wl.walking && F >= plan.f0) {
    const turn = wl.heading, sw = 0.28 * wl.forwardR;
    const [hR, hL] = o.hands ? o.hands(wl.hips, turn, F) : [local(wl.hips, turn, 0.5, 0.3, 0.12 - sw), local(wl.hips, turn, -0.5, 0.3, 0.12 + sw)];
    const pose: Pose3 = { hips: wl.hips, turn, lean: [0.04 * wl.env, 0], footR: wl.footR, footL: wl.footL, handR: hR, handL: hL,
      elbowPoleR: local([0, 0, 0], turn, 1, -0.3, -0.4), elbowPoleL: local([0, 0, 0], turn, -1, -0.3, -0.4), kneePoleR: local([0, 0, 0], turn, 0.2, 0, 1), kneePoleL: local([0, 0, 0], turn, -0.2, 0, 1),
      head: { turn: turn + (o.head?.turn ?? 0), tilt: o.head?.tilt ?? 0.03, dy: 0 }, face };
    const x = wl.hips[0] * D_SCALE, z = wl.hips[2] * D_SCALE;
    return { id: mb.m.id, style, pose, y: floorAt(x, z, w) };
  }
  const at = D2(B), turn = (o.turn ?? Math.PI / 2) + (o.jitter ?? 0) * Math.sin(F * 2.3);
  const pose = plan.after === "mark" ? markPose(at, turn, F, 0, face, o)
    : stance({ at, turn, weight: 1, open: 0.06, lean: o.lean, head: { turn: turn + (o.head?.turn ?? 0), tilt: o.head?.tilt ?? 0.02, dy: 0 },
        handR: [0.5, 0.05, 0.12], handL: [-0.5, 0.05, 0.12], face });
  if (plan.after === "stand" && o.hands) { const c: V3 = pose.hips; const [r, l] = o.hands(c, turn, F); pose.handR = r; pose.handL = l; }
  return { id: mb.m.id, style, pose, y: floorAt(B[0], B[1], w) };
}

// ---------- the drum and its sticks ----------
/** drumming hands: they beat in turn (one hit every 4 frames) while `on`, else they rest the sticks on the skin */
const drumHands = (on: boolean) => (hips: V3, turn: number, F: number): [V3, V3] => {
  const b = (k: number) => (on ? 0.16 * Math.max(0, Math.sin((F * Math.PI) / 4 + k * Math.PI)) : 0);
  return [local(hips, turn, 0.24, 0.36 + b(0), 0.5), local(hips, turn, -0.24, 0.36 + b(1), 0.5)];
};
/** sticks put down: both hands hang by the sides, the sticks point at the planks */
const restHands = (hips: V3, turn: number): [V3, V3] => [local(hips, turn, 0.5, 0.12, 0.1), local(hips, turn, -0.5, 0.12, 0.1)];
/** the drum hangs in front of the drummer's hips; the sticks go from his hands to the skin (or point down when put away) */
function drumProps(a: Actor, down = false): Prop[] {
  const k = a.style.size ?? 1, px = a.pose.hips[0], pz = a.pose.hips[2], turn = a.pose.turn;
  const W = (p: V3): V3 => [(px + (p[0] - px) * k) * D_SCALE, a.y + p[1] * k * D_SCALE, (pz + (p[2] - pz) * k) * D_SCALE];
  const c = local(a.pose.hips, turn, 0, -0.08, 0.6), out: Prop[] = [{ kind: "drum", at: W(c), turn, s: k * D_SCALE }];
  ([["R", 1], ["L", -1]] as const).forEach(([side, sg]) => { const h = side === "R" ? a.pose.handR : a.pose.handL;
    const tip: V3 = down ? [h[0], h[1] - 0.62, h[2] + 0.05] : local([h[0], 0, h[2]], turn, -0.12 * sg, h[1] - 0.1, 0.32);
    out.push({ kind: "stick", from: W(h), to: W(tip) }); });
  return out;
}

// ---------- the column's plans (front = the captain's x) ----------
const PLAN_PLATEAU = { from: -27, to: -10, f0: 70, after: "mark" as const };   // on the grass, coming to the bridge
const PLAN_ENTER = { from: -20, to: -6, f0: 120, after: "mark" as const };     // entering the bridge
const PLAN_HALT = { from: -1, to: HALT, f0: 150, after: "mark" as const };     // the last steps to the middle: arrives on frame 267
const armyAt = (F: number, plan: typeof PLAN_HALT, w: Wave, per: (mb: Member) => Act = () => ({})) => ARMY.map((mb) => member(mb, F, plan, w, per(mb)));
const drummerOf = (as: Actor[]) => as.find((a) => a.id === "drummer")!;
const captainOf = (as: Actor[]) => as.find((a) => a.id === "captain")!;
const posOf = (a: Actor): V3 => [a.pose.hips[0] * D_SCALE, a.y, a.pose.hips[2] * D_SCALE];
const puffs = (as: Actor[], F: number): Prop[] => { const l = landed(F); if (l.age > 8) return [];
  return as.filter((a) => a.id.startsWith("soldier")).map((a) => { const f = l.side === "R" ? a.pose.footR.p : a.pose.footL.p; return { kind: "puff" as const, at: [f[0] * D_SCALE, a.y + 0.03, f[2] * D_SCALE] as V3, s: l.age / 8 }; }); };

// =============== BLOCK 1 · sentences 1-6 (f0 → f567) ===============
const HALTED = { ...PLAN_HALT, f0: -400 };   // already at the halt, marking time
const SHOTS1: Shot[] = [
  // 1 · « Il a sauvé toute une armée en arrêtant de jouer du tambour » : the drummer beating, the army marking time behind; he stops on « arrêtant »
  { id: "1a", f0: 0, f1: 50, cam: move(0, 50, [[2.25, 0.86, 0.8], [0.85, 0.74, -0.05], 50], [[2.0, 0.85, 0.66], [0.85, 0.76, -0.05], 44]),
    actors: (F) => armyAt(F, HALTED, STILL, (mb) => (mb.m.id === "drummer" ? { hands: drumHands(F < 40), face: F < 40 ? F_FOCUS : F_FIRM } : mb.m.id === "captain" ? { face: F_PROUD } : {})),
    props: (F, as) => drumProps(drummerOf(as)) },
  // … « au pire moment » : flash-forward, the whole bridge ripples under the army, seen from the river
  { id: "1b", f0: 50, f1: 98, cam: move(50, 98, [[4, -1.5, 31], [0, -2.5, 0], 62], [[3.5, -1, 27], [0, -2, 0], 58]),
    world: (F) => ({ wave: { amp: 1.5, n: 3, phase: (2 * Math.PI * F) / 30, roll: 0.05 * Math.sin(F / 7) } }),
    actors: (F) => { const w = { amp: 1.5, n: 3, phase: (2 * Math.PI * F) / 30, roll: 0.05 * Math.sin(F / 7) }; return armyAt(F, HALTED, w, () => ({ face: F_LAUGH(F) })); },
    props: (F, as) => drumProps(drummerOf(as)) },
  // 2 · « Parce que voilà : ce n'est que le petit tambour » : the column on the grass, the camera tracks the drummer from the side, pushes in on « petit »
  { id: "2a", f0: 98, f1: 163, cam: (F) => { const d = drummerOf(armyAt(F, PLAN_PLATEAU, STILL)), p = posOf(d), k = ramp(F, 135, 160);
      return { pos: [p[0] + 0.4, 0.95, p[2] - mix(4.6, 2.6, k)], target: [p[0] + 0.15, 0.7, p[2]], fov: 42, roll: 0.4 * Math.sin(F / 40) }; },
    actors: (F) => armyAt(F, PLAN_PLATEAU, STILL, (mb) => (mb.m.id === "drummer" ? { hands: drumHands(true), face: F_FOCUS } : mb.m.id === "captain" ? { face: F_PROUD } : {})),
    props: (F, as) => drumProps(drummerOf(as)) },
  // … « et le capitaine veut passer le pont » : the column steps onto the bridge, the captain proud in front points ahead on « pont »
  { id: "2b", f0: 163, f1: 206, cam: move(163, 206, [[-11.6, 1.25, 0.75], [-17.5, 1.0, 0], 40], [[-12.4, 1.15, 0.6], [-17, 1.05, 0], 36]),
    actors: (F) => armyAt(F, PLAN_ENTER, STILL, (mb) => (mb.m.id === "drummer" ? { hands: drumHands(true), face: F_FOCUS }
      : mb.m.id === "captain" ? { face: F_PROUD, hands: F >= 198 ? (h, t) => [local(h, t, 0.32, 1.25, 0.75), local(h, t, -0.5, 0.3, 0.1)] : undefined } : {})),
    props: (F, as) => drumProps(drummerOf(as)) },
  // … « au pas parfait » : low on the planks, the boots land all together
  { id: "2c", f0: 206, f1: 232, cam: (F) => { const c = posOf(captainOf(armyAt(F, PLAN_ENTER, STILL))); return { pos: [c[0] - 3.4, 0.32, -2.5], target: [c[0] - 3.4, 0.22, 0], fov: 50 }; },
    actors: (F) => armyAt(F, PLAN_ENTER, STILL, (mb) => (mb.m.id === "drummer" ? { hands: drumHands(true) } : {})),
    props: (F, as) => drumProps(drummerOf(as)) },
  // 3 · « Mais au milieu du pont, il pose ses baguettes » : the last steps to the middle; on « pose » the sticks go down
  { id: "3", f0: 232, f1: 302, cam: move(232, 302, [[3.2, 1.05, 0.92], [0.9, 0.72, -0.08], 44], [[2.7, 0.98, 0.78], [0.9, 0.72, -0.08], 38]),
    actors: (F) => armyAt(F, PLAN_HALT, STILL, (mb) => (mb.m.id === "drummer" ? (F < 271 ? { hands: drumHands(true), face: F_FOCUS } : { hands: restHands, face: F_FIRM }) : mb.m.id === "captain" ? { face: F_PROUD } : {}))
      .map((a) => (a.id === "drummer" && F >= 271 ? member(ARMY[1], F, { ...PLAN_HALT, after: "stand" }, STILL, { hands: restHands, face: F_FIRM }) : a)),
    props: (F, as) => drumProps(drummerOf(as), F >= 271) },
  // 4 · « Le capitaine devient rouge comme une tomate » : he turns round, over the drummer's shoulder; his face goes red and shakes
  { id: "4", f0: 302, f1: 363, cam: move(302, 363, [[0.25, 1.05, 0.72], [2.0, 1.12, 0], 52], [[0.45, 1.08, 0.62], [2.0, 1.15, 0], 46]),
    actors: (F) => ARMY.map((mb) => mb.m.id === "captain" ? member(mb, F, { ...HALTED, after: "stand" }, STILL, { turn: -Math.PI / 2, face: F < 318 ? F_PROUD : F_ANGRY, skin: [RED_SKIN, ramp(F, 320, 345)], jitter: F > 335 ? 0.03 : 0 })
      : mb.m.id === "drummer" ? member(mb, F, { ...HALTED, after: "stand" }, STILL, { hands: restHands, face: F_FIRM, head: { tilt: -0.12 } }) : member(mb, F, HALTED, STILL)),
    props: (F, as) => drumProps(drummerOf(as), true) },
  // 5 · « Joue, ou tu cires les bottes de tout le régiment ! » : side two-shot, the red captain leans over the little drummer and points at him
  { id: "5", f0: 363, f1: 444, cam: move(363, 444, [[-0.65, 0.92, 0.9], [1.5, 0.95, -0.05], 50], [[-0.45, 0.93, 0.82], [1.5, 0.97, -0.05], 45]),
    actors: (F) => ARMY.map((mb) => mb.m.id === "captain" ? member(mb, F, { ...HALTED, after: "stand" }, STILL, { turn: -Math.PI / 2, face: speak(F_SHOUT, F, wordsIn(363, 440)), skin: [RED_SKIN, 1], lean: [-0.18, 0], jitter: 0.02,
        hands: (h, t) => [local(h, t, 0.22, 0.95, 0.85), local(h, t, -0.48, 0.55, -0.05)] })
      : mb.m.id === "drummer" ? member(mb, F, { ...HALTED, after: "stand" }, STILL, { hands: restHands, face: F_FIRM, head: { tilt: -0.16 } }) : member(mb, F, HALTED, STILL)),
    props: (F, as) => drumProps(drummerOf(as), true) },
  // 6 · « Les soldats éclatent de rire » : the rows laugh in a chain, still marking time
  { id: "6a", f0: 444, f1: 500, cam: move(444, 500, [[1.35, 1.75, 0.3], [-3.0, 0.85, 0], 46], [[1.25, 1.7, 0.25], [-3.0, 0.82, 0], 42]),
    actors: (F) => ARMY.map((mb) => mb.m.id === "captain" || mb.m.id === "drummer" ? member(mb, F, { ...HALTED, after: "stand" }, STILL, { turn: -Math.PI / 2, hands: mb.m.id === "drummer" ? restHands : undefined })
      : member(mb, F, HALTED, STILL, { face: F >= 446 + (mb.idx - 2) * 2 ? F_LAUGH(F + mb.idx) : mb.m.face, head: { tilt: F >= 446 + (mb.idx - 2) * 2 ? -0.1 : 0.02 } })),
    props: (F, as) => drumProps(drummerOf(as), true) },
  // … « et leurs bottes claquent toutes ensemble sur les planches » : low on the planks, every boot lands at once, dust jumps
  { id: "6b", f0: 500, f1: 567, cam: (F) => { const l = landed(F); return { pos: [-2.6, 0.22 + (l.age < 3 ? 0.012 * (3 - l.age) : 0), -1.6], target: [-2.6, 0.2, 0], fov: 55 }; },
    actors: (F) => ARMY.map((mb) => member(mb, F, HALTED, STILL, { face: F_LAUGH(F + mb.idx) })),
    props: (F, as) => [...drumProps(drummerOf(as), true), ...puffs(as, F)] },
];

export const SHOTS: Shot[] = [...SHOTS1];
/** what is animated so far */
export const ANIMATED_UNTIL = 567;
export const shotAt = (F: number) => SHOTS.find((s) => F >= s.f0 && F < s.f1) ?? SHOTS[SHOTS.length - 1];
void towards;
