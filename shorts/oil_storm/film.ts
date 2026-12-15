// Oil storm · THE FILM: the cut list (one shot per row of PRODUCTION.md), each shot's camera, who is in it and how they act.
// Everything is a pure function of the frame. Units: deck-local metres for cameras and props, D (head widths) for the characters.
// Frames come from words_fr.ts (the voice is the clock): a cut lands on the word that opens the clause.
import type { Pose3, V3, Face } from "../../kit/character/skeleton";
import { blinkAt, ramp, mix, talk, type Word } from "../../kit/character/motion";
import { stance } from "./acting";
import { COOK, BOSUN, SAILOR_A, SAILOR_B, type CastMember } from "./cast";
import { m2D, type Shot } from "./layout";
import { WORDS_FR } from "./words_fr";

// ---------- where everyone stands (deck-local m: x to the bow, z to starboard) ----------
export const MARK = { cook: [0.55, 1.72] as [number, number], bosun: [2.15, 0.55] as [number, number], sailorA: [-0.55, 0.95] as [number, number], sailorB: [1.35, -0.45] as [number, number] };
/** the cook's pouring hand: just outboard of the starboard rail top (m) */
export const POUR_HAND: V3 = [0.62, 1.02, 2.3];

// ---------- the cut list ----------
export type Place = "deck" | "outside" | "pipe";
export type ShotDef = { id: string; f0: number; f1: number; place: Place; cam: (F: number) => Shot; cast: (keyof typeof MARK)[] };
const L3 = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
/** camera that eases from key A to key B over the shot (never still), with a small roll */
const move = (f0: number, f1: number, a: { p: V3; t: V3; fov: number }, b: { p: V3; t: V3; fov: number }, roll = 1.5) => (F: number): Shot => {
  const k = Math.min(1, Math.max(0, (F - f0) / (f1 - f0))), e = k * (1.6 - 0.6 * k);   // already moving on the first frame, slowing a little
  return { pos: L3(a.p, b.p, e), target: L3(a.t, b.t, e), fov: mix(a.fov, b.fov, e), roll: roll * Math.sin(F / 40) };
};

