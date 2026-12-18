// Le petit tambour · THE EXPLANATION (sentences 13-17, f1036-1616): a hand-drawn card over the frozen 3D bridge.
// 13 the question: a big « ? » over the still image
// 14 every bridge has its own rhythm: the schematic bridge swings gently, a metronome ticks with it
// 15 boots that hit on that rhythm push at the right moment (red arrows on each downswing) · like pushing a swing
// 16 the small pushes add up: the swing grows (the trace below grows) until the deck tears apart
// 17 boots out of step push any old time: arrows everywhere, the pushes cancel, the trace stays flat
// Pure function of the frame; frames from words_fr.ts.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ramp = (F: number, a: number, b: number) => clamp((F - a) / (b - a));
const ease = (k: number) => k * k * (3 - 2 * k);
const INK = "#10121e", PAPER = "#f7f3ea", RED = "#d0453a", WOOD = "#b9834f", GREEN = "#3f9a4f", BLUE = "#2f62c9", SKY = "#dceaf6";
const TX0 = 110, TX1 = 790, DECK = 560;
const FONT = "Arial Black, Arial, sans-serif";

/** the period of the bridge's own swing (frames): 2 steps */
const P = 30;
const ph = (F: number) => (2 * Math.PI * F) / P;
/** the swing's size (card px) through the explanation */
const ampAt = (F: number) => (F < 1231 ? 22 : F < 1388 ? 22 + 18 * ease(ramp(F, 1231, 1382)) : F < 1505 ? 40 + 130 * Math.pow(ramp(F, 1388, 1485), 1.6) : 9 + 4 * Math.sin(F * 1.3));
const deckY = (x: number, F: number, A: number) => { const u = (x - TX0) / (TX1 - TX0), s = Math.sin(Math.PI * u); return DECK + 36 * s + A * s * Math.sin(ph(F)); };
const deckPath = (F: number, A: number, a = TX0, b = TX1) => { let d = ""; for (let x = a; x <= b + 0.1; x += 10) d += `${d ? "L" : "M"}${x.toFixed(1)},${deckY(x, F, A).toFixed(1)}`; return d; };

