// Le petit tambour · THE CAST: data only (styles and resting faces). Invented designs, nothing from an existing series.
// Rule (references/character_sheet.md): 2-4 big saturated shapes per character, readable by the hat and one garment; at most ONE face mark.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";

const SKIN = "#FFF1E2", SHADE: [number, number, number] = [0.84, 0.8, 0.94];   // summer afternoon light
const BASE = { stripeA: "#E54826", stripeB: "#F9F0E7", bandana: "#E13525", dots: "#FBEDE6", skin: SKIN, skinShade: SHADE };
const ARMY = "#2F5BB7", ARMY_D = "#23468F", WHITE = "#F4F0E6", GOLD = "#F2B92E", RED = "#D8362A", BLACK = "#24222B";

export interface CastMember { id: string; style: Style3; face: Face }

/** THE LITTLE DRUMMER (hero, no name): the smallest, a RED jacket with gold lace bands (he stands out in the blue army), a small blue shako with a yellow plume */
export const DRUMMER: CastMember = {
  id: "drummer",
  style: { ...BASE, width: 1.0, seed: 7, size: 0.8,
    clothes: [{ t: "plain", color: RED }, { t: "band", s0: 0.62, s1: 0.68, color: GOLD }, { t: "band", s0: 0.82, s1: 0.88, color: GOLD }, { t: "band", s0: 1.02, s1: 1.08, color: GOLD },
      { t: "band", s0: 0.0, s1: 0.1, color: "#A82620" }],
    hat: { t: "shako", color: ARMY, trim: GOLD, plume: "#FFD23A", tall: 0.8 }, hair: { color: "#7A4526", theta: 1.05 } },
  face: { eyes: "O", mouth: "smile", brows: { ang: 0.06, height: 0.03 }, eyesY: 0.03 },
};

/** THE CAPTAIN (the mocker): big, a dark coat open over a white waistcoat, gold buttons, a red sash, a tall black shako with a huge white plume and a big mustache */
export const CAPTAIN: CastMember = {
  id: "captain",
  style: { ...BASE, width: 1.22, seed: 19, size: 1.08,
    clothes: [{ t: "plain", color: "#1F3270" }, { t: "open", s0: 0.4, s1: 1.28, a0: 0.12, a1: 0.3, inner: WHITE },
      { t: "buttons", ang: 0.5, s0: 0.6, s1: 1.0, n: 3, r: 0.045, color: GOLD }, { t: "buttons", ang: -0.5, s0: 0.6, s1: 1.0, n: 3, r: 0.045, color: GOLD },
      { t: "band", s0: 0.3, s1: 0.44, color: RED }],
    hat: { t: "shako", color: BLACK, trim: GOLD, plume: "#FFFFFF", tall: 1.15 }, hair: { color: "#3B2A26", theta: 0.95 },
    mark: { t: "mustache" } },
  face: { eyes: "moon", lid: 0.38, mouth: "smirk", mouthTilt: -0.1, brows: { ang: -0.18, height: 0 }, eyesY: 0.035 },
};

/** THE SOLDIERS (the army): blue coat, a white cross-belt panel and white belt, a black shako with a red pompom. Same uniform, different skins and sizes */
const soldier = (id: string, seed: number, skin: string, size: number, face: Face): CastMember => ({
  id, face,
  style: { ...BASE, skin, width: 1.06, seed, size,
    clothes: [{ t: "plain", color: ARMY }, { t: "panel", s0: 0.4, s1: 1.22, a: 0.1, color: WHITE }, { t: "band", s0: 0.34, s1: 0.44, color: WHITE }, { t: "band", s0: 0.0, s1: 0.1, color: ARMY_D }],
    hat: { t: "shako", color: BLACK, trim: "#D9D2C2", plume: RED }, hair: { color: "#2A1E1A", theta: 1.05 } },
});
export const SOLDIER_A = soldier("soldierA", 31, SKIN, 1.0, { eyes: "O", mouth: "smile", eyesY: 0.02 });
export const SOLDIER_B = soldier("soldierB", 43, "#C98D63", 1.04, { eyes: "arc", mouth: "laugh", mouthOpen: 0.5, eyesY: 0.02 });
export const SOLDIER_C = soldier("soldierC", 57, "#F3D9BF", 0.96, { eyes: "moon", lid: 0.45, mouth: "smirk", eyesY: 0.02 });

export const CAST = [SOLDIER_A, CAPTAIN, DRUMMER, SOLDIER_B, SOLDIER_C];
