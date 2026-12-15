// Pirate ship example · THE CAST: data only (styles and resting faces). The shape of the character is the kit's; here goes YOUR theme.
// Rule (references/character_sheet.md): 2-4 big saturated shapes per character, readable by the hat or the hair and one or two garments; at most ONE mark on the face.
// Invented designs: no names, logos or symbols from any existing series.
import type { Style3 } from "../../kit/character/build";
import type { Face } from "../../kit/character/skeleton";

const SKIN = "#FFF3E3", SHIRT = "#F8EEDF";   // skin warmed by the afternoon light (the site light tints the whole character)
const BASE = { stripeA: "#E54826", stripeB: "#F9F0E7", bandana: "#E13525", dots: "#FBEDE6", skin: SKIN, skinShade: [0.82, 0.78, 0.94] as [number, number, number] };
const RED = "#E3352B", BLUE = "#2F62C9", NAVY = "#27409A", GOLD = "#F2B92E";

export interface CastMember { id: string; style: Style3; face: Face }

/** the CAPTAIN: navy coat open over a light shirt, gold buttons, red sash, tricorn with a gold trim and a big mustache */
export const CAPTAIN: CastMember = {
  id: "captain",
  style: {
    ...BASE, width: 1.14,
    clothes: [{ t: "plain", color: NAVY }, { t: "open", s0: 0.46, s1: 1.28, a0: 0.1, a1: 0.3, inner: SHIRT }, { t: "buttons", ang: 0.5, s0: 0.62, s1: 0.94, n: 3, r: 0.04, color: GOLD },
      { t: "buttons", ang: -0.5, s0: 0.62, s1: 0.94, n: 3, r: 0.04, color: GOLD }, { t: "band", s0: 0.28, s1: 0.46, color: RED }],
    hat: { t: "tricorn", color: "#22306B", trim: GOLD },
    hair: { color: "#3B2A26", theta: 0.75 },   // from the front it stays inside the tricorn; from behind it covers the head down to the nape
    mark: { t: "mustache" },
  },
  face: { eyes: "moon", lid: 0.42, mouth: "teeth", mouthTilt: -0.12, mouthScale: 1.05, brows: { ang: -0.14, height: 0 }, eyesY: 0.035 },
};

/** the DECKHAND: the kit's standard striped shirt in blue, a yellow polka-dot bandana, round eyes and a smile */
export const DECKHAND: CastMember = {
  id: "deckhand",
  style: { ...BASE, stripeA: BLUE, stripeB: "#F7F0E8", bandana: "#F5B72A", dots: "#FFF6E2" },
  face: { eyes: "O", mouth: "smile", eyesY: 0.02 },
};

// ================= OIL STORM cast (invented designs) =================
const APRON = "#F6F1E6", COOK_RED = "#D8362A", BOSUN_GREEN = "#2E7D5B", MUSTARD = "#E8A92E";

/** THE COOK (hero, no name): white shirt, big white apron, red neckerchief band, a white kerchief with red dots on the head.
 *  Calm and stubborn: half-closed "moon" eyes and a small smirk */
export const COOK: CastMember = {
  id: "cook",
  style: { ...BASE, width: 1.08, bandana: "#F7F3EA", dots: COOK_RED, seed: 11,
    clothes: [{ t: "plain", color: "#F2ECE0" }, { t: "panel", s0: 0.02, s1: 0.98, a: 0.95, color: APRON }, { t: "band", s0: 0.4, s1: 0.5, color: "#C9BFA9" }, { t: "band", s0: 1.12, s1: 1.26, color: COOK_RED }] },
  face: { eyes: "moon", lid: 0.5, mouth: "smirk", mouthTilt: 0.1, brows: { ang: -0.05, height: 0 }, eyesY: 0.03 },
};

/** THE BOSUN (the mocker): bottle-green jacket open over a mustard waistcoat, brass buttons, a big black mustache, bare head with dark hair */
export const BOSUN: CastMember = {
  id: "bosun",
  style: { ...BASE, width: 1.18, seed: 23,
    clothes: [{ t: "plain", color: BOSUN_GREEN }, { t: "open", s0: 0.3, s1: 1.28, a0: 0.16, a1: 0.32, inner: MUSTARD },
      { t: "buttons", ang: 0.55, s0: 0.5, s1: 1.0, n: 3, r: 0.045, color: GOLD }, { t: "buttons", ang: -0.55, s0: 0.5, s1: 1.0, n: 3, r: 0.045, color: GOLD }],
    hat: null, hair: { color: "#2A1E1A", theta: 0.62, spikes: 5 },
    mark: { t: "mustache" } },
  face: { eyes: "O", mouth: "laugh", mouthOpen: 0.55, brows: { ang: 0.18, height: 0.04 }, eyesY: 0.02 },
};

/** two DECKHANDS (background): the kit's striped shirts in red and in blue, bandanas of other colours */
export const SAILOR_A: CastMember = { id: "sailorA", style: { ...BASE, stripeA: "#D8362A", stripeB: "#F7F0E8", bandana: "#2F62C9", dots: "#FFF6E2", seed: 31 }, face: { eyes: "O", mouth: "o", eyesY: 0.02 } };
export const SAILOR_B: CastMember = { id: "sailorB", style: { ...BASE, stripeA: BLUE, stripeB: "#F7F0E8", bandana: "#F5B72A", dots: "#FFF6E2", seed: 47, size: 0.95 }, face: { eyes: "arc", mouth: "smile", eyesY: 0.02 } };

/** the deckhand's face when he hears the order: a wide grin with raised brows */
export const DECKHAND_GRIN: Face = { eyes: "arc", mouth: "laugh", mouthOpen: 0.8, brows: { ang: 0.16, height: 0.05 }, eyesY: 0.02 };