export const SHOTS: ShotDef[] = [
  // 1 · hook: macro on the can pouring over the rail (flash + thunder on f0)
  { id: "1a", f0: 0, f1: 37, place: "deck", cast: ["cook"],
    cam: move(0, 37, { p: [1.25, 1.25, 1.55], t: [0.6, 0.95, 2.3], fov: 100 }, { p: [1.15, 1.2, 1.62], t: [0.6, 0.92, 2.3], fov: 98 }) },
  // 1 · "tempête": huge view, the little ship in the storm (camera off the ship)
  { id: "1b", f0: 37, f1: 79, place: "outside", cast: ["cook"],
    cam: move(37, 79, { p: [16, 7.5, 17], t: [0, 2, 0], fov: 74 }, { p: [13.5, 6.5, 14.5], t: [0, 2, 0.5], fov: 74 }, 2.5) },
  // 1 · "bidon": medium on the cook pouring, push in on his smug face
  { id: "1c", f0: 79, f1: 123, place: "deck", cast: ["cook"],
    cam: move(79, 123, { p: [2.7, 1.05, 0.35], t: [0.6, 1.05, 1.75], fov: 88 }, { p: [2.25, 1.08, 0.7], t: [0.6, 1.15, 1.75], fov: 86 }) },
  // 2 · "Parce que voilà": pull back to reveal him on the deck, an apron in a storm
  { id: "2a", f0: 123, f1: 187, place: "deck", cast: ["cook", "sailorA", "sailorB"],
    cam: move(123, 187, { p: [2.2, 1.1, 0.8], t: [0.6, 1.1, 1.75], fov: 86 }, { p: [3.9, 1.25, -0.6], t: [0.4, 1.0, 1.2], fov: 90 }) },
  // 2 · "et la mer jette des murs d'eau": low wide of the deck, a wall of spray over the rail, the sailors stagger
  { id: "2b", f0: 187, f1: 248, place: "deck", cast: ["cook", "sailorA", "sailorB"],
    cam: move(187, 248, { p: [4.4, 0.62, -1.2], t: [0.2, 1.2, 1.0], fov: 96 }, { p: [4.1, 0.66, -1.0], t: [0.2, 1.25, 1.05], fov: 94 }) },
  // 3 · "Mais il ne saisit pas de corde": a sailor holds out a coil of rope; the cook shakes his head
  { id: "3", f0: 248, f1: 302, place: "deck", cast: ["cook", "sailorA"],
    cam: move(248, 302, { p: [1.6, 1.0, -0.6], t: [0.1, 1.05, 1.35], fov: 86 }, { p: [1.45, 1.02, -0.35], t: [0.15, 1.08, 1.4], fov: 85 }) },
  // 4 · "Il saisit le petit bidon": macro, he lifts the can like a trophy
  { id: "4", f0: 302, f1: 344, place: "deck", cast: ["cook"],
    cam: move(302, 344, { p: [1.45, 1.05, 0.85], t: [0.55, 1.25, 1.7], fov: 100 }, { p: [1.3, 1.08, 1.0], t: [0.55, 1.3, 1.7], fov: 98 }) },
  // 5 · "Le bosco rit si fort": the bosun laughs, low camera (he thinks he is in charge)
  { id: "5a", f0: 344, f1: 389, place: "deck", cast: ["bosun", "sailorB"],
    cam: move(344, 389, { p: [3.75, 0.55, -0.6], t: [2.15, 1.15, 0.5], fov: 88 }, { p: [3.5, 0.58, -0.4], t: [2.15, 1.2, 0.5], fov: 87 }) },
  // 5 · "pipe tombe dans l'écume": insert, the pipe falls past the rail into the foam
  { id: "5b", f0: 389, f1: 430, place: "pipe", cast: [],
    cam: move(389, 430, { p: [2.2, 2.05, 1.95], t: [2.5, -1.1, 3.1], fov: 92 }, { p: [2.22, 1.98, 2.0], t: [2.5, -1.15, 3.15], fov: 90 }) },
  // 6 · "Verse-lui de la soupe aussi, le cuistot !": close on the bosun shouting, hands cupped
  { id: "6", f0: 430, f1: 486, place: "deck", cast: ["bosun", "sailorB"],
    cam: move(430, 486, { p: [3.35, 1.0, -0.35], t: [2.15, 1.35, 0.5], fov: 84 }, { p: [3.05, 1.02, -0.15], t: [2.15, 1.38, 0.5], fov: 82 }) },
];
/** frames rendered so far (block 1 = sentences 1-6) */
export const BLOCK1_END = 486;
export const shotAt = (F: number) => SHOTS.find((s) => F >= s.f0 && F < s.f1) ?? SHOTS[SHOTS.length - 1];

// ---------- helpers ----------
const wordF = (i: number) => WORDS_FR[i].f0;
/** body heading that turns the face to the camera at q. Measured on the first block render: atan2 towards the camera showed the BACK
 *  of the heads in this set (the example's camera sits on the other side), so the heading is flipped by π */
const towards = (p: [number, number], q: [number, number]) => Math.atan2(q[0] - p[0], q[1] - p[1]) + Math.PI;
const D2 = (p: [number, number]): [number, number] => [m2D(p[0]), m2D(p[1])];
const D3 = (p: V3): V3 => [m2D(p[0]), m2D(p[1]), m2D(p[2])];
const camD = (s: Shot) => [m2D(s.pos[0]), m2D(s.pos[2])] as [number, number];
const BL = Array.from({ length: 30 }, (_, k) => 40 + k * 97);
/** words of the bosun's line (sentence 6), for his mouth */
const BOSUN_LINE: Word[] = WORDS_FR.filter((w) => w.f0 >= 430 && w.f0 < 486);

// faces (kit catalogue)
const F_SMUG: Face = { eyes: "moon", lid: 0.5, mouth: "smirk", mouthTilt: 0.1, brows: { ang: -0.05, height: 0 }, eyesY: 0.03 };
const F_SHY: Face = { eyes: "line", mouth: "wavy", brows: { ang: 0.25, height: 0.05 }, eyesY: 0.04 };
const F_NO: Face = { eyes: "moon", lid: 0.6, mouth: "line", brows: { ang: -0.12, height: -0.01 }, eyesY: 0.03 };
const F_PROUD: Face = { eyes: "arc", mouth: "smile", brows: { ang: 0.1, height: 0.04 }, eyesY: 0.02 };
const F_O: Face = { eyes: "O", mouth: "o", brows: { ang: 0.2, height: 0.06 }, eyesY: 0.02 };
const F_LAUGH = (k: number): Face => ({ eyes: "arc", mouth: "laugh", mouthOpen: [0.55, 0.95, 0.75][k % 3], brows: { ang: 0.2, height: 0.05 }, eyesY: 0.02 });
const F_GRIN: Face = { eyes: "arc", mouth: "smile", eyesY: 0.02 };

