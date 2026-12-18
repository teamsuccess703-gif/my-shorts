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

type Act = { off?: number; face?: Face; hands?: (hips: V3, turn: number, F: number) => [V3, V3]; skin?: [string, number]; turn?: number; head?: { turn?: number; tilt?: number }; lean?: [number, number]; jitter?: number };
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
    const pose: Pose3 = { hips: wl.hips, turn, lean: o.lean ?? [0.04 * wl.env, 0], footR: wl.footR, footL: wl.footL, handR: hR, handL: hL,
      elbowPoleR: local([0, 0, 0], turn, 1, -0.3, -0.4), elbowPoleL: local([0, 0, 0], turn, -1, -0.3, -0.4), kneePoleR: local([0, 0, 0], turn, 0.2, 0, 1), kneePoleL: local([0, 0, 0], turn, -0.2, 0, 1),
      head: { turn: turn + (o.head?.turn ?? 0), tilt: o.head?.tilt ?? 0.03, dy: 0 }, face };
    const x = wl.hips[0] * D_SCALE, z = wl.hips[2] * D_SCALE;
    return { id: mb.m.id, style, pose, y: floorAt(x, z, w) };
  }
  const at = D2(B), turn = (o.turn ?? Math.PI / 2) + (o.jitter ?? 0) * Math.sin(F * 2.3);
  const pose = plan.after === "mark" ? markPose(at, turn, F, o.off ?? 0, face, o)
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
function drumProps(a: Actor, down = false, sticks = true): Prop[] {
  const k = a.style.size ?? 1, px = a.pose.hips[0], pz = a.pose.hips[2], turn = a.pose.turn;
  const W = (p: V3): V3 => [(px + (p[0] - px) * k) * D_SCALE, a.y + p[1] * k * D_SCALE, (pz + (p[2] - pz) * k) * D_SCALE];
  const c = local(a.pose.hips, turn, 0, -0.08, 0.6), out: Prop[] = [{ kind: "drum", at: W(c), turn, s: k * D_SCALE }];
  if (sticks) ([["R", 1], ["L", -1]] as const).forEach(([side, sg]) => { const h = side === "R" ? a.pose.handR : a.pose.handL;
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
  { id: "5", f0: 363, f1: 444, cam: move(363, 444, [[0.3, 0.95, 0.8], [1.7, 1.0, -0.1], 52], [[0.4, 0.96, 0.74], [1.7, 1.02, -0.1], 47]),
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


// =============== BLOCK 2 · sentences 7-12 (f567 → f1036) ===============
const F_O: Face = { eyes: "O", mouth: "o", brows: { ang: 0.24, height: 0.07 }, eyesY: 0.035 };
const F_SCARED: Face = { eyes: "O", mouth: "wavy", brows: { ang: 0.3, height: 0.06 }, eyesY: 0.035 };
/** THE BRIDGE'S MOTION: a small jolt on « craquement », calm, then from « câbles » a swing that grows at every step (one swing per 2 steps)
 *  until « soulever »; on « se fige » it freezes high (almost still image) */
export const FREEZE = 971, CALM0 = 1616;
export const waveAt = (F: number): Wave => {
  if (F >= 726 && F < 746) return { amp: 0.06 * Math.sin((Math.PI * (F - 726)) / 20), n: 2, phase: (2 * Math.PI * F) / 8 };
  if (F < 781) return STILL;
  if (F >= CALM0) { const d = F - CALM0, amp = 2.14 * Math.exp(-d / 38) + 0.12 * Math.exp(-(((F - 1756) / 10) ** 2));   // dies down; a last little dip on « soupire »
    return { amp: F > 1806 ? 0 : amp * (1 - ramp(F, 1790, 1806)), n: 1, phase: (2 * Math.PI * (FREEZE + 0.04 * (CALM0 - FREEZE) + d * 0.8)) / 30, roll: 0.04 * Math.exp(-d / 30) * Math.sin(F / 9) }; }
  const Fe = F < FREEZE ? F : FREEZE + (F - FREEZE) * 0.04, k = Math.min(1, (Fe - 781) / 190);
  return { amp: 0.04 + 2.1 * Math.pow(k, 1.5), n: 1, phase: (2 * Math.PI * Fe) / 30, roll: 0.05 * k * Math.sin(Fe / 9) };
};
/** soldiers thrown into the air (the big exaggeration): from « soulever » they float above the deck, arms up */
const AIR0 = 937;
const airOf = (mb: Member, F: number) => (mb.m.id.startsWith("soldier") ? ramp(F, AIR0 + (mb.idx % 4) * 2, AIR0 + 14) * (1 - ramp(F, CALM0, CALM0 + 10 + (mb.idx % 3) * 3)) * (0.7 + 0.35 * Math.abs(Math.sin(mb.idx * 1.7))) : 0);
const armsUp = (hips: V3, turn: number, F: number): [V3, V3] => [local(hips, turn, 0.5, 1.35 + 0.1 * Math.sin(F / 3), 0.1), local(hips, turn, -0.5, 1.35 + 0.1 * Math.cos(F / 3), 0.1)];
const handsToMouth = (hips: V3, turn: number): [V3, V3] => [local(hips, turn, 0.1, 1.42, 0.42), local(hips, turn, -0.1, 1.42, 0.42)];
/** the drummer's hop: quick little jumps out of the army's rhythm */
const hop = (F: number, f0: number) => (F < f0 ? 0 : 0.09 * Math.abs(Math.sin((Math.PI * (F - f0)) / 9)));
const STAND = { ...HALTED, after: "stand" as const };
/** the army from frame 567 on: soldiers mark time (and fly from « soulever »), captain and drummer as asked */
function army2(F: number, cap: Act, drum: Act, drumY = 0, soldier: (mb: Member) => Act = () => ({})): Actor[] {
  const w = waveAt(F);
  return ARMY.map((mb) => {
    if (mb.m.id === "captain") return member(mb, F, cap === MARK ? HALTED : STAND, w, cap);
    if (mb.m.id === "drummer") { const a = member(mb, F, STAND, w, drum); return { ...a, y: a.y + drumY }; }
    const air = airOf(mb, F), a = member(mb, F, HALTED, w, air > 0.01 ? { ...soldier(mb), hands: armsUp, face: F_SCARED } : soldier(mb));
    return { ...a, y: a.y + air };
  });
}
const MARK: Act = {};
const SHOTS2: Shot[] = [
  // 7 · « Alors le petit tambour crie de casser le pas » : over the rows, long lens on the drummer who turns to the army, hands round his mouth
  { id: "7a", f0: 567, f1: 640, cam: move(567, 640, [[-4.8, 2.3, 0.05], [0.9, 0.85, 0], 30], [[-4.4, 2.2, 0.05], [0.9, 0.88, 0], 25]),
    actors: (F) => army2(F, { turn: -Math.PI / 2, face: F_ANGRY, skin: [RED_SKIN, 1 - ramp(F, 600, 640) * 0.5] },
      { turn: -Math.PI / 2, face: F >= 598 ? speak(F_SHOUT, F, wordsIn(600, 640).map((w) => ({ ...w }))) : F_FIRM, hands: F >= 596 ? handsToMouth : restHands }, 0,
      (mb) => ({ face: F_LAUGH(F + mb.idx) })),
    props: (F, as) => drumProps(drummerOf(as), true, F < 596) },
  // … « et il sautille » : he hops out of step, the captain stares
  { id: "7b", f0: 640, f1: 666, cam: move(640, 666, [[2.7, 0.9, 0.9], [0.9, 0.72, -0.05], 44], [[2.55, 0.88, 0.85], [0.9, 0.74, -0.05], 41]),
    actors: (F) => army2(F, { turn: -Math.PI / 2, face: F_ANGRY, skin: [RED_SKIN, 0.5] }, { turn: Math.PI / 2 + 0.5, face: F_FOCUS, hands: restHands }, hop(F, 642)),
    props: (F, as) => drumProps(drummerOf(as), true) },
  // 8 · « Personne ne l'écoute » : high over the whole column: everyone marks time together, the little one hops alone
  { id: "8", f0: 666, f1: 699, cam: move(666, 699, [[4.6, 2.4, 0.7], [-2.2, 0.5, 0], 44], [[4.3, 2.3, 0.6], [-2.2, 0.55, 0], 42]),
    actors: (F) => army2(F, { turn: Math.PI / 2, face: F_PROUD, skin: [RED_SKIN, 0.4] }, { turn: Math.PI / 2, face: F_FIRM, hands: restHands }, hop(F, 642), (mb) => ({ face: mb.m.face })),
    props: (F, as) => drumProps(drummerOf(as), true) },
  // 9 · « Le pont fait juste un petit craquement, puis plus rien » : under the deck, the boots thumping above; a jolt on « craquement », then calm
  { id: "9", f0: 699, f1: 771, cam: (F) => { const j = F >= 726 && F < 742 ? 0.03 * Math.sin(F * 2.1) : 0; return { pos: [-0.9, -0.3 + j, -2.3], target: [-0.6, 0.2, 0], fov: 55, roll: j * 20 }; },
    world: (F) => ({ wave: waveAt(F) }),
    actors: (F) => army2(F, { turn: Math.PI / 2, face: F_PROUD }, { turn: Math.PI / 2, face: F_FIRM, hands: restHands }),
    props: (F, as) => drumProps(drummerOf(as), true) },
  // 10 · « Puis les câbles se mettent à chanter » : on the deck, low, looking up the hangers to the main cable that starts to sway
  { id: "10a", f0: 771, f1: 836, cam: (F) => { const w = waveAt(F); return { pos: [-7.6, floorAt(-7.6, 0.8, w) + 0.4, 0.8], target: [3.5, floorAt(3.5, -0.9, w) + 2.6, -1.0], fov: 56, roll: 0.5 * Math.sin(F / 20) }; },
    world: (F) => ({ wave: waveAt(F) }),
    actors: (F) => army2(F, { turn: Math.PI / 2, face: F_O }, { turn: Math.PI / 2, face: F_O, hands: restHands }, 0, (mb) => ({ face: mb.idx % 3 ? F_O : mb.m.face })),
    props: (F, as) => drumProps(drummerOf(as), true) },
  // … « et le pont ondule comme une corde à sauter » : from the river, the whole bridge swings
  { id: "10b", f0: 836, f1: 887, cam: move(836, 887, [[3, -1.2, 23], [0, -1.2, 0], 62], [[2.6, -1.0, 20], [0, -1.0, 0], 60]),
    world: (F) => ({ wave: waveAt(F) }),
    actors: (F) => army2(F, { turn: Math.PI / 2, face: F_O }, { turn: Math.PI / 2, face: F_O, hands: restHands }, 0, () => ({ face: F_SCARED })),
    props: (F, as) => drumProps(drummerOf(as), true) },
  // 11 · « Chaque pas fait monter la vague, jusqu'à soulever les soldats » : on the deck from the front, the camera rides the swing; on « soulever » they fly
  { id: "11", f0: 887, f1: 971, cam: (F) => { const w = waveAt(F), y = floorAt(4.4, 0, w); return { pos: [4.4, y + 1.5, 0.7], target: [-2.4, floorAt(-2.4, 0, w) + 0.7, 0], fov: 50, roll: 2.5 * Math.sin((2 * Math.PI * F) / 30) }; },
    world: (F) => ({ wave: waveAt(F) }),
    actors: (F) => army2(F, { turn: Math.PI / 2, face: F_SCARED, lean: [-0.1, 0] }, { turn: Math.PI / 2, face: F_O, hands: restHands }, 0, () => ({ face: F_SCARED })),
    props: (F, as) => drumProps(drummerOf(as), true) },
  // 12 · « Le capitaine se fige, une botte en l'air » : almost still: the swing freezes high, soldiers hang in the air, the captain stuck on one leg
  { id: "12", f0: 971, f1: 1036, cam: (F) => { const w = waveAt(F), y = floorAt(2.0, 0, w), k = ramp(F, 971, 1036); return { pos: [4.1 - 0.4 * k, y + 1.25, 1.35 - 0.15 * k], target: [1.6, y + 1.05, -0.1], fov: 50 - 6 * k }; },
    world: (F) => ({ wave: waveAt(F) }),
    actors: (F) => army2(F, MARK, { turn: Math.PI / 2, face: F_O, hands: armsUp }, 0.25, () => ({ face: F_SCARED }))
      .map((a) => (a.id === "captain" ? { ...a, pose: markPose([a.pose.hips[0], a.pose.hips[2]], Math.PI / 2, 7, 0, { ...F_O, blink: 0 }, { hands: (h, t) => [local(h, t, 0.55, 0.9, 0.2), local(h, t, -0.55, 0.95, 0.1)] }) } : a)),
    props: (F, as) => drumProps(drummerOf(as), true, false) },
];


// =============== BLOCK 3 · sentences 13-17 (f1036 → f1616): the question over the frozen bridge, then the explanation card (Mechanism.tsx) over it ===============
const frozenArmy = (F: number) => army2(F, MARK, { turn: Math.PI / 2, face: F_O, hands: armsUp }, 0.25, () => ({ face: F_SCARED }))
  .map((a) => (a.id === "captain" ? { ...a, pose: markPose([a.pose.hips[0], a.pose.hips[2]], Math.PI / 2, 7, 0, { ...F_O, blink: 0 }, { hands: (h, t) => [local(h, t, 0.55, 0.9, 0.2), local(h, t, -0.55, 0.95, 0.1)] }) } : a));
const SHOTS3: Shot[] = [
  // 13 · « Mais comment de simples pas pourraient secouer un pont ? » : the frozen bridge from the river, a big « ? »
  { id: "13", f0: 1036, f1: 1113, cam: move(1036, 1113, [[3.2, -1.4, 24], [0, -1.2, 0], 60], [[2.8, -1.0, 20], [0, -0.8, 0], 56]),
    world: (F) => ({ wave: waveAt(F) }), actors: frozenArmy, props: (F, as) => drumProps(drummerOf(as), true, false) },
  // 14-17 · the explanation card on top, the frozen bridge drifting below it
  { id: "14", f0: 1113, f1: 1616, cam: move(1113, 1616, [[4.5, 0.2, 27], [0, 6.2, 0], 64], [[-4.5, 0.6, 30], [0, 6.6, 0], 64], 0.3),
    world: (F) => ({ wave: waveAt(F) }), actors: frozenArmy, props: (F, as) => drumProps(drummerOf(as), true, false) },
];


// =============== BLOCK 4 · sentences 18-20 (f1616 → f1958) ===============
const F_GRIN: Face = { eyes: "arc", mouth: "smile", brows: { ang: 0.1, height: 0.03 }, eyesY: 0.03 };
const F_SHEEP: Face = { eyes: "moon", lid: 0.5, mouth: "smirk", mouthTilt: -0.12, brows: { ang: 0.2, height: 0.03 }, eyesY: 0.035 };
/** waddling like ducks: everyone on his own clock, swaying side to side, elbows out flapping */
const duck = (mb: Member, F: number, face?: Face): Act => {
  const t = F + mb.idx * 6.3;
  return { off: Math.round(mb.idx * 7.3) % 30, face: face ?? F_GRIN, lean: [0, 0.14 * Math.sin(t / 4.8)], jitter: 0.06,
    hands: (h, tr) => [local(h, tr, 0.42, 0.62 + 0.12 * Math.sin(t / 2.6), -0.12), local(h, tr, -0.42, 0.62 + 0.12 * Math.cos(t / 2.6), -0.12)] };
};
/** the army walking off out of step: each member starts on his own frame, so no two boots land together */
const PLAN_OFF = (mb: Member, f0: number) => ({ from: HALT, to: 15, f0: f0 + ((mb.idx * 5) % 13), after: "mark" as const });
const armyDuck = (F: number, walkFrom: number | null, capFace: Face = F_SHEEP) => { const w = waveAt(F);
  return ARMY.map((mb) => { const air = airOf(mb, F);
    const o: Act = mb.m.id === "drummer" ? { face: F_GRIN, hands: restHands, lean: [0, 0.08 * Math.sin(F / 5)] } : mb.m.id === "captain" ? { face: capFace, lean: [0, 0.1 * Math.sin(F / 5.5)] } : duck(mb, F);
    const a = walkFrom === null ? member(mb, F, mb.m.id === "drummer" || mb.m.id === "captain" ? STAND : HALTED, w, o) : member(mb, F, PLAN_OFF(mb, walkFrom), w, o);
    return { ...a, y: a.y + air }; }); };
/** the epilogue: the captain wears the drum, its sticks tucked away; the army strolls behind, out of step */
const PLAN_EPI = (mb: Member) => ({ from: -14, to: HALT, f0: 1760 + (mb.idx ? (mb.idx * 5) % 13 : 0), after: "stand" as const });
const capDrumHands = (mute: number) => (h: V3, t: number): [V3, V3] => [mute > 0 ? local(h, t, mix(0.32, 0.08, mute), mix(0.15, 0.34, mute), mix(0.5, 0.62, mute)) : local(h, t, 0.34, 0.15, 0.5), local(h, t, -0.34, 0.15, 0.5)];
const armyEpi = (F: number, mute = 0) => ARMY.map((mb) => mb.m.id === "captain" ? member(mb, F, PLAN_EPI(mb), STILL, { face: mute > 0.5 ? F_FIRM : F_SHEEP, hands: capDrumHands(mute) })
  : mb.m.id === "drummer" ? member(mb, F, { ...PLAN_EPI(mb), to: HALT - 0.9 }, STILL, { face: F_GRIN, lean: [0, 0.06 * Math.sin(F / 5)] })
  : member(mb, F, { ...PLAN_EPI(mb), after: "stand" }, STILL, { ...duck(mb, F, mb.m.face), lean: [0, 0.06 * Math.sin((F + mb.idx * 6) / 5)] }));
/** the drum goes on the captain now (no sticks) */
const capDrum = (as: Actor[]) => drumProps(captainOf(as), true, false);
const SHOTS4: Shot[] = [
  // 18 · « Alors toute l'armée marche enfin n'importe comment » : they drop back onto the deck and mark time, each on his own beat, waddling; the swing dies
  { id: "18a", f0: 1616, f1: 1668, cam: (F) => { const w = waveAt(F), y = floorAt(4.4, 0, w); return { pos: [4.4, y + 1.5, 0.7], target: [-2.4, floorAt(-2.4, 0, w) + 0.7, 0], fov: 50, roll: 1.5 * Math.exp(-(F - 1616) / 40) * Math.sin((2 * Math.PI * F) / 30) }; },
    world: (F) => ({ wave: waveAt(F) }), actors: (F) => armyDuck(F, null), props: (F, as) => drumProps(drummerOf(as), true, false) },
  // … « comme des canards » : from the side, the whole column waddles off across the bridge, no two boots together
  { id: "18b", f0: 1668, f1: 1716, cam: move(1668, 1716, [[3.5, 0.9, 6.5], [1.2, 0.45, 0], 52], [[5.0, 0.9, 6.3], [2.6, 0.45, 0], 50]),
    world: (F) => ({ wave: waveAt(F) }), actors: (F) => armyDuck(F, 1662), props: (F, as) => drumProps(drummerOf(as), true, false) },
  // 19 · « Le pont ralentit, soupire, et redevient aussi plat qu'une table » : from the river, the swing dies, a last dip on « soupire », then flat
  { id: "19", f0: 1716, f1: 1824, cam: move(1716, 1824, [[3, -1.2, 23], [0, -1.0, 0], 60], [[2.2, -0.6, 19], [0, -0.6, 0], 56], 0.3),
    world: (F) => ({ wave: waveAt(F) }), actors: (F) => armyDuck(F, 1662), props: (F, as) => drumProps(drummerOf(as), true, false) },
  // 20 · « Aujourd'hui, c'est le capitaine qui porte le tambour » : later; the captain leads with the drum on his belly, the little one strolls beside, the army waddles behind
  { id: "20a", f0: 1824, f1: 1890, cam: (F) => { const c = posOf(captainOf(armyEpi(F))); return { pos: [c[0] + 2.8, c[1] + 1.05, 0.75], target: [c[0], c[1] + 0.85, -0.05], fov: 46, roll: 0.4 * Math.sin(F / 30) }; },
    actors: (F) => armyEpi(F), props: (F, as) => capDrum(as) },
  // … « et sur chaque pont, il le garde muet » : close on the captain and the drum, the same frame as the first shot; on « garde » his hand goes flat on the skin
  { id: "20b", f0: 1890, f1: 1958, cam: move(1890, 1958, [[HALT + 1.55, 1.05, 0.72], [HALT, 0.88, -0.05], 50], [[HALT + 1.35, 1.03, 0.62], [HALT, 0.86, -0.05], 44]),
    actors: (F) => armyEpi(Math.max(F, 2400), ramp(F, 1920, 1932)).map((a) => ({ ...a, pose: { ...a.pose, face: { ...a.pose.face, blink: blinkAt(F, BL) } } })), props: (F, as) => capDrum(as) },
];

export const SHOTS: Shot[] = [...SHOTS1, ...SHOTS2, ...SHOTS3, ...SHOTS4];
/** what is animated so far */
export const ANIMATED_UNTIL = 1958;
export const shotAt = (F: number) => SHOTS.find((s) => F >= s.f0 && F < s.f1) ?? SHOTS[SHOTS.length - 1];
void towards;
