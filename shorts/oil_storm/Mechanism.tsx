// Oil storm · THE EXPLANATION (sentences 14-17, f1179-1677): a hand-drawn cross-section card over the 3D shot of the golden slick.
// 14 the drop spreads into a skin one molecule thick (magnifier: a row of molecules; a soap bubble for scale)
// 15 the skin will not stretch → the tiny ripples are erased
// 16 no ripples → the wind slides over, like a hand on a waxed table
// 17 the crest stays smooth: the ghost of the curling, crashing lip is crossed out
// Pure function of the frame; frames from words_fr.ts (see PRODUCTION.md).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ramp = (F: number, a: number, b: number) => clamp((F - a) / (b - a));
const ease = (k: number) => k * k * (3 - 2 * k);
const INK = "#10121e", GOLD = "#e9b53a", WATER = "#2f6fb6", WATER2 = "#1c4f8f", PAPER = "#f7f3ea", RED = "#d0453a";
const X0 = 40, X1 = 860, SURF = 400;

/** surface height at x: long swell + tiny ripples (scaled) */
const surfY = (x: number, F: number, swell: number, rip: number) =>
  SURF + swell * Math.sin(x / 95 + F / 14) + rip * Math.sin(x / 9 + F / 3) * (0.7 + 0.3 * Math.sin(x / 31));
const pathOf = (F: number, swell: number, rip: number, a = X0, b = X1) => {
  let d = ""; for (let x = a; x <= b; x += 6) d += `${d ? "L" : "M"}${x.toFixed(1)},${surfY(x, F, swell, rip).toFixed(1)}`; return d;
};

