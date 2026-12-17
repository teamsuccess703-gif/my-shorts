// Et si · THE CAST: data only (styles and resting faces). Invented designs, nothing from an existing series.
// Rule (references/character_sheet.md): 2-4 big saturated shapes per character, readable by the hat or the hair and one garment; at most ONE face mark.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";

const SKIN = "#FBF2EA", SHADE: [number, number, number] = [0.86, 0.84, 0.95];   // cool winter light: the shade goes a little blue
const BASE = { stripeA: "#E54826", stripeB: "#F9F0E7", bandana: "#E13525", dots: "#FBEDE6", skin: SKIN, skinShade: SHADE };

export interface CastMember { id: string; style: Style3; face: Face }

/** HUGO, 15 (the hero): an orange T-shirt even in the snow, messy brown hair, a crooked smile */
export const HUGO: CastMember = {
  id: "hugo",
  style: { ...BASE, width: 1.0, seed: 5, size: 1.04,
    clothes: [{ t: "plain", color: "#F28A2A" }, { t: "band", s0: 1.16, s1: 1.26, color: "#D9701A" }],
    hat: null, hair: { color: "#6A3B20", theta: 0.82, spikes: 7, tufts: 4 } },
  face: { eyes: "moon", lid: 0.45, mouth: "smirk", mouthTilt: 0.12, brows: { ang: -0.04, height: 0 }, eyesY: 0.03 },
};

/** LÉA, 7 (the little sister): small, a pink bonnet with a white pompom, a purple snowsuit, big round eyes */
export const LEA: CastMember = {
  id: "lea",
  style: { ...BASE, width: 1.05, seed: 17, size: 0.75,
    clothes: [{ t: "plain", color: "#7B4BC4" }, { t: "panel", s0: 0.1, s1: 1.2, a: 0.07, color: "#5E3399" }, { t: "band", s0: 0.0, s1: 0.12, color: "#5E3399" }],
    hat: { t: "beanie", color: "#F27BB4", cuff: "#E2579A", pom: "#FFFFFF" }, hair: { color: "#7A4526", theta: 1.2 } },
  face: { eyes: "O", mouth: "smile", brows: { ang: 0.1, height: 0.04 }, eyesY: 0.04 },
};

/** MALIK (the best friend): a puffy quilted green down jacket, a yellow bonnet, raised brows */
export const MALIK: CastMember = {
  id: "malik",
  style: { ...BASE, width: 1.28, seed: 29, skin: "#C98D63", skinShade: [0.8, 0.76, 0.9],
    clothes: [{ t: "plain", color: "#3E9B55" }, { t: "band", s0: 0.36, s1: 0.39, color: "#2C7A40" }, { t: "band", s0: 0.68, s1: 0.71, color: "#2C7A40" },
      { t: "band", s0: 1.0, s1: 1.03, color: "#2C7A40" }, { t: "panel", s0: 0.02, s1: 1.26, a: 0.025, color: "#E9E4D6" }],
    hat: { t: "beanie", color: "#F4C21F", cuff: "#E0A812", pom: "#F4C21F" }, hair: { color: "#1E1512", theta: 1.25 } },
  face: { eyes: "O", mouth: "o", brows: { ang: 0.2, height: 0.06 }, eyesY: 0.03 },
};

/** THE MOTHER: a blue work blouse with buttons, dark hair tied in a ponytail, a worried face */
export const MOTHER: CastMember = {
  id: "mother",
  style: { ...BASE, width: 1.0, seed: 41, size: 1.06,
    clothes: [{ t: "plain", color: "#3F6FB8" }, { t: "buttons", ang: 0, s0: 0.35, s1: 1.1, n: 4, r: 0.035, color: "#F2F0EA" }, { t: "band", s0: 1.14, s1: 1.26, color: "#ECEBE6" }],
    hat: null, hair: { color: "#3A2418", theta: 0.95, vol: 0.04 }, ponytail: { color: "#3A2418", band: "#E8B23A", az: Math.PI, length: 0.55 } },
  face: { eyes: "O", mouth: "wavy", brows: { ang: 0.26, height: 0.05 }, eyesY: 0.03 },
};

/** MAMIE JEANNE: a knitted cardigan open over a white blouse, white hair, round glasses, a soft smile */
export const MAMIE: CastMember = {
  id: "mamie",
  style: { ...BASE, width: 1.1, seed: 53, size: 0.94,
    clothes: [{ t: "plain", color: "#B5476A" }, { t: "open", s0: 0.0, s1: 1.28, a0: 0.18, a1: 0.24, inner: "#F4F1EA" },
      { t: "buttons", ang: 0.3, s0: 0.3, s1: 1.0, n: 4, r: 0.035, color: "#F0D9A8" }, { t: "band", s0: 0.0, s1: 0.1, color: "#963655" }],
    hat: null, hair: { color: "#EEF0F5", theta: 0.88, vol: 0.12, spikes: 10, amp: 0.05 }, mark: { t: "glasses" } },
  face: { eyes: "arc", mouth: "smile", brows: { ang: 0.05, height: 0.03 }, eyesY: 0.03 },
};