const Boot: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={INK} strokeWidth={5} strokeLinejoin="round">
    <path d="M-14,-62 L14,-62 L14,-14 L40,-10 Q48,-8 48,2 L48,6 L-16,6 Z" fill="#2a2228" />
    <rect x={-17} y={-70} width={34} height={12} rx={4} fill={BLUE} />
  </g>
);
const Arrow: React.FC<{ x: number; y: number; len: number; up?: boolean; color?: string; o?: number }> = ({ x, y, len, up, color = RED, o = 1 }) => {
  const d = up ? -1 : 1;
  return (<g opacity={o} stroke={INK} strokeWidth={5} strokeLinejoin="round" fill={color}>
    <path d={`M${x - 12},${y} L${x + 12},${y} L${x + 12},${y + d * len} L${x + 26},${y + d * len} L${x},${y + d * (len + 30)} L${x - 26},${y + d * len} L${x - 12},${y + d * len} Z`} />
  </g>);
};
const Hand: React.FC<{ x: number; y: number; flip?: boolean }> = ({ x, y, flip }) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -0.7 : 0.7},0.7)`} stroke={INK} strokeWidth={6} fill="#f2d6b3" strokeLinejoin="round">
    {[0, 1, 2, 3].map((i) => <rect key={i} x={30 + i * 24} y={-46 - (i === 1 || i === 2 ? 8 : 0)} width={22} height={50} rx={11} />)}
    <rect x={20} y={-26} width={120} height={30} rx={14} />
  </g>
);
const Label: React.FC<{ x: number; y: number; t: string; o: number; size?: number; color?: string }> = ({ x, y, t, o, size = 46, color = INK }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size * 1.15} fill={color} stroke={PAPER} strokeWidth={10} paintOrder="stroke" opacity={o}
    transform={`translate(${x},${y}) scale(${0.7 + 0.3 * ease(o)}) translate(${-x},${-y})`}>{t}</text>
);

/** the big question mark of sentence 13 */
export const Question: React.FC = () => {
  const F = useCurrentFrame();
  if (F < 1040 || F >= 1113) return null;
  const k = ease(ramp(F, 1040, 1052)), out = 1 - ramp(F, 1104, 1113), bob = 12 * Math.sin(F / 6);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 380 + bob, textAlign: "center", fontFamily: FONT, fontSize: 420, color: "#ffd23a",
        fontWeight: 900, WebkitTextStroke: "16px #10121e", opacity: out, transform: `scale(${0.4 + 0.6 * k}) rotate(${-8 + 8 * k}deg)` }}>?</div>
    </AbsoluteFill>
  );
};

export const Mechanism: React.FC = () => {
  const F = useCurrentFrame();
  if (F < 1113 || F >= 1616) return null;
  const show = ease(ramp(F, 1113, 1124)) * (1 - ease(ramp(F, 1604, 1616)));
  const A = ampAt(F), broken = F >= 1485 && F < 1505, tear = ease(ramp(F, 1485, 1497)), calm = F >= 1505;
  // boots and pushes: in step (15-16) every boot hits at the start of each downswing (F % P == 0); out of step (17) each boot on its own clock
  const BX = [250, 340, 430, 520, 610], OFF = [0, 11, 4, 19, 26];
  const inStep = F >= 1231 && F < 1485, outStep = F >= 1515 && F < 1604;
  const metro = ease(ramp(F, 1135, 1147)) * (1 - ramp(F, 1225, 1235)), rythme = ease(ramp(F, 1163, 1175)) * (1 - ramp(F, 1225, 1235));
  const swing = ease(ramp(F, 1340, 1350)) * (1 - ramp(F, 1384, 1392));
  const plus = F >= 1414 && F < 1485, zero = ease(ramp(F, 1594, 1602));
  // the trace: the swing of the middle of the deck over time
  const trace = (a: number, b: number, upTo: number) => { let d = ""; for (let t = a; t <= Math.min(upTo, b); t += 2) { const x = 80 + ((t - a) / (b - a)) * 740, y = 850 - 0.55 * ampAt(t) * Math.sin(ph(t)); d += `${d ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`; } return d; };
  const traceOn = F >= 1231, tr = calm ? trace(1505, 1604, F) : trace(1231, 1485, Math.min(F, 1485));

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: show }}>
      <svg viewBox="0 0 900 1000" style={{ position: "absolute", left: 90, top: 190, width: 900, height: 1000, transform: `rotate(-1deg) scale(${0.94 + 0.06 * show})` }}>
        <rect x={8} y={8} width={884} height={984} rx={36} fill={PAPER} stroke={INK} strokeWidth={10} />
        <clipPath id="card"><rect x={14} y={14} width={872} height={972} rx={32} /></clipPath>
        <g clipPath="url(#card)">
          <rect x={14} y={14} width={872} height={640} fill={SKY} />
          {/* the gorge: two cliffs */}
          <path d={`M14,${DECK + 10} L${TX0 + 20},${DECK + 10} L${TX0 + 60},660 L14,660 Z`} fill="#8a7f74" stroke={INK} strokeWidth={6} />
          <path d={`M886,${DECK + 10} L${TX1 - 20},${DECK + 10} L${TX1 - 60},660 L886,660 Z`} fill="#8a7f74" stroke={INK} strokeWidth={6} />
          <rect x={14} y={DECK + 2} width={TX0 + 6} height={14} fill={GREEN} stroke={INK} strokeWidth={5} />
          <rect x={TX1 - 20} y={DECK + 2} width={120} height={14} fill={GREEN} stroke={INK} strokeWidth={5} />
          {/* towers */}
          {[TX0, TX1].map((x) => <rect key={x} x={x - 12} y={330} width={24} height={DECK - 320} fill={WOOD} stroke={INK} strokeWidth={6} />)}
          {/* the deck (torn in two on « arracher ») */}
          {!broken ? (<>
            <path d={deckPath(F, A)} fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" />
            <path d={deckPath(F, A)} fill="none" stroke={WOOD} strokeWidth={12} strokeLinecap="round" />
            {/* main cable + hangers */}
            <path d={`M${TX0},330 Q450,${470 + A * 0.9 * Math.sin(ph(F))} ${TX1},330`} fill="none" stroke={INK} strokeWidth={6} />
            {[200, 290, 380, 450, 520, 610, 700].map((x) => { const u = (x - 450) / 340, cy = 330 + (1 - u * u) * (140 + A * 0.9 * Math.sin(ph(F))) * 0.5 + 70 * (1 - u * u) * 0; return <line key={x} x1={x} y1={Math.min(cy + 40 * (1 - u * u), deckY(x, F, A) - 10)} x2={x} y2={deckY(x, F, A)} stroke={INK} strokeWidth={3} />; })}
          </>) : (<>
            <g transform={`rotate(${55 * tear} ${TX0} ${DECK})`}><path d={deckPath(F, 0, TX0, 440)} fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" /><path d={deckPath(F, 0, TX0, 440)} fill="none" stroke={WOOD} strokeWidth={12} strokeLinecap="round" /></g>
            <g transform={`rotate(${-55 * tear} ${TX1} ${DECK})`}><path d={deckPath(F, 0, 460, TX1)} fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" /><path d={deckPath(F, 0, 460, TX1)} fill="none" stroke={WOOD} strokeWidth={12} strokeLinecap="round" /></g>
            <g transform={`translate(450,${DECK + 40}) scale(${0.5 + tear})`}><path d="M0,-70 L18,-22 L66,-30 L30,4 L56,50 L6,26 L-24,64 L-22,16 L-70,6 L-26,-18 Z" fill="#ffd23a" stroke={INK} strokeWidth={6} /></g>
            <Label x={450} y={430} t="CRAC !" o={tear} size={80} color={RED} />
          </>)}
          {/* boots stamping and their pushes */}
          {(inStep || outStep) && BX.map((x, i) => {
            const p = ((((F + (outStep ? OFF[i] : 0)) % P) + P) % P), lift = p > 22 ? ease((p - 22) / 8) : p < 4 ? 1 - p / 4 : 0, yy = deckY(x + 20, F, A) - 12 - 70 * (1 - lift) * (p >= 4 && p <= 22 ? 1 : 0);
            const hit = p < 9, good = outStep ? Math.cos(ph(F)) > 0 : true;
            return (<g key={x}>
              <Boot x={x} y={p >= 4 && p <= 22 ? deckY(x + 20, F, A) - 12 - 80 * ease(Math.min(1, (p - 4) / 6)) * (1 - ease(Math.max(0, (p - 16) / 6))) : yy} s={0.75} />
              {hit && <Arrow x={x + 10} y={deckY(x + 20, F, A) + 14} len={34 + (inStep ? 20 * ramp(F, 1388, 1485) : 0)} up={outStep && !good} color={outStep ? (good ? RED : BLUE) : RED} o={1 - p / 9} />}
            </g>);
          })}
          {/* 14 · the metronome ticking with the bridge */}
          {metro > 0 && (<g opacity={metro} transform="translate(735,300)">
            <path d="M-60,0 L60,0 L30,-200 L-30,-200 Z" fill="#c0563a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <g transform={`rotate(${30 * Math.sin(ph(F) + Math.PI / 2)} 0 -20)`}><line x1={0} y1={-20} x2={0} y2={-230} stroke={INK} strokeWidth={8} /><rect x={-16} y={-180} width={32} height={26} rx={6} fill="#ffd23a" stroke={INK} strokeWidth={5} /></g>
          </g>)}
          <Label x={300} y={150} t="SON RYTHME" o={rythme} size={58} />
          {/* 15 · the swing pushed at the right moment */}
          {swing > 0 && (() => { const t = F - 1340, th = (0.25 + 0.012 * t) * Math.sin((2 * Math.PI * t) / 32 + Math.PI / 2), px = 690, py = 60, L = 220, sx = px + L * Math.sin(th), sy = py + L * Math.cos(th);
            return (<g opacity={swing}>
              <rect x={540} y={40} width={320} height={300} rx={20} fill={PAPER} stroke={INK} strokeWidth={6} />
              <line x1={560} y1={py} x2={840} y2={py} stroke={INK} strokeWidth={8} />
              <line x1={px - 30} y1={py} x2={sx - 30} y2={sy} stroke={INK} strokeWidth={5} /><line x1={px + 30} y1={py} x2={sx + 30} y2={sy} stroke={INK} strokeWidth={5} />
              <rect x={sx - 45} y={sy - 6} width={90} height={16} rx={6} fill={WOOD} stroke={INK} strokeWidth={5} />
              <circle cx={sx} cy={sy - 40} r={26} fill="#fff1e2" stroke={INK} strokeWidth={5} />
              <Hand x={sx + 40 + 30 * Math.max(0, Math.sin((2 * Math.PI * t) / 32 + Math.PI / 2))} y={sy - 20} flip />
            </g>); })()}
          {/* 16 · the pushes add up */}
          {plus && [0, 1, 2, 3, 4].map((i) => { const k = ease(ramp(F, 1414 + i * 12, 1422 + i * 12)); return <Label key={i} x={170 + i * 140} y={200} t="+" o={k} size={110} color={RED} />; })}
          {/* 17 · out of step: they cancel */}
          {zero > 0 && <Label x={450} y={210} t="= 0" o={zero} size={130} color={GREEN} />}
          {/* the trace below: how far the middle of the deck swings */}
          <rect x={14} y={660} width={872} height={330} fill="#efe7d6" />
          <line x1={60} y1={850} x2={840} y2={850} stroke="#b8ab92" strokeWidth={4} strokeDasharray="14 10" />
          {traceOn && <path d={tr} fill="none" stroke={calm ? GREEN : RED} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
