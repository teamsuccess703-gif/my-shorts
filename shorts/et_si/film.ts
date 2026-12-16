// Et si · THE FILM: the cut list (shots in frames, the voice is the clock), each shot's camera, who is in it and how they act, and the props.
// Everything is a pure function of the frame. World metres for cameras and props; characters in D (m2D) on a group at the ground height.
import type { Pose3, V3, Face } from "../../kit/character/skeleton";
import { local } from "../../kit/character/skeleton";
import { blinkAt, ramp, mix, talk, type Word } from "../../kit/character/motion";
import type { Style3 } from "../../kit/character/build";
import { stance, sit, walkLine, towards, m2D, D_SCALE } from "./acting";
import { HUGO, HUGO_PJ, HUGO_JACKET, LEA, MALIK, MALIK_ONION, MOTHER, MAMIE, VILLAGER_A, VILLAGER_B, VILLAGER_C, KID_A, KID_B, type CastMember } from "./cast";
import { groundAt, HOUSE } from "./layout";
import { SPOTS } from "./house";
import { WORDS_FR } from "./words_fr";

export type Place = "A" | "B" | "C" | "D" | "S" | "E";
export type Cam = { pos: V3; target: V3; fov: number; roll?: number };
export type Actor = { id: string; style: Style3; pose: Pose3; y: number };
export type Prop = { kind: "ball" | "lump" | "cone" | "duvet" | "plaidA" | "plaidB"; at: V3; s?: number; size?: V3; rot?: number };
export type World = { snow?: { wind?: number; fall?: number; amount?: number }; thermostat?: number; windows?: [number, number]; evening?: number; title?: number };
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
const walkA = (m: CastMember, A: [number, number], B: [number, number], f0: number, F: number, o: { face?: Face; style?: Style3; handsToMouth?: boolean; floorY?: number; look?: [number, number] } = {}): Actor => {
  const w = walkLine(D2(A), D2(B), f0, F);
  if (!w.walking && F >= w.end) return standA(m, B, F, { face: o.face, look: o.look ?? [B[0] + (B[0] - A[0]), B[1] + (B[1] - A[1])], style: o.style }, o.floorY);
  const turn = w.heading, sw = 0.28 * w.forwardR;
  const hR: V3 = o.handsToMouth ? local(w.hips, turn, 0.08, 1.55, 0.42) : local(w.hips, turn, 0.5, 0.3, 0.12 - sw);
  const hL: V3 = o.handsToMouth ? local(w.hips, turn, -0.08, 1.5, 0.42) : local(w.hips, turn, -0.5, 0.3, 0.12 + sw);
  const face = { ...(o.face ?? m.face), blink: blinkAt(F, BL) };
  const pose: Pose3 = { hips: w.hips, turn, lean: [0, 0.04 * w.env], footR: w.footR, footL: w.footL, handR: hR, handL: hL,
    elbowPoleR: local([0, 0, 0], turn, 1, -0.3, -0.4), elbowPoleL: local([0, 0, 0], turn, -1, -0.3, -0.4), kneePoleR: local([0, 0, 0], turn, 0.2, 0, 1), kneePoleL: local([0, 0, 0], turn, -0.2, 0, 1),
    head: { turn, tilt: 0.03, dy: 0 }, face };
  const mid: [number, number] = [w.hips[0] * D_SCALE, w.hips[2] * D_SCALE];
  return { id: m.id, style: o.style ?? m.style, pose, y: o.floorY ?? groundAt(mid[0], mid[1]) };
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

export const SHOTS: Shot[] = [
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