const Hand: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y})`} stroke={INK} strokeWidth={5} fill="#f2d6b3" strokeLinejoin="round">
    {[0, 1, 2, 3].map((i) => <rect key={i} x={30 + i * 24} y={-46 - (i === 1 || i === 2 ? 8 : 0)} width={22} height={50} rx={11} />)}
    <rect x={20} y={-26} width={120} height={30} rx={14} />
    <rect x={0} y={-30} width={40} height={20} rx={10} transform="rotate(-25 20 -20)" />
  </g>
);

export const Mechanism: React.FC = () => {
  const F = useCurrentFrame();
  if (F < 1179 || F >= 1677) return null;
  const show = ease(ramp(F, 1179, 1190)) * (1 - ease(ramp(F, 1664, 1677)));

  // 14 · the drop and the skin
  const dropK = ramp(F, 1183, 1205), spread = ease(ramp(F, 1205, 1262)), skinW = spread * (X1 - X0);
  const mag = ease(ramp(F, 1239, 1250)) * (1 - ramp(F, 1300, 1310));
  const bubble = ease(ramp(F, 1278, 1290)) * (1 - ramp(F, 1300, 1310));
  // 15 · ripples erased, the skin refuses to stretch
  const ripples = F < 1308 ? 3 : 12 * (1 - ease(ramp(F, 1373, 1415)));
  const pull = F >= 1324 && F < 1360 ? ease(ramp(F, 1324, 1334)) * (1 - ramp(F, 1350, 1360)) : 0;
  const swell = F < 1542 ? 10 : 0;
  // 16 · wind and the hand
  const windOn = F >= 1451 && F < 1542, handK = ramp(F, 1498, 1535);
  // 17 · the crest
  const crestOn = F >= 1542, crestH = 230 * ease(ramp(F, 1542, 1560)), ghost = ease(ramp(F, 1559, 1576)), curl = ease(ramp(F, 1630, 1650)), cross = ease(ramp(F, 1648, 1660));

  const skinA = (X0 + X1) / 2 - skinW / 2, skinB = (X0 + X1) / 2 + skinW / 2;
  const crestPath = () => { let d = `M${X0},${SURF}`; for (let x = X0; x <= X1; x += 6) { const u = (x - 450) / 230; d += `L${x},${SURF - crestH * Math.exp(-u * u * 1.4)}`; } return d; };

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: show }}>
      <svg viewBox="0 0 900 720" style={{ position: "absolute", left: 90, top: 250, width: 900, height: 720, transform: `rotate(-1.2deg) scale(${0.94 + 0.06 * show})` }}>
        {/* the card */}
        <rect x={8} y={8} width={884} height={704} rx={36} fill={PAPER} stroke={INK} strokeWidth={10} />
        <clipPath id="card"><rect x={14} y={14} width={872} height={692} rx={32} /></clipPath>
        <g clipPath="url(#card)">
          {/* water */}
          {!crestOn && <path d={`${pathOf(F, swell, ripples)} L${X1 + 40},760 L${X0 - 40},760 Z`} fill={WATER} stroke={INK} strokeWidth={6} />}
          {crestOn && <path d={`${crestPath()} L${X1 + 40},760 L${X0 - 40},760 Z`} fill={WATER} stroke={INK} strokeWidth={6} />}
          <path d={`M${X0 - 40},610 Q450,590 ${X1 + 40},612 L${X1 + 40},760 L${X0 - 40},760 Z`} fill={WATER2} opacity={0.6} />
          {/* 14 · the falling drop, then the golden skin on the surface */}
          {F < 1210 && <ellipse cx={450} cy={90 + 300 * dropK * dropK} rx={16} ry={22} fill={GOLD} stroke={INK} strokeWidth={5} />}
          {spread > 0 && !crestOn && <path d={pathOf(F, swell, ripples, skinA - pull * 0, skinB)} fill="none" stroke={GOLD} strokeWidth={9} strokeLinecap="round"
            transform={pull ? `translate(${3 * Math.sin(F * 2.3)},0)` : undefined} />}
          {crestOn && <path d={crestPath()} fill="none" stroke={GOLD} strokeWidth={9} strokeLinecap="round" />}
          {/* 15 · two hands of wind try to pull the skin apart: it does not give */}
          {pull > 0 && [-1, 1].map((sd) => (
            <g key={sd} transform={`translate(${450 + sd * (330 + 30 * pull)},${SURF - 40})`}>
              <path d={`M${-sd * 60},0 L${sd * 30},0`} stroke={RED} strokeWidth={10} strokeLinecap="round" />
              <path d={`M${sd * 30},-18 L${sd * 55},0 L${sd * 30},18 Z`} fill={RED} />
            </g>))}
          {/* 14 · the magnifier: a row of molecules, one thick */}
          {mag > 0 && (
            <g opacity={mag}>
              <line x1={450} y1={SURF - 8} x2={660} y2={250} stroke={INK} strokeWidth={5} />
              <circle cx={680} cy={170} r={125} fill={PAPER} stroke={INK} strokeWidth={8} />
              <clipPath id="mag"><circle cx={680} cy={170} r={120} /></clipPath>
              <g clipPath="url(#mag)">
                <rect x={550} y={190} width={260} height={120} fill={WATER} />
                {Array.from({ length: 9 }, (_, i) => { const x = 575 + i * 26; return (
                  <g key={i}><line x1={x} y1={186} x2={x + 4 * Math.sin(F / 5 + i)} y2={140} stroke={INK} strokeWidth={4} />
                    <circle cx={x} cy={190} r={10} fill={GOLD} stroke={INK} strokeWidth={4} /></g>); })}
              </g>
            </g>)}
          {/* 14 · the soap bubble, thicker than the skin */}
          {bubble > 0 && (
            <g opacity={bubble}>
              <circle cx={200} cy={180} r={80} fill="rgba(180,220,255,0.25)" stroke="#8fb8e8" strokeWidth={6} />
              <path d="M160,140 Q175,120 200,118" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" />
            </g>)}
          {/* 16 · the wind slides over the smooth skin */}
          {windOn && [0, 1, 2, 3].map((i) => { const x = ((F - 1451) * 14 + i * 230) % 1100 - 120, y = SURF - 70 - i * 38 + 6 * Math.sin(F / 6 + i);
            return <g key={i} opacity={ramp(F, 1451, 1458)}><path d={`M${x},${y} L${x + 130},${y}`} stroke="#ffffff" strokeWidth={12} strokeLinecap="round" />
              <path d={`M${x},${y} L${x + 130},${y}`} stroke={INK} strokeWidth={4} strokeLinecap="round" strokeDasharray="0 18 120" /></g>; })}
          {handK > 0 && handK < 1 && <g opacity={Math.sin(Math.PI * handK)}>
            <Hand x={X0 + handK * 640} y={SURF - 14} />
            {[0, 1, 2].map((i) => <line key={i} x1={X0 + handK * 640 - 40 - i * 30} y1={SURF - 30 + i * 9} x2={X0 + handK * 640 - 90 - i * 30} y2={SURF - 30 + i * 9} stroke={INK} strokeWidth={4} strokeLinecap="round" />)}
          </g>}
          {/* 17 · the ghost of the lip that would curl and crash, crossed out */}
          {crestOn && ghost > 0 && (
            <g opacity={ghost}>
              <path d={`M${450 - 40},${SURF - crestH + 8} Q${450 + 90},${SURF - crestH - 60 * ghost} ${450 + 150 - 40 * curl},${SURF - crestH + 60 + 90 * curl}`}
                fill="none" stroke={RED} strokeWidth={8} strokeDasharray="18 14" strokeLinecap="round" />
              {curl > 0.6 && [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={560 + i * 22} cy={SURF - 30 - 30 * Math.sin(i * 1.3)} r={10 + 4 * (i % 2)} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="6 6" />)}
              {cross > 0 && <g stroke={RED} strokeWidth={14} strokeLinecap="round">
                <line x1={470} y1={SURF - crestH - 40} x2={470 + 180 * cross} y2={SURF - crestH - 40 + 200 * cross} />
                <line x1={650} y1={SURF - crestH - 40} x2={650 - 180 * cross} y2={SURF - crestH - 40 + 200 * cross} />
              </g>}
            </g>)}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