// ---------- the acting ----------
export type Act = { id: string; style: CastMember["style"]; pose: Pose3 };
/** the oil can: held (in the cook's hand, tilt 0 = upright, ~1.9 = pouring) or hidden */
export type CanState = { at: V3; tilt: number; yaw: number; pour: number } | null;

const cookPose = (F: number, s: Shot): Pose3 => {
  const at = D2(MARK.cook), turn = towards(at, camD(s));
  const pouring = F < 123;   // sentence 1: pouring over the rail
  const lift = ramp(F, wordF(WORDS_FR.findIndex((w) => w.f0 >= 307)) - 3, wordF(WORDS_FR.findIndex((w) => w.f0 >= 307)) + 3);  // "saisit" (4)
  let face = F_SMUG;
  if (F >= 166 && F < 248) face = F_SHY;                 // "cuisinier": a bit embarrassed
  if (F >= 278 && F < 302) face = F_NO;                  // "pas": no rope for me
  if (F >= 307 && F < 344) face = F_PROUD;               // the trophy
  const shake = F >= 278 && F < 296 ? 0.22 * Math.sin((F - 278) * 0.9) : 0;
  const handRAt: V3 | undefined = pouring ? D3(POUR_HAND) : F >= 302 && F < 344 ? D3([0.55, mix(0.75, 1.55, lift), 1.55]) : undefined;
  return stance({ at, turn, weight: -1, open: 0.08, lean: [0.0, pouring ? 0.05 : 0], head: { turn: shake, tilt: pouring ? -0.06 : 0.03, dy: 0 },
    handR: [0.5, 0.02, 0.1], handL: [-0.42, 0.22, 0.12], handRAt, face: { ...face, blink: blinkAt(F, BL) } });
};

const bosunPose = (F: number, s: Shot): Pose3 => {
  const at = D2(MARK.bosun), turn = towards(at, camD(s));
  const laughing = F >= 361 && F < 430, shouting = F >= 430 && F < 486;
  const lk = Math.floor((F - 361) / 6);   // laugh: 3 poses of ~6 f
  let face: Face = F >= 344 ? F_GRIN : F_GRIN;
  if (laughing) face = F_LAUGH(lk);
  if (shouting) { const t = talk(F, BOSUN_LINE); face = t.talking ? { ...F_GRIN, eyes: "moon", lid: 0.35, mouth: "talk", talk: t.mouth, brows: { ang: 0.22, height: 0.06 } } : { ...F_GRIN, eyes: "moon", lid: 0.35 }; }
  const bob = laughing ? [0, 0.06, 0.02][lk % 3] : 0;
  // shouting: both hands cupped by the mouth
  const cup = shouting ? ramp(F, 430, 434) : 0;
  return stance({ at, turn, weight: 1, open: 0.12, lean: [0, laughing ? -0.06 - bob : 0], bend: laughing ? [0.0, 0.04] : undefined,
    head: { turn: 0, tilt: laughing ? -0.08 - bob : 0.04 * cup, dy: laughing ? bob * 0.3 : 0 },
    handR: [mix(0.5, 0.2, cup), mix(0.05, 1.05, cup), mix(0.12, 0.35, cup)], handL: [mix(-0.5, -0.2, cup), mix(0.05, 1.05, cup), mix(0.12, 0.35, cup)],
    face: { ...face, blink: laughing || shouting ? 0 : blinkAt(F, BL.map((b) => b + 31)) } });
};

