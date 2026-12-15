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
export type Place = "deck" | "outside" | "pipe" | "mech";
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
  // 7 · "Alors le cuisinier verse quand même, un mince fil doré": medium on the cook pouring again
  { id: "7a", f0: 486, f1: 552, place: "deck", cast: ["cook"],
    cam: move(486, 552, { p: [2.5, 1.1, 0.6], t: [0.6, 1.0, 1.9], fov: 86 }, { p: [2.0, 1.02, 0.95], t: [0.6, 0.95, 2.0], fov: 84 }) },
  // 7 · "par-dessus bord, goutte après goutte": macro down the golden thread to the sea
  { id: "7b", f0: 552, f1: 626, place: "deck", cast: ["cook"],
    cam: move(552, 626, { p: [1.2, 1.2, 1.65], t: [0.62, 0.45, 2.4], fov: 96 }, { p: [1.12, 1.08, 1.72], t: [0.62, 0.2, 2.45], fov: 94 }) },
  // 8 · "Puis il éventre trois vieux sacs de farine": a puff of flour, the deckhand gapes
  { id: "8a", f0: 626, f1: 713, place: "deck", cast: ["cook", "sailorA"],
    cam: move(626, 713, { p: [1.9, 1.05, -0.2], t: [0.4, 1.0, 1.5], fov: 86 }, { p: [1.7, 1.05, 0.05], t: [0.4, 1.02, 1.55], fov: 84 }) },
  // 8 · "les remplit d'huile et les accroche à la proue": the three sacks swing under the bowsprit, dripping
  { id: "8b", f0: 713, f1: 776, place: "deck", cast: [],
    cam: move(713, 776, { p: [4.6, 2.3, 5.6], t: [8.6, 0.9, 0], fov: 78 }, { p: [5.0, 2.2, 5.2], t: [8.7, 0.85, 0], fov: 76 }) },
  // 9 · "Il ne se passe rien.": the little ship, still in the storm
  { id: "9", f0: 776, f1: 807, place: "outside", cast: ["cook"],
    cam: move(776, 807, { p: [15, 6.5, 16], t: [0, 2, 0], fov: 74 }, { p: [14, 6.2, 15], t: [0, 2, 0.3], fov: 74 }, 2.5) },
  // 10 · "Le navire roule, la lanterne valse": the lantern swings in front of the cook
  { id: "10a", f0: 807, f1: 869, place: "deck", cast: ["cook"],
    cam: move(807, 869, { p: [2.2, 1.25, 0.2], t: [0.2, 1.05, 2.0], fov: 88 }, { p: [2.0, 1.2, 0.4], t: [0.2, 1.0, 2.05], fov: 86 }, 3.5) },
  // 10 · "et le bosco se moque encore et toujours de lui": the bosun laughs again
  { id: "10b", f0: 869, f1: 938, place: "deck", cast: ["bosun", "sailorB"],
    cam: move(869, 938, { p: [3.75, 0.55, -0.6], t: [2.15, 1.15, 0.5], fov: 88 }, { p: [3.45, 0.6, -0.35], t: [2.15, 1.2, 0.5], fov: 86 }) },
  // 11 · "Puis une vague noire se dresse derrière eux": wide, the black wave rises behind the ship
  { id: "11a", f0: 938, f1: 989, place: "outside", cast: ["cook", "bosun", "sailorA", "sailorB"],
    cam: move(938, 989, { p: [8, 3.5, 30], t: [0, 7, -30], fov: 80 }, { p: [7, 3.2, 26], t: [0, 8, -30], fov: 80 }, 2) },
  // 11 · "plus haute que le mât": low on the deck, the bosun still laughing, the wall above the mast behind him
  { id: "11b", f0: 989, f1: 1023, place: "deck", cast: ["bosun", "sailorB"],
    cam: move(989, 1023, { p: [3.6, 0.7, 1.2], t: [1.0, 5.5, -14], fov: 98 }, { p: [3.5, 0.65, 1.3], t: [1.0, 6.5, -14], fov: 98 }) },
  // 12 · "Tout le monde se fige": wide on the deck, all four frozen
  { id: "12a", f0: 1023, f1: 1058, place: "deck", cast: ["cook", "bosun", "sailorA", "sailorB"],
    cam: move(1023, 1058, { p: [4.4, 0.75, -1.2], t: [1.0, 1.15, 1.0], fov: 96 }, { p: [4.3, 0.75, -1.1], t: [1.0, 1.15, 1.0], fov: 95 }, 0.5) },
  // 12 · "et même le bosco arrête enfin de rire": close on the bosun, the laugh dies on "arrête"
  { id: "12b", f0: 1058, f1: 1116, place: "deck", cast: ["bosun"],
    cam: move(1058, 1116, { p: [3.3, 1.0, -0.3], t: [2.15, 1.35, 0.5], fov: 84 }, { p: [2.95, 1.02, -0.1], t: [2.15, 1.38, 0.5], fov: 80 }) },
  // 13 · "Mais comment de l'huile pourrait arrêter ça ?": the cook looks at his little can
  { id: "13", f0: 1116, f1: 1179, place: "deck", cast: ["cook"],
    cam: move(1116, 1179, { p: [1.45, 1.05, 0.85], t: [0.55, 1.1, 1.7], fov: 98 }, { p: [1.3, 1.05, 1.0], t: [0.55, 1.1, 1.7], fov: 94 }) },
  // 14-17 · the explanation: high above the golden slick, the diagram drawn over it (OilStorm.tsx: Mechanism)
  { id: "mech", f0: 1179, f1: 1677, place: "mech", cast: ["cook"],
    cam: move(1179, 1677, { p: [5, 9, 13], t: [2, -1, 5], fov: 72 }, { p: [3.5, 7, 9.5], t: [2, -1, 5], fov: 72 }, 1) },
  // 18 · "Alors la vague géante arrive sans un bruit": wide, the smooth hump comes at the ship
  { id: "18a", f0: 1677, f1: 1746, place: "outside", cast: ["cook", "bosun", "sailorA", "sailorB"],
    cam: move(1677, 1746, { p: [28, 7, 38], t: [0, 5, -12], fov: 74 }, { p: [26, 7, 35], t: [0, 5, -10], fov: 74 }, 1.5) },
  // 18 · "et roule sous eux comme un chat sous une couverture": the ship is lifted over the hump and set down again
  { id: "18b", f0: 1746, f1: 1817, place: "outside", cast: ["cook", "bosun", "sailorA", "sailorB"],
    cam: move(1746, 1817, { p: [34, 9, -52], t: [0, 5, 0], fov: 58 }, { p: [32, 9, -49], t: [0, 5, 0], fov: 58 }, 1) },   // from behind the wave: it rolls away under the ship
  // 19 · "Pas une seule vague ne se brise sur le pont.": the deck, all four relieved
  { id: "19", f0: 1817, f1: 1874, place: "deck", cast: ["cook", "bosun", "sailorA", "sailorB"],
    cam: move(1817, 1874, { p: [3.9, 1.25, -0.6], t: [0.8, 1.0, 1.0], fov: 90 }, { p: [3.6, 1.2, -0.4], t: [0.8, 1.0, 1.0], fov: 88 }) },
  // 20 · "Aujourd'hui, c'est le bosco qui cuisine": the bosun, the can in his hand
  { id: "20a", f0: 1874, f1: 1955, place: "deck", cast: ["bosun", "cook"],
    cam: move(1874, 1955, { p: [3.35, 1.0, -0.35], t: [2.15, 1.3, 0.5], fov: 84 }, { p: [3.1, 1.0, -0.2], t: [2.15, 1.3, 0.5], fov: 82 }) },
  // 20 · "il astique un petit bidon d'huile de lampe": macro on the can being polished (loops back to the can of f0)
  { id: "20b", f0: 1955, f1: 2030, place: "deck", cast: ["bosun"],
    cam: move(1955, 2030, { p: [3.0, 1.15, -0.1], t: [2.3, 0.95, 0.6], fov: 92 }, { p: [2.85, 1.1, 0.0], t: [2.3, 0.95, 0.62], fov: 90 }) },
];
/** frames of block 1 (sentences 1-6) */
export const BLOCK1_END = 486;
export const shotAt = (F: number) => SHOTS.find((s) => F >= s.f0 && F < s.f1) ?? SHOTS[SHOTS.length - 1];