export const CAST = [MAMIE, MOTHER, HUGO, LEA, MALIK];

// ---------- costume changes (same characters, other clothes) ----------
/** Hugo in striped pyjamas (scene 6, barefoot in the snow) */
export const HUGO_PJ: CastMember = { ...HUGO, id: "hugoPJ", style: { ...HUGO.style, clothes: [{ t: "stripes", a: "#5b8fd6", b: "#eef3fb" }, { t: "band", s0: 1.14, s1: 1.26, color: "#3f6fb8" }] } };
/** Hugo wearing the red jacket he only puts on for his mother (open over the orange T-shirt) */
export const HUGO_JACKET: CastMember = { ...HUGO, id: "hugoJ", style: { ...HUGO.style, width: 1.06, clothes: [{ t: "plain", color: "#B8312F" }, { t: "open", s0: 0.0, s1: 1.28, a0: 0.2, a1: 0.3, inner: "#F28A2A" }] } };
/** Malik "the onion": Hugo's red jacket over his green down jacket */
export const MALIK_ONION: CastMember = { ...MALIK, id: "malikO", style: { ...MALIK.style, width: 1.42, clothes: [{ t: "plain", color: "#B8312F" }, { t: "open", s0: 0.0, s1: 1.28, a0: 0.24, a1: 0.32, inner: "#3E9B55" }, { t: "band", s0: 1.12, s1: 1.26, color: "#3E9B55" }] } };

// ---------- extras: villagers wrapped up, kids of the snowball fight ----------
const extra = (id: string, seed: number, coat: string, hat: string, cuff: string, skin = SKIN, size = 1): CastMember => ({ id,
  style: { ...BASE, skin, width: 1.2, seed, size, clothes: [{ t: "plain", color: coat }, { t: "band", s0: 1.06, s1: 1.26, color: cuff }, { t: "buttons", ang: 0, s0: 0.3, s1: 0.95, n: 3, r: 0.035, color: "#2a2a30" }],
    hat: { t: "beanie", color: hat, cuff, pom: hat }, hair: { color: "#3a2a20", theta: 1.25 } },
  face: { eyes: "moon", lid: 0.5, mouth: "line", brows: { ang: 0.1, height: 0.02 }, eyesY: 0.03 } });
export const VILLAGER_A = extra("villA", 61, "#6b4a35", "#8a8f99", "#3f6fb8");
export const VILLAGER_B = extra("villB", 67, "#2c3e66", "#f2efe6", "#e0b13c", "#d9a07a");
export const VILLAGER_C = extra("villC", 71, "#5a7a4a", "#c95f8a", "#f2efe6", SKIN, 0.95);
export const KID_A = extra("kidA", 73, "#e0b13c", "#3f6fb8", "#2c3e66", SKIN, 0.82);
export const KID_B = extra("kidB", 79, "#3f9bb8", "#e86a1e", "#f2efe6", "#b97a52", 0.8);
// ---------- block 3: the doctor, Hugo wrapped up after the night of February ----------
/** the doctor: white coat open over blue scrubs, glasses */
export const DOCTOR: CastMember = { id: "doctor",
  style: { ...MOTHER.style, seed: 87, size: 1.08, width: 1.05, skin: "#d9a07a", ponytail: undefined, mark: { t: "glasses" },
    clothes: [{ t: "plain", color: "#F3F5F7" }, { t: "open", s0: 0.0, s1: 1.28, a0: 0.2, a1: 0.26, inner: "#79B4C6" }, { t: "buttons", ang: 0.35, s0: 0.35, s1: 1.0, n: 3, r: 0.035, color: "#C9CFD6" }],
    hat: null, hair: { color: "#4A3A2C", theta: 1.1, vol: 0.03 } },
  face: { eyes: "moon", lid: 0.45, mouth: "line", brows: { ang: 0.12, height: 0.02 }, eyesY: 0.03 } };
/** Hugo after the night of February: a closed blue coat and a beanie */
export const HUGO_COAT: CastMember = { ...HUGO, id: "hugoC", style: { ...HUGO.style, width: 1.18,
  clothes: [{ t: "plain", color: "#2F5FA8" }, { t: "band", s0: 1.1, s1: 1.26, color: "#E8E4DA" }, { t: "buttons", ang: 0, s0: 0.3, s1: 1.0, n: 4, r: 0.035, color: "#1D2F55" }],
  hat: { t: "beanie", color: "#2F5FA8", cuff: "#E8E4DA", pom: "#E8E4DA" } } };
