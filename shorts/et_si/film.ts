// Et si · THE FILM: the cut list (shots in frames, the voice is the clock), each shot's camera, who is in it and how they act, and the props.
// Everything is a pure function of the frame. World metres for cameras and props; characters in D (m2D) on a group at the ground height.
import type { Pose3, V3, Face } from "../../kit/character/skeleton";
import { local } from "../../kit/character/skeleton";
import { blinkAt, ramp, mix, talk, type Word } from "../../kit/character/motion";
import type { Style3 } from "../../kit/character/build";
import { stance, sit, walkLine, towards, m2D, D_SCALE } from "./acting";
import { HUGO, HUGO_PJ, HUGO_JACKET, LEA, MALIK, MALIK_ONION, MOTHER, MAMIE, VILLAGER_A, VILLAGER_B, VILLAGER_C, KID_A, KID_B, DOCTOR, HUGO_COAT, type CastMember } from "./cast";
import { groundAt, HOUSE, ICE_Y, BUOY } from "./layout";
import { SPOTS } from "./house";
import { HSPOTS } from "./hospital";
import { LIFT, chairAt, SEAT_DROP, skiGround } from "./ski";
import { WORDS_FR } from "./words_fr";

export type Place = "A" | "B" | "C" | "D" | "S" | "E";
export type Cam = { pos: V3; target: V3; fov: number; roll?: number };
export type Actor = { id: string; style: Style3; pose: Pose3; y: number };
export type Prop = { kind: "ball" | "lump" | "cone" | "duvet" | "plaidA" | "plaidB" | "box" | "igloo" | "bip" | "basin" | "car" | "dog" | "hole" | "ring"; at: V3; s?: number; size?: V3; rot?: number; color?: string;
  dog?: { step?: number; wag?: number; look?: number; sit?: number } };
export type World = { snow?: { wind?: number; fall?: number; amount?: number }; thermostat?: number; windows?: [number, number]; evening?: number; title?: number; card?: "explain" | "label" | "explain2" | "explain3" | "explain4"; labelAt?: [number, number]; grey?: number; sub?: number; alarm?: number;
  lift?: number; beep?: boolean; stamp?: { t: string; sub?: string; f0: number; f1?: number; color?: string }; blur?: number; night?: number; bpm?: number };
export type Shot = { id: string; f0: number; f1: number; place: Place; cam: (F: number) => Cam; actors: (F: number) => Actor[]; props?: (F: number) => Prop[]; world?: (F: number) => World };