// ---------- helpers ----------
const wordF = (i: number) => WORDS_FR[i].f0;
/** body heading that turns the face to the camera at q. NB (kit build.ts): pose.head.turn is the head's ABSOLUTE heading, not an offset:
 *  every head turn below is written as turn + offset */
const towards = (p: [number, number], q: [number, number]) => Math.atan2(q[0] - p[0], q[1] - p[1]);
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

const IN = (F: number, a: number, b: number) => F >= a && F < b;
/** everyone freezes on "fige" (12) until the explanation starts (14) */
const FROZEN = (F: number) => IN(F, 1042, 1179);

const cookPose = (F: number, s: Shot): Pose3 => {
  const at = D2(MARK.cook), turn = towards(at, camD(s));
  const pouring = F < 123 || IN(F, 486, 626);   // sentences 1 and 7: pouring over the rail
  const lift = ramp(F, wordF(WORDS_FR.findIndex((w) => w.f0 >= 307)) - 3, wordF(WORDS_FR.findIndex((w) => w.f0 >= 307)) + 3);  // "saisit" (4)
  const rip = IN(F, 626, 713) ? ramp(F, 632, 638) : 0;   // "éventre": both fists up, the flour bursts
  let face = F_SMUG;
  if (IN(F, 166, 248)) face = F_SHY;                 // "cuisinier": a bit embarrassed
  if (IN(F, 278, 302)) face = F_NO;                  // "pas": no rope for me
  if (IN(F, 307, 344) || IN(F, 1817, 1874)) face = F_PROUD;   // the trophy; nothing broke on the deck
  if (FROZEN(F)) face = IN(F, 1116, 1179) ? F_SHY : F_O;      // frozen, then unsure, looking at his little can
  const shake = IN(F, 278, 296) ? 0.22 * Math.sin((F - 278) * 0.9) : 0;
  const handRAt: V3 | undefined = pouring ? D3(POUR_HAND) : IN(F, 302, 344) ? D3([0.55, mix(0.75, 1.55, lift), 1.55]) : IN(F, 1116, 1179) ? D3([0.62, 1.0, 1.5]) : undefined;
  const fr = FROZEN(F) && !IN(F, 1116, 1179) ? 1 : 0;
  return stance({ at, turn, weight: -1, open: 0.08, lean: [0.0, pouring ? 0.05 : -0.04 * fr], head: { turn: turn + shake, tilt: pouring ? -0.06 : IN(F, 1116, 1179) ? -0.14 : 0.03, dy: 0 },
    handR: [mix(0.5, 0.4, rip), mix(0.02, 0.75, rip) + 0.3 * fr, mix(0.1, 0.4, rip)], handL: [mix(-0.42, -0.4, rip), mix(0.22, 0.75, rip) + 0.3 * fr, mix(0.12, 0.4, rip)], handRAt,
    face: { ...face, blink: fr ? 0 : blinkAt(F, BL) } });
};