/** the "wall of water" hits at "murs" (sentence 2): the deckhands stagger, one after the other (+0, +3 f) */
const WALL_F = WORDS_FR.find((w) => w.t.startsWith("murs"))!.f0;
const sailorPose = (who: "sailorA" | "sailorB", F: number, s: Shot): Pose3 => {
  const m = who === "sailorA" ? SAILOR_A : SAILOR_B, at = D2(MARK[who]), turn = towards(at, camD(s));
  const lag = who === "sailorA" ? 0 : 3, hit = ramp(F, WALL_F + lag, WALL_F + lag + 4) * (1 - ramp(F, WALL_F + lag + 20, WALL_F + lag + 30));
  const offer = who === "sailorA" && F >= 248 && F < 302 ? ramp(F, 250, 255) : 0;   // holds out the rope coil
  const laughB = who === "sailorB" && F >= 364 && F < 486;
  let face: Face = m.face;
  if (hit > 0.2) face = F_O;
  if (laughB) face = F_LAUGH(Math.floor((F - 364) / 6) + 1);
  return stance({ at, turn, weight: who === "sailorA" ? 1 : -1, open: 0.1, lean: [0.18 * hit, -0.12 * hit], head: { turn: 0, tilt: -0.1 * hit, dy: 0 },
    handR: [mix(0.5, 0.45, offer), mix(0.02, 0.45, offer) + 0.3 * hit, mix(0.1, 0.55, offer)], handL: [-0.5, 0.02 + 0.35 * hit, 0.1],
    face: { ...face, blink: hit > 0.2 ? 0 : blinkAt(F, BL.map((b) => b + (who === "sailorA" ? 13 : 57))) } });
};

const STYLE = { cook: COOK.style, bosun: BOSUN.style, sailorA: SAILOR_A.style, sailorB: SAILOR_B.style };
export const actsAt = (F: number, s: Shot, cast: ShotDef["cast"]): Act[] => cast.map((id) => ({ id, style: STYLE[id],
  pose: id === "cook" ? cookPose(F, s) : id === "bosun" ? bosunPose(F, s) : sailorPose(id, F, s) }));

/** the can follows the cook's right hand (contact by construction): pouring until f123, held up as a trophy in shot 4, else on the deck */
export const canAt = (F: number, cookHandR: V3 | null): CanState => {
  if (!cookHandR) return null;
  if (F < 123) return { at: cookHandR, tilt: 1.95 + 0.08 * Math.sin(F / 9), yaw: -Math.PI / 2, pour: 1 };
  if (F >= 302 && F < 344) return { at: cookHandR, tilt: 0, yaw: 2.6, pour: 0 };
  return null;
};
/** the pipe in shot 5b: falls from above the rail into the foam (free fall, spinning), splashes on "l'écume" */
export const PIPE_FALL = { f0: 392, from: [2.45, 1.35, 2.9] as V3, splashF: WORDS_FR.find((w) => w.t.startsWith("l'") && w.f0 > 400)!.f0 };
export const pipeAt = (F: number): { at: V3; rot: number; splash: number } | null => {
  if (F < PIPE_FALL.f0 || F >= 430) return null;
  const t = (F - PIPE_FALL.f0) / 30, sf = (PIPE_FALL.splashF - PIPE_FALL.f0) / 30, g = (2 * 2.55) / (sf * sf);   // lands ~2.55 m lower on the splash frame
  const y = PIPE_FALL.from[1] - 0.5 * g * Math.min(t, sf) ** 2;
  return { at: [PIPE_FALL.from[0], y, PIPE_FALL.from[2] + 0.25 * t], rot: t * 9, splash: F >= PIPE_FALL.splashF ? (F - PIPE_FALL.splashF) / 18 : -1 };
};
/** the wall of spray of sentence 2: 0 before, rises over the rail, crosses the deck, gone after ~1 s */
export const sprayAt = (F: number) => (F < WALL_F - 4 || F > WALL_F + 34 ? -1 : (F - (WALL_F - 4)) / 38);

// ---------- captions: chunks of ≤ 3 words, broken after punctuation; the current word highlighted ----------
export type Chunk = { words: Word[] };
export const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = []; let cur: Word[] = [];
  WORDS_FR.forEach((w) => { cur.push({ ...w, t: w.t.replace(/[«»]/g, "").trim() }); if (cur.length >= 3 || /[.,:!?»]$/.test(w.t)) { out.push({ words: cur }); cur = []; } });
  if (cur.length) out.push({ words: cur }); return out.filter((c) => c.words.some((w) => w.t));
})();