// ---------- helpers ----------
const L3 = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
/** camera easing from key A to key B over the shot (already moving on the first frame), a slow small roll */
const move = (f0: number, f1: number, a: [V3, V3, number], b: [V3, V3, number], roll = 0.8) => (F: number): Cam => {
  const k = Math.min(1, Math.max(0, (F - f0) / (f1 - f0))), e = k * (1.6 - 0.6 * k);
  return { pos: L3(a[0], b[0], e), target: L3(a[1], b[1], e), fov: mix(a[2], b[2], e), roll: roll * Math.sin(F / 45) };
};
/** first frame of the first word starting with `t` at or after frame `after` */
const wf = (t: string, after = 0) => { const w = WORDS_FR.find((x) => x.f0 >= after && x.t.toLowerCase().replace(/[^a-zàâçéèêëîïôûùüÿœ']/g, "").startsWith(t)); if (!w) throw new Error(`word ${t} after ${after}`); return w.f0; };
/** first frame of the word just BEFORE the first word starting with `t` after `after` ("Le" of "Le soir") */
const wfPrev = (t: string, after = 0) => { const f = wf(t, after), i = WORDS_FR.findIndex((x) => x.f0 === f); return WORDS_FR[Math.max(0, i - 1)].f0; };
const wordsIn = (a: number, b: number): Word[] => WORDS_FR.filter((w) => w.f0 >= a && w.f0 < b);
const D2 = (p: [number, number]): [number, number] => [m2D(p[0]), m2D(p[1])];
const BL = Array.from({ length: 200 }, (_, k) => 30 + k * 83);
const IN = (F: number, a: number, b: number) => F >= a && F < b;

// faces
const F_SMIRK = HUGO.face;
const F_GRIN: Face = { eyes: "arc", mouth: "smile", brows: { ang: 0.08, height: 0.03 }, eyesY: 0.03 };
const F_PROUD: Face = { eyes: "moon", lid: 0.4, mouth: "smile", brows: { ang: -0.1, height: 0 }, eyesY: 0.03 };
const F_O: Face = { eyes: "O", mouth: "o", brows: { ang: 0.22, height: 0.06 }, eyesY: 0.03 };
const F_HOT: Face = { eyes: "line", mouth: "wavy", brows: { ang: 0.25, height: 0.04 }, eyesY: 0.04 };
const F_SLEEP: Face = { eyes: "line", mouth: "line", brows: null, eyesY: 0.05 };
const F_LAUGH = (F: number): Face => ({ eyes: "arc", mouth: "laugh", mouthOpen: [0.55, 0.95, 0.75][Math.floor(F / 6) % 3], brows: { ang: 0.2, height: 0.05 }, eyesY: 0.03 });
const F_COLD: Face = { eyes: "line", mouth: "teeth", brows: { ang: 0.3, height: 0.05 }, eyesY: 0.04 };
const F_SQUINT: Face = { eyes: "moon", lid: 0.7, mouth: "smirk", mouthTilt: 0.15, brows: { ang: -0.2, height: -0.02 }, eyesY: 0.03 };
const F_ANGRY: Face = { eyes: "moon", lid: 0.35, mouth: "line", brows: { ang: -0.28, height: -0.02 }, eyesY: 0.03 };
const F_FLAT: Face = { eyes: "moon", lid: 0.55, mouth: "line", brows: { ang: 0.05, height: 0 }, eyesY: 0.03 };
const speak = (base: Face, F: number, words: Word[]): Face => { const t = talk(F, words); return t.talking ? { ...base, mouth: "talk", talk: t.mouth } : base; };

/** skin colour mixed towards another (the blue-white of cold, the red of heat) */
const mixHex = (a: string, b: string, t: number) => { const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b); return "#" + A.map((v, i) => Math.round(mix(v, B[i], Math.min(1, Math.max(0, t)))).toString(16).padStart(2, "0")).join(""); };
const tinted = (m: CastMember, col: string, t: number): Style3 => (t <= 0 ? m.style : { ...m.style, skin: mixHex(m.style.skin, col, t) });

type StandOpts = { look?: [number, number]; face?: Face; words?: Word[]; handR?: V3; handL?: V3; handRAt?: V3; handLAt?: V3; lean?: [number, number]; bob?: number; turnOff?: number; headTilt?: number; weight?: 1 | -1; sink?: number; skin?: [string, number]; style?: Style3; blinkOff?: number };
/** a character standing at `atM` (world metres), facing `look` (world metres) */
const standA = (m: CastMember, atM: [number, number], F: number, o: StandOpts = {}, floorY?: number): Actor => {
  const at = D2(atM), turn = towards(at, D2(o.look ?? [atM[0], atM[1] + 5])) + (o.turnOff ?? 0);
  let face = o.face ?? m.face; if (o.words) face = speak(face, F, o.words);
  face = { ...face, blink: face.eyes === "line" ? 0 : blinkAt(F, BL.map((b) => b + (o.blinkOff ?? 0))) };
  const pose = stance({ at, turn, weight: o.weight ?? 1, open: 0.08, lean: o.lean, head: { turn, tilt: o.headTilt ?? 0.02, dy: o.bob ?? 0 }, handR: o.handR ?? [0.5, 0.05, 0.12], handL: o.handL ?? [-0.5, 0.05, 0.12], handRAt: o.handRAt, handLAt: o.handLAt, face });
  if (o.bob) pose.hips = [pose.hips[0], pose.hips[1] + o.bob, pose.hips[2]];
  return { id: m.id, style: o.style ?? (o.skin ? tinted(m, o.skin[0], o.skin[1]) : m.style), pose, y: (floorY ?? groundAt(atM[0], atM[1])) - (o.sink ?? 0) };
};
/** walking from A to B (world metres) from f0, arms swinging; stands at B after */
const walkA = (m: CastMember, A: [number, number], B: [number, number], f0: number, F: number, o: { face?: Face; style?: Style3; handsToMouth?: boolean; floorY?: number; look?: [number, number]; speed?: number; ground?: (x: number, z: number) => number } = {}): Actor => {
  const Fe = f0 + (F - f0) * (o.speed ?? 1), w = walkLine(D2(A), D2(B), f0, Fe);
  if (!w.walking && Fe >= w.end) return standA(m, B, F, { face: o.face, look: o.look ?? [B[0] + (B[0] - A[0]), B[1] + (B[1] - A[1])], style: o.style }, o.floorY ?? (o.ground ? o.ground(B[0], B[1]) : undefined));
  const turn = w.heading, sw = 0.28 * w.forwardR;
  const hR: V3 = o.handsToMouth ? local(w.hips, turn, 0.08, 1.55, 0.42) : local(w.hips, turn, 0.5, 0.3, 0.12 - sw);
  const hL: V3 = o.handsToMouth ? local(w.hips, turn, -0.08, 1.5, 0.42) : local(w.hips, turn, -0.5, 0.3, 0.12 + sw);
  const face = { ...(o.face ?? m.face), blink: blinkAt(F, BL) };
  const pose: Pose3 = { hips: w.hips, turn, lean: [0, 0.04 * w.env], footR: w.footR, footL: w.footL, handR: hR, handL: hL,
    elbowPoleR: local([0, 0, 0], turn, 1, -0.3, -0.4), elbowPoleL: local([0, 0, 0], turn, -1, -0.3, -0.4), kneePoleR: local([0, 0, 0], turn, 0.2, 0, 1), kneePoleL: local([0, 0, 0], turn, -0.2, 0, 1),
    head: { turn, tilt: 0.03, dy: 0 }, face };
  const mid: [number, number] = [w.hips[0] * D_SCALE, w.hips[2] * D_SCALE];
  return { id: m.id, style: o.style ?? m.style, pose, y: o.floorY ?? (o.ground ?? groundAt)(mid[0], mid[1]) };
};
/** a hand position in world metres → in the character's D space (group at height y) */
const handW = (p: V3, y: number): V3 => [m2D(p[0]), m2D(p[1] - y), m2D(p[2])];
/** a hand of an actor in world metres (for props held), with the kit's size scaling from the feet */
export const handOf = (a: Actor, side: "R" | "L"): V3 => {
  const h = side === "R" ? a.pose.handR : a.pose.handL, k = a.style.size ?? 1, px = a.pose.hips[0], pz = a.pose.hips[2];
  const s: V3 = [px + (h[0] - px) * k, h[1] * k, pz + (h[2] - pz) * k];
  return [s[0] * D_SCALE, a.y + s[1] * D_SCALE, s[2] * D_SCALE];
};

// ---------- places (world metres) ----------
const HS: [number, number] = [0.6, 1.1];                         // Hugo's spot in the street
const DOOR: [number, number] = [HOUSE.x, HOUSE.z + HOUSE.d / 2];  // the family's front door
const LEA_DOOR: [number, number] = [-0.55, -5.6], HUGO_SNOW: [number, number] = [0.85, -4.55];
const FIELD = { hugo: [4.4, 9.2] as [number, number], kids: [[10.2, 8.2], [10.9, 10.3], [9.7, 11.5]] as [number, number][] };
const BUS = { malik: [14.4, 3.45] as [number, number], hugo: [13.15, 2.85] as [number, number], from: [6.8, 1.6] as [number, number] };
const LIVE = { thermo: [SPOTS.thermostat.x - 0.35, 0.75] as [number, number], window: [-2.9, 0.62] as [number, number], hugoWin: [-2.35, 0.9] as [number, number] };
const COLD_SKIN = "#c6dcff", HOT_SKIN = "#ffb39a";

// ---------- block 1 (scenes 1-11, frames 0-2890) ----------
const W11 = wfPrev("soir", 2600);     // "Le soir, toute la famille…" (sentence 43, after the mother's line)
const W_PREMIER = wfPrev("premier", 760); // "Le premier matin de neige…" (sentence 11, after the title question)
const NI2 = wf("ni", 420), NI3 = wf("ni", NI2 + 1);
const W_MERE_SAYS = wordsIn(2565, W11);
const W_LEA_CALLS = wordsIn(1000, wf("tu", 1040));
const W_LEA_BIZ = wordsIn(1247, 1293);
const W_MALIK = wordsIn(1984, 2035);
const HUGO_OUT = wf("tu", 1040);   // "Tu sors en pyjama"
const THROWS = [1400, 1428, 1452, 1480, 1506, 1534, 1560, 1590].map((f0, i) => ({ f0, from: FIELD.kids[i % 3], miss: [(i % 2 ? 0.6 : -0.5), i % 3 ? 0.9 : -0.7] as [number, number] }));
const ball = (F: number, f0: number, a: V3, b: V3, dur = 20, h = 1.6): Prop | null => {
  if (F < f0 || F >= f0 + dur) return null; const t = (F - f0) / dur; const p = L3(a, b, t); p[1] += h * 4 * t * (1 - t); return { kind: "ball", at: p, s: 0.07 }; };

const SHOTS1: Shot[] = [
  // 1 · "Tu t'appelles Hugo." close on him in the street
  { id: "1a", f0: 0, f1: 38, place: "A", cam: move(0, 38, [[0.9, 1.5, 3.7], [0.6, 1.38, 1.1], 38], [[0.75, 1.48, 3.2], [0.6, 1.4, 1.1], 36]),
    actors: (F) => [standA(HUGO, HS, F, { look: [0.8, 4], face: F_SMIRK })], world: () => ({ snow: { amount: 0.5, wind: 0.4 } }) },
  // 1 · the village by the frozen lake from the air
  { id: "1b", f0: 38, f1: 161, place: "A", cam: move(38, 161, [[-32, 24, -38], [4, 0, 12], 50], [[-14, 11, -12], [2, 1, 4], 52], 0.4),
    actors: (F) => [standA(HUGO, HS, F, { look: [0.8, 4] }), walkA(VILLAGER_A, [-9, 2.4], [6, 2.4], 50, F), walkA(VILLAGER_B, [9, -0.6], [-3, -0.6], 70, F)], world: () => ({ snow: { amount: 0.6 } }) },
  // 2 · "moins quinze": the villagers wrapped up walk past Hugo in a T-shirt
  { id: "2a", f0: 161, f1: 288, place: "A", cam: move(161, 288, [[-1.8, 1.4, 6.9], [0.4, 1.1, 1.0], 48], [[-0.7, 1.4, 6.1], [0.5, 1.1, 1.0], 46]),
    actors: (F) => [standA(HUGO, HS, F, { look: [0, 6], face: F_SMIRK }), walkA(VILLAGER_A, [-6, 2.3], [5, 2.3], 150, F, { face: F_COLD }), walkA(VILLAGER_B, [5.5, -0.3], [-5, -0.3], 165, F, { face: F_COLD }),
      walkA(VILLAGER_C, [-5, -1.6], [4, -1.6], 200, F, { face: F_COLD })], world: () => ({ snow: { amount: 0.7, wind: 0.8 } }) },
  // 2 · "Toi ? Un tee-shirt." push in
  { id: "2b", f0: 288, f1: 326, place: "A", cam: move(288, 326, [[0.75, 1.5, 3.4], [0.6, 1.32, 1.1], 38], [[0.68, 1.5, 2.85], [0.6, 1.36, 1.1], 36]),
    actors: (F) => [standA(HUGO, HS, F, { look: [0.7, 4], face: F_GRIN })], world: () => ({ snow: { amount: 0.7 } }) },
  // 3 · "Parce que toi, tu ne sens jamais le froid."
  { id: "3a", f0: 326, f1: 392, place: "A", cam: move(326, 392, [[2.6, 1.3, 4.6], [0.6, 1.2, 1.1], 44], [[1.6, 1.4, 4.9], [0.6, 1.2, 1.1], 44]),
    actors: (F) => [standA(HUGO, HS, F, { look: [1.6, 4.9], face: F_PROUD })], world: () => ({ snow: { amount: 1, wind: 1 } }) },
  // 3 · "Jamais."
  { id: "3b", f0: 392, f1: 414, place: "A", cam: move(392, 414, [[0.64, 1.55, 3.0], [0.6, 1.45, 1.1], 32], [[0.63, 1.55, 2.8], [0.6, 1.45, 1.1], 32]),
    actors: (F) => [standA(HUGO, HS, F, { look: [0.6, 3], face: F_SQUINT })], world: () => ({ snow: { amount: 1 } }) },
  // 3 · "ni la neige qui glisse dans ton cou": a clump of snow drops on him, he laughs
  { id: "3c", f0: 414, f1: NI2, place: "A", cam: move(414, 462, [[1.9, 1.35, 4.1], [0.6, 1.35, 1.1], 42], [[1.7, 1.35, 3.9], [0.6, 1.35, 1.1], 42]),
    actors: (F) => [standA(HUGO, HS, F, { look: [1.8, 4], face: F >= 432 ? F_LAUGH(F) : F_GRIN, bob: F >= 432 && F < 440 ? -0.04 : 0 })],
    props: (F) => { const y = Math.max(1.75, 3.2 - 0.5 * 9.8 * ((F - 418) / 30) ** 2); return F < 418 ? [] : F < 433 ? [{ kind: "lump", at: [HS[0] + 0.05, y, HS[1] + 0.05], s: 0.16 }]
      : Array.from({ length: 7 }, (_, i) => ({ kind: "ball" as const, at: [HS[0] + Math.cos(i) * 0.05 * (F - 432), 1.8 - 0.02 * (F - 432) * (1 + i % 3), HS[1] + Math.sin(i * 1.7) * 0.04 * (F - 432)] as V3, s: 0.04 })).filter((p) => p.at[1] > 0.1); },
    world: () => ({ snow: { amount: 0.8 } }) },
  // 3 · "ni l'eau glacée du lac": the swimming hole at the end of the pontoon
  { id: "3d", f0: NI2, f1: NI3, place: "A", cam: move(462, 505, [[4.6, 1.5, 19.5], [7, -0.4, 27], 50], [[5.4, 1.35, 20.6], [7.2, -0.45, 27.5], 48]),
    actors: () => [], world: () => ({ snow: { amount: 0.6 } }) },
  // 3 · "ni le vent qui coupe les joues": a gust full of snow, he does not even blink
  { id: "3e", f0: NI3, f1: 560, place: "A", cam: move(505, 560, [[-1.8, 1.5, 3.5], [0.6, 1.3, 1.1], 42], [[-1.3, 1.5, 3.7], [0.6, 1.3, 1.1], 40]),
    actors: (F) => [standA(HUGO, HS, F, { look: [-1.5, 3.6], face: F_PROUD, headTilt: -0.04 })], world: () => ({ snow: { amount: 1, wind: 9, fall: 0.4 } }) },
  // 4 · "Mais il y a une règle…"
  { id: "4a", f0: 560, f1: 608, place: "A", cam: move(560, 608, [[0.6, 1.7, 6.2], [0.6, 1.2, 1.1], 40], [[0.6, 1.6, 5.0], [0.6, 1.25, 1.1], 38]),
    actors: (F) => [standA(HUGO, HS, F, { look: [0.6, 5], face: F_SMIRK })], world: () => ({ snow: { amount: 0.5 } }) },
  // 4 · "Ton corps, lui, gèle quand même." the blue-white creeps into his face
  { id: "4b", f0: 608, f1: 690, place: "A", cam: move(608, 690, [[1.15, 1.52, 2.95], [0.6, 1.45, 1.1], 36], [[0.9, 1.52, 2.5], [0.6, 1.47, 1.1], 34]),
    actors: (F) => [standA(HUGO, HS, F, { look: [1, 3], face: F_SMIRK, skin: [COLD_SKIN, ramp(F, 615, 680) * 0.85] })], world: () => ({ snow: { amount: 0.6 } }) },
  // 4 · "Il ne te prévient juste plus." he smiles, he notices nothing
  { id: "4c", f0: 690, f1: 746, place: "A", cam: move(690, 746, [[0.7, 1.5, 2.6], [0.6, 1.42, 1.1], 36], [[0.8, 1.45, 4.3], [0.6, 1.25, 1.1], 40]),
    actors: (F) => [standA(HUGO, HS, F, { look: [0.8, 4], face: F_GRIN, skin: [COLD_SKIN, 0.85 - 0.6 * ramp(F, 720, 746)] })], world: () => ({ snow: { amount: 0.6 } }) },
  // 5 · the title, over Hugo asleep in his room
  { id: "5a", f0: 746, f1: W_PREMIER, place: "B", cam: move(746, W_PREMIER, [[5.3, 1.7, 6.8], [6.0, 1.0, 0.8], 46], [[5.4, 1.55, 6.1], [6.2, 0.95, 0.8], 44], 0.3),
    actors: (F) => [hugoInBed(F, F_SLEEP)], props: () => [DUVET], world: (F) => ({ title: ramp(F, 750, 760) * (1 - ramp(F, W_PREMIER - 10, W_PREMIER)) }) },
  // 5 · "c'est ta petite sœur qui te réveille": Léa jumps on the bed
  { id: "5b", f0: W_PREMIER, f1: 900, place: "B", cam: move(W_PREMIER, 900, [[5.0, 1.45, 4.5], [6.5, 0.95, 0.7], 46], [[5.3, 1.4, 4.0], [6.6, 0.95, 0.7], 44]),
    actors: (F) => [hugoInBed(F, F >= 870 ? F_O : F_SLEEP), leaJumping(F)], props: () => [DUVET] },
  // 6 · "Elle s'appelle Léa, elle a sept ans et l'énergie d'un volcan."
  { id: "6a", f0: 900, f1: 1000, place: "A", cam: move(900, 1000, [[-1.6, 1.0, -3.0], [-0.55, 0.75, -5.6], 40], [[-1.35, 0.95, -3.4], [-0.55, 0.75, -5.6], 38]),
    actors: (F) => [standA(LEA, LEA_DOOR, F, { look: [0.6, -2.8], face: F_LAUGH(F), bob: Math.abs(Math.sin(F * 0.3)) * 0.35, handR: [0.55, 0.9, 0.2], handL: [-0.55, 0.9, 0.2] })], world: () => ({ snow: { amount: 0.8 } }) },
  // 6 · "Hugo ! Il a neigé ! Viens voir !" … "Tu sors en pyjama."
  { id: "6b", f0: 1000, f1: 1094, place: "A", cam: move(1000, 1094, [[3.7, 1.45, -1.0], [0, 0.9, -5.4], 46], [[3.3, 1.4, -1.5], [0.2, 0.9, -5.2], 44]),
    actors: (F) => [standA(LEA, LEA_DOOR, F, { look: [3, -1], face: F_GRIN, words: W_LEA_CALLS, handR: [0.6, 1.0, 0.3], bob: F < HUGO_OUT ? Math.abs(Math.sin(F * 0.3)) * 0.2 : 0 }),
      walkA(HUGO_PJ, [DOOR[0] + 0.3, DOOR[1] + 0.15], HUGO_SNOW, HUGO_OUT + 4, F, { face: F_GRIN, look: [3.3, -1.5] })], world: () => ({ snow: { amount: 0.8 } }) },
  // 6 · "Pieds nus." his bare feet in the snow
  { id: "6c", f0: 1094, f1: 1115, place: "A", cam: move(1094, 1115, [[2.45, 0.55, -4.2], [0.85, 0.2, -4.55], 40], [[2.35, 0.52, -4.25], [0.85, 0.2, -4.55], 38]),
    actors: (F) => [standA(HUGO_PJ, HUGO_SNOW, F, { look: [2, -2], sink: 0.08, face: F_GRIN })], world: () => ({ snow: { amount: 0.6 } }) },
  // 6 · "Dans la neige jusqu'aux chevilles."
  { id: "6d", f0: 1115, f1: 1169, place: "A", cam: move(1115, 1169, [[2.5, 1.0, -2.35], [0.85, 0.85, -4.55], 42], [[2.1, 1.1, -2.6], [0.85, 0.9, -4.55], 42]),
    actors: (F) => [standA(HUGO_PJ, HUGO_SNOW, F, { look: [2.3, -2.4], sink: 0.08, face: F_PROUD, handR: [0.55, 0.3, 0.1], handL: [-0.55, 0.3, 0.1] })], world: () => ({ snow: { amount: 0.8 } }) },
  // 6 · "Léa te regarde comme si tu venais d'une autre planète."
  { id: "6e", f0: 1169, f1: 1247, place: "A", cam: move(1169, 1247, [[-1.7, 1.1, -3.9], [-0.55, 0.72, -5.6], 40], [[-1.35, 1.05, -3.65], [-0.55, 0.72, -5.6], 38]),
    actors: (F) => [standA(LEA, LEA_DOOR, F, { look: HUGO_SNOW, face: F_O }), standA(HUGO_PJ, HUGO_SNOW, F, { look: LEA_DOOR, sink: 0.08, face: F_GRIN })], world: () => ({ snow: { amount: 0.8 } }) },
  // 7 · "T'es vraiment bizarre, toi."
  { id: "7a", f0: 1247, f1: 1293, place: "A", cam: move(1247, 1293, [[0.15, 0.95, -3.85], [-0.55, 0.75, -5.6], 36], [[0.05, 0.95, -4.0], [-0.55, 0.75, -5.6], 35]),
    actors: (F) => [standA(LEA, LEA_DOOR, F, { look: HUGO_SNOW, face: F_ANGRY, words: W_LEA_BIZ, handR: [0.42, 0.2, -0.05], handL: [-0.42, 0.2, -0.05] }), standA(HUGO_PJ, HUGO_SNOW, F, { look: LEA_DOOR, sink: 0.08 })],
    world: () => ({ snow: { amount: 0.8 } }) },
  // 7 · "Tu lui réponds que tu es surtout imbattable." hands on hips
  { id: "7b", f0: 1293, f1: 1369, place: "A", cam: move(1293, 1369, [[-0.45, 1.45, -2.55], [0.85, 1.3, -4.55], 38], [[-0.3, 1.45, -2.75], [0.85, 1.3, -4.55], 37]),
    actors: (F) => [standA(HUGO_PJ, HUGO_SNOW, F, { look: [-0.4, -2.6], sink: 0.08, face: F_PROUD, handR: [0.42, 0.2, -0.05], handL: [-0.42, 0.2, -0.05], headTilt: -0.06 })], world: () => ({ snow: { amount: 0.8 } }) },
  // 8 · "Et c'est vrai…" the snowball field from above
  { id: "8a", f0: 1369, f1: 1394, place: "A", cam: move(1369, 1394, [[1.0, 3.6, 2.0], [7, 0.4, 9.5], 50], [[1.6, 3.1, 3.4], [7, 0.4, 9.5], 50]),
    actors: (F) => kids(F, "fight"), world: () => ({ snow: { amount: 0.4 } }) },
  // 8 · "tu restes allongé dans la poudreuse": Hugo flat in the snow, the snowballs miss him
  { id: "8b", f0: 1394, f1: 1498, place: "A", cam: move(1394, 1498, [[5.0, 0.85, 13.6], [7.2, 0.45, 9.6], 50], [[6.1, 0.8, 13.3], [7.2, 0.45, 9.6], 50]),
    actors: (F) => [hugoProne(F, F_SQUINT), ...kids(F, "fight")], props: (F) => throws(F), world: () => ({ snow: { amount: 0.4 } }) },
  // 8 · "Vingt minutes."
  { id: "8c", f0: 1498, f1: 1525, place: "A", cam: move(1498, 1525, [[6.7, 0.45, 8.6], [5.1, 0.3, 9.1], 40], [[6.5, 0.43, 8.7], [5.1, 0.3, 9.1], 38]),
    actors: (F) => [hugoProne(F, F_SQUINT)], world: () => ({ snow: { amount: 0.8 } }) },
  // 8 · "Sans bouger, comme un sniper." behind him, the kids far away
  { id: "8d", f0: 1525, f1: 1572, place: "A", cam: move(1525, 1572, [[3.3, 0.72, 8.9], [10, 0.9, 9.8], 40], [[3.5, 0.7, 9.0], [10, 0.9, 9.8], 38]),
    actors: (F) => [hugoProne(F, F_SQUINT), ...kids(F, "fight")], props: (F) => throws(F), world: () => ({ snow: { amount: 0.5 } }) },
  // 8 · "Les autres ne tiennent pas deux minutes." they shiver
  { id: "8e", f0: 1572, f1: 1633, place: "A", cam: move(1572, 1633, [[7.4, 1.4, 15.0], [10.2, 0.9, 9.9], 46], [[7.9, 1.4, 14.6], [10.2, 0.9, 9.9], 46]),
    actors: (F) => kids(F, "shiver"), world: () => ({ snow: { amount: 0.6, wind: 2 } }) },
  // 8 · "Ils finissent tous par rentrer, les doigts rouges, en soufflant dans leurs mains."
  { id: "8f", f0: 1633, f1: 1744, place: "A", cam: move(1633, 1744, [[5.8, 1.5, 13.2], [9, 0.9, 7], 50], [[6.2, 1.5, 12.6], [9, 0.9, 5], 50]),
    actors: (F) => [hugoProne(F, F_SQUINT), ...kids(F, "leave")], world: () => ({ snow: { amount: 0.6 } }) },
  // 8 · "Toi, tu restes. Tu gagnes. À chaque fois." he stands up, arms up
  { id: "8g", f0: 1744, f1: 1820, place: "A", cam: move(1744, 1820, [[2.3, 1.1, 12.6], [4.5, 0.9, 9.2], 42], [[2.8, 1.2, 12.1], [4.5, 1.0, 9.2], 42]),
    actors: (F) => [F < 1779 ? hugoProne(F, F_PROUD) : standA(HUGO, FIELD.hugo, F, { look: [2.5, 12.4], face: F_LAUGH(F), handR: ramp(F, 1779, 1786) > 0.5 ? [0.55, 1.45, 0.2] : [0.5, 0.4, 0.1], handL: ramp(F, 1779, 1786) > 0.5 ? [-0.55, 1.45, 0.2] : [-0.5, 0.4, 0.1] })],
    world: () => ({ snow: { amount: 0.6 } }) },
  // 9 · "À l'arrêt de bus, ton meilleur ami Malik grelotte sous trois couches de vêtements."
  { id: "9a", f0: 1820, f1: 1939, place: "A", cam: move(1820, 1939, [[11.0, 1.5, -1.5], [14.4, 1.1, 3.5], 45], [[11.6, 1.5, -1.2], [14.4, 1.1, 3.5], 44]),
    actors: (F) => [malikCold(F)], world: () => ({ snow: { amount: 0.9, wind: 1.5 } }) },
  // 9 · "Il te voit arriver en short."
  { id: "9b", f0: 1939, f1: 1984, place: "A", cam: move(1939, 1984, [[9.4, 1.4, -2.2], [11.5, 1.0, 2.6], 50], [[9.8, 1.4, -2.0], [12, 1.0, 2.7], 50]),
    actors: (F) => [malikCold(F, F_O), walkA(HUGO_JACKET, [10.2, 2.0], BUS.hugo, 1932, F, { face: F_GRIN, look: BUS.malik })], world: () => ({ snow: { amount: 0.9 } }) },
  // 9 · "Mec. On est en janvier."
  { id: "9c", f0: 1984, f1: 2035, place: "A", cam: move(1984, 2035, [[13.4, 1.35, 1.4], [14.4, 1.25, 3.45], 36], [[13.5, 1.35, 1.55], [14.4, 1.25, 3.45], 35]),
    actors: (F) => [malikCold(F, F_COLD, W_MALIK), standA(HUGO_JACKET, BUS.hugo, F, { look: BUS.malik })], world: () => ({ snow: { amount: 0.9 } }) },
  // 9 · "Tu hausses les épaules."
  { id: "9d", f0: 2035, f1: 2071, place: "A", cam: move(2035, 2071, [[14.0, 1.4, 0.9], [13.15, 1.35, 2.85], 38], [[13.9, 1.42, 1.05], [13.15, 1.35, 2.85], 37]),
    actors: (F) => { const s = Math.sin(Math.PI * ramp(F, 2040, 2062)); return [standA(HUGO_JACKET, BUS.hugo, F, { look: [14, 1], face: F_GRIN, handR: [0.62, 0.35 + 0.45 * s, 0.25], handL: [-0.62, 0.35 + 0.45 * s, 0.25], bob: 0.05 * s, headTilt: 0.08 * s })]; },
    world: () => ({ snow: { amount: 0.9 } }) },
  // 9 · "Tu lui proposes ta veste, que tu portes uniquement pour faire plaisir à ta mère."
  { id: "9e", f0: 2071, f1: 2177, place: "A", cam: move(2071, 2177, [[13.7, 1.4, -1.0], [13.8, 1.1, 3.1], 46], [[13.85, 1.4, -0.45], [13.8, 1.1, 3.1], 45]),
    actors: (F) => [malikCold(F, F_O), standA(HUGO_JACKET, BUS.hugo, F, { look: BUS.malik, face: F_GRIN, handR: ramp(F, 2090, 2098) > 0.5 ? [0.35, 0.75, 0.55] : [0.5, 0.05, 0.12] })], world: () => ({ snow: { amount: 0.9 } }) },
  // 9 · "Il accepte. Il la met par-dessus les siennes."
  { id: "9f", f0: 2177, f1: 2252, place: "A", cam: move(2177, 2252, [[13.85, 1.4, -0.3], [13.8, 1.1, 3.1], 45], [[13.9, 1.4, 0.1], [13.8, 1.1, 3.1], 44]),
    actors: (F) => { const on = F >= 2202, arms = Math.sin(Math.PI * ramp(F, 2202, 2240));
      return [standA(on ? MALIK_ONION : MALIK, BUS.malik, F, { look: [13.8, 0], face: on ? F_PROUD : F_GRIN, handR: [0.55, 0.3 + 0.9 * arms, 0.15], handL: [-0.55, 0.3 + 0.9 * arms, 0.15] }),
        standA(HUGO, BUS.hugo, F, { look: BUS.malik, face: F_GRIN })]; }, world: () => ({ snow: { amount: 0.9 } }) },
  // 9 · "Il ressemble à un oignon."
  { id: "9g", f0: 2252, f1: 2293, place: "A", cam: move(2252, 2293, [[13.9, 1.35, 0.6], [14.1, 1.1, 3.3], 42], [[13.95, 1.35, 0.85], [14.1, 1.1, 3.3], 40]),
    actors: (F) => [standA(MALIK_ONION, BUS.malik, F, { look: [14.15, 1.6], face: F_FLAT, handR: [0.62, 0.2, 0.05], handL: [-0.62, 0.2, 0.05] }), standA(HUGO, BUS.hugo, F, { look: BUS.malik, face: F_LAUGH(F) })],
    world: () => ({ snow: { amount: 0.9 } }) },
  // 10 · "À la maison, c'est la guerre du thermostat."
  { id: "10a", f0: 2293, f1: 2350, place: "B", cam: move(2293, 2350, [[-0.6, 1.75, 7.6], [-0.4, 1.1, 1.0], 48], [[-0.4, 1.65, 7.0], [-0.4, 1.1, 1.0], 48]),
    actors: (F) => [mother(F, F_ANGRY), standA(HUGO, LIVE.hugoWin, F, { look: LIVE.thermo, face: F_ANGRY }, 0)], world: () => ({ thermostat: 21 }) },
  // 10 · "Ta mère le pousse à vingt-trois degrés." close on the thermostat
  { id: "10b", f0: 2350, f1: 2405, place: "B", cam: move(2350, 2405, [[2.35, 1.55, 1.25], [1.6, 1.42, 0.0], 42], [[2.25, 1.52, 1.15], [1.6, 1.44, 0.0], 40]),
    actors: (F) => [mother(F, F_PROUD, true)], world: (F) => ({ thermostat: F < 2368 ? 21 : F < 2384 ? 22 : 23 }) },
  // 10 · "Toi, tu as l'impression de vivre dans un four…"
  { id: "10c", f0: 2405, f1: 2470, place: "B", cam: move(2405, 2470, [[-1.55, 1.45, 3.3], [-2.35, 1.3, 0.9], 38], [[-1.7, 1.45, 3.1], [-2.35, 1.3, 0.9], 36]),
    actors: (F) => [standA(HUGO, LIVE.hugoWin, F, { look: [-1.6, 3.2], face: F_HOT, skin: [HOT_SKIN, 0.5], handR: [0.3, 1.35 + 0.12 * Math.sin(F * 0.9), 0.45] }, 0)], world: () => ({ thermostat: 23 }) },
  // 10 · "alors tu ouvres les fenêtres." / "Elle les referme." / "Tu les rouvres."
  { id: "10d", f0: 2470, f1: 2565, place: "B", cam: move(2470, 2565, [[-1.3, 1.55, 3.7], [-2.9, 1.3, 0.3], 46], [[-1.1, 1.55, 3.9], [-2.9, 1.3, 0.3], 46]),
    actors: (F) => windowWar(F), world: (F) => ({ thermostat: 23, windows: [windowOpenAt(F), 0] }) },
  // 11 · "Hugo ! On ne chauffe pas la montagne !"
  { id: "11a", f0: 2565, f1: W11, place: "B", cam: move(2565, W11, [[-0.9, 1.6, 5.6], [-2.4, 1.2, 0.6], 46], [[-1.1, 1.6, 5.2], [-2.4, 1.2, 0.6], 44]),
    actors: (F) => [standA(MOTHER, [-1.7, 1.5], F, { look: LIVE.hugoWin, face: F_ANGRY, words: W_MERE_SAYS, handR: [0.45, 0.95, 0.45] }, 0), standA(HUGO, LIVE.hugoWin, F, { look: [-1.7, 1.5], face: F_FLAT }, 0)],
    world: (F) => ({ thermostat: 23, windows: [1 - ramp(F, W11 - 25, W11 - 8), 0] }) },
  // 11 · "Le soir, toute la famille se serre sous les plaids devant la télé."
  { id: "11b", f0: W11, f1: 2725, place: "B", cam: move(W11, 2725, [[-0.9, 1.55, 6.3], [-1.3, 0.85, 1.0], 50], [[-0.8, 1.5, 5.8], [-1.3, 0.85, 1.0], 50]),
    actors: (F) => [...sofa(F), hugoArmchair(F, false)], props: (F) => [...plaids(), ...cone(F)], world: () => ({ thermostat: 23, evening: 1 }) },
  // 11 · "Toi, tu manges une glace à la vanille."
  { id: "11c", f0: 2725, f1: 2788, place: "B", cam: move(2725, 2788, [[-2.6, 1.2, 3.7], [-3.4, 0.95, 2.0], 38], [[-2.75, 1.2, 3.55], [-3.4, 0.98, 2.0], 37]),
    actors: (F) => [hugoArmchair(F, true)], props: (F) => cone(F), world: () => ({ evening: 1 }) },
  // 11 · "En plein mois de janvier."
  { id: "11d", f0: 2788, f1: 2829, place: "B", cam: move(2788, 2829, [[-1.8, 1.5, 5.4], [-2.6, 1.15, 1.0], 44], [[-1.6, 1.5, 5.1], [-2.6, 1.15, 1.0], 43]),
    actors: (F) => [...sofa(F), hugoArmchair(F, true)], props: (F) => [...plaids(), ...cone(F)], world: () => ({ evening: 1 }) },
  // 11 · "Léa te la vole à moitié, évidemment."
  { id: "11e", f0: 2829, f1: 2891, place: "B", cam: move(2829, 2891, [[-2.15, 1.2, 4.7], [-3.05, 0.95, 2.2], 42], [[-2.3, 1.2, 4.5], [-3.05, 0.95, 2.2], 41]),
    actors: (F) => [hugoArmchair(F, F < 2846), leaThief(F)], props: (F) => cone(F), world: () => ({ evening: 1 }) },
];

// ---------- the bits of acting used above ----------
const BED = SPOTS.bed, DUVET: Prop = { kind: "duvet", at: [BED.x - 0.35, BED.topY + 0.07, BED.z], size: [1.3, 0.12, 0.9] };
/** Hugo sitting up in bed (legs under the duvet towards −x), his back on the pillow */
function hugoInBed(F: number, face: Face): Actor {
  const at = D2([BED.x + 0.55, BED.z]), turn = -Math.PI / 2;
  const pose = sit({ at, turn, seatY: m2D(BED.topY - 0.02), legsStraight: true, feetOut: 1.15, lean: -0.22, head: { turn: turn + 0.9, tilt: 0.12 },
    handR: [0.45, 0.25, 0.45], handL: [-0.45, 0.25, 0.45], face: { ...face, blink: face.eyes === "line" ? 0 : blinkAt(F, BL) } });
  return { id: "hugo", style: HUGO_PJ.style, pose, y: 0 };
}
/** Léa jumping on the mattress next to him (she is small: size 0.75) */
function leaJumping(F: number): Actor {
  const ph = (F % 16) / 16, hop = Math.sin(Math.PI * ph) * 0.42, at: [number, number] = [BED.x - 0.45, BED.z + 0.05];
  const a = standA(LEA, at, F, { look: [5.2, 4.2], face: F_LAUGH(F), handR: [0.55, 1.1, 0.2], handL: [-0.55, 1.1, 0.2] }, BED.topY + 0.02 + hop);
  return a;
}
/** Hugo flat in the powder like a sniper: a low drawn pose, the card stays upright */
function hugoProne(F: number, face: Face): Actor {
  const atM = FIELD.hugo, at = D2(atM), turn = Math.PI / 2 - 0.15;   // facing +x, the kids
  const c = local([at[0], 0.32, at[1]], turn, 0, 0, -0.2);
  const pose: Pose3 = { hips: c, turn, lean: [Math.sin(turn) * 1.25, Math.cos(turn) * 1.25], head: { turn: turn - 0.6, tilt: -0.35 },
    footR: { p: local([at[0], 0.06, at[1]], turn, 0.22, 0, -1.25), heading: turn, toe: 1.2 }, footL: { p: local([at[0], 0.06, at[1]], turn, -0.22, 0, -1.3), heading: turn, toe: 1.2 },
    kneePoleR: local([0, 0, 0], turn, 0.2, -1, 0.3), kneePoleL: local([0, 0, 0], turn, -0.2, -1, 0.3),
    handR: local([at[0], 0.12, at[1]], turn, 0.3, 0, 1.0), handL: local([at[0], 0.12, at[1]], turn, -0.35, 0, 0.85), face: { ...face, blink: blinkAt(F, BL) } };
  return { id: "hugo", style: HUGO.style, pose, y: groundAt(atM[0], atM[1]) - 0.06 };
}
/** the kids of the snowball fight: they throw (fight), shiver (shiver) or go home blowing in their hands (leave) */
function kids(F: number, mode: "fight" | "shiver" | "leave"): Actor[] {
  const cast = [KID_A, KID_B, MALIK];
  return cast.map((m, i) => { const at = FIELD.kids[i];
    if (mode === "leave") return walkA(m, at, [at[0] - 1.5 + i, 3.2], 1640 + i * 9, F, { face: F_COLD, handsToMouth: true });
    if (mode === "shiver") { const j = 0.025 * Math.sin(F * 2.1 + i); return standA(m, at, F, { look: [8.5, 13.8], face: F_COLD, bob: j, handR: [0.18, 0.75, 0.35], handL: [-0.18, 0.75, 0.35], blinkOff: i * 17 }); }
    const throwF = THROWS.filter((t) => t.from === at).map((t) => t.f0).find((t) => F >= t - 8 && F < t + 6);
    const wind = throwF ? (F < throwF ? ramp(F, throwF - 8, throwF) : 1 - ramp(F, throwF, throwF + 6)) : 0;
    return standA(m, at, F, { look: FIELD.hugo, face: F_GRIN, handR: [0.4 + 0.1 * wind, 0.4 + 1.3 * wind, -0.3 * wind + 0.3 * (1 - wind)], blinkOff: i * 23 }); });
}
function throws(F: number): Prop[] {
  return THROWS.map((t) => ball(F, t.f0, [t.from[0] - 0.2, groundAt(t.from[0], t.from[1]) + 1.5, t.from[1]], [FIELD.hugo[0] + t.miss[0], groundAt(FIELD.hugo[0], FIELD.hugo[1]) + 0.05, FIELD.hugo[1] + t.miss[1]], 20, 1.2)).filter((p): p is Prop => !!p);
}
/** Malik shivering under the bus shelter, teeth chattering */
function malikCold(F: number, face: Face = F_COLD, words?: Word[]): Actor {
  const j = 0.03 * Math.sin(F * 2.3);
  return standA(MALIK, BUS.malik, F, { look: [12, -0.5], face, words, bob: j, handR: [0.2, 0.8, 0.38], handL: [-0.2, 0.78, 0.38] });
}
/** the mother at the thermostat (reaching it when `press`) */
function mother(F: number, face: Face, press = false): Actor {
  const at: [number, number] = press ? [SPOTS.thermostat.x - 0.55, 0.55] : LIVE.thermo, look: [number, number] = press ? [SPOTS.thermostat.x, 0] : [-0.4, 6];
  return standA(MOTHER, at, F, { look, face, turnOff: press ? 0 : -0.35, handRAt: press ? handW([SPOTS.thermostat.x - 0.03, SPOTS.thermostat.y - 0.02 + 0.015 * Math.sin(Math.PI * ramp(F, 2362, 2372)) + 0.015 * Math.sin(Math.PI * ramp(F, 2378, 2388)), 0.12], 0) : undefined,
    handR: [0.48, 0.1, 0.12] }, 0);
}
/** the window war: Hugo opens (2470-), the mother shuts (2509-), Hugo opens again (2539-) */
const windowOpenAt = (F: number) => F < 2509 ? ramp(F, 2478, 2494) : F < 2539 ? 1 - ramp(F, 2512, 2526) : ramp(F, 2542, 2556);
function windowWar(F: number): Actor[] {
  const hugoAtWin = F < 2509 || F >= 2539, w = LIVE.window, hand = (dx: number): V3 => handW([w[0] + dx, 1.45, 0.35], 0);
  const hugo = hugoAtWin ? standA(HUGO, [w[0] + 0.15, 0.85], F, { look: [w[0], 0], face: F_HOT, handRAt: hand(0.35), handLAt: hand(-0.35) }, 0)
    : standA(HUGO, [-1.75, 1.4], F, { look: [w[0], 0.6], face: F_ANGRY }, 0);
  const mom = !hugoAtWin ? standA(MOTHER, [w[0] - 0.1, 0.85], F, { look: [w[0], 0], face: F_ANGRY, handRAt: hand(0.35), handLAt: hand(-0.35) }, 0)
    : standA(MOTHER, F < 2509 ? [-1.2, 2.6] : [-1.5, 2.2], F, { look: [w[0], 0.6], face: F_ANGRY, handR: [0.42, 0.2, -0.05], handL: [-0.42, 0.2, -0.05] }, 0);
  return [hugo, mom];
}
/** the family on the sofa under the plaids: the mother, Léa, Mamie */
const SOFA = SPOTS.sofa;
function seated(m: CastMember, xM: number, F: number, face: Face, o: { handR?: V3; handL?: V3; handRAt?: V3; headTurn?: number } = {}): Actor {
  const k = m.style.size ?? 1, seat = SOFA.seatY + 0.07, at = D2([xM, SOFA.z + 0.08]), turn = 0;
  const pose = sit({ at, turn, seatY: m2D(seat) / k, floorY: 0, head: { turn: turn + (o.headTurn ?? 0), tilt: 0.02 }, handR: o.handR ?? [0.32, 0.15, 0.45], handL: o.handL ?? [-0.32, 0.15, 0.45], handRAt: o.handRAt,
    face: { ...face, blink: blinkAt(F, BL.map((b) => b + Math.round(xM * 37))) } });
  return { id: m.id, style: m.style, pose, y: 0 };
}
function sofa(F: number): Actor[] {
  return [seated(MOTHER, SOFA.x - 0.75, F, F_FLAT), seated(LEA, SOFA.x, F, F_GRIN, { headTurn: -0.5 }), seated(MAMIE, SOFA.x + 0.75, F, MAMIE.face)];
}
const plaids = (): Prop[] => [{ kind: "plaidA", at: [SOFA.x - 0.4, SOFA.seatY + 0.2, SOFA.z + 0.5], size: [1.3, 0.05, 0.6] }, { kind: "plaidB", at: [SOFA.x + 0.6, SOFA.seatY + 0.21, SOFA.z + 0.5], size: [1.0, 0.05, 0.6] }];
/** Hugo in the armchair with his ice cream (cone in his right hand, by his mouth when licking) */
const ARM = SPOTS.armchair;
let lastHugoArm: Actor | null = null;
function hugoArmchair(F: number, licking: boolean): Actor {
  const at = D2([ARM.x + 0.05, ARM.z + 0.05]), turn = ARM.ry;
  const lick = licking ? Math.sin(Math.PI * ((F % 40) / 40)) : 0;
  const handR: V3 = licking ? [0.3, 0.95 + 0.1 * lick, 0.5] : [0.3, 0.6, 0.55];
  const face: Face = licking ? (lick > 0.6 ? { ...F_GRIN, mouth: "o" } : F_GRIN) : F >= 2846 && F < 2891 ? F_O : F_PROUD;
  const pose = sit({ at, turn, seatY: m2D(ARM.seatY + 0.08), floorY: 0, head: { turn: turn - 0.25, tilt: 0.02 }, handR, handL: [-0.36, 0.2, 0.42], face: { ...face, blink: blinkAt(F, BL) } });
  lastHugoArm = { id: "hugo", style: HUGO.style, pose, y: 0 }; return lastHugoArm;
}
/** Léa sneaks in by the armchair and takes the ice cream */
function leaThief(F: number): Actor {
  const at: [number, number] = [ARM.x + 0.85, ARM.z + 0.75];
  const reach = ramp(F, 2834, 2846), back = ramp(F, 2852, 2862);
  const arm = Math.min(reach, 1 - back * 0.7);
  return standA(LEA, at, F, { look: [ARM.x, ARM.z], face: F >= 2852 ? F_LAUGH(F) : F_GRIN, handR: [0.55 - 0.3 * arm, 0.6 + 0.9 * arm, 0.2 + 0.6 * arm] }, 0);
}
/** the cone: in Hugo's right hand, then in Léa's after the theft */
function cone(F: number): Prop[] {
  const h = hugoArmchair(F, F < 2846);
  if (F >= 2846 && F >= 2829) { const l = leaThief(F); const p = handOf(l, "R"); return [{ kind: "cone", at: [p[0], p[1] + 0.08, p[2]], s: 1.7 }]; }
  const p = handOf(h, "R"); return [{ kind: "cone", at: [p[0], p[1] + 0.08, p[2]], s: 1.7 }];
}
void lastHugoArm;


// ---------- block 2 (scenes 12-18, frames 2891-7165) ----------
const F_SCREAM: Face = { eyes: "line", mouth: "laugh", mouthOpen: 1, brows: { ang: 0.32, height: 0.07 }, eyesY: 0.03 };
const at2 = (a: Actor) => [a.pose.hips[0] * D_SCALE, a.pose.hips[2] * D_SCALE] as [number, number];

// 12 · the cross in the school yard
const COURT_Z = -6.2, PROF: [number, number] = [-21, -4.3];
const hugoRun = (F: number) => walkA(HUGO, [-31, COURT_Z], [-12, COURT_Z], 2875, F, { face: F_GRIN, speed: 2 });
const KIDS_RUN = [{ m: KID_A, from: [-33.6, -6.8] as [number, number], f0: 2860 }, { m: KID_B, from: [-34.8, -5.6] as [number, number], f0: 2864 }, { m: VILLAGER_C, from: [-36.2, -6.4] as [number, number], f0: 2856 }];
const runners = (F: number) => [hugoRun(F), ...KIDS_RUN.map((k, i) => walkA(k.m, k.from, [-14, k.from[1]], k.f0, F, { face: F_COLD, speed: 1.7, handsToMouth: i !== 1 }))];
const prof = (F: number) => standA(VILLAGER_A, PROF, F, { look: [at2(hugoRun(F))[0], COURT_Z], face: F_GRIN, handR: [0.45, 1.05, 0.35] });
const followHugo = (dx: number, y: number, dz: number, ty: number, fov: number) => (F: number): Cam => { const x = at2(hugoRun(F))[0]; return { pos: [x + dx, y, COURT_Z + dz], target: [x - 0.2, ty, COURT_Z], fov, roll: 0.5 * Math.sin(F / 40) }; };

// 13 · the new year plunge
const PONT_Y = ICE_Y + 0.52, WATER_Y = ICE_Y + 0.01, SINK = 1.27;
const ADULTS = [VILLAGER_A, VILLAGER_B, VILLAGER_C], ADULT_X = [6.45, 7.0, 7.55], JUMP = 3232;
function adultsPlunge(F: number): Actor[] {
  return ADULTS.map((m, i) => { const x = ADULT_X[i], f0 = JUMP + i * 5, t = Math.min(1, Math.max(0, (F - f0) / 14));
    if (F < f0) return standA(m, [x, 24.4], F, { look: [x, 30], face: F >= 3160 ? F_O : F_GRIN, handR: [0.5, 0.85, 0.25], handL: [-0.5, 0.85, 0.25], blinkOff: i * 19, bob: F > 3190 ? 0.03 * Math.sin(F * 0.9 + i) : 0 }, PONT_Y);
    const z = mix(24.4, 26.2 + i * 0.35, t), up = 0.55 * 4 * t * (1 - t), y = mix(PONT_Y, WATER_Y - SINK - 0.4, t) + up;
    const rise = ramp(F, f0 + 16, f0 + 26), yy = F < f0 + 16 ? y : mix(WATER_Y - SINK - 0.4, WATER_Y - SINK + 0.05 * Math.sin(F * 0.8 + i), rise);
    return standA(m, [x, z], F, { look: [x - 3, 20], face: F < f0 + 16 ? F_O : F_SCREAM, handR: [0.55, 1.5, 0.2], handL: [-0.55, 1.5, 0.2], blinkOff: i * 19 }, yy); });
}
const splashes = (F: number): Prop[] => ADULT_X.flatMap((x, i) => { const f0 = JUMP + i * 5 + 13, k = (F - f0) / 14; if (k < 0 || k > 1) return [];
  return Array.from({ length: 8 }, (_, j) => { const a = j * 0.785 + i, r = 0.25 + 0.6 * k; return { kind: "ball" as const, at: [x + Math.cos(a) * r, WATER_Y + 1.4 * k * (1 - k) * (1 + (j % 3) * 0.4), 26.2 + i * 0.35 + Math.sin(a) * r] as V3, s: 0.07 * (1 - 0.5 * k) }; }); });
const TOWELS: { at: [number, number]; color: string }[] = [{ at: [2.4, 16.6], color: "#e0b13c" }, { at: [3.5, 16.3], color: "#3f9bb8" }, { at: [4.6, 16.7], color: "#c95f8a" }];
const towels = (): Prop[] => TOWELS.map((t) => ({ kind: "box", at: [t.at[0], groundAt(t.at[0], t.at[1]) + 0.02, t.at[1]], size: [0.7, 0.03, 1.2], color: t.color }));
const adultsOut = (F: number) => ADULTS.map((m, i) => walkA(m, [6.1 + i * 0.5, 19.6 + i * 0.3], [TOWELS[i].at[0], TOWELS[i].at[1] + 0.35], 3296 + i * 6, F, { face: F_COLD, speed: 2, handsToMouth: true }));
const SWIM_A: [number, number] = [6.0, 26.2], SWIM_B: [number, number] = [BUOY.x - 0.8, BUOY.z - 0.55];
function hugoSwim(F: number): Actor {
  if (F < 3474) { const t = ramp(F, 3388, 3474), at: [number, number] = [mix(SWIM_A[0], SWIM_B[0], t), mix(SWIM_A[1], SWIM_B[1], t)], s = Math.sin(F * 0.35);
    return standA(HUGO, at, F, { look: [at[0] + 2, at[1] + 1.4], face: F_PROUD, handR: [0.45, 1.0 + 0.22 * s, 0.6], handL: [-0.45, 1.0 - 0.22 * s, 0.6] }, WATER_Y - SINK); }
  return standA(HUGO, SWIM_B, F, { look: [5.4, 24.2], face: F_PROUD, handR: [0.9, 1.05, 0], handL: [-0.9, 1.05, 0], headTilt: 0.14 }, WATER_Y - SINK + 0.12 + 0.03 * Math.sin(F * 0.15));
}
const clap = (F: number, i: number) => { const c = Math.abs(Math.sin(F * 0.42 + i)); return { handR: [0.05 + 0.14 * c, 0.95, 0.45] as V3, handL: [-0.05 - 0.14 * c, 0.95, 0.45] as V3 }; };
const CROWD: { m: CastMember; at: [number, number] }[] = [{ m: KID_A, at: [4.3, 18.0] }, { m: VILLAGER_B, at: [5.2, 18.5] }, { m: KID_B, at: [9.9, 18.3] }, { m: VILLAGER_A, at: [10.8, 17.8] }, { m: VILLAGER_C, at: [3.2, 17.6] }];
const crowd = (F: number) => CROWD.map((c, i) => standA(c.m, c.at, F, { look: [7.6, 28], face: F_LAUGH(F + i * 5), ...clap(F, i), blinkOff: i * 13 }));
const MALIK_FILM: [number, number] = [8.4, 18.7];
const malikFilm = (F: number, words?: Word[]) => standA(MALIK, MALIK_FILM, F, { look: [7.8, 28], face: F_GRIN, words, handR: [0.1, 1.05, 0.5], handL: [-0.1, 1.05, 0.5] });
const phoneIn = (a: Actor): Prop[] => { const r = handOf(a, "R"), l = handOf(a, "L"); return [{ kind: "box", at: [(r[0] + l[0]) / 2, (r[1] + l[1]) / 2 + 0.07, (r[2] + l[2]) / 2], size: [0.11, 0.2, 0.016], color: "#15161c", rot: a.pose.turn }]; };

// 15 · Mamie Jeanne, the red scarf, the wardrobe
function mamieChair(F: number, o: { face?: Face; knit?: boolean; headTurn?: number } = {}): Actor {
  const k = MAMIE.style.size ?? 1, at = D2([ARM.x + 0.05, ARM.z + 0.05]), turn = ARM.ry, w = Math.sin(F * 0.55);
  const hR: V3 = o.knit ? [0.13, 0.6 + 0.05 * w, 0.5] : [0.3, 0.45, 0.45], hL: V3 = o.knit ? [-0.13, 0.6 - 0.05 * w, 0.5] : [-0.3, 0.45, 0.45];
  const pose = sit({ at, turn, seatY: m2D(ARM.seatY + 0.08) / k, floorY: 0, head: { turn: turn + (o.headTurn ?? 0), tilt: 0.06 }, handR: hR, handL: hL, face: { ...(o.face ?? MAMIE.face), blink: blinkAt(F, BL.map((b) => b + 11)) } });
  return { id: "mamie", style: MAMIE.style, pose, y: 0 };
}
const knitting = (a: Actor): Prop[] => { const r = handOf(a, "R"), l = handOf(a, "L");
  return [{ kind: "box", at: [(r[0] + l[0]) / 2, (r[1] + l[1]) / 2 - 0.07, (r[2] + l[2]) / 2], size: [0.24, 0.14, 0.03], color: "#c42b2b", rot: a.pose.turn }]; };
const HUGO_GIFT: [number, number] = [-2.2, 2.3];
const hugoScarf = (F: number, face: Face = F_GRIN) => standA(HUGO, HUGO_GIFT, F, { look: [ARM.x, ARM.z], face, handR: [0.35, 1.45, 0.35], turnOff: 0.5 }, 0);
function scarf(a: Actor, F: number): Prop[] {
  const h = handOf(a, "R"), L = mix(0.7, 2.0, ramp(F, 3946, 3968)), v = Math.min(L, h[1] - 0.02), fl = L - v;
  const out: Prop[] = [{ kind: "box", at: [h[0], h[1] - v / 2, h[2]], size: [0.2, v, 0.03], color: "#c42b2b" }];
  if (fl > 0.01) out.push({ kind: "box", at: [h[0], 0.02, h[2] + fl / 2], size: [0.2, 0.03, fl], color: "#c42b2b" });
  return out;
}
const WARD: [number, number] = [4.15, 2.1];
const hugoWardrobe = (F: number, face: Face, look: [number, number] = [3.0, 2.1]) => {
  const reach = Math.sin(Math.PI * ramp(F, 4132, 4166));
  return standA(HUGO, WARD, F, { look, face, handRAt: reach > 0.05 ? handW([mix(4.05, 3.7, reach), 1.05, 2.0], 0) : undefined }, 0);
};

// 16 · Hugo shivering without knowing it, the body that shouts
const shake = (F: number, k: number) => k * Math.sin(F * 2.7);
const hugoShiver = (F: number, k: number, face: Face) => standA(HUGO, HS, F, { look: [1.2, 4], face, skin: [COLD_SKIN, 0.5], bob: shake(F + 3, k * 0.4),
  handR: [0.5 + shake(F, k), 0.1 + shake(F + 1, k), 0.15], handL: [-0.5 + shake(F + 2, k), 0.1 + shake(F + 4, k), 0.15] });

// 17-18 · the igloo behind the school, the white ears
const IG: [number, number] = [-25, -23], IG_Y = groundAt(IG[0], IG[1]) - 0.05;
const HUGO_IG: [number, number] = [-23.4, -23.9], MALIK_IG: [number, number] = [-26.5, -22.4];
const igloo = (): Prop => ({ kind: "igloo", at: [IG[0], IG_Y, IG[1]], s: 1.15 });
const hugoBuild = (F: number, o: StandOpts = {}) => standA(HUGO, HUGO_IG, F, { look: IG, face: F_GRIN, handR: [0.3, 0.55 + 0.08 * Math.sin(F * 0.6), 0.6], handL: [-0.3, 0.5 + 0.08 * Math.sin(F * 0.6 + 2), 0.6], ...o });
const W_EARS = wordsIn(6924, 6995);
function malikIgloo(F: number, words?: Word[]): Actor {
  const lift = ramp(F, 6832, 6856), froze = F >= 6880;
  const hand = (s: number): V3 => [s * 0.14, mix(0.5, 1.25, lift), mix(0.45, 0.75, lift)];
  if (F >= 6924) return standA(MALIK, MALIK_IG, F, { look: HUGO_IG, face: F_O, words, handR: [0.3, 1.25, 0.85] });
  return standA(MALIK, MALIK_IG, F, { look: froze ? HUGO_IG : IG, face: froze ? F_O : F_GRIN, handR: hand(1), handL: hand(-1) });
}
let lastBlock: V3 | null = null;
function lastBlockProp(F: number): Prop[] {
  if (F < 6832) return [];
  const a = malikIgloo(Math.min(F, 6860)), r = handOf(a, "R"), l = handOf(a, "L"), p: V3 = [(r[0] + l[0]) / 2, (r[1] + l[1]) / 2 + 0.06, (r[2] + l[2]) / 2];
  lastBlock = p; return [{ kind: "box", at: p, size: [0.34, 0.2, 0.22], color: "#f4f8fd", rot: a.pose.turn }];
}
void lastBlock;
const PALE = "#eef4ff";

const SHOTS2: Shot[] = [
  // 12 · "Au cours de sport, le prof t'adore."
  { id: "12a", f0: 2891, f1: 2951, place: "A", cam: move(2891, 2951, [[-16.6, 1.6, -1.2], [-23, 1.0, -6], 48], [[-17.2, 1.55, -1.6], [-23.5, 1.0, -6], 46]),
    actors: (F) => [prof(F), ...runners(F)], world: () => ({ snow: { amount: 0.5 } }) },
  // 12 · "Le cross dans la neige. Tu es le seul qui ne se plaint pas." the camera runs with him
  { id: "12b", f0: 2951, f1: 3033, place: "A", cam: followHugo(2.6, 1.3, 3.6, 0.95, 46), actors: (F) => runners(F), world: () => ({ snow: { amount: 0.6 } }) },
  // 12 · "Le seul qui sourit."
  { id: "12c", f0: 3033, f1: 3066, place: "A", cam: followHugo(1.3, 1.45, 1.9, 1.35, 34), actors: (F) => runners(F), world: () => ({ snow: { amount: 0.6 } }) },
  // 13 · "Et puis il y a le lac."
  { id: "13a", f0: 3066, f1: 3108, place: "A", cam: move(3066, 3108, [[1.5, 3.4, 11.5], [7.5, -0.3, 26.5], 50], [[2.2, 3.0, 12.6], [7.5, -0.3, 26.5], 50]),
    actors: (F) => adultsPlunge(F), props: () => towels(), world: () => ({ snow: { amount: 0.3 } }) },
  // 13 · "Chaque premier janvier, les adultes du village font le plongeon du nouvel an."
  { id: "13b", f0: 3108, f1: 3222, place: "A", cam: move(3108, 3222, [[3.6, 1.25, 22.6], [7, 0.6, 25], 44], [[3.9, 1.25, 23.0], [7, 0.6, 25.2], 42]),
    actors: (F) => adultsPlunge(F), world: () => ({ snow: { amount: 0.3 } }) },
  // 13 · "Ils sautent dans une eau à quatre degrés, ils hurlent,"
  { id: "13c", f0: 3222, f1: 3300, place: "A", cam: move(3222, 3300, [[3.2, 1.4, 22.4], [7, 0.0, 26.3], 46], [[3.4, 1.3, 22.8], [7, -0.2, 26.5], 44]),
    actors: (F) => adultsPlunge(F), props: (F) => splashes(F), world: () => ({ snow: { amount: 0.3 } }) },
  // 13 · "et ils ressortent en courant vers les serviettes."
  { id: "13d", f0: 3300, f1: 3388, place: "A", cam: move(3300, 3388, [[0.6, 1.6, 13.4], [4.2, 0.4, 17.6], 48], [[0.8, 1.6, 13.6], [3.8, 0.4, 17.2], 48]),
    actors: (F) => adultsOut(F), props: () => towels(), world: () => ({ snow: { amount: 0.3 } }) },
  // 13 · "Toi, tu nages tranquillement jusqu'à la bouée..."
  { id: "13e", f0: 3388, f1: 3467, place: "A", cam: move(3388, 3467, [[9.6, 0.85, 27.6], [6.8, -0.35, 26.6], 42], [[9.5, 0.8, 27.9], [7.3, -0.35, 27.4], 40]),
    actors: (F) => [hugoSwim(F)], world: () => ({ snow: { amount: 0.3 } }) },
  // 13 · "et tu fais même la planche."
  { id: "13f", f0: 3467, f1: 3509, place: "A", cam: move(3467, 3509, [[6.1, 0.35, 26.2], [7.6, -0.3, 28.05], 38], [[6.2, 0.3, 26.35], [7.6, -0.3, 28.05], 36]),
    actors: (F) => [hugoSwim(F)], world: () => ({ snow: { amount: 0.3 } }) },
  // 13 · "Sur la berge, les gens applaudissent."
  { id: "13g", f0: 3509, f1: 3585, place: "A", cam: move(3509, 3585, [[7.2, 0.95, 25.0], [7, 0.55, 18.3], 46], [[7.0, 0.95, 24.5], [7, 0.55, 18.3], 46]),
    actors: (F) => [...crowd(F), malikFilm(F)], props: (F) => phoneIn(malikFilm(F)), world: () => ({ snow: { amount: 0.3 } }) },
  // 14 · "Malik filme. Ça va faire un million de vues, je te jure."
  { id: "14a", f0: 3585, f1: 3671, place: "A", cam: move(3585, 3671, [[9.7, 1.3, 21.0], [8.4, 1.05, 18.7], 40], [[9.55, 1.3, 20.8], [8.4, 1.1, 18.7], 38]),
    actors: (F) => [malikFilm(F, wordsIn(3610, 3671))], props: (F) => phoneIn(malikFilm(F)), world: () => ({ snow: { amount: 0.3 } }) },
  // 15 · "Il n'y a qu'une personne qui ne rit pas. Ta grand-mère, Mamie Jeanne."
  { id: "15a", f0: 3671, f1: 3769, place: "B", cam: move(3671, 3769, [[-1.7, 1.4, 4.6], [-3.4, 0.95, 2.0], 42], [[-1.95, 1.35, 4.2], [-3.4, 0.95, 2.0], 40]),
    actors: (F) => [mamieChair(F, { knit: true, face: F_FLAT })], props: (F) => knitting(mamieChair(F, { knit: true })) },
  // 15 · "Elle tricote depuis soixante ans, et elle ne fait confiance qu'à la laine."
  { id: "15b", f0: 3769, f1: 3868, place: "B", cam: move(3769, 3868, [[-2.3, 1.35, 3.65], [-3.3, 0.95, 2.2], 40], [[-2.4, 1.32, 3.5], [-3.3, 0.95, 2.2], 38]),
    actors: (F) => [mamieChair(F, { knit: true })], props: (F) => knitting(mamieChair(F, { knit: true })) },
  // 15 · "Pour ton anniversaire, elle t'a offert une écharpe rouge. Deux mètres de long."
  { id: "15c", f0: 3868, f1: 3985, place: "B", cam: move(3868, 3985, [[-0.5, 1.45, 5.9], [-2.6, 1.0, 2.4], 46], [[-0.7, 1.45, 5.5], [-2.6, 1.0, 2.4], 44]),
    actors: (F) => [mamieChair(F, { headTurn: 0.5 }), hugoScarf(F, F >= 3946 ? F_O : F_GRIN)], props: (F) => scarf(hugoScarf(F), F) },
  // 15 · the label (2D card over this shot): 'Pour le jour où tu auras froid.'
  { id: "15d", f0: 3985, f1: 4088, place: "B", cam: move(3985, 4088, [[-1.3, 1.5, 4.1], [-2.5, 1.2, 2.3], 40], [[-1.4, 1.5, 3.9], [-2.5, 1.2, 2.3], 38]),
    actors: (F) => [mamieChair(F, { headTurn: 0.5 }), hugoScarf(F)], props: (F) => scarf(hugoScarf(F), 4000), world: () => ({ card: "label" }) },
  // 15 · "Tu la remercies."
  { id: "15e", f0: 4088, f1: 4122, place: "B", cam: move(4088, 4122, [[-0.9, 1.4, 5.0], [-2.8, 1.0, 2.4], 42], [[-1.0, 1.4, 4.8], [-2.8, 1.0, 2.4], 41]),
    actors: (F) => [mamieChair(F, { headTurn: 0.5, face: { ...F_GRIN } }), hugoScarf(F, F_GRIN)], props: (F) => scarf(hugoScarf(F), 4000) },
  // 15 · "Puis tu la ranges au fond de ton placard."
  { id: "15f", f0: 4122, f1: 4181, place: "B", cam: move(4122, 4181, [[5.7, 1.5, 4.4], [3.8, 1.1, 2.0], 44], [[5.5, 1.5, 4.2], [3.8, 1.1, 2.0], 43]),
    actors: (F) => [hugoWardrobe(F, F_SMIRK)], props: (F) => F < 4152 ? [{ kind: "ball", at: handOf(hugoWardrobe(F, F_SMIRK), "R"), s: 0.11, color: "#c42b2b" }] : [] },
  // 15 · "Ce jour-là n'arrivera jamais..."
  { id: "15g", f0: 4181, f1: 4230, place: "B", cam: move(4181, 4230, [[5.15, 1.55, 3.6], [4.15, 1.45, 2.1], 36], [[5.0, 1.55, 3.35], [4.15, 1.47, 2.1], 34]),
    actors: (F) => [hugoWardrobe(F, F_SMIRK, [5.1, 3.5])] },
  // 16 · the explanation, drawn on a card (Explain.tsx) over Hugo in the snow
  { id: "16a", f0: 4230, f1: 6413, place: "A", cam: move(4230, 6413, [[3.6, 2.2, 7.6], [0.6, 1.0, 1.1], 50], [[2.0, 1.8, 5.4], [0.6, 1.0, 1.1], 46], 0.3),
    actors: (F) => [standA(HUGO, HS, F, { look: [2, 6], face: F_SMIRK })], world: () => ({ snow: { amount: 0.5 }, card: "explain" }) },
  // 16 · "Alors parfois, en pleine neige, tes mains tremblent..."
  { id: "16b", f0: 6413, f1: 6503, place: "A", cam: move(6413, 6503, [[1.25, 0.95, 2.45], [0.6, 0.72, 1.1], 40], [[1.15, 0.9, 2.3], [0.6, 0.72, 1.1], 38]),
    actors: (F) => [hugoShiver(F, 0.035, F_SMIRK)], world: () => ({ snow: { amount: 0.9, wind: 2 } }) },
  // 16 · "et toi, tu ne sais même pas pourquoi."
  { id: "16c", f0: 6503, f1: 6567, place: "A", cam: move(6503, 6567, [[1.6, 1.45, 3.7], [0.6, 1.2, 1.1], 40], [[1.45, 1.45, 3.4], [0.6, 1.25, 1.1], 38]),
    actors: (F) => [hugoShiver(F, 0.035, F_O)], world: () => ({ snow: { amount: 0.9 } }) },
  // 16 · "Ton corps crie. Toi, tu n'entends rien."
  { id: "16d", f0: 6567, f1: 6626, place: "A", cam: move(6567, 6626, [[0.95, 1.5, 3.1], [0.6, 1.4, 1.1], 36], [[0.8, 1.5, 2.7], [0.6, 1.42, 1.1], 34]),
    actors: (F) => [hugoShiver(F, F < 6594 ? 0.06 : 0.035, F_GRIN)], world: (F) => ({ snow: { amount: 0.9 }, alarm: F < 6594 ? 0.5 + 0.5 * Math.sin(F * 0.5) : Math.max(0, 1 - (F - 6594) / 8) * 0.5 }) },
  // 17 · "Le premier avertissement arrive un mardi."
  { id: "17a", f0: 6626, f1: 6691, place: "A", cam: move(6626, 6691, [[-20.3, 2.4, -18.7], [-24.8, 0.7, -23.2], 46], [[-20.6, 2.3, -18.9], [-24.8, 0.7, -23.2], 46]),
    actors: (F) => [hugoBuild(F), malikIgloo(6800)], props: () => [igloo()], world: () => ({ snow: { amount: 0.4 } }) },
  // 17 · "Avec Malik, tu construis un igloo derrière l'école."
  { id: "17b", f0: 6691, f1: 6771, place: "A", cam: move(6691, 6771, [[-22.5, 1.5, -19.5], [-24.8, 0.9, -23.2], 44], [[-22.7, 1.5, -19.7], [-24.8, 0.9, -23.2], 43]),
    actors: (F) => [hugoBuild(F), malikIgloo(6800 + (F % 40))], props: () => [igloo()], world: () => ({ snow: { amount: 0.4 } }) },
  // 17 · "Deux heures. Sans gants, évidemment."
  { id: "17c", f0: 6771, f1: 6828, place: "A", cam: move(6771, 6828, [[-22.5, 1.2, -22.3], [-23.8, 0.8, -23.6], 38], [[-22.6, 1.18, -22.4], [-23.8, 0.8, -23.6], 36]),
    actors: (F) => [hugoBuild(F)], props: () => [igloo()], world: () => ({ snow: { amount: 0.5 } }) },
  // 17 · "Malik pose un dernier bloc, puis il s'arrête net et te fixe."
  { id: "17d", f0: 6828, f1: 6924, place: "A", cam: move(6828, 6924, [[-23.4, 1.55, -19.3], [-25.6, 1.05, -22.8], 44], [[-23.6, 1.55, -19.5], [-25.6, 1.05, -22.8], 42]),
    actors: (F) => [hugoBuild(F), malikIgloo(F)], props: (F) => [igloo(), ...lastBlockProp(F)], world: () => ({ snow: { amount: 0.5 } }) },
  // 18 · "Hugo... tes oreilles."
  { id: "18a", f0: 6924, f1: 6967, place: "A", cam: move(6924, 6967, [[-24.8, 1.5, -21.9], [-26.5, 1.3, -22.4], 38], [[-24.95, 1.5, -21.95], [-26.5, 1.3, -22.4], 36]),
    actors: (F) => [malikIgloo(F, W_EARS), hugoBuild(F, { look: MALIK_IG, face: F_GRIN, skin: [PALE, 0.9] })], props: (F) => [igloo(), ...lastBlockProp(F)], world: () => ({ snow: { amount: 0.5 } }) },
  // 18 · "Elles sont blanches."
  { id: "18b", f0: 6967, f1: 6993, place: "A", cam: move(6967, 6993, [[-23.25, 1.5, -22.1], [-23.4, 1.4, -23.9], 40], [[-23.26, 1.5, -22.2], [-23.4, 1.4, -23.9], 39]),
    actors: (F) => [hugoBuild(F, { look: MALIK_IG, face: F_O, skin: [PALE, 0.9] })], props: () => [igloo()], world: () => ({ snow: { amount: 0.5 } }) },
  // 18 · "Tu les touches. Rien. Pas de douleur, pas de picotement."
  { id: "18c", f0: 6993, f1: 7083, place: "A", cam: move(6993, 7083, [[-23.1, 1.5, -21.6], [-23.4, 1.3, -23.9], 44], [[-23.12, 1.5, -21.75], [-23.4, 1.32, -23.9], 43]),
    actors: (F) => { const t = ramp(F, 6996, 7008); return [hugoBuild(F, { look: MALIK_IG, face: F >= 7017 ? F_FLAT : F_O, skin: [PALE, 0.9], handR: [mix(0.3, 0.55, t), mix(0.55, 1.85, t), mix(0.6, 0.1, t)], handL: [mix(-0.3, -0.55, t), mix(0.5, 1.85, t), mix(0.6, 0.1, t)] })]; },
    props: () => [igloo()], world: () => ({ snow: { amount: 0.5 } }) },
  // 18 · "Juste... rien."
  { id: "18d", f0: 7083, f1: 7119, place: "A", cam: move(7083, 7119, [[-23.28, 1.52, -22.4], [-23.4, 1.45, -23.9], 36], [[-23.29, 1.52, -22.5], [-23.4, 1.45, -23.9], 35]),
    actors: (F) => [hugoBuild(F, { look: MALIK_IG, face: F_FLAT, skin: [PALE, 0.9], handR: [0.5, 0.1, 0.15], handL: [-0.5, 0.1, 0.15] })], props: () => [igloo()], world: () => ({ snow: { amount: 0.5 } }) },
  // 18 · "Malik court chercher la prof."
  { id: "18e", f0: 7119, f1: 7165, place: "A", cam: move(7119, 7165, [[-28.6, 1.9, -26.6], [-21.5, 1.0, -20.5], 46], [[-28.3, 1.9, -26.3], [-21, 1.0, -20.3], 46]),
    actors: (F) => [hugoBuild(F, { look: [-16.5, -19.5], face: F_FLAT, skin: [PALE, 0.9], handR: [0.5, 0.1, 0.15], handL: [-0.5, 0.1, 0.15] }), walkA(MALIK, MALIK_IG, [-16.5, -19.5], 7121, F, { face: F_O, speed: 2.1 })],
    props: () => [igloo()], world: () => ({ snow: { amount: 0.5 } }) },
];

// ---------- block 3 (scenes 19-28, frames 7165-10738) ----------
const F_SAD: Face = { eyes: "moon", lid: 0.5, mouth: "wavy", brows: { ang: 0.32, height: 0.06 }, eyesY: 0.02 };
const F_CRY: Face = { eyes: "line", mouth: "wavy", brows: { ang: 0.36, height: 0.07 }, eyesY: 0.02 };
const F_DAZED: Face = { eyes: "moon", lid: 0.65, mouth: "o", brows: { ang: 0.15, height: 0.0 }, eyesY: 0.02 };
const bandages = (a: Actor): Prop[] => (["R", "L"] as const).map((s) => ({ kind: "ball", at: handOf(a, s), s: 0.085, color: "#f6f7f9" }));
/** the bip-bip on Hugo's left wrist; its light blinks red when it rings */
const BEEPS = [8160, 8319, 8353, 8620, 7880, 8050];
const ringing = (F: number) => BEEPS.some((b) => F >= b && F < b + 22) && Math.floor(F / 4) % 2 === 0;
const bip = (a: Actor, F: number): Prop => { const h = handOf(a, "L"); return { kind: "bip", at: [h[0], h[1] + 0.07, h[2]], s: ringing(F) ? 1 : 0, rot: a.pose.turn }; };

// 19 · the kitchen: a basin of lukewarm water, the mother says nothing
const KT0 = SPOTS.kitchenTable, KT = { ...KT0, x: KT0.x - 0.42 }, HUGO_KT: [number, number] = [KT.x, KT.z + 0.7], MOM_KT: [number, number] = [KT.x - 0.75, KT.z + 0.35];
const basin = (): Prop => ({ kind: "basin", at: [KT.x, 0.78, KT.z + 0.15], s: 0.26 });
const hugoBasin = (F: number, face: Face = F_FLAT): Actor => {
  const turn = Math.PI, pose = sit({ at: D2(HUGO_KT), turn, seatY: m2D(0.5), floorY: 0, head: { turn: turn + 0.1, tilt: 0.04 },
    handR: [0, 0, 0], handL: [0, 0, 0], handRAt: handW([KT.x - 0.08, 0.86, KT.z + 0.15], 0), handLAt: handW([KT.x + 0.08, 0.86, KT.z + 0.17], 0), face: { ...face, blink: blinkAt(F, BL) } });
  return { id: "hugo", style: HUGO.style, pose, y: 0 };
};
const stool = (): Prop => ({ kind: "box", at: [HUGO_KT[0], 0.24, HUGO_KT[1] + 0.05], size: [0.42, 0.48, 0.42], color: "#9a6a3c" });

// 20 · the hospital
const HB = HSPOTS.bed, HUGO_BED: [number, number] = [HB.x - 0.1, HB.z + 0.42], DOC: [number, number] = [1.85, 2.75], MOM_H: [number, number] = [-0.85, 2.55];
const hugoBedside = (F: number, face: Face = F_FLAT): Actor => {
  const turn = 0.25, pose = sit({ at: D2(HUGO_BED), turn, seatY: m2D(HB.topY + 0.04), floorY: 0, head: { turn: turn + 0.2, tilt: 0.03 }, handR: [0.2, 0.3, 0.42], handL: [-0.2, 0.3, 0.42], face: { ...face, blink: blinkAt(F, BL) } });
  return { id: "hugo", style: HUGO_PJ.style, pose, y: 0 };
};
const W_DOC = wordsIn(7361, 7728);
const doctor = (F: number) => standA(DOCTOR, DOC, F, { look: HUGO_BED, face: F_FLAT, words: W_DOC, handR: [0.4, 0.75, 0.35] }, 0);
const momH = (F: number) => standA(MOTHER, MOM_H, F, { look: HUGO_BED, face: F_SAD, handR: [0.15, 0.85, 0.4], handL: [-0.15, 0.85, 0.4] }, 0);

// 21 · the bip-bip, Léa delighted
const HUGO_LR: [number, number] = [-1.0, 2.6], MOM_LR: [number, number] = [-0.3, 2.85], LEA_LR: [number, number] = [-0.25, 3.15];
const hugoBip = (F: number, o: StandOpts = {}) => standA(HUGO, HUGO_LR, F, { look: [0.6, 5.2], face: F_FLAT, handL: [-0.3, 0.85, 0.45], ...o }, 0);
const momBip = (F: number) => { const h = handOf(hugoBip(F), "L"); return standA(MOTHER, MOM_LR, F, { look: HUGO_LR, face: MOTHER.face, handRAt: handW([h[0] + 0.05, h[1] + 0.07, h[2] + 0.05], 0) }, 0); };
const W_LEA_BIP = wordsIn(8040, 8076);
const leaBip = (F: number) => standA(LEA, LEA_LR, F, { look: HUGO_LR, face: F_LAUGH(F), words: W_LEA_BIP, bob: Math.abs(Math.sin(F * 0.3)) * 0.25, handR: [0.3, 1.0, 0.55] }, 0);

// 22 · the chairlift in the wind, the refuge
const T0L = Math.round((50 / LIFT.speed) * 30);
const LT = (F: number) => T0L + Math.min(F, 8423) - 8080;
const seatOf = (F: number, ahead = 0) => { const p = chairAt(1, (LIFT.speed * LT(F)) / 30 + ahead * LIFT.spacing); return { x: p.x, y: p.y + 0.15 - SEAT_DROP + 0.05, z: p.z - 0.05 }; };
function rider(m: CastMember, F: number, side: 1 | -1, ahead = 0, o: { face?: Face; headOff?: number; handL?: V3; handR?: V3; words?: Word[] } = {}): Actor {
  const c = seatOf(F, ahead), turn = Math.PI, k = m.style.size ?? 1; let face = o.face ?? m.face; if (o.words) face = speak(face, F, o.words);
  const pose = sit({ at: D2([c.x + side * 0.35, c.z]), turn, seatY: m2D(0.5) / k, floorY: 0, feetOut: 0.55, head: { turn: turn + (o.headOff ?? 0), tilt: 0.03 },
    handR: o.handR ?? [0.3, 0.4, 0.42], handL: o.handL ?? [-0.3, 0.4, 0.42], face: { ...face, blink: blinkAt(F, BL.map((b) => b + side * 7 + ahead * 13)) } });
  return { id: m.id + "_" + ahead, style: m.style, pose, y: c.y - 0.5 };
}
const liftCast = (F: number, hugoFace: Face = F_FLAT, turnBack = 0) => [rider(HUGO_COAT, F, 1, 0, { face: hugoFace, handL: [-0.15, 0.75, 0.5] }), rider(MALIK, F, -1, 0, { face: F_COLD }),
  rider(KID_A, F, 1, 1, { headOff: 2.4 * turnBack, face: turnBack > 0.5 ? F_O : F_COLD }), rider(KID_B, F, -1, 1, { headOff: -2.4 * turnBack, face: turnBack > 0.5 ? F_O : F_COLD })];
const liftProps = (F: number) => [bip(rider(HUGO_COAT, F, 1, 0, { handL: [-0.15, 0.75, 0.5] }), F)];
const followSeat = (dx: number, dy: number, dz: number, tx: number, ty: number, tz: number, fov: number, ahead = 0) => (F: number): Cam => { const c = seatOf(F, ahead);
  return { pos: [c.x + dx, c.y + dy, c.z + dz], target: [c.x + tx, c.y + ty, c.z + tz], fov, roll: 1.2 * Math.sin(F / 20) }; };
const RF = { x: 16, z: -98 }, gS = (p: [number, number]) => skiGround(p[0], p[1]);
const PATH = { malikA: [9.6, -91.5] as [number, number], malikB: [13.8, -95.6] as [number, number], hugoA: [8.7, -90.6] as [number, number], hugoB: [12.9, -94.7] as [number, number] };
const W_ALLEZ = wordsIn(8484, 8543);
const malikPull = (F: number) => F < 8560 ? walkA(MALIK, PATH.malikA, PATH.malikB, 8430, F, { face: F_COLD, ground: skiGround }) : standA(MALIK, PATH.malikB, F, { look: PATH.hugoB, face: F_COLD, words: W_ALLEZ }, gS(PATH.malikB));
const hugoPulled = (F: number, face: Face = F_ANGRY) => F < 8560 ? walkA(HUGO_COAT, PATH.hugoA, PATH.hugoB, 8436, F, { face, ground: skiGround }) : standA(HUGO_COAT, PATH.hugoB, F, { look: [14.6, -93.3], face, handL: [-0.3, 0.85, 0.45] }, gS(PATH.hugoB));
const malikPullTalk = (F: number) => { const a = malikPull(F); if (F >= 8484 && F < 8543) { a.pose.face = speak(a.pose.face, F, W_ALLEZ); } return a; };

// 23 · the night of February: the window wide open, the bip-bip left on the desk
const DESK = SPOTS.desk, BW = SPOTS.bedroomWindow;
const bipDesk = (F: number): Prop => ({ kind: "bip", at: [DESK.x + 0.25, DESK.topY + 0.03, DESK.z + 0.15], s: Math.floor(F / 10) % 3 === 0 ? 1 : 0, rot: 0 });
const winBed = (F: number) => ramp(F, 8808, 8830);
const hugoWindow = (F: number) => { const hand = (dx: number): V3 => handW([BW.x + dx, 1.45, 0.3], 0);
  return standA(HUGO, [BW.x + 0.1, 0.85], F, { look: [BW.x, 0], face: F_HOT, handRAt: hand(0.35), handLAt: hand(-0.35) }, 0); };

// 24 · the confused morning
const sway = (F: number) => 0.06 * Math.sin(F / 9);
const hugoDazed = (atM: [number, number], F: number, o: StandOpts = {}) => standA(HUGO, atM, F, { face: F_DAZED, skin: [COLD_SKIN, 0.6], headTilt: 0.12 * Math.sin(F / 13), lean: [sway(F), 0], ...o }, 0);
const FRIDGE = SPOTS.fridge, HUGO_FR: [number, number] = [FRIDGE.x + 0.05, FRIDGE.z + 1.05];
const shirtUp = (F: number) => Math.max(Math.sin(Math.PI * ramp(F, 9150, 9186)), Math.sin(Math.PI * ramp(F, 9192, 9228)));
const MOM_K: [number, number] = [-6.1, 2.1], HUGO_K: [number, number] = [-5.3, 1.75];

// 25 · 34 degrees
const SOFA2 = SPOTS.sofa;
const hugoSofa = (F: number) => { const at = D2([SOFA2.x - 0.3, SOFA2.z + 0.08]), turn = 0;
  return { id: "hugo", style: tinted(HUGO, COLD_SKIN, 0.6), pose: sit({ at, turn, seatY: m2D(SOFA2.seatY + 0.07), floorY: 0, head: { turn: 0.3, tilt: 0.1 }, handR: [0.3, 0.2, 0.45], handL: [-0.3, 0.2, 0.45], face: { ...F_DAZED, blink: blinkAt(F, BL) } }), y: 0 } as Actor; };
const momThermo = (F: number) => standA(MOTHER, [SOFA2.x + 0.4, SOFA2.z + 0.85], F, { look: [SOFA2.x - 0.3, SOFA2.z], face: F_SAD, handRAt: handW([SOFA2.x - 0.12, 1.22, SOFA2.z + 0.22], 0) }, 0);
const thermoProp = (F: number): Prop => { const h = handOf(momThermo(F), "R"); return { kind: "box", at: [h[0] - 0.05, h[1], h[2]], size: [0.12, 0.025, 0.025], color: "#f4f6f8", rot: 0.3 }; };

// 26 · the car in the night
const carX = (F: number) => -34 + (6.5 * (F - 9802)) / 30, CAR_Z = 0.9;
const car = (F: number): Prop => ({ kind: "car", at: [carX(F), groundAt(carX(F), CAR_Z), CAR_Z], rot: Math.PI / 2 });
const inCar = (m: CastMember, F: number, dz: number, face: Face, style?: Style3): Actor => {
  const x = carX(F) + 0.1, turn = Math.PI / 2, k = m.style.size ?? 1;
  const pose = sit({ at: D2([x, CAR_Z + dz]), turn, seatY: m2D(0.45) / k, floorY: 0, head: { turn: turn + (dz > 0 ? 0.25 : -0.1), tilt: 0.03 }, handR: [0.25, 0.75, 0.55], handL: [-0.25, 0.75, 0.55], face: { ...face, blink: face.eyes === "line" ? 0 : blinkAt(F, BL) } });
  return { id: m.id + "car", style: style ?? m.style, pose, y: groundAt(x, CAR_Z) + 0.12 };
};
const carCast = (F: number) => [inCar(MOTHER, F, -0.38, F_CRY), inCar(HUGO, F, 0.38, F_DAZED, tinted(HUGO, COLD_SKIN, 0.6))];
const followCar = (dx: number, dy: number, dz: number, tx: number, ty: number, tz: number, fov: number) => (F: number): Cam => { const x = carX(F);
  return { pos: [x + dx, dy, CAR_Z + dz], target: [x + tx, ty, CAR_Z + tz], fov, roll: 0.6 * Math.sin(F / 25) }; };

// 27 · after that night, everything changes
const BUS2 = { malik: [14.4, 3.45] as [number, number], hugo: [13.4, 3.0] as [number, number] };
const malikChecks = (F: number) => { const peek = Math.sin(Math.PI * ramp(F, 10305, 10345));
  return standA(MALIK, BUS2.malik, F, { look: peek > 0.3 ? BUS2.hugo : [13.0, -1.0], face: peek > 0.3 ? F_SAD : F_FLAT, lean: [-0.12 * peek, 0] }); };

// 28 · Léa asks Mamie, Hugo hears it through the door
const LEA_M: [number, number] = [ARM.x + 0.95, ARM.z + 0.55];
const W_LEA_M = wordsIn(10480, 10650);
const leaAsks = (F: number) => standA(LEA, LEA_M, F, { look: [ARM.x, ARM.z], face: F_SAD, words: W_LEA_M, handR: [0.3, 0.5, 0.35], handL: [-0.3, 0.5, 0.35] }, 0);
const HUGO_DOOR: [number, number] = [-5.05, 1.45];

const SHOTS3: Shot[] = [
  // 19 · "Ta mère arrive en dix minutes, encore en blouse de travail."
  { id: "19a", f0: 7165, f1: 7252, place: "B", cam: move(7165, 7252, [[-8.7, 1.55, 1.2], [-6.9, 1.0, 3.3], 48], [[-8.55, 1.55, 1.3], [-6.9, 1.0, 3.3], 47]),
    actors: (F) => [hugoBasin(F), walkA(MOTHER, [-4.6, 4.6], MOM_KT, 7172, F, { face: F_SAD, floorY: 0, speed: 1.6, look: [KT.x, KT.z + 0.15] })], props: () => [basin(), stool()] },
  // 19 · "Elle te plonge les mains dans une bassine d'eau tiède, et elle ne dit pas un mot."
  { id: "19b", f0: 7252, f1: 7361, place: "B", cam: move(7252, 7361, [[-7.9, 1.45, 1.55], [-7.05, 0.95, 3.1], 40], [[-7.85, 1.43, 1.65], [-7.05, 0.95, 3.1], 38]),
    actors: (F) => [hugoBasin(F), standA(MOTHER, MOM_KT, F, { look: [KT.x, KT.z + 0.15], face: F_SAD, handRAt: handW([KT.x - 0.02, 0.9, KT.z + 0.24], 0), handLAt: handW([KT.x - 0.12, 0.9, KT.z + 0.1], 0) }, 0)], props: () => [basin(), stool()] },
  // 20 · "Le médecin parle d'une gelure superficielle."
  { id: "20a", f0: 7361, f1: 7438, place: "D", cam: move(7361, 7438, [[-0.4, 1.6, 5.7], [0.8, 1.05, 1.8], 46], [[-0.2, 1.58, 5.4], [0.8, 1.05, 1.8], 45]),
    actors: (F) => [hugoBedside(F), doctor(F), momH(F)], props: (F) => bandages(hugoBedside(F)), world: () => ({ bpm: 72 }) },
  // 20 · the card: the skin freezes under 0 °C; pain is an alarm (Explain2) over the doctor talking
  { id: "20b", f0: 7438, f1: 7733, place: "D", cam: move(7438, 7733, [[0.6, 1.55, 5.4], [1.5, 1.2, 2.2], 42], [[0.8, 1.55, 5.0], [1.5, 1.2, 2.2], 40]),
    actors: (F) => [hugoBedside(F), doctor(F), momH(F)], props: (F) => bandages(hugoBedside(F)), world: () => ({ bpm: 72, card: "explain2" }) },
  // 21 · "Depuis, ta mère te colle un petit thermomètre sur le bras chaque fois que tu sors."
  { id: "21a", f0: 7733, f1: 7856, place: "B", cam: move(7733, 7856, [[0.7, 1.5, 5.4], [-0.7, 1.1, 2.6], 44], [[0.5, 1.5, 5.0], [-0.7, 1.1, 2.6], 42]),
    actors: (F) => [hugoBip(F), momBip(F)], props: (F) => [bip(hugoBip(F), F)] },
  // 21 · "Il sonne quand ta peau refroidit trop. Tu trouves ça humiliant."
  { id: "21b", f0: 7856, f1: 7958, place: "B", cam: move(7856, 7958, [[-0.5, 1.45, 4.5], [-1.0, 1.2, 2.6], 40], [[-0.55, 1.45, 4.3], [-1.0, 1.22, 2.6], 39]),
    actors: (F) => [hugoBip(F, { face: F >= 7919 ? F_FLAT : F_O })], props: (F) => [bip(hugoBip(F), F)], world: () => ({ beep: true }) },
  // 21 · "Léa, elle, trouve ça génial. Elle l'appelle ton bip-bip."
  { id: "21c", f0: 7958, f1: 8080, place: "B", cam: move(7958, 8080, [[0.5, 1.25, 5.2], [-0.6, 0.95, 2.8], 42], [[0.35, 1.25, 4.9], [-0.6, 0.95, 2.8], 41]),
    actors: (F) => [hugoBip(F, { look: LEA_LR, face: F_FLAT }), leaBip(F)], props: (F) => [bip(hugoBip(F, { look: LEA_LR }), F)], world: () => ({ beep: true }) },
  // 22 · "À la sortie de ski avec la classe, il sonne dès le premier télésiège."
  { id: "22a", f0: 8080, f1: 8188, place: "C", cam: followSeat(-2.4, 1.4, -4.6, 0, 0.45, 0, 50), actors: (F) => liftCast(F), props: (F) => liftProps(F), world: (F) => ({ lift: LT(F), snow: { wind: 4 }, beep: true }) },
  // 22 · "Là-haut, le vent souffle fort, et le froid ressenti tombe à moins vingt-cinq."
  { id: "22b", f0: 8188, f1: 8319, place: "C", cam: followSeat(7.5, 1.2, 1.5, 0, 0.3, 0, 46), actors: (F) => liftCast(F), props: (F) => liftProps(F),
    world: (F) => ({ lift: LT(F), snow: { wind: 9 }, stamp: { t: "−25 °C", sub: "RESSENTI", f0: 8255 } }) },
  // 22 · "Bip-bip. Bip-bip."
  { id: "22c", f0: 8319, f1: 8383, place: "C", cam: followSeat(0.3, 1.0, -2.3, 0.3, 0.8, 0, 40), actors: (F) => liftCast(F, F_FLAT), props: (F) => liftProps(F), world: (F) => ({ lift: LT(F), snow: { wind: 8 }, beep: true }) },
  // 22 · "Toute la cabine se retourne." the kids on the chair ahead turn round
  { id: "22d", f0: 8383, f1: 8423, place: "C", cam: followSeat(1.0, 0.9, 3.2, 0, 0.75, 0, 42, 1), actors: (F) => liftCast(F, F_FLAT, ramp(F, 8386, 8396)), props: (F) => liftProps(F),
    world: (F) => ({ lift: LT(F), snow: { wind: 8 } }) },
  // 22 · "Malik te tire par la manche jusqu'au chalet. Allez. Dix minutes au chaud."
  { id: "22e", f0: 8423, f1: 8543, place: "C", cam: move(8423, 8543, [[11.3, skiGround(11.3, -98.2) + 1.7, -98.2], [10.2, skiGround(10.2, -92) + 1.0, -92], 48], [[11.5, skiGround(11.5, -98.0) + 1.7, -98.0], [11.6, skiGround(11.6, -93.5) + 1.0, -93.5], 46]),
    actors: (F) => [malikPullTalk(F), hugoPulled(F)], props: (F) => [bip(hugoPulled(F), F)], world: () => ({ lift: LT(8423), snow: { wind: 6 } }) },
  // 22 · "Tu râles... Tu n'as pas froid, toi."
  { id: "22f", f0: 8543, f1: 8614, place: "C", cam: move(8543, 8614, [[14.2, gS(PATH.hugoB) + 1.5, -93.6], [12.9, gS(PATH.hugoB) + 1.35, -94.7], 40], [[14.1, gS(PATH.hugoB) + 1.5, -93.7], [12.9, gS(PATH.hugoB) + 1.38, -94.7], 39]),
    actors: (F) => [hugoPulled(F, F_ANGRY), malikPullTalk(F)], props: (F) => [bip(hugoPulled(F), F)], world: () => ({ lift: LT(8423), snow: { wind: 6 } }) },
  // 22 · "Mais ton bip-bip, lui, ne ment pas."
  { id: "22g", f0: 8614, f1: 8676, place: "C", cam: (F) => { const h = handOf(hugoPulled(F, F_FLAT), "L"); return { pos: [h[0] + 0.5, h[1] + 0.28, h[2] + 0.45], target: [h[0], h[1] + 0.06, h[2]], fov: 34, roll: 0 }; },
    actors: (F) => [hugoPulled(F, F_FLAT)], props: (F) => [bip(hugoPulled(F), F)], world: () => ({ lift: LT(8423), snow: { wind: 6 }, beep: true }) },
  // 23 · "Puis il y a cette nuit de février. Tu as chaud dans ta chambre, enfin, tu crois."
  { id: "23a", f0: 8676, f1: 8804, place: "B", cam: move(8676, 8804, [[5.6, 1.65, 5.6], [5.6, 1.15, 1.0], 46], [[5.6, 1.6, 5.1], [5.6, 1.15, 1.0], 44]),
    actors: (F) => [standA(HUGO, [5.7, 1.7], F, { look: [5.6, 5.4], face: F_HOT, handR: [0.3, 1.35 + 0.1 * Math.sin(F * 0.9), 0.45] }, 0)], props: (F) => [bipDesk(F)], world: () => ({ evening: 1 }) },
  // 23 · "Tu ouvres grand la fenêtre…"
  { id: "23b", f0: 8804, f1: 8840, place: "B", cam: move(8804, 8840, [[5.9, 1.55, 3.4], [4.7, 1.35, 0.3], 44], [[5.85, 1.55, 3.3], [4.7, 1.35, 0.3], 43]),
    actors: (F) => [hugoWindow(F)], props: (F) => [bipDesk(F)], world: (F) => ({ evening: 1, windows: [0, winBed(F)] }) },
  // 23 · "…et tu t'endors."
  { id: "23c", f0: 8840, f1: 8874, place: "B", cam: move(8840, 8874, [[5.3, 1.6, 5.6], [6.2, 0.95, 0.8], 46], [[5.4, 1.55, 5.3], [6.2, 0.95, 0.8], 45]),
    actors: (F) => [hugoInBed(F, F_SLEEP)], props: (F) => [DUVET, bipDesk(F)], world: () => ({ evening: 1, windows: [0, 1] }) },
  // 23 · "Ton bip-bip est resté sur le bureau."
  { id: "23d", f0: 8874, f1: 8929, place: "B", cam: move(8874, 8929, [[5.25, 1.05, 1.45], [4.95, 0.8, 0.57], 32], [[5.22, 1.03, 1.4], [4.95, 0.8, 0.57], 30]),
    actors: () => [], props: (F) => [bipDesk(F)], world: () => ({ evening: 1, windows: [0, 1] }) },
  // 23 · "Dehors, il fait moins dix-huit."
  { id: "23e", f0: 8929, f1: 8977, place: "B", cam: move(8929, 8977, [[6.2, 1.7, 5.8], [5.2, 1.1, 0.5], 48], [[6.0, 1.7, 5.5], [5.2, 1.1, 0.5], 47]),
    actors: (F) => [hugoInBed(F, F_SLEEP)], props: (F) => [DUVET, bipDesk(F)], world: () => ({ evening: 1, windows: [0, 1], stamp: { t: "−18 °C", sub: "DEHORS", f0: 8932 } }) },
  // 24 · "Au matin, tu te lèves... et quelque chose cloche."
  { id: "24a", f0: 8977, f1: 9047, place: "B", cam: move(8977, 9047, [[5.6, 1.6, 5.4], [5.6, 1.15, 1.5], 44], [[5.6, 1.6, 5.0], [5.6, 1.2, 1.5], 42]),
    actors: (F) => [hugoDazed([5.6, 1.6], F, { look: [5.6, 5.4] })], world: () => ({ windows: [0, 1] }) },
  // 24 · "Tu ne trouves plus tes mots."
  { id: "24b", f0: 9047, f1: 9096, place: "B", cam: move(9047, 9096, [[5.6, 1.5, 2.95], [5.6, 1.43, 1.6], 34], [[5.6, 1.5, 2.85], [5.6, 1.44, 1.6], 33]),
    actors: (F) => [hugoDazed([5.6, 1.6], F, { look: [5.6, 5], words: wordsIn(9047, 9096) })], world: () => ({ windows: [0, 1] }) },
  // 24 · "Tu ranges tes chaussettes dans le frigo."
  { id: "24c", f0: 9096, f1: 9147, place: "B", cam: move(9096, 9147, [[-6.7, 1.5, 3.7], [-5.2, 1.05, 0.9], 44], [[-6.6, 1.5, 3.5], [-5.2, 1.05, 0.9], 43]),
    actors: (F) => [hugoDazed(HUGO_FR, F, { look: [FRIDGE.x, FRIDGE.z], handRAt: handW([FRIDGE.x + 0.12, 1.0, FRIDGE.z + 0.42], 0) })],
    props: () => [{ kind: "box", at: [FRIDGE.x + 0.12, 1.0, FRIDGE.z + 0.45], size: [0.16, 0.06, 0.1], color: "#e05050" }, { kind: "box", at: [FRIDGE.x + 0.12, 0.94, FRIDGE.z + 0.46], size: [0.16, 0.06, 0.1], color: "#f0d060" }] },
  // 24 · "Tu essaies de mettre ton tee-shirt à l'envers, deux fois."
  { id: "24d", f0: 9147, f1: 9234, place: "B", cam: move(9147, 9234, [[-7.4, 1.5, 4.1], [-5.4, 1.2, 1.7], 44], [[-7.3, 1.5, 3.9], [-5.4, 1.2, 1.7], 43]),
    actors: (F) => { const u = shirtUp(F); return [hugoDazed(HUGO_K, F, { look: [-7.4, 4.1], face: u > 0.5 ? F_O : F_DAZED, handR: [mix(0.5, 0.25, u), mix(0.05, 1.95, u) + 0.06 * Math.sin(F * 1.3), mix(0.12, 0.2, u)], handL: [mix(-0.5, -0.25, u), mix(0.05, 1.95, u) + 0.06 * Math.sin(F * 1.3 + 1), mix(0.12, 0.2, u)] })]; } },
  // 24 · "Ta mère te parle... et sa voix semble venir de très loin." (the image blurs)
  { id: "24e", f0: 9234, f1: 9334, place: "B", cam: move(9234, 9334, [[-6.2, 1.5, 4.6], [-5.7, 1.25, 1.9], 42], [[-6.2, 1.5, 4.3], [-5.7, 1.25, 1.9], 40]),
    actors: (F) => [hugoDazed(HUGO_K, F, { look: MOM_K }), standA(MOTHER, MOM_K, F, { look: HUGO_K, face: F_SAD, words: [{ t: "a", f0: 9238, f1: 9330 } as Word], handR: [0.45, 0.95, 0.4] }, 0)], world: (F) => ({ blur: 7 * ramp(F, 9250, 9300) }) },
  // 25 · "Elle te prend la température."
  { id: "25a", f0: 9334, f1: 9393, place: "B", cam: move(9334, 9393, [[-0.2, 1.4, 3.6], [-0.6, 1.0, 1.0], 40], [[-0.25, 1.38, 3.4], [-0.6, 1.0, 1.0], 39]),
    actors: (F) => [hugoSofa(F), momThermo(F)], props: (F) => [thermoProp(F)] },
  // 25 · "Trente-quatre degrés." + the card: hypothermia (Explain3)
  { id: "25b", f0: 9393, f1: 9802, place: "B", cam: move(9393, 9802, [[-0.5, 1.45, 3.3], [-0.7, 1.1, 1.0], 38], [[-0.5, 1.45, 3.0], [-0.7, 1.15, 1.0], 36]),
    actors: (F) => [hugoSofa(F), momThermo(F)], props: (F) => [thermoProp(F)], world: () => ({ stamp: { t: "34 °C", sub: "", f0: 9393, f1: 9428, color: "#ff5a4a" }, card: "explain3" }) },
  // 26 · "Dans la voiture, en route vers l'hôpital, ta mère pleure en silence."
  { id: "26a", f0: 9802, f1: 9860, place: "A", cam: followCar(-3.0, 2.2, -3.4, 0.8, 0.7, 0, 50), actors: (F) => carCast(F), props: (F) => [car(F)], world: () => ({ night: 1, snow: { amount: 0.6 } }) },
  { id: "26b", f0: 9860, f1: 9919, place: "A", cam: followCar(2.4, 1.25, -0.38, 0.1, 1.3, -0.38, 34), actors: (F) => carCast(F), props: (F) => [car(F)], world: () => ({ night: 0.8, snow: { amount: 0.6 } }) },
  // 26 · "Tu ne comprends pas pourquoi. Tu ne sens rien..."
  { id: "26c", f0: 9919, f1: 9995, place: "A", cam: followCar(2.4, 1.25, 0.38, 0.1, 1.3, 0.38, 34), actors: (F) => carCast(F), props: (F) => [car(F)], world: () => ({ night: 0.8, snow: { amount: 0.6 } }) },
  // 26 · "et c'est justement ça, le problème."
  { id: "26d", f0: 9995, f1: 10047, place: "A", cam: (F) => ({ pos: [carX(9995) + 2, 3.4, 9.5], target: [carX(F), 0.8, CAR_Z], fov: 40, roll: 0 }), actors: (F) => carCast(F), props: (F) => [car(F)], world: () => ({ night: 1, snow: { amount: 0.8 } }) },
  // 27 · "Après cette nuit-là, tout change." Hugo wrapped up in the street
  { id: "27a", f0: 10047, f1: 10098, place: "A", cam: move(10047, 10098, [[0.9, 1.5, 4.2], [0.6, 1.25, 1.1], 40], [[0.8, 1.5, 3.7], [0.6, 1.3, 1.1], 38]),
    actors: (F) => [standA(HUGO_COAT, HS, F, { look: [0.8, 4], face: F_FLAT })], world: () => ({ snow: { amount: 0.5 } }) },
  // 27 · "Plus de plongeon." the swimming hole, empty
  { id: "27b", f0: 10098, f1: 10129, place: "A", cam: move(10098, 10129, [[4.6, 1.5, 19.5], [7, -0.4, 27], 50], [[4.9, 1.45, 20.0], [7, -0.4, 27], 50]), actors: () => [], world: () => ({ snow: { amount: 0.5 } }) },
  // 27 · "Plus de tee-shirt."
  { id: "27c", f0: 10129, f1: 10162, place: "A", cam: move(10129, 10162, [[1.6, 1.3, 3.9], [0.6, 1.0, 1.1], 42], [[1.5, 1.3, 3.7], [0.6, 1.0, 1.1], 42]),
    actors: (F) => [standA(HUGO_COAT, HS, F, { look: [1.6, 4], face: F_FLAT, handR: [0.3, 0.6, 0.35], handL: [-0.3, 0.6, 0.35] })], world: () => ({ snow: { amount: 0.6 } }) },
  // 27 · "Plus de bataille de neige en pyjama." the empty garden
  { id: "27d", f0: 10162, f1: 10217, place: "A", cam: move(10162, 10217, [[2.5, 1.2, -2.4], [0.6, 0.7, -4.8], 46], [[2.2, 1.2, -2.6], [0.4, 0.7, -4.8], 46]), actors: () => [], world: () => ({ snow: { amount: 0.6 } }) },
  // 27 · "Malik ne rit plus quand tu sors en short."
  { id: "27e", f0: 10217, f1: 10296, place: "A", cam: move(10217, 10296, [[12.4, 1.45, -0.5], [13.9, 1.1, 3.2], 44], [[12.6, 1.45, -0.3], [13.9, 1.1, 3.2], 43]),
    actors: (F) => [standA(MALIK, BUS2.malik, F, { look: [12.5, -0.5], face: F_FLAT }), standA(HUGO_COAT, BUS2.hugo, F, { look: [12.5, -0.5], face: F_FLAT })], world: () => ({ snow: { amount: 0.6 } }) },
  // 27 · "Il vérifie tes oreilles, en douce, sans rien dire."
  { id: "27f", f0: 10296, f1: 10387, place: "A", cam: move(10296, 10387, [[13.5, 1.45, 1.4], [13.9, 1.35, 3.2], 38], [[13.55, 1.45, 1.5], [13.9, 1.35, 3.2], 37]),
    actors: (F) => [malikChecks(F), standA(HUGO_COAT, BUS2.hugo, F, { look: [13.0, -1.0], face: F_FLAT })], props: (F) => [bip(standA(HUGO_COAT, BUS2.hugo, F, { look: [13.0, -1.0] }), F)], world: () => ({ snow: { amount: 0.6 } }) },
  // 28 · "Et un soir, à travers la porte du salon, tu entends Léa demander à Mamie Jeanne…"
  { id: "28a", f0: 10387, f1: 10480, place: "B", cam: move(10387, 10480, [[-7.4, 1.5, 4.5], [-4.2, 1.15, 1.8], 46], [[-7.2, 1.5, 4.3], [-4.2, 1.15, 1.8], 45]),
    actors: (F) => [standA(HUGO, HUGO_DOOR, F, { look: [ARM.x, ARM.z], face: F_SAD }, 0), mamieChair(F, { knit: true, face: F_FLAT }), leaAsks(F)], props: (F) => knitting(mamieChair(F, { knit: true })), world: () => ({ evening: 1 }) },
  // 28 · "Mamie... Hugo, il peut mourir sans s'en rendre compte ?" Il y a un long silence...
  { id: "28b", f0: 10480, f1: 10656, place: "B", cam: move(10480, 10656, [[-1.5, 1.3, 5.0], [-3.0, 0.9, 2.3], 42], [[-1.7, 1.3, 4.7], [-3.0, 0.9, 2.3], 41]),
    actors: (F) => [mamieChair(F, { knit: true, face: F_FLAT }), leaAsks(F)], props: (F) => knitting(mamieChair(F, { knit: true })), world: () => ({ evening: 1 }) },
  // 28 · "Mamie ne répond pas. Elle continue de tricoter."
  { id: "28c", f0: 10656, f1: 10738, place: "B", cam: move(10656, 10738, [[-2.55, 1.35, 3.6], [-3.3, 1.0, 2.2], 38], [[-2.6, 1.33, 3.45], [-3.3, 1.0, 2.2], 37]),
    actors: (F) => [mamieChair(F, { knit: true, face: F_SAD })], props: (F) => knitting(mamieChair(F, { knit: true })), world: () => ({ evening: 1 }) },
];

// ---------- block 4 (scenes 29-42, frames 10738-15740) ----------
/** a point in an actor's own D frame ([right, up, front] from the hips) → world metres, with the kit's size scaling from the feet */
const ptOf = (a: Actor, d: V3): V3 => { const k = a.style.size ?? 1, p = local(a.pose.hips, a.pose.turn, d[0], d[1], d[2]), px = a.pose.hips[0], pz = a.pose.hips[2];
  return [(px + (p[0] - px) * k) * D_SCALE, a.y + p[1] * k * D_SCALE, (pz + (p[2] - pz) * k) * D_SCALE]; };
/** a camera in front of an actor (as placed on the shot's first frame), looking at its face; d in D, pushes in from d[0] to d[1] */
const faceCam = (act: (F: number) => Actor, f0: number, f1: number, o: { d?: [number, number]; side?: number; up?: number; ty?: number; fov?: number } = {}) => {
  const a = act(f0);
  return (F: number): Cam => { const k = Math.min(1, Math.max(0, (F - f0) / (f1 - f0))), d = mix(o.d?.[0] ?? 2.6, o.d?.[1] ?? 2.2, k * (1.6 - 0.6 * k)), ty = o.ty ?? 1.15;
    return { pos: ptOf(a, [o.side ?? 0, ty + (o.up ?? 0.05), d]), target: ptOf(a, [0, ty, 0]), fov: o.fov ?? 34, roll: 0.5 * Math.sin(F / 40) }; };
};
const F_SHOUT: Face = { ...F_O, brows: { ang: 0.36, height: 0.08 } };
const iceG = (x: number, z: number) => Math.max(groundAt(x, z), ICE_Y);
const HOLE: [number, number] = [1.0, 20.6], DOG0: [number, number] = [1.5, 23.4];
const LEA_W0: [number, number] = [-3.8, 16.0], LEA_STOP: [number, number] = [0.3, 16.2], HUGO_W0: [number, number] = [-4.6, 16.6], HUGO_STOP: [number, number] = [-0.5, 16.8], HUGO_EDGE: [number, number] = [0.5, 19.0];
const GREY = { grey: 1, snow: { amount: 0.25 } };
const bag = (a: Actor): Prop => ({ kind: "box", at: ptOf(a, [0, 0.75, -0.5]), size: [0.34, 0.42, 0.15], color: "#3c7fd0", rot: a.pose.turn });

// 29-31 · the walk on the bank, the dog on the ice, Léa goes, the ice breaks
function leaLake(F: number): Actor {
  if (F < 11322) { const a = walkA(LEA, LEA_W0, LEA_STOP, 10960, F, { look: DOG0 }); if (F >= 11128) a.pose.face = { ...F_O, blink: 0 }; return a; }
  if (F < 11529) { const a = walkA(LEA, LEA_STOP, HOLE, 11322, F, { face: F_SAD, speed: 1.3, ground: iceG, look: DOG0 }); if (F >= 11455) a.pose.face = { ...F_O, blink: 0 }; return a; }
  const s = ramp(F, 11529, 11547); return standA(LEA, HOLE, F, { look: DOG0, face: F_SHOUT, handR: [0.5, 1.5 * s, 0.2], handL: [-0.5, 1.5 * s, 0.2] }, ICE_Y - 2.2 * s);
}
function hugoLake(F: number): Actor {
  if (F >= 11389 && F < 11430) return standA(HUGO_COAT, HUGO_STOP, F, { look: HOLE, face: F_SHOUT, handR: [0.12, 1.45, 0.5], handL: [-0.12, 1.45, 0.5] });
  if (F < 11579) { const a = walkA(HUGO_COAT, HUGO_W0, HUGO_STOP, 10965, F, { look: F >= 11128 ? DOG0 : [HUGO_STOP[0] + 3, HUGO_STOP[1]] }); if (F >= 11128) a.pose.face = { ...F_O, blink: 0 }; return a; }
  return walkA(HUGO_COAT, HUGO_STOP, HUGO_EDGE, 11579, F, { face: F_O, speed: 2, ground: iceG, look: HOLE });
}
const dogAt = (F: number, at: [number, number], rot: number, o: { step?: number; sit?: number; shiver?: boolean } = {}): Prop =>
  ({ kind: "dog", at: [at[0] + (o.shiver ? 0.012 * Math.sin(F * 2.3) : 0), iceG(at[0], at[1]), at[1]], rot, dog: { wag: F * 0.5, look: 0.35 * Math.sin(F / 14), step: o.step, sit: o.sit } });
const dogOnIce = (F: number) => dogAt(F, DOG0, Math.PI - 0.3, { shiver: true });
const CRACKS_FIELD: Prop[] = Array.from({ length: 16 }, (_, i) => { const a = i * 2.39, r = 1.5 + (i % 5) * 1.3, L = 0.8 + (i % 3) * 0.7;
  return { kind: "box" as const, at: [2.5 + Math.cos(a) * r, ICE_Y + 0.007, 24 + Math.sin(a) * r] as V3, size: [0.03, 0.004, L] as V3, color: "#2c3646", rot: a * 1.7 }; });
const cracks = (F: number): Prop[] => { const k = ramp(F, 11455, 11480); if (k <= 0) return [];
  return [0.3, 1.4, 2.6, 3.9, 5.1, 5.8].map((a, i) => { const L = (0.6 + 0.35 * (i % 3)) * k; return { kind: "box" as const, at: [HOLE[0] + (Math.sin(a) * L) / 2, ICE_Y + 0.008, HOLE[1] + (Math.cos(a) * L) / 2] as V3, size: [0.03, 0.004, L] as V3, color: "#1e2a3a", rot: a }; }); };
const hole = (F: number): Prop[] => F < 11529 ? [] : [{ kind: "hole", at: [HOLE[0], ICE_Y + 0.012, HOLE[1]], s: 0.75 * Math.min(1, 0.4 + 0.6 * ramp(F, 11529, 11536)) }];
const burst = (F: number, f0: number, at: [number, number], y = ICE_Y): Prop[] => { const k = (F - f0) / 16; if (k < 0 || k > 1) return [];
  return Array.from({ length: 10 }, (_, j) => { const a = j * 0.63, r = 0.2 + 0.7 * k; return { kind: "ball" as const, at: [at[0] + Math.cos(a) * r, y + 1.5 * k * (1 - k) * (1 + (j % 3) * 0.4), at[1] + Math.sin(a) * r] as V3, s: 0.07 * (1 - 0.5 * k), color: "#dff2ff" }; }); };
const lakeProps = (F: number, withBag = false): Prop[] => [...CRACKS_FIELD, ...cracks(F), ...hole(F), ...(F < 14228 ? [dogOnIce(F)] : []), ...(withBag && F < 12882 ? [bag(F < 11781 ? hugoLake(F) : hugoEdge(F))] : [])];

// 32 · the man on the bank, the crowd
const MAN: [number, number] = [-2.6, 16.2];
const man = (F: number) => standA(VILLAGER_B, MAN, F, { look: HOLE, face: F >= 11602 ? F_SHOUT : F_O, handR: [0.12, 1.45, 0.5], handL: [-0.5, 0.7, 0.4] });
const BANK_CROWD: { m: CastMember; at: [number, number] }[] = [{ m: VILLAGER_A, at: [-1.6, 15.7] }, { m: VILLAGER_C, at: [-3.5, 15.5] }, { m: KID_A, at: [-0.7, 15.2] }];
const bankCrowd = (F: number, face: Face = F_O) => [man(F), ...BANK_CROWD.map((c, i) => standA(c.m, c.at, F, { look: HOLE, face, blinkOff: i * 17, handR: [0.3, 0.9, 0.45], handL: [-0.3, 0.9, 0.45] }))];

// 33-35 · Hugo on the edge, the choice, the coat, the dive
const hugoEdge = (F: number, face: Face = F_FLAT, o: StandOpts = {}) => standA(F < 12900 ? HUGO_COAT : HUGO, HUGO_EDGE, F, { look: HOLE, face, ...o }, ICE_Y);
const coatOff = (F: number) => { const u = Math.sin(Math.PI * ramp(F, 12884, 12912)); return hugoEdge(F, F_ANGRY, { handR: [0.4, mix(0.05, 1.7, u), 0.25], handL: [-0.4, mix(0.05, 1.7, u), 0.25] }); };
const coatProp = (F: number): Prop[] => F < 12900 ? [] : [{ kind: "box", at: [HUGO_EDGE[0] - 0.55, ICE_Y + 0.04, HUGO_EDGE[1] - 0.25], size: [0.55, 0.08, 0.75], color: "#2f5fb8", rot: 0.4 }];
const hugoDive = (F: number) => { const t = ramp(F, 12917, 12934), at: [number, number] = [mix(HUGO_EDGE[0], HOLE[0], t), mix(HUGO_EDGE[1], HOLE[1], t)];
  return standA(HUGO, at, F, { look: [HOLE[0], HOLE[1] + 3], face: F_FLAT, handR: [0.2, 2.0, 0.3], handL: [-0.2, 2.0, 0.3] }, ICE_Y + 0.6 * 4 * t * (1 - t) - 2.6 * Math.max(0, (t - 0.55) / 0.45)); };

// 36 · under the ice (set S: the ice is the ceiling at y = 0, the hole at the origin)
const LEA_S: [number, number] = [2.2, 0.3];
function hugoS(F: number): Actor {
  const cold: [string, number] = [COLD_SKIN, 0.65 * ramp(F, 13207, 13430)];
  let at: [number, number], y: number;
  if (F < 12990) { at = [0, 0]; y = mix(-0.9, -2.3, ramp(F, 12942, 12990)); }
  else if (F < 13166) { const t = ramp(F, 13000, 13120); at = [mix(0, 1.55, t), mix(0, 0.3, t)]; y = mix(-2.3, -2.0, t); }
  else { const t = ramp(F, 13166, 13201); at = [mix(1.55, 0.3, t), mix(0.3, 0.12, t)]; y = -2.0; }
  const lift = 1 - ramp(F, 13207, 13300) * 0.55, hy = mix(1.95, 1.05, 1 - lift);
  const reach = F >= 13128 && F < 13207;
  return standA(HUGO, at, F, { look: F < 13000 ? [1, 3] : F < 13207 ? LEA_S : [-1, 3], face: F_FLAT, skin: cold, bob: 0.04 * Math.sin(F / 9),
    handR: reach ? [0.35, 1.75, 0.55] : [0.35, F < 13207 ? 1.9 + 0.12 * Math.sin(F / 5) : hy, 0.35], handL: [-0.35, F < 13207 ? 1.9 + 0.12 * Math.sin(F / 5 + 2) : hy, 0.35] }, y);
}
function leaS(F: number): Actor {
  const t = ramp(F, 13166, 13201), at: [number, number] = [mix(LEA_S[0], -0.05, t), mix(LEA_S[1], 0.02, t)];
  return standA(LEA, at, F, { look: [at[0] - 1, at[1] + 2], face: F < 13128 ? F_SLEEP : F_O, bob: 0.05 * Math.sin(F / 11), headTilt: 0.15, handR: [0.45, 1.85, 0.15], handL: [-0.45, 1.85, 0.15] }, -1.5 + 0.3 * ramp(F, 13210, 13420));
}
const bubbles = (F: number, from: (F: number) => Actor): Prop[] => Array.from({ length: 9 }, (_, i) => { const a = from(F), h = ptOf(a, [0, 1.3, 0.3]), age = ((F + i * 11) % 60) / 60;
  return { kind: "ball" as const, at: [h[0] + 0.15 * Math.sin(i * 2.1 + F / 10), Math.min(-0.05, h[1] + age * 1.8), h[2] + 0.12 * Math.cos(i * 1.3)] as V3, s: 0.025 + 0.02 * (i % 3), color: "#d8f2ff" }; });

// 37 · pulled out
const LEA_OUT: [number, number] = [0.5, 19.5], HUGO_UP: [number, number] = [1.6, 19.4];
const leaRise = (F: number) => { const t = ramp(F, 13565, 13612), at: [number, number] = [mix(HOLE[0] - 0.2, LEA_OUT[0], t), mix(HOLE[1] - 0.1, LEA_OUT[1], t)];
  return standA(LEA, at, F, { look: [at[0], at[1] - 3], face: F_O, skin: [COLD_SKIN, 0.4], handR: [0.45, 1.3, 0.3], handL: [-0.45, 1.3, 0.3] }, mix(mix(ICE_Y - 1.5, ICE_Y - 0.75, ramp(F, 13434, 13545)), ICE_Y, t)); };
const hugoRise = (F: number) => { const t = ramp(F, 13630, 13676), at: [number, number] = [mix(HOLE[0] + 0.3, HUGO_UP[0], t), mix(HOLE[1] + 0.15, HUGO_UP[1], t)];
  return standA(HUGO, at, F, { look: [at[0] - 1, at[1] - 3], face: F_DAZED, skin: [COLD_SKIN, 0.65], handR: [0.4, F < 13553 ? 1.55 : 1.2, 0.35], handL: [-0.4, F < 13553 ? 1.55 : 1.2, 0.35] }, mix(ICE_Y - 1.5, ICE_Y, t)); };
const rescuers = (F: number, target: Actor) => { const h = ptOf(target, [0, 1.0, 0]);
  return [standA(VILLAGER_A, [HOLE[0] - 0.6, HOLE[1] - 0.95], F, { look: HOLE, face: F_SHOUT, lean: [0.05, 0.2], handRAt: handW([h[0] - 0.12, h[1], h[2]], ICE_Y), handLAt: handW([h[0] - 0.28, h[1] - 0.05, h[2]], ICE_Y) }, ICE_Y),
    standA(VILLAGER_C, [HOLE[0] + 0.75, HOLE[1] - 0.85], F, { look: HOLE, face: F_O, lean: [-0.05, 0.2], handRAt: handW([h[0] + 0.28, h[1] - 0.05, h[2]], ICE_Y), handLAt: handW([h[0] + 0.12, h[1], h[2]], ICE_Y) }, ICE_Y)]; };

// 38 · on the bank: Léa shivers, the bag, the red scarf, three turns, the dog comes back
const LEA_B: [number, number] = [-0.6, 16.4], HUGO_B: [number, number] = [0.15, 16.75], DOG_B: [number, number] = [-1.0, 16.75];
const shiver = (F: number) => 0.035 * Math.sin(F * 2.7);
const leaBank = (F: number, o: StandOpts = {}) => standA(LEA, LEA_B, F, { look: HUGO_B, face: F_COLD, skin: [COLD_SKIN, 0.35], lean: [shiver(F), 0], handR: [0.2, 0.75, 0.4], handL: [-0.2, 0.75, 0.4], ...o });
const hugoBank = (F: number, o: StandOpts = {}) => standA(HUGO, HUGO_B, F, { look: LEA_B, face: F_FLAT, skin: [COLD_SKIN, 0.55], ...o });
const BAG_G: V3 = [0.2, groundAt(0.2, 16.15) + 0.1, 16.15];
const hugoBag = (F: number) => standA(HUGO, HUGO_B, F, { look: [0.2, 14], face: F_FLAT, skin: [COLD_SKIN, 0.55], lean: [0, -0.28], handRAt: handW([BAG_G[0] + 0.08, F < 13975 ? BAG_G[1] + 0.12 : mix(BAG_G[1] + 0.12, 1.05, ramp(F, 13975, 14000)), BAG_G[2]], groundAt(...HUGO_B)), handLAt: handW([BAG_G[0] - 0.12, BAG_G[1] + 0.2, BAG_G[2]], groundAt(...HUGO_B)) });
const bagGround = (): Prop => ({ kind: "box", at: BAG_G, size: [0.36, 0.2, 0.44], color: "#3c7fd0", rot: 0.2 });
const scarfIn = (a: Actor, L: number): Prop[] => { const h = handOf(a, "R"), g = groundAt(h[0], h[2]), v = Math.min(L, h[1] - g - 0.02), fl = L - v;
  const out: Prop[] = [{ kind: "box", at: [h[0], h[1] - v / 2, h[2]], size: [0.18, v, 0.03], color: "#c42b2b" }];
  if (fl > 0.01) out.push({ kind: "box", at: [h[0], g + 0.02, h[2] - fl / 2], size: [0.18, 0.03, fl], color: "#c42b2b" }); return out; };
const scarfShow = (F: number) => standA(HUGO, HUGO_B, F, { look: [0.4, 13.8], face: F_SAD, skin: [COLD_SKIN, 0.5], handR: [0.4, 1.5, 0.45] });
const turns = (F: number) => (F >= 14203 ? 3 : F >= 14185 ? 2 : F >= 14167 ? 1 : 0);
const scarfRings = (a: Actor, n: number, hi = 0): Prop[] => Array.from({ length: n }, (_, i) => ({ kind: "ring" as const, at: ptOf(a, [0, 1.0 + hi - i * 0.1, 0]), s: 0.2 * (a.style.size ?? 1) + 0.03 }));
const hugoWrap = (F: number) => { const l = ptOf(leaBank(F), [0, 0.95, 0]), sw = Math.sin(F * 0.5) * 0.06;
  return hugoBank(F, { face: F_FLAT, handRAt: handW([l[0] + 0.15, l[1] + sw, l[2] + 0.12], groundAt(...HUGO_B)), handLAt: handW([l[0] + 0.15, l[1] - sw, l[2] - 0.12], groundAt(...HUGO_B)) }); };
const dogBack = (F: number): Prop => { const t = ramp(F, 14228, 14310), at: [number, number] = [mix(DOG0[0], DOG_B[0], t), mix(DOG0[1], DOG_B[1], t)];
  return t >= 1 ? dogAt(F, DOG_B, 0.6, { sit: ramp(F, 14317, 14335) }) : dogAt(F, at, Math.atan2(DOG_B[0] - DOG0[0], DOG_B[1] - DOG0[1]), { step: F * 0.55 }); };
const bankFolk = (F: number) => [man(F), standA(VILLAGER_A, [-1.9, 15.6], F, { look: LEA_B, face: F_SAD }), standA(VILLAGER_C, [1.3, 15.9], F, { look: LEA_B, face: F_SAD, handR: [0.3, 0.9, 0.4] })];

// 39-40 · the hospital: Léa's hot chocolate, Hugo's fingers, Mamie and the label
const bedside = (m: CastMember, F: number, face: Face, o: { style?: Style3; words?: Word[]; at?: [number, number]; turn?: number; headOff?: number; handR?: V3; handL?: V3 } = {}): Actor => {
  const k = m.style.size ?? 1, turn = o.turn ?? 0.25, f = o.words ? speak(face, F, o.words) : face;
  const pose = sit({ at: D2(o.at ?? HUGO_BED), turn, seatY: m2D(HB.topY + 0.04) / k, floorY: 0, head: { turn: turn + (o.headOff ?? 0.2), tilt: 0.03 }, handR: o.handR ?? [0.2, 0.3, 0.42], handL: o.handL ?? [-0.2, 0.3, 0.42], face: { ...f, blink: f.eyes === "line" ? 0 : blinkAt(F, BL) } });
  return { id: m.id + "bed", style: o.style ?? m.style, pose, y: 0 };
};
const W_LEA_H = wordsIn(14468, 14541);
const leaBed = (F: number) => bedside(LEA, F, F_GRIN, { words: W_LEA_H, handR: [0.12, 0.6, 0.45], handL: [-0.12, 0.6, 0.45] });
const mug = (a: Actor): Prop => { const r = handOf(a, "R"), l = handOf(a, "L"); return { kind: "box", at: [(r[0] + l[0]) / 2, (r[1] + l[1]) / 2 + 0.03, (r[2] + l[2]) / 2], size: [0.09, 0.11, 0.09], color: "#c62828" }; };
const fingerCol = (F: number) => (F < 14608 ? "#f6f8fc" : F < 14633 ? "#e04848" : F < 14660 ? "#8c50c4" : "#f6f7f9");
const hugoHands = (F: number) => bedside(HUGO, F, F_FLAT, { style: HUGO_PJ.style, handR: [0.14, 0.62, 0.5], handL: [-0.14, 0.62, 0.5], headOff: 0 });
const handBalls = (a: Actor, col: string): Prop[] => (["R", "L"] as const).map((s) => ({ kind: "ball", at: handOf(a, s), s: 0.085, color: col }));
const MAMIE_DOOR: [number, number] = [-3.1, 3.6], MAMIE_STOP: [number, number] = [0.2, 2.45];
const mamieIn = (F: number) => walkA(MAMIE, MAMIE_DOOR, MAMIE_STOP, 14760, F, { face: F_FLAT, floorY: 0, look: HUGO_BED });
const W_MAMIE_E = wordsIn(14990, 15130);
const mamieBed = (F: number, o: { label?: boolean } = {}) => bedside(MAMIE, F, F_FLAT, { at: [HUGO_BED[0] + 0.6, HUGO_BED[1] + 0.05], turn: -0.35, headOff: -0.7, words: W_MAMIE_E, handR: o.label ? [0.15, 0.95, 0.45] : [0.2, 0.35, 0.42] });
const yarn = (a: Actor): Prop => ({ kind: "ball", at: handOf(a, "R"), s: 0.08, color: "#c42b2b" });

// 41-42 · gloves, beanie and bip-bip; next winter, on the bank
const gloves = (a: Actor): Prop[] => (["R", "L"] as const).map((s) => ({ kind: "ball", at: handOf(a, s), s: 0.075, color: "#22325e" }));
const hugoNow = (F: number, o: StandOpts = {}) => standA(HUGO_COAT, HS, F, { look: [0.8, 4], face: F_PROUD, ...o });
const FAM = [{ m: MOTHER, from: [-4.5, 2.2] as [number, number], to: [-0.5, 1.9] as [number, number], f0: 15330 }, { m: LEA, from: [-4.0, 0.6] as [number, number], to: [-0.1, 1.95] as [number, number], f0: 15325 },
  { m: MAMIE, from: [5.2, 2.4] as [number, number], to: [1.4, 1.9] as [number, number], f0: 15335 }, { m: MALIK, from: [5.6, 0.4] as [number, number], to: [1.75, 1.2] as [number, number], f0: 15328 }];
const family = (F: number) => FAM.map((p, i) => walkA(p.m, p.from, p.to, p.f0, F, { face: F_GRIN, look: HS, speed: 1.4 + 0.1 * i }));
const JUMP2 = 15470, SHIFT2 = JUMP2 - JUMP;
const NEXT = { hugo: [1.7, 16.8] as [number, number], lea: [2.35, 16.95] as [number, number], dog: [2.05, 17.45] as [number, number] };
const hugoNext = (F: number, face: Face = F_PROUD) => standA(HUGO_COAT, NEXT.hugo, F, { look: [7, 25], face, handR: [0.3, 0.85, 0.45] });
const leaNext = (F: number) => standA(LEA, NEXT.lea, F, { look: [7, 25], face: F_LAUGH(F), ...clap(F, 1) });
const nextProps = (F: number): Prop[] => { const h = hugoNext(F), l = leaNext(F); return [...scarfRings(h, 3, 0.18), ...scarfRings(l, 2), ...gloves(h), bip(h, F), dogAt(F, NEXT.dog, 0.4, { sit: 1 })]; };

const SHOTS4: Shot[] = [
  // 29 · "Le dernier dimanche de l'hiver, le lac est encore gelé."
  { id: "29a", f0: 10738, f1: 10842, place: "A", cam: move(10738, 10842, [[-7, 4.2, 11], [3, -0.3, 28], 52], [[-5.4, 3.7, 12.2], [3, -0.3, 28], 50], 0.4), actors: () => [], props: () => CRACKS_FIELD, world: () => GREY },
  // 29 · "Mais la glace est grise, fatiguée, pleine de fissures."
  { id: "29b", f0: 10842, f1: 10927, place: "A", cam: move(10842, 10927, [[-0.5, ICE_Y + 0.7, 19.8], [3, ICE_Y, 26], 46], [[0.1, ICE_Y + 0.6, 20.6], [3, ICE_Y, 26], 44], 0.3), actors: () => [], props: () => CRACKS_FIELD, world: () => GREY },
  // 29 · "Des panneaux interdisent de marcher dessus."
  { id: "29c", f0: 10927, f1: 10991, place: "A", cam: move(10927, 10991, [[1.5, 0.9, 16.4], [3, 0.45, 18.6], 40], [[1.8, 0.9, 16.8], [3, 0.45, 18.6], 38]), actors: () => [], props: () => CRACKS_FIELD, world: () => GREY },
  // 30 · "Tu te promènes sur la berge avec Léa, ton sac d'école sur le dos."
  { id: "30a", f0: 10991, f1: 11088, place: "A", cam: move(10991, 11088, [[-3.6, 1.35, 12.6], [-2.4, 0.7, 16.4], 46], [[-1.4, 1.35, 12.8], [-0.6, 0.7, 16.4], 46]),
    actors: (F) => [hugoLake(F), leaLake(F)], props: (F) => lakeProps(F, true), world: () => GREY },
  // 30 · "Soudain, elle s'arrête."
  { id: "30b", f0: 11088, f1: 11128, place: "A", cam: faceCam(leaLake, 11088, 11128, { d: [4.2, 3.8], side: 0.8, ty: 1.0, fov: 38 }),
    actors: (F) => [hugoLake(F), leaLake(F)], props: (F) => lakeProps(F, true), world: () => GREY },
  // 30 · "Là-bas, près du bord, un petit chien noir est coincé sur la glace."
  { id: "30c", f0: 11128, f1: 11240, place: "A", cam: move(11128, 11240, [[-2.6, 1.6, 15.6], [1.5, ICE_Y + 0.3, 23.4], 26], [[-2.5, 1.6, 15.8], [1.5, ICE_Y + 0.3, 23.4], 23]),
    actors: (F) => [hugoLake(F), leaLake(F)], props: (F) => lakeProps(F, true), world: () => GREY },
  // 30 · "Il jappe, il tremble."
  { id: "30d", f0: 11240, f1: 11286, place: "A", cam: move(11240, 11286, [[0.9, ICE_Y + 0.55, 22.0], [1.5, ICE_Y + 0.35, 23.4], 34], [[1.0, ICE_Y + 0.5, 22.2], [1.5, ICE_Y + 0.35, 23.4], 32]),
    actors: () => [], props: (F) => lakeProps(F, false), world: () => GREY },
  // 30 · "Léa ne réfléchit pas. Elle s'avance."
  { id: "30e", f0: 11286, f1: 11349, place: "A", cam: move(11286, 11349, [[1.6, 0.9, 21.5], [0.3, 0.3, 17.0], 46], [[1.6, 0.9, 21.3], [0.4, 0.3, 17.4], 44]),
    actors: (F) => [hugoLake(F), leaLake(F)], props: (F) => lakeProps(F, true), world: () => GREY },
  // 30 · "Un pas. Deux pas."
  { id: "30f", f0: 11349, f1: 11389, place: "A", cam: move(11349, 11389, [[2.2, ICE_Y + 0.45, 20.6], [0.8, ICE_Y + 0.35, 18.4], 42], [[2.2, ICE_Y + 0.45, 20.8], [0.9, ICE_Y + 0.35, 19.2], 42]),
    actors: (F) => [leaLake(F)], props: (F) => lakeProps(F, false), world: () => GREY },
  // 30 · "Tu cries son nom..."
  { id: "30g", f0: 11389, f1: 11430, place: "A", cam: faceCam(hugoLake, 11389, 11430, { d: [3.4, 3.0], side: 0.5 }), actors: (F) => [hugoLake(F)], props: (F) => lakeProps(F, true), world: () => GREY },
  // 31 · "Trop tard."
  { id: "31a", f0: 11430, f1: 11455, place: "A", cam: move(11430, 11455, [[-0.8, 1.2, 17.6], [1.0, ICE_Y + 0.5, 20.6], 40], [[-0.7, 1.2, 17.8], [1.0, ICE_Y + 0.5, 20.6], 38]),
    actors: (F) => [leaLake(F)], props: (F) => lakeProps(F), world: () => GREY },
  // 31 · "Un craquement sec, comme une branche qui casse."
  { id: "31b", f0: 11455, f1: 11529, place: "A", cam: move(11455, 11529, [[2.4, ICE_Y + 1.0, 22.4], [1.0, ICE_Y + 0.6, 20.6], 46], [[2.3, ICE_Y + 1.0, 22.2], [1.0, ICE_Y + 0.6, 20.6], 44], 1.5),
    actors: (F) => [leaLake(F)], props: (F) => lakeProps(F, false), world: () => GREY },
  // 31 · "Et Léa disparaît dans l'eau noire."
  { id: "31c", f0: 11529, f1: 11579, place: "A", cam: move(11529, 11579, [[-0.8, 1.25, 17.6], [1.0, ICE_Y + 0.4, 20.6], 40], [[-0.85, 1.3, 17.4], [1.0, ICE_Y + 0.3, 20.6], 42]),
    actors: (F) => [leaLake(F), hugoLake(F)], props: (F) => [...lakeProps(F, true), ...burst(F, 11533, HOLE)], world: () => GREY },
  // 32 · "Tu cours."
  { id: "32a", f0: 11579, f1: 11602, place: "A", cam: move(11579, 11602, [[1.9, 1.0, 21.2], [0.2, 0.6, 17.8], 46], [[1.85, 1.0, 21.1], [0.3, 0.5, 18.2], 46]),
    actors: (F) => [hugoLake(F)], props: (F) => lakeProps(F, true), world: () => GREY },
  // 32 · "Sur la berge, un homme hurle d'appeler les secours."
  { id: "32b", f0: 11602, f1: 11686, place: "A", cam: faceCam(man, 11602, 11686, { d: [5, 4.2], side: 0.6, ty: 0.9, fov: 40 }),
    actors: (F) => [man(F), walkA(VILLAGER_A, [-8, 15.4], BANK_CROWD[0].at, 11600, F, { face: F_O, speed: 2, look: HOLE })], props: (F) => lakeProps(F), world: () => GREY },
  // 32 · "Ils mettront au moins vingt minutes à monter jusqu'au village."
  { id: "32c", f0: 11686, f1: 11781, place: "A", cam: move(11686, 11781, [[9, 5, 30], [-2, 2, -20], 50], [[8, 4.6, 28.5], [-2, 2, -20], 50], 0.3),
    actors: (F) => bankCrowd(F), props: (F) => lakeProps(F), world: () => ({ ...GREY, stamp: { t: "20 MIN", sub: "LES SECOURS", f0: 11700, f1: 11776, color: "#ffd23a" } }) },
  // 33 · the cards: cold water, the 1-10-1 rule, a child cools faster (Explain4) over Hugo on the edge
  { id: "33a", f0: 11781, f1: 12397, place: "A", cam: faceCam((F) => hugoEdge(F), 11781, 12397, { d: [3.4, 2.6], side: -0.8 }), actors: (F) => [hugoEdge(F)], props: (F) => lakeProps(F, true), world: () => ({ ...GREY, card: "explain4" }) },
  // 34 · "Tu as deux choix..."
  { id: "34a", f0: 12397, f1: 12426, place: "A", cam: faceCam((F) => hugoEdge(F), 12397, 12426, { d: [3.0, 2.7] }), actors: (F) => [hugoEdge(F)], props: (F) => lakeProps(F, true), world: () => GREY },
  // 34 · "Rester sur la berge, en sécurité, comme tout le monde, et attendre."
  { id: "34b", f0: 12426, f1: 12520, place: "A", cam: move(12426, 12520, [[1.8, 1.0, 20.0], [-1.8, 0.9, 15.8], 44], [[1.7, 1.0, 19.8], [-1.8, 0.9, 15.8], 42]),
    actors: (F) => bankCrowd(F, F_SAD), props: (F) => lakeProps(F), world: () => GREY },
  // 34 · "Ou plonger."
  { id: "34c", f0: 12520, f1: 12545, place: "A", cam: move(12520, 12545, [[1.0, ICE_Y + 1.8, 19.4], [1.0, ICE_Y, 20.6], 46], [[1.0, ICE_Y + 1.6, 19.6], [1.0, ICE_Y, 20.6], 44]), actors: () => [], props: (F) => lakeProps(F), world: () => GREY },
  // 34 · "Pour toi, l'eau ne fera pas mal. Pas de choc, pas de panique, pas de souffle coupé. C'est ton seul avantage."
  { id: "34d", f0: 12545, f1: 12726, place: "A", cam: faceCam((F) => hugoEdge(F), 12545, 12726, { d: [3.2, 2.6], side: 0.4 }), actors: (F) => [hugoEdge(F, F >= 12688 ? F_ANGRY : F_FLAT)], props: (F) => lakeProps(F, true), world: () => GREY },
  // 34 · "Mais ton corps gèlera quand même. Et tu ne sentiras pas le moment où tes mains arrêteront de t'obéir."
  { id: "34e", f0: 12726, f1: 12882, place: "A", cam: (F) => { const a = hugoEdge(12726, F_FLAT, { handR: [0.25, 0.8, 0.55], handL: [-0.25, 0.8, 0.55] }); return { pos: ptOf(a, [0.3, 1.0, 2.6]), target: ptOf(a, [0, 0.85, 0.5]), fov: mix(42, 36, ramp(F, 12726, 12882)), roll: 0 }; },
    actors: (F) => [hugoEdge(F, F_FLAT, { handR: [0.25, 0.8, 0.55], handL: [-0.25, 0.8, 0.55] })], props: (F) => lakeProps(F, true), world: () => GREY },
  // 35 · "Tu enlèves ton manteau."
  { id: "35a", f0: 12882, f1: 12917, place: "A", cam: faceCam((F) => hugoEdge(F), 12882, 12917, { d: [5.4, 5.0], ty: 0.8, side: 1.2, fov: 42 }), actors: (F) => [coatOff(F)], props: (F) => [...lakeProps(F), ...coatProp(F)], world: () => GREY },
  // 35 · "Tu plonges..."
  { id: "35b", f0: 12917, f1: 12942, place: "A", cam: move(12917, 12942, [[-1.8, 0.9, 21.4], [0.9, ICE_Y + 0.3, 20.2], 44], [[-1.7, 0.85, 21.3], [0.95, ICE_Y + 0.2, 20.4], 44]),
    actors: (F) => [hugoDive(F)], props: (F) => [...lakeProps(F), ...coatProp(F), ...burst(F, 12928, HOLE)], world: () => GREY },
  // 36 · under the ice: "L'eau est noire et silencieuse."
  { id: "36a", f0: 12942, f1: 12999, place: "S", cam: move(12942, 12999, [[3.4, -2.5, 4.2], [0.3, -1.1, 0], 50], [[3.2, -2.4, 3.9], [0.4, -1.3, 0], 48], 0.6),
    actors: (F) => [hugoS(F), leaS(F)], props: (F) => bubbles(F, hugoS) },
  // 36 · "Tu ne sens rien."
  { id: "36b", f0: 12999, f1: 13027, place: "S", cam: (F) => { const a = hugoS(13010); return { pos: ptOf(a, [0.6, 1.25, 2.4]), target: ptOf(a, [0, 1.15, 0]), fov: 34, roll: 0.8 * Math.sin(F / 30) }; },
    actors: (F) => [hugoS(F), leaS(F)], props: (F) => bubbles(F, hugoS) },
  // 36 · "Tu vois juste le bonnet rose de Léa, juste sous la glace."
  { id: "36c", f0: 13027, f1: 13128, place: "S", cam: move(13027, 13128, [[0.2, -1.4, 2.6], [2.2, -0.2, 0.3], 40], [[0.8, -1.2, 2.2], [2.2, -0.25, 0.3], 36], 0.6),
    actors: (F) => [hugoS(F), leaS(F)], props: (F) => bubbles(F, hugoS) },
  // 36 · "Tu l'attrapes par le bras. Tu la pousses vers le trou."
  { id: "36d", f0: 13128, f1: 13207, place: "S", cam: move(13128, 13207, [[1.6, -1.3, 3.4], [1.4, -0.6, 0.2], 46], [[0.9, -1.3, 3.2], [0.4, -0.6, 0.1], 46], 0.6),
    actors: (F) => [hugoS(F), leaS(F)], props: (F) => bubbles(F, hugoS) },
  // 36 · "Tes bras deviennent lourds... de plus en plus lourds."
  { id: "36e", f0: 13207, f1: 13293, place: "S", cam: move(13207, 13293, [[1.4, -1.6, 2.4], [0.2, -0.9, 0.1], 42], [[1.2, -1.5, 2.1], [0.2, -0.9, 0.1], 40], 0.6),
    actors: (F) => [hugoS(F), leaS(F)], props: (F) => bubbles(F, hugoS) },
  // 36 · "Tu comptes dans ta tête. Une minute. Deux minutes."
  { id: "36f", f0: 13293, f1: 13384, place: "S", cam: (F) => { const a = hugoS(13300); return { pos: ptOf(a, [-0.4, 1.2, 2.6]), target: ptOf(a, [0, 1.15, 0]), fov: mix(36, 32, ramp(F, 13293, 13384)), roll: 0.8 * Math.sin(F / 30) }; },
    actors: (F) => [hugoS(F), leaS(F)], props: (F) => bubbles(F, hugoS), world: (F) => ({ stamp: F < 13358 ? { t: "1 MIN", f0: 13332, f1: 13356 } : { t: "2 MIN", f0: 13358, f1: 13384 } }) },
  // 36 · "Tes doigts ne se ferment plus."
  { id: "36g", f0: 13384, f1: 13434, place: "S", cam: (F) => { const a = hugoS(13390); return { pos: ptOf(a, [1.4, 1.5, 2.6]), target: ptOf(a, [0.3, 1.2, 0.2]), fov: 40, roll: 0.8 * Math.sin(F / 30) }; },
    actors: (F) => [hugoS(F), leaS(F)], props: (F) => bubbles(F, hugoS) },
  // 37 · "Tu la soulèves avec les coudes, avec les épaules, avec tout ce qui te reste."
  { id: "37a", f0: 13434, f1: 13553, place: "A", cam: move(13434, 13553, [[0.6, ICE_Y + 0.75, 19.0], [1.0, ICE_Y + 0.35, 20.6], 42], [[0.65, ICE_Y + 0.8, 19.15], [1.0, ICE_Y + 0.45, 20.6], 40]),
    actors: (F) => [leaRise(F), hugoRise(F)], props: (F) => [...lakeProps(F, false), ...coatProp(F)], world: () => GREY },
  // 37 · "Des mains l'attrapent et la tirent dehors."
  { id: "37b", f0: 13553, f1: 13622, place: "A", cam: move(13553, 13622, [[2.9, 1.2, 22.6], [0.8, ICE_Y + 0.5, 20.0], 46], [[2.8, 1.2, 22.4], [0.8, ICE_Y + 0.5, 19.8], 46]),
    actors: (F) => [leaRise(F), hugoRise(F), ...rescuers(F, leaRise(F))], props: (F) => [...lakeProps(F, false), ...coatProp(F)], world: () => GREY },
  // 37 · "Puis d'autres mains t'attrapent, toi."
  { id: "37c", f0: 13622, f1: 13685, place: "A", cam: move(13622, 13685, [[3.0, 1.25, 22.6], [1.2, ICE_Y + 0.5, 20.0], 46], [[3.0, 1.25, 22.3], [1.3, ICE_Y + 0.5, 19.8], 46]),
    actors: (F) => [hugoRise(F), ...rescuers(F, hugoRise(F)), standA(LEA, LEA_OUT, F, { look: [0.5, 15], face: F_COLD, skin: [COLD_SKIN, 0.4] }, ICE_Y)], props: (F) => [...lakeProps(F, false), ...coatProp(F)], world: () => GREY },
  // 38 · "Sur la berge, Léa tremble si fort que ses dents claquent."
  { id: "38a", f0: 13685, f1: 13775, place: "A", cam: move(13685, 13775, [[1.0, 1.45, 13.3], [-0.2, 0.75, 16.5], 44], [[0.85, 1.45, 13.6], [-0.2, 0.75, 16.5], 42]),
    actors: (F) => [leaBank(F), hugoBank(F)], props: (F) => [dogOnIce(F), ...hole(F)], world: () => GREY },
  // 38 · "Tant mieux. Trembler, c'est son corps qui se bat."
  { id: "38b", f0: 13775, f1: 13847, place: "A", cam: faceCam((F) => leaBank(13775, { look: [-0.6, 13] }), 13775, 13847, { d: [3.4, 2.9], side: 0.7 }), actors: (F) => [leaBank(F, { look: [-0.6, 13], face: F_SAD }), hugoBank(F)], props: (F) => [dogOnIce(F), ...hole(F)], world: () => GREY },
  // 38 · "Mais elle est trempée, et personne n'a rien de sec."
  { id: "38c", f0: 13847, f1: 13925, place: "A", cam: move(13847, 13925, [[3.4, 2.0, 13.0], [-0.4, 0.5, 16.4], 48], [[3.1, 1.9, 13.2], [-0.4, 0.5, 16.4], 46]),
    actors: (F) => [leaBank(F), hugoBank(F), ...bankFolk(F)], props: (F) => [dogOnIce(F), ...hole(F)], world: () => GREY },
  // 38 · "Alors tu ouvres ton sac d'école. Au fond, il y a l'écharpe rouge."
  { id: "38d", f0: 13925, f1: 14025, place: "A", cam: move(13925, 14025, [[1.2, 1.55, 13.7], [0.15, 0.75, 16.3], 44], [[1.1, 1.5, 13.9], [0.15, 0.75, 16.3], 42]),
    actors: (F) => [hugoBag(F), leaBank(F)], props: (F) => [bagGround(), ...(F >= 13975 ? scarfIn(hugoBag(F), mix(0.2, 0.9, ramp(F, 13975, 14000))) : [])], world: () => GREY },
  // 38 · "Ta mère l'y a glissée ce matin, sans te le dire. Deux mètres de laine."
  { id: "38e", f0: 14025, f1: 14122, place: "A", cam: faceCam((F) => scarfShow(F), 14025, 14122, { d: [4.6, 3.9], ty: 0.95, fov: 40 }),
    actors: (F) => [scarfShow(F)], props: (F) => [bagGround(), ...scarfIn(scarfShow(F), F >= 14090 ? 2.0 : 1.1)], world: () => GREY },
  // 38 · "Tu l'enroules autour de ta sœur. Un tour. Deux tours. Trois tours."
  { id: "38f", f0: 14122, f1: 14228, place: "A", cam: move(14122, 14228, [[-0.2, 1.25, 14.6], [-0.25, 0.75, 16.5], 40], [[-0.2, 1.2, 14.9], [-0.3, 0.8, 16.5], 36]),
    actors: (F) => [leaBank(F, { face: F_COLD }), hugoWrap(F)], props: (F) => [bagGround(), ...scarfRings(leaBank(F), turns(F))], world: () => GREY },
  // 38 · "Le petit chien, lui, est revenu tout seul sur la berge."
  { id: "38g", f0: 14228, f1: 14317, place: "A", cam: move(14228, 14317, [[-2.2, 0.8, 17.6], [0.8, ICE_Y + 0.2, 20.5], 44], [[-2.4, 0.75, 17.4], [-0.6, 0.2, 17.2], 44], 0.4),
    actors: (F) => [leaBank(F), hugoBank(F)], props: (F) => [dogBack(F), bagGround(), ...hole(F), ...scarfRings(leaBank(F), 3)], world: () => GREY },
  // 38 · "Il s'assoit à côté de Léa, comme si de rien n'était."
  { id: "38h", f0: 14317, f1: 14389, place: "A", cam: move(14317, 14389, [[-0.4, 1.25, 13.8], [-0.7, 0.55, 16.6], 42], [[-0.45, 1.2, 14.0], [-0.7, 0.55, 16.6], 40]),
    actors: (F) => [leaBank(F, { look: DOG_B, face: F_GRIN }), hugoBank(F)], props: (F) => [dogBack(F), bagGround(), ...scarfRings(leaBank(F), 3)], world: () => GREY },
  // 39 · "À l'hôpital, Léa se réchauffe en quelques heures."
  { id: "39a", f0: 14389, f1: 14468, place: "D", cam: move(14389, 14468, [[-0.4, 1.6, 5.4], [0.6, 1.0, 1.8], 46], [[-0.2, 1.55, 5.1], [0.6, 1.0, 1.8], 44]),
    actors: (F) => [leaBed(F), momH(F)], props: (F) => [mug(leaBed(F)), ...scarfRings(leaBed(F), 3)], world: () => ({ bpm: 80 }) },
  // 39 · "Elle demande des chocolats chauds et le nom du chien."
  { id: "39b", f0: 14468, f1: 14546, place: "D", cam: faceCam(leaBed, 14468, 14546, { d: [3.4, 3.0], side: -0.3, ty: 1.0 }), actors: (F) => [leaBed(F)], props: (F) => [mug(leaBed(F)), ...scarfRings(leaBed(F), 3)], world: () => ({ bpm: 80 }) },
  // 39 · "Toi, il faut plus longtemps."
  { id: "39c", f0: 14546, f1: 14583, place: "D", cam: faceCam(hugoHands, 14546, 14583, { d: [3.6, 3.2], ty: 0.9, fov: 38 }), actors: (F) => [hugoHands(F)], props: (F) => handBalls(hugoHands(F), "#f6f7f9"), world: () => ({ bpm: 64 }) },
  // 39 · "Tes doigts passent du blanc au rouge, puis au violet."
  { id: "39d", f0: 14583, f1: 14660, place: "D", cam: (F) => { const a = hugoHands(14583), r = handOf(a, "R"), l = handOf(a, "L"), c: V3 = [(r[0] + l[0]) / 2, (r[1] + l[1]) / 2, (r[2] + l[2]) / 2];
      return { pos: [c[0] + 0.15, c[1] + 0.3, c[2] + 0.75], target: c, fov: mix(34, 30, ramp(F, 14583, 14660)), roll: 0 }; },
    actors: (F) => [hugoHands(F)], props: (F) => handBalls(hugoHands(F), fingerCol(F)), world: () => ({ bpm: 64 }) },
  // 39 · "Les médecins les sauvent. Tous les dix. De justesse."
  { id: "39e", f0: 14660, f1: 14748, place: "D", cam: move(14660, 14748, [[-0.4, 1.6, 5.7], [0.8, 1.05, 1.8], 46], [[-0.2, 1.58, 5.4], [0.8, 1.05, 1.8], 45]),
    actors: (F) => [hugoBedside(F, F >= 14693 ? F_GRIN : F_FLAT), standA(DOCTOR, DOC, F, { look: HUGO_BED, face: F_GRIN, handR: [0.3, 1.25, 0.45] }, 0)], props: (F) => bandages(hugoBedside(F)), world: () => ({ bpm: 72 }) },
  // 40 · "Le soir, Mamie Jeanne entre dans ta chambre avec ses aiguilles et une nouvelle pelote rouge."
  { id: "40a", f0: 14748, f1: 14887, place: "D", cam: move(14748, 14887, [[1.8, 1.6, 5.6], [-0.8, 1.0, 2.4], 48], [[1.6, 1.55, 5.3], [-0.2, 1.0, 2.2], 46]),
    actors: (F) => [hugoBedside(F, F_FLAT), mamieIn(F)], props: (F) => [...bandages(hugoBedside(F)), yarn(mamieIn(F))] },
  // 40 · "Elle s'assoit au bord de ton lit."
  { id: "40b", f0: 14887, f1: 14936, place: "D", cam: move(14887, 14936, [[0.6, 1.6, 5.0], [0.85, 1.0, 1.6], 44], [[0.65, 1.6, 4.8], [0.85, 1.0, 1.6], 42]),
    actors: (F) => [hugoBedside(F, F_FLAT), mamieBed(F)], props: (F) => [...bandages(hugoBedside(F)), yarn(mamieBed(F))] },
  // 40 · "Elle sort l'étiquette de sa poche. Tu vois..." (the label of the red scarf)
  { id: "40c", f0: 14936, f1: 15040, place: "D", cam: move(14936, 15040, [[0.9, 1.4, 3.9], [1.0, 1.05, 1.6], 38], [[0.92, 1.4, 3.7], [1.0, 1.05, 1.6], 36]),
    actors: (F) => [hugoBedside(F, F_FLAT), mamieBed(F, { label: true })], props: (F) => [...bandages(hugoBedside(F)), { kind: "box", at: handOf(mamieBed(F, { label: true }), "R"), size: [0.12, 0.07, 0.01], color: "#f1e2bd", rot: -0.35 }],
    world: () => ({ card: "label", labelAt: [14950, 15036] }) },
  // 40 · "Le jour est arrivé. Ce n'était juste pas toi qui avais froid."
  { id: "40d", f0: 15040, f1: 15131, place: "D", cam: faceCam((F) => mamieBed(F), 15040, 15131, { d: [3.6, 3.1], side: 0.9, ty: 1.0 }), actors: (F) => [hugoBedside(F, F_SAD), mamieBed(F)], props: (F) => bandages(hugoBedside(F)) },
  // 41 · "Tu ne sens toujours pas le froid... Tu ne le sentiras jamais."
  { id: "41a", f0: 15131, f1: 15221, place: "A", cam: faceCam((F) => hugoNow(F, { face: F_FLAT }), 15131, 15221, { d: [3.2, 2.7], side: 0.3 }), actors: (F) => [hugoNow(F, { face: F_FLAT })], props: (F) => [...gloves(hugoNow(F)), bip(hugoNow(F), F)], world: () => ({ snow: { amount: 0.5 } }) },
  // 41 · "Mais maintenant, tu portes des gants, un bonnet, et ton bip-bip."
  { id: "41b", f0: 15221, f1: 15334, place: "A", cam: faceCam((F) => hugoNow(F, { handL: [-0.3, 0.85, 0.45] }), 15221, 15334, { d: [5.4, 4.6], ty: 0.85, fov: 40 }),
    actors: (F) => [hugoNow(F, { handL: [-0.3, 0.85, 0.45], handR: [0.5, 0.3 + 0.5 * ramp(F, 15230, 15250), 0.3] })], props: (F) => { const a = hugoNow(F, { handL: [-0.3, 0.85, 0.45], handR: [0.5, 0.3 + 0.5 * ramp(F, 15230, 15250), 0.3] }); return [...gloves(a), bip(a, F)]; }, world: () => ({ snow: { amount: 0.5 } }) },
  // 41 · "Pas parce que tu as froid... parce que des gens tiennent à toi."
  { id: "41c", f0: 15334, f1: 15435, place: "A", cam: move(15334, 15435, [[0.6, 1.7, 7.4], [0.6, 1.0, 1.6], 46], [[0.6, 1.6, 6.6], [0.6, 1.0, 1.6], 44]),
    actors: (F) => [hugoNow(F, { face: F_GRIN }), ...family(F)], props: (F) => [...gloves(hugoNow(F)), bip(hugoNow(F), F)], world: () => ({ snow: { amount: 0.5 } }) },
  // 42 · "L'hiver suivant, au plongeon du nouvel an, tu restes sur la berge."
  { id: "42a", f0: 15435, f1: 15531, place: "A", cam: move(15435, 15531, [[0.0, 2.7, 13.8], [7, 0, 25], 48], [[0.3, 2.6, 14.1], [7, 0, 25], 46]),
    actors: (F) => [...adultsPlunge(F - SHIFT2), ...crowd(F), hugoNext(F), leaNext(F)], props: (F) => [...splashes(F - SHIFT2), ...nextProps(F)], world: () => ({ snow: { amount: 0.4 } }) },
  // 42 · "Emmitouflé jusqu'au nez."
  { id: "42b", f0: 15531, f1: 15571, place: "A", cam: faceCam((F) => hugoNext(F), 15531, 15571, { d: [3.2, 2.8], side: 0.4 }), actors: (F) => [hugoNext(F), leaNext(F)], props: (F) => nextProps(F), world: () => ({ snow: { amount: 0.4 } }) },
  // 42 · "Avec Léa, et un petit chien noir qui s'appelle Glaçon."
  { id: "42c", f0: 15571, f1: 15660, place: "A", cam: move(15571, 15660, [[2.0, 1.3, 21.0], [2.0, 0.6, 17.0], 42], [[2.0, 1.3, 20.6], [2.0, 0.6, 17.0], 40]),
    actors: (F) => [hugoNext(F, F_GRIN), leaNext(F)], props: (F) => nextProps(F), world: () => ({ snow: { amount: 0.4 } }) },
  // 42 · "Abonne-toi pour plus de Et si…"
  { id: "42d", f0: 15660, f1: 15740, place: "A", cam: move(15660, 15740, [[2.0, 1.2, 20.4], [2.0, 0.5, 17.0], 46], [[3.5, 4.5, 25], [2.0, 0.5, 12], 52], 0.3),
    actors: (F) => [hugoNext(F, F_GRIN), leaNext(F), ...crowd(F)], props: (F) => nextProps(F), world: () => ({ snow: { amount: 0.5 }, sub: 1 }) },
];

export const SHOTS: Shot[] = [...SHOTS1, ...SHOTS2, ...SHOTS3, ...SHOTS4];

export const shotAt = (F: number) => SHOTS.find((s) => F >= s.f0 && F < s.f1) ?? SHOTS[SHOTS.length - 1];
/** the end of what is animated so far (the rest of the voice is not cut yet) */
export const ANIMATED_UNTIL = SHOTS[SHOTS.length - 1].f1;

// ---------- captions: chunks of ≤ 3 words, broken after punctuation ----------
export type Chunk = { words: Word[] };
export const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = []; let cur: Word[] = [];
  WORDS_FR.forEach((w) => { cur.push({ ...w, t: w.t.replace(/[«»]/g, "").trim() }); if (cur.length >= 3 || /[.,:!?»…]$/.test(w.t)) { out.push({ words: cur }); cur = []; } });
  if (cur.length) out.push({ words: cur }); return out.filter((c) => c.words.some((w) => w.t));
})();