const bosunPose = (F: number, s: Shot): Pose3 => {
  const at = D2(MARK.bosun), turn = towards(at, camD(s));
  // he laughs at the cook (5), mocks him again (10) and keeps laughing with the wave behind him until "arrête" (12); relieved laugh (19)
  const STOP = WORDS_FR.find((w) => w.t.startsWith("arr") && w.f0 > 1070)!.f0;
  const laughing = IN(F, 361, 430) || IN(F, 876, STOP) || IN(F, 1830, 1874), shouting = IN(F, 430, 486), frozen = IN(F, STOP, 1179);
  const lk = Math.floor(F / 6);   // laugh: 3 poses of ~6 f
  let face: Face = F_GRIN;
  if (laughing) face = F_LAUGH(lk);
  if (frozen) face = F_O;
  if (shouting) { const t = talk(F, BOSUN_LINE); face = t.talking ? { ...F_GRIN, eyes: "moon", lid: 0.35, mouth: "talk", talk: t.mouth, brows: { ang: 0.22, height: 0.06 } } : { ...F_GRIN, eyes: "moon", lid: 0.35 }; }
  const bob = laughing ? [0, 0.06, 0.02][lk % 3] : 0;
  // shouting: both hands cupped by the mouth
  const cup = shouting ? ramp(F, 430, 434) : 0;
  // the ending: he holds the can in front of him (right hand) and rubs it with the left from "astique"
  const holds = F >= 1874, rub = F >= 1958 ? Math.sin(F * 0.55) : 0;
  const fx = Math.sin(turn), fz = Math.cos(turn), sx = Math.cos(turn), sz = -Math.sin(turn);
  const canHand: V3 = [at[0] + m2D(0.3) * fx + m2D(0.05) * sx, m2D(0.95), at[1] + m2D(0.3) * fz + m2D(0.05) * sz];
  const rubHand: V3 = [canHand[0] - m2D(0.09 + 0.04 * rub) * sx + m2D(0.04) * fx, canHand[1] + m2D(0.12 + 0.03 * rub), canHand[2] - m2D(0.09 + 0.04 * rub) * sz + m2D(0.04) * fz];
  return stance({ at, turn, weight: 1, open: 0.12, lean: [0, laughing ? -0.06 - bob : frozen ? 0.05 : 0], bend: laughing ? [0.0, 0.04] : undefined,
    head: { turn, tilt: laughing ? -0.08 - bob : holds ? 0.1 : 0.04 * cup, dy: laughing ? bob * 0.3 : 0 },
    handR: [mix(0.5, 0.2, cup), mix(0.05, 1.05, cup), mix(0.12, 0.35, cup)], handL: [mix(-0.5, -0.2, cup), mix(0.05, 1.05, cup), mix(0.12, 0.35, cup)],
    handRAt: holds ? canHand : undefined, handLAt: F >= 1958 ? rubHand : undefined,
    face: { ...face, blink: laughing || shouting || frozen ? 0 : blinkAt(F, BL.map((b) => b + 31)) } });
};

/** the "wall of water" hits at "murs" (sentence 2): the deckhands stagger, one after the other (+0, +3 f) */
const WALL_F = WORDS_FR.find((w) => w.t.startsWith("murs"))!.f0;
const sailorPose = (who: "sailorA" | "sailorB", F: number, s: Shot): Pose3 => {
  const m = who === "sailorA" ? SAILOR_A : SAILOR_B, at = D2(MARK[who]), turn = towards(at, camD(s));
  const lag = who === "sailorA" ? 0 : 3, hit = ramp(F, WALL_F + lag, WALL_F + lag + 4) * (1 - ramp(F, WALL_F + lag + 20, WALL_F + lag + 30));
  const offer = who === "sailorA" && F >= 248 && F < 302 ? ramp(F, 250, 255) : 0;   // holds out the rope coil
  const laughB = (who === "sailorB" && (IN(F, 364, 486) || IN(F, 880, 1042))) || IN(F, 1834, 1874);
  let face: Face = m.face;
  if (hit > 0.2 || FROZEN(F)) face = F_O;
  if (laughB) face = F_LAUGH(Math.floor((F - 364) / 6) + 1);
  return stance({ at, turn, weight: who === "sailorA" ? 1 : -1, open: 0.1, lean: [0.18 * hit, -0.12 * hit], head: { turn, tilt: -0.1 * hit, dy: 0 },
    handR: [mix(0.5, 0.45, offer), mix(0.02, 0.45, offer) + 0.3 * hit, mix(0.1, 0.55, offer)], handL: [-0.5, 0.02 + 0.35 * hit, 0.1],
    face: { ...face, blink: hit > 0.2 ? 0 : blinkAt(F, BL.map((b) => b + (who === "sailorA" ? 13 : 57))) } });
};

const STYLE = { cook: COOK.style, bosun: BOSUN.style, sailorA: SAILOR_A.style, sailorB: SAILOR_B.style };
export const actsAt = (F: number, s: Shot, cast: ShotDef["cast"]): Act[] => cast.map((id) => ({ id, style: STYLE[id],
  pose: id === "cook" ? cookPose(F, s) : id === "bosun" ? bosunPose(F, s) : sailorPose(id, F, s) }));

/** the can follows the right hand of whoever holds it (contact by construction): the cook pours (1, 7), lifts it (4), looks at it (13); the bosun polishes it (20) */
export const canAt = (F: number, cookHandR: V3 | null, bosunHandR: V3 | null = null): CanState => {
  if (F >= 1874) return bosunHandR ? { at: bosunHandR, tilt: 0.15 * Math.sin(F * 0.55) * (F >= 1958 ? 1 : 0), yaw: 2.2, pour: 0 } : null;
  if (!cookHandR) return null;
  if (F < 123 || IN(F, 486, 626)) return { at: cookHandR, tilt: 1.95 + 0.08 * Math.sin(F / 9), yaw: -Math.PI / 2, pour: 1 };
  if (IN(F, 302, 344) || IN(F, 1116, 1179)) return { at: cookHandR, tilt: 0, yaw: 2.6, pour: 0 };
  return null;
};
/** the flour bursts out of the sack on "éventre" (8) */
export const flourAt = (F: number) => (F < 634 || F > 672 ? -1 : (F - 634) / 38);
/** the 3 oil sacks hang at the bow from "accroche" (8) on, and drip */
export const sacksOn = (F: number) => F >= 713;

// ---------- the sea's story: the giant wave, the golden slick, the calm ----------
export const WAVE_H = 17;   // taller than the mast (11.5 m above the deck)
/** world z of the wave's crest, its height and its curl (it travels towards +z, from port to starboard, under the ship) */
export const waveAt = (F: number) => {
  const H = WAVE_H * ramp(F, 940, 1000) * (1 - 0.35 * ramp(F, 1790, 1860));
  const Z = F < 1690 ? mix(-48, -42, ramp(F, 938, 1677)) : mix(-42, 60, ramp(F, 1690, 1825));
  const curl = 1 - ramp(F, 1559, 1654);   // the explanation's last sentence: the crest stays smooth
  return { H, Z, curl, on: F >= 938 };
};
/** how high the hump under the ship lifts it (m): the wave's profile at world z = 0 (same shape as storm.ts giantWave) */
export const liftAt = (F: number) => {
  const w = waveAt(F); if (!w.on || F < 1690) return 0;
  const depth = 30, front = depth * 0.7 * (1 - 0.8 * w.curl), z = 0;
  let y = 0;
  if (z <= w.Z && z >= w.Z - depth) { const q = 1 - (w.Z - z) / depth; y = w.H * Math.pow(Math.sin((q * Math.PI) / 2), 1.4); }
  else if (z > w.Z && z <= w.Z + front) { const q = (z - w.Z) / front; y = w.H * Math.pow(Math.cos((q * Math.PI) / 2), 1.3); }
  return Math.max(0, y - 1.6) * 0.92;
};
/** radius (m) of the golden slick on the starboard side: born with the first drops, wide when the wave comes */
export const slickAt = (F: number) => (F < 500 ? 0 : F < 1179 ? mix(1.5, 22, ramp(F, 500, 1179)) : mix(22, 90, ramp(F, 1179, 1700)));
/** 0 = storm swell, 1 = calm: the sea lies down after the wave has passed */
export const calmAt = (F: number) => ramp(F, 1760, 1900);
/** the light: storm, then a clear moonlit night for the ending */
export const hourAt = (F: number) => ({ a: "storm" as const, b: "night" as const, k: ramp(F, 1850, 1935) });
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
