// Et si · THE EXPLANATION (scene 16, sentences 66-93, f4230-6410): hand-drawn cards over the 3D shot of Hugo in the snow,
// and the label of the red scarf (scene 15). Pure functions of the frame; the frames come from the voice (phrases 66-93).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ramp = (F: number, a: number, b: number) => clamp((F - a) / (b - a));
const ease = (k: number) => k * k * (3 - 2 * k);
const pop = (F: number, a: number) => { const k = clamp((F - a) / 8); return k <= 0 ? 0 : k < 1 ? ease(k) + 0.2 * Math.sin(Math.PI * k) : 1; };
const INK = "#10121e", PAPER = "#f7f3ea", SKIN = "#f2b8a0", SKIN2 = "#f9dccd", RED = "#e0453a", BLUE = "#2f8fe0", GREY = "#a2a9b8", GOLD = "#e9b53a", GREEN = "#3aa35a";
const T: React.CSSProperties = { fontFamily: "Arial Black, Arial, sans-serif", fontWeight: 900 };

/** a text that pops in at frame a (and leaves at b) */
const Pop: React.FC<{ F: number; a: number; b?: number; x: number; y: number; size?: number; color?: string; children: React.ReactNode; rot?: number }> = ({ F, a, b = 1e9, x, y, size = 56, color = INK, children, rot = 0 }) => {
  const k = pop(F, a) * (1 - ramp(F, b - 6, b)); if (k <= 0) return null;
  return <text x={x} y={y} textAnchor="middle" fontSize={size} fill={color} stroke={INK} strokeWidth={color === INK ? 0 : 3} paintOrder="stroke" style={T}
    transform={`translate(${x} ${y}) rotate(${rot}) scale(${k}) translate(${-x} ${-y})`}>{children}</text>;
};
/** the TRPM8 sensor: a little robot (glow 0..1, off = the eyes are crossed) */
const Robot: React.FC<{ x: number; y: number; r: number; glow: number; off?: boolean; label?: boolean }> = ({ x, y, r, glow, off, label = true }) => (
  <g>
    {glow > 0 && <circle cx={x} cy={y} r={r * (1.35 + 0.08 * Math.sin(glow * 20))} fill={BLUE} opacity={0.3 * glow} />}
    <line x1={x} y1={y - r} x2={x} y2={y - r * 1.35} stroke={INK} strokeWidth={6} /><circle cx={x} cy={y - r * 1.42} r={r * 0.1} fill={glow > 0.5 ? "#9fe0ff" : GREY} stroke={INK} strokeWidth={5} />
    <rect x={x - r} y={y - r} width={2 * r} height={2 * r} rx={r * 0.35} fill={glow > 0.5 ? "#7cc4ff" : off ? "#8a909c" : "#c3cad6"} stroke={INK} strokeWidth={7} />
    {off ? [-1, 1].map((s) => <g key={s} stroke={INK} strokeWidth={7} strokeLinecap="round"><line x1={x + s * r * 0.42 - r * 0.15} y1={y - r * 0.3} x2={x + s * r * 0.42 + r * 0.15} y2={y} /><line x1={x + s * r * 0.42 + r * 0.15} y1={y - r * 0.3} x2={x + s * r * 0.42 - r * 0.15} y2={y} /></g>)
      : [-1, 1].map((s) => <rect key={s} x={x + s * r * 0.42 - r * 0.15} y={y - r * 0.32} width={r * 0.3} height={r * 0.34} rx={4} fill={glow > 0.5 ? "#ffffff" : INK} stroke={INK} strokeWidth={4} />)}
    <rect x={x - r * 0.4} y={y + r * 0.35} width={r * 0.8} height={r * 0.16} rx={6} fill={INK} />
    {label && <text x={x} y={y + r + 72} textAnchor="middle" fontSize={r * 0.42} fill={INK} style={T}>TRPM8</text>}
  </g>
);
const Thermo: React.FC<{ x: number; y0: number; y1: number; level: number; deg: string; cold?: boolean }> = ({ x, y0, y1, level, deg, cold }) => {
  const top = y1 - (y1 - y0) * level;
  return (<g>
    <rect x={x - 30} y={y0 - 10} width={60} height={y1 - y0 + 20} rx={30} fill="#ffffff" stroke={INK} strokeWidth={7} />
    <rect x={x - 14} y={top} width={28} height={y1 - top + 20} fill={cold ? BLUE : RED} /><circle cx={x} cy={y1 + 44} r={52} fill={cold ? BLUE : RED} stroke={INK} strokeWidth={7} />
    {[0.2, 0.4, 0.6, 0.8].map((k) => <line key={k} x1={x + 30} x2={x + 52} y1={y1 - (y1 - y0) * k} y2={y1 - (y1 - y0) * k} stroke={INK} strokeWidth={5} />)}
    <text x={x + 70} y={top + 20} fontSize={58} fill={INK} style={T}>{deg}</text>
  </g>);
};
const Bolt: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = "#ffd23a" }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M10,-48 L-22,6 L2,6 L-12,48 L26,-10 L2,-10 Z" fill={color} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
);
const Brain: React.FC<{ x: number; y: number; s: number; hypo?: number }> = ({ x, y, s, hypo = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-150,30 C-190,-40 -140,-130 -60,-130 C-30,-170 50,-170 80,-130 C160,-130 200,-50 160,20 C190,80 120,140 50,120 C10,150 -60,150 -90,110 C-160,120 -190,80 -150,30 Z" fill="#f6b6c4" stroke={INK} strokeWidth={8} />
    <path d="M-100,-60 C-60,-90 -20,-40 20,-70 M30,-20 C70,-50 110,-10 130,-40 M-120,30 C-80,10 -40,60 0,30 M40,60 C70,40 100,80 130,50 M-10,-120 C0,-90 -20,-80 -10,-40" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    {hypo > 0 && <><circle cx={10} cy={70} r={34 + 10 * Math.sin(hypo * 12)} fill={GOLD} opacity={0.45} /><circle cx={10} cy={70} r={22} fill={GOLD} stroke={INK} strokeWidth={6} /></>}
  </g>
);

/** the hand-drawn cards of scene 16 */
export const Explain: React.FC = () => {
  const F = useCurrentFrame();
  if (F < 4230 || F >= 6412) return null;
  const show = ease(ramp(F, 4230, 4242)) * (1 - ease(ramp(F, 6396, 6410)));
  // which panel (a short cross-fade between panels)
  const P = [4230, 4559, 4844, 5128, 5289, 5435, 5684, 6114, 6410];
  const vis = (i: number) => ramp(F, P[i], P[i] + 6) * (1 - ramp(F, P[i + 1] - 6, P[i + 1]));
  const sensors = Array.from({ length: 14 }, (_, i) => ({ x: 300 + i * 101, y: 470 + (i % 2) * 46, hot: i % 2 === 0 }));
  const nerveDraw = ramp(F, 4402, 4470);
  // TRPM8 panel: temperature drops to 25, the robot lights, a bolt runs to the brain
  const tLevel = 0.78 - 0.3 * ramp(F, 4657, 4715), lit = ramp(F, 4716, 4724), boltK = ramp(F, 4740, 4800);
  const boltP = (k: number) => ({ x: 560 + (1320 - 560) * k, y: 600 - 360 * Math.sin(Math.PI * k * 0.5) });
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: show }}>
      <AbsoluteFill style={{ background: "rgba(10,18,44,0.42)" }} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <rect x={150} y={95} width={1620} height={890} rx={36} fill={PAPER} stroke={INK} strokeWidth={10} transform={`rotate(-0.6 960 540)`} />
        {/* 1 · under your skin: sensors on the nerves; hot ones, cold ones */}
        {vis(0) > 0 && <g opacity={vis(0)}>
          <Pop F={F} a={4232} x={960} y={200} size={72}>SOUS TA PEAU</Pop>
          <path d="M210,330 C400,300 560,350 760,322 C960,296 1160,345 1360,320 C1500,304 1620,330 1710,318 L1710,420 L210,420 Z" fill={SKIN} stroke={INK} strokeWidth={8} />
          <rect x={210} y={420} width={1500} height={300} fill={SKIN2} stroke={INK} strokeWidth={8} />
          {sensors.map((s, i) => { const k = pop(F, 4311 + i * 5); const on = s.hot ? ramp(F, 4481, 4489) : ramp(F, 4528, 4536);
            return <g key={i}>
              <path d={`M${s.x},${s.y} C${s.x},${s.y + 120} ${960},${640} ${960},${700}`} fill="none" stroke="#e8b23a" strokeWidth={7} strokeDasharray="900" strokeDashoffset={900 * (1 - nerveDraw)} />
              {k > 0 && <circle cx={s.x} cy={s.y} r={24 * k + (on ? 8 * on : 0)} fill={on > 0 ? (s.hot ? RED : BLUE) : GREY} stroke={INK} strokeWidth={6} />}
            </g>; })}
          <rect x={930} y={700} width={60} height={20} fill="#e8b23a" stroke={INK} strokeWidth={6} />
          <Pop F={F} a={4402} x={960} y={800} size={44}>DES MILLIERS DE CAPTEURS</Pop>
          <Pop F={F} a={4481} x={620} y={900} size={64} color={RED}>CHAUD</Pop>
          <Pop F={F} a={4528} x={1300} y={900} size={64} color={BLUE}>FROID</Pop>
        </g>}
        {/* 2 · TRPM8 switches on under ~25 °C and sends "it's cold" to the brain */}
        {vis(1) > 0 && <g opacity={vis(1)}>
          <Robot x={560} y={560} r={130} glow={lit} />
          <Thermo x={1500} y0={260} y1={760} level={tLevel} deg={`${Math.round(32 - 7 * ramp(F, 4657, 4715))}°`} cold={lit > 0.5} />
          <Brain x={1180} y={250} s={0.55} />
          {boltK > 0 && boltK < 1 && <Bolt x={boltP(boltK).x * 0.9 + 70} y={boltP(boltK).y} s={1.1} />}
          <Pop F={F} a={4559} x={560} y={210} size={52}>LE CAPTEUR DU FROID</Pop>
          {F >= 4803 && <g transform={`translate(${1000} ${430}) scale(${pop(F, 4803)})`}>
            <path d="M-210,-70 L210,-70 Q240,-70 240,-40 L240,40 Q240,70 210,70 L40,70 L0,120 L-10,70 L-210,70 Q-240,70 -240,40 L-240,-40 Q-240,-70 -210,-70 Z" fill="#ffffff" stroke={INK} strokeWidth={7} />
            <text x={0} y={-8} textAnchor="middle" fontSize={50} fill={RED} style={T}>ATTENTION !</text>
            {F >= 4822 && <text x={0} y={48} textAnchor="middle" fontSize={40} fill={INK} style={T}>IL FAIT FROID.</text>}
          </g>}
        </g>}
        {/* 3 · the mint lights the same sensor, at room temperature */}
        {vis(2) > 0 && <g opacity={vis(2)}>
          <Robot x={560} y={560} r={130} glow={ramp(F, 4930, 4940)} />
          <g transform={`translate(1330 540) scale(${pop(F, 4850)}) rotate(${(F - 4844) * 0.6})`}>
            <circle r={150} fill="#ffffff" stroke={INK} strokeWidth={8} />
            {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d="M0,0 C40,-40 90,-60 140,-50 L120,-90 C80,-110 30,-80 0,0 Z" fill={i % 2 ? "#3fbf8f" : "#ffffff"} stroke={INK} strokeWidth={4} transform={`rotate(${i * 60})`} />)}
            <circle r={150} fill="none" stroke={INK} strokeWidth={8} />
          </g>
          {F >= 4930 && <path d={`M1160,560 L${1160 - 380 * ramp(F, 4930, 4950)},560`} stroke={INK} strokeWidth={12} markerEnd="" strokeLinecap="round" />}
          {F >= 4950 && <path d="M760,520 L720,560 L760,600" fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />}
          <Pop F={F} a={4930} x={1330} y={790} size={56} color="#3fbf8f">MENTHOL</Pop>
          <Pop F={F} a={5006} x={560} y={210} size={60} color={BLUE}>« FRAIS ! »</Pop>
          <Pop F={F} a={5061} x={1330} y={210} size={50}>… ET POURTANT 20 °C</Pop>
        </g>}
        {/* 4 · the Nobel prize 2021 */}
        {vis(3) > 0 && <g opacity={vis(3)} transform={`translate(960 520) scale(${pop(F, 5134)}) translate(-960 -520)`}>
          <path d="M860,170 L930,360 L990,360 L1060,170 Z" fill={RED} stroke={INK} strokeWidth={7} />
          <circle cx={960} cy={560} r={230} fill={GOLD} stroke={INK} strokeWidth={10} /><circle cx={960} cy={560} r={190} fill="none" stroke="#b8862a" strokeWidth={8} />
          <Robot x={960} y={560} r={70} glow={0.8} label={false} />
          <text x={960} y={720} textAnchor="middle" fontSize={44} fill={INK} style={T}>NOBEL</text>
          <Pop F={F} a={5160} x={960} y={880} size={60}>MÉDECINE · 2021</Pop>
        </g>}
        {/* 5 · you: the sensor stays off, the message never leaves; everything else works */}
        {vis(4) > 0 && <g opacity={vis(4)}>
          <Pop F={F} a={5289} x={560} y={210} size={72}>TOI</Pop>
          <Robot x={560} y={560} r={130} glow={0} off />
          <Brain x={1330} y={420} s={0.6} />
          {F >= 5349 && <><path d={`M720,560 L${720 + 260 * ramp(F, 5349, 5362)},560`} stroke="#e8b23a" strokeWidth={14} strokeDasharray="30 22" />
            <g transform={`translate(1050 560) scale(${pop(F, 5362)})`} stroke={RED} strokeWidth={26} strokeLinecap="round"><line x1={-60} y1={-60} x2={60} y2={60} /><line x1={60} y1={-60} x2={-60} y2={60} /></g></>}
          <Pop F={F} a={5391} x={1180} y={860} size={52} color={GREEN}>✔ TOUT LE RESTE MARCHE</Pop>
        </g>}
        {/* 6 · the hypothalamus, a thermostat set on 37 °C */}
        {vis(5) > 0 && <g opacity={vis(5)}>
          <Brain x={660} y={540} s={1.25} hypo={ramp(F, 5470, 5480) + (F - 5470) / 300} />
          <Pop F={F} a={5520} x={660} y={880} size={46} color={GOLD}>HYPOTHALAMUS</Pop>
          <g transform={`translate(1370 520) scale(${pop(F, 5560)})`}>
            <circle r={200} fill="#ffffff" stroke={INK} strokeWidth={10} /><circle r={160} fill="none" stroke={GREY} strokeWidth={6} strokeDasharray="8 18" />
            <line x1={0} y1={0} x2={Math.sin(0.4) * 150} y2={-Math.cos(0.4) * 150} stroke={RED} strokeWidth={12} strokeLinecap="round" /><circle r={18} fill={INK} />
            <text x={0} y={110} textAnchor="middle" fontSize={80} fill={RED} style={T}>37°</text>
          </g>
          <Pop F={F} a={5662} x={1370} y={830} size={64} color={RED} rot={-6}>TOUJOURS.</Pop>
        </g>}
        {/* 7 · the vessels of the hands squeeze, the warmth goes to the heart, the hands go pale */}
        {vis(6) > 0 && <g opacity={vis(6)}>
          {(() => { const sq = ramp(F, 5791, 5880), pale = ramp(F, 5999, 6020), fill = pale > 0.5 ? "#eef1f6" : "#f2c2a6";
            return <g transform="translate(560 560)">
              <path d="M-140,220 L-150,-20 C-150,-60 -100,-60 -100,-20 L-100,-200 C-100,-240 -50,-240 -50,-200 L-45,-250 C-45,-290 5,-290 5,-250 L8,-230 C10,-270 60,-270 60,-230 L60,-170 C62,-210 110,-210 110,-170 L110,60 C110,160 60,220 40,220 Z" fill={fill} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
              {[-75, -20, 34, 85].map((x, i) => <path key={i} d={`M${x},${-180 + (i === 0 ? 30 : 0)} C${x - 8},-60 ${x + 6},40 ${-20 + i * 10},200`} fill="none" stroke={RED} strokeWidth={14 * (1 - 0.8 * sq) + 2} strokeLinecap="round" opacity={1 - 0.4 * pale} />)}
            </g>; })()}
          <g transform={`translate(1380 560) scale(${1 + 0.06 * Math.sin(F * 0.3)})`}><path d="M0,90 C-160,-10 -150,-150 -60,-150 C-20,-150 0,-110 0,-90 C0,-110 20,-150 60,-150 C150,-150 160,-10 0,90 Z" fill={RED} stroke={INK} strokeWidth={9} /></g>
          {F >= 5903 && [0, 1, 2].map((i) => { const k = ((F - 5903) / 30 + i / 3) % 1; return <path key={i} transform={`translate(${760 + 380 * k} ${500 + i * 60})`} d="M0,-20 L36,0 L0,20" fill="none" stroke={GOLD} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />; })}
          <Pop F={F} a={5791} x={560} y={200} size={50}>LES VAISSEAUX SE SERRENT</Pop>
          <Pop F={F} a={5903} x={1380} y={760} size={46} color={GOLD}>LA CHALEUR AU CŒUR</Pop>
          <Pop F={F} a={6041} x={560} y={900} size={54} color={BLUE} rot={-4}>SACRIFIÉES EN PREMIER</Pop>
        </g>}
        {/* 8 · shivering: the muscles squeeze very fast, up to five times the heat */}
        {vis(7) > 0 && <g opacity={vis(7)}>
          {(() => { const j = F >= 6160 ? 10 * Math.sin(F * 2.9) : 0; return <g transform={`translate(${660 + j} 560)`}>
            <ellipse rx={300} ry={150} fill="#d9584a" stroke={INK} strokeWidth={9} />
            {[-160, -80, 0, 80, 160].map((x) => <path key={x} d={`M${x},-130 C${x + 30},-40 ${x - 30},40 ${x},130`} fill="none" stroke="#a83a32" strokeWidth={8} />)}
            <ellipse rx={300} ry={150} fill="none" stroke={INK} strokeWidth={9} />
          </g>; })()}
          {F >= 6200 && [0, 1, 2, 3].map((i) => { const k = ((F - 6200) / 40 + i / 4) % 1; return <path key={i} transform={`translate(${480 + i * 120} ${380 - 160 * k})`} opacity={1 - k}
            d="M0,40 C-20,20 20,0 0,-20 C-20,-40 20,-60 0,-80" fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" />; })}
          <Pop F={F} a={6114} x={660} y={210} size={60}>TU TREMBLES</Pop>
          <Pop F={F} a={6298} x={1380} y={600} size={230} color={GOLD} rot={-8}>×5</Pop>
          <Pop F={F} a={6320} x={1380} y={780} size={48}>DE CHALEUR</Pop>
        </g>}
      </svg>
    </AbsoluteFill>
  );
};

/** the label of the red scarf (scene 15): « Pour le jour où tu auras froid. » */
export const Label: React.FC<{ on: boolean; f0?: number; f1?: number }> = ({ on, f0 = 3985, f1 = 4088 }) => {
  const F = useCurrentFrame(); if (!on) return null;
  const k = ease(ramp(F, f0, f0 + 11)) * (1 - ease(ramp(F, f1 - 10, f1))), swing = 2.5 * Math.sin(F / 14);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: k }}>
      <AbsoluteFill style={{ background: "rgba(40,8,8,0.45)" }} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <g transform={`rotate(${swing - 4} 960 260)`}>
          <path d="M960,120 C900,180 1020,200 960,300" fill="none" stroke="#e9dcc0" strokeWidth={8} />
          <path d="M520,330 L1340,330 L1440,560 L1340,790 L520,790 Z" fill="#f1e2bd" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
          <circle cx={1350} cy={560} r={26} fill="#c42b2b" stroke={INK} strokeWidth={7} />
          <text x={920} y={520} textAnchor="middle" fontSize={84} fill="#2a2a5a" style={{ fontFamily: "Comic Sans MS, Segoe Print, URW Chancery L, cursive", fontStyle: "italic" }}>Pour le jour</text>
          <text x={920} y={650} textAnchor="middle" fontSize={84} fill="#2a2a5a" style={{ fontFamily: "Comic Sans MS, Segoe Print, URW Chancery L, cursive", fontStyle: "italic" }}>où tu auras froid.</text>
          <path d="M760,700 C820,690 900,712 1080,694" fill="none" stroke="#2a2a5a" strokeWidth={5} strokeLinecap="round" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** "your body shouts": a red pulse on the edges of the frame */
export const Alarm: React.FC<{ k: number }> = ({ k }) => k <= 0 ? null : (
  <AbsoluteFill style={{ pointerEvents: "none", background: `radial-gradient(ellipse 70% 65% at 50% 50%, rgba(0,0,0,0) 55%, rgba(220,30,30,${0.55 * k}) 100%)` }} />
);

/** a paper card frame shown between f0 and f1 */
const Card: React.FC<{ F: number; f0: number; f1: number; children: React.ReactNode }> = ({ F, f0, f1, children }) => {
  const show = ease(ramp(F, f0, f0 + 12)) * (1 - ease(ramp(F, f1 - 12, f1)));
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: show }}>
      <AbsoluteFill style={{ background: "rgba(10,18,44,0.42)" }} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <rect x={150} y={95} width={1620} height={890} rx={36} fill={PAPER} stroke={INK} strokeWidth={10} transform="rotate(0.5 960 540)" />
        {children}
      </svg>
    </AbsoluteFill>
  );
};
const Bell: React.FC<{ x: number; y: number; s: number; F: number; ring: boolean; off?: boolean }> = ({ x, y, s, F, ring, off }) => {
  const a = ring ? 14 * Math.sin(F * 1.4) : 0;
  return (<g transform={`translate(${x} ${y}) scale(${s})`}>
    <g transform={`rotate(${a} 0 -110)`}>
      <path d="M-90,40 C-90,-60 -60,-110 0,-110 C60,-110 90,-60 90,40 L115,70 L-115,70 Z" fill={off ? GREY : GOLD} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <circle cx={0} cy={90} r={22} fill={off ? GREY : GOLD} stroke={INK} strokeWidth={7} /><circle cx={0} cy={-120} r={14} fill={INK} />
    </g>
    {ring && [-1, 1].map((k) => <g key={k} stroke={RED} strokeWidth={9} strokeLinecap="round" fill="none"><path d={`M${k * 140},-60 Q${k * 170},-10 ${k * 140},40`} /><path d={`M${k * 175},-80 Q${k * 215},-10 ${k * 175},60`} /></g>)}
    {off && <g stroke={RED} strokeWidth={22} strokeLinecap="round"><line x1={-130} y1={-130} x2={130} y2={110} /></g>}
  </g>);
};

/** scene 20: the skin freezes under 0 °C; pain is an alarm that sends you home; you have none */
export const Explain2: React.FC = () => {
  const F = useCurrentFrame(); if (F < 7438 || F >= 7733) return null;
  const vis = (a: number, b: number) => ramp(F, a, a + 6) * (1 - ramp(F, b - 6, b));
  const fz = ramp(F, 7470, 7525), deg = Math.round(4 - 6 * fz);
  return (
    <Card F={F} f0={7438} f1={7733}>
      {vis(7438, 7609) > 0 && <g opacity={vis(7438, 7609)}>
        <Pop F={F} a={7440} x={760} y={210} size={60}>LA PEAU GÈLE SOUS 0 °C</Pop>
        <path d="M230,430 C430,400 600,450 800,420 C1000,392 1150,440 1300,420 L1300,520 L230,520 Z" fill={SKIN} stroke={INK} strokeWidth={8} />
        <rect x={230} y={520} width={1070} height={220} fill={SKIN2} stroke={INK} strokeWidth={8} />
        {Array.from({ length: 9 }, (_, i) => { const k = ramp(F, 7480 + i * 5, 7490 + i * 5); if (k <= 0) return null; const x = 300 + i * 120, y = 450 + (i % 2) * 30;
          return <g key={i} transform={`translate(${x} ${y}) scale(${k})`} stroke="#6fc4ff" strokeWidth={8} strokeLinecap="round">{[0, 60, 120].map((r) => <line key={r} x1={-34} y1={0} x2={34} y2={0} transform={`rotate(${r})`} />)}</g>; })}
        <Thermo x={1520} y0={250} y1={720} level={0.45 - 0.25 * fz} deg={`${deg}°`} cold={fz > 0.5} />
        {F >= 7537 && <g transform={`translate(760 860) scale(${pop(F, 7537)})`}>
          <rect x={-330} y={-60} width={660} height={110} rx={30} fill="#ffffff" stroke={INK} strokeWidth={7} />
          <text x={0} y={18} textAnchor="middle" fontSize={50} fill={RED} style={T}>LES AUTRES : « AÏE ! »</text></g>}
      </g>}
      {vis(7609, 7733) > 0 && <g opacity={vis(7609, 7733)}>
        <Pop F={F} a={7611} x={960} y={200} size={60}>LA DOULEUR = UNE ALARME</Pop>
        <Bell x={620} y={560} s={1.3} F={F} ring={F < 7694} />
        {F >= 7655 && F < 7694 && <g transform={`translate(1000 420) scale(${pop(F, 7655)})`}>
          <path d="M-170,-70 L170,-70 Q200,-70 200,-40 L200,40 Q200,70 170,70 L-60,70 L-110,120 L-100,70 L-170,70 Q-200,70 -200,40 L-200,-40 Q-200,-70 -170,-70 Z" fill="#ffffff" stroke={INK} strokeWidth={7} />
          <text x={0} y={20} textAnchor="middle" fontSize={56} fill={RED} style={T}>RENTRE !</text></g>}
        {F >= 7694 && <><Pop F={F} a={7694} x={1300} y={420} size={72}>TOI :</Pop><Bell x={1300} y={640} s={1.0} F={F} ring={false} off /></>}
      </g>}
    </Card>
  );
};

/** scene 25: under 35 °C it is hypothermia; the brain slows down; confused, clumsy, absurd; some undress, sure they are too hot */
export const Explain3: React.FC = () => {
  const F = useCurrentFrame(); if (F < 9431 || F >= 9802) return null;
  const vis = (a: number, b: number) => ramp(F, a, a + 6) * (1 - ramp(F, b - 6, b));
  const Y = (deg: number) => 760 - (deg - 30) * 70;
  return (
    <Card F={F} f0={9431} f1={9802}>
      {vis(9431, 9547) > 0 && <g opacity={vis(9431, 9547)}>
        <rect x={420} y={200} width={80} height={600} rx={40} fill="#ffffff" stroke={INK} strokeWidth={8} />
        <rect x={442} y={Y(34)} width={36} height={800 - Y(34)} fill={RED} /><circle cx={460} cy={830} r={66} fill={RED} stroke={INK} strokeWidth={8} />
        {[37, 35].map((d) => <g key={d}><line x1={500} x2={600} y1={Y(d)} y2={Y(d)} stroke={d === 35 ? RED : GREEN} strokeWidth={8} strokeDasharray={d === 35 ? "18 10" : undefined} />
          <text x={620} y={Y(d) + 18} fontSize={52} fill={d === 35 ? RED : GREEN} style={T}>{d} °C {d === 37 ? "NORMAL" : ""}</text></g>)}
        <Pop F={F} a={9440} x={830} y={Y(35) + 110} size={56} color={RED}>HYPOTHERMIE</Pop>
        <Pop F={F} a={9395} x={300} y={Y(34) + 18} size={50} color={RED}>34°</Pop>
        {F >= 9506 && <g transform={`translate(1370 520) scale(${pop(F, 9506)})`}>
          <Brain x={0} y={-40} s={0.75} />
          <g transform={`translate(${-40 + ((F - 9506) % 90) * 0.6} 150)`}><ellipse cx={0} cy={0} rx={70} ry={26} fill="#c9a26a" stroke={INK} strokeWidth={6} /><circle cx={20} cy={-36} r={40} fill="#e0b13c" stroke={INK} strokeWidth={6} /><path d="M20,-36 m-20,0 a20,20 0 1,0 20,-20" fill="none" stroke={INK} strokeWidth={5} /></g>
          <text x={0} y={270} textAnchor="middle" fontSize={50} fill={INK} style={T}>LE CERVEAU RALENTIT</text></g>}
      </g>}
      {vis(9547, 9657) > 0 && <g opacity={vis(9547, 9657)}>
        <Pop F={F} a={9560} x={520} y={560} size={84} color={BLUE} rot={-6}>CONFUS</Pop>
        <Pop F={F} a={9585} x={960} y={420} size={84} color={GOLD} rot={4}>MALADROIT</Pop>
        <Pop F={F} a={9615} x={1400} y={620} size={84} color={RED} rot={-3}>ABSURDE</Pop>
        <Pop F={F} a={9600} x={960} y={800} size={120}>?!</Pop>
      </g>}
      {vis(9657, 9802) > 0 && <g opacity={vis(9657, 9802)}>
        {(() => { const k = ramp(F, 9690, 9740); return <g transform={`translate(${760 + 260 * k} ${560 - 220 * k}) rotate(${-40 * k})`}>
          <path d="M-150,-120 L-60,-150 C-40,-110 40,-110 60,-150 L150,-120 L200,-20 L130,10 L120,-30 L120,150 L-120,150 L-120,-30 L-130,10 L-200,-20 Z" fill="#f28a2a" stroke={INK} strokeWidth={9} strokeLinejoin="round" /></g>; })()}
        <Pop F={F} a={9660} x={960} y={210} size={56}>ILS RETIRENT LEURS VÊTEMENTS</Pop>
        <Pop F={F} a={9745} x={960} y={880} size={60} color={RED}>« J'AI TROP CHAUD ! »</Pop>
      </g>}
    </Card>
  );
};

/** scene 33: cold water steals heat ×25; the rescuers' 1-10-1 rule; a child cools faster than an adult */
export const Explain4: React.FC = () => {
  const F = useCurrentFrame(); if (F < 11781 || F >= 12397) return null;
  const vis = (a: number, b: number) => ramp(F, a, a + 6) * (1 - ramp(F, b - 6, b));
  const arrow = "M-26,-10 L10,-10 L10,-24 L34,0 L10,24 L10,10 L-26,10 Z";
  return (
    <Card F={F} f0={11781} f1={12397}>
      {vis(11781, 12002) > 0 && <g opacity={vis(11781, 12002)}>
        <Pop F={F} a={11800} x={960} y={220} size={64}>L'EAU GLACÉE VOLE LA CHALEUR</Pop>
        {[{ x: 560, water: false, a: 11905 }, { x: 1360, water: true, a: 11925 }].map((b) => { const k = pop(F, b.a); if (k <= 0) return null;
          return <g key={b.x} opacity={Math.min(1, k)}>
            {b.water && <rect x={b.x - 260} y={330} width={520} height={540} rx={30} fill={BLUE} opacity={0.35} />}
            <ellipse cx={b.x} cy={640} rx={70} ry={130} fill={SKIN} stroke={INK} strokeWidth={8} /><circle cx={b.x} cy={460} r={60} fill={SKIN} stroke={INK} strokeWidth={8} />
            {(b.water ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] : [0, 5]).map((i) => { const ang = (i / 10) * Math.PI * 2 + 0.3, d = 150 + ((F * (b.water ? 4 : 1) + i * 23) % 80);
              return <path key={i} transform={`translate(${b.x + Math.cos(ang) * d} ${600 + Math.sin(ang) * d * 1.2}) rotate(${(ang * 180) / Math.PI})`} d={arrow} fill={RED} stroke={INK} strokeWidth={5} />; })}
            <text x={b.x} y={930} textAnchor="middle" fontSize={64} fill={b.water ? BLUE : GREY} stroke={INK} strokeWidth={3} paintOrder="stroke" style={T}>{b.water ? "EAU" : "AIR"}</text>
          </g>; })}
        <Pop F={F} a={11951} x={960} y={660} size={150} color={RED} rot={-6}>×25</Pop>
      </g>}
      {vis(12002, 12243) > 0 && <g opacity={vis(12002, 12243)}>
        <Pop F={F} a={12008} x={960} y={250} size={70}>LA RÈGLE DES SAUVETEURS</Pop>
        {[{ a: 12057, n: "1", u: "MINUTE", t: "RESPIRER", c: BLUE }, { a: 12111, n: "10", u: "MINUTES", t: "BOUGER", c: GOLD }, { a: 12171, n: "1", u: "HEURE", t: "CONSCIENCE", c: RED }].map((r, i) => {
          const k = pop(F, r.a); if (k <= 0) return null; const x = 480 + i * 480;
          return <g key={i} transform={`translate(${x} 580) scale(${k})`}><circle cx={0} cy={0} r={150} fill="#ffffff" stroke={r.c} strokeWidth={16} />
            <text x={0} y={40} textAnchor="middle" fontSize={130} fill={INK} style={T}>{r.n}</text><text x={0} y={100} textAnchor="middle" fontSize={38} fill={INK} style={T}>{r.u}</text>
            <text x={0} y={240} textAnchor="middle" fontSize={50} fill={r.c} stroke={INK} strokeWidth={3} paintOrder="stroke" style={T}>{r.t}</text></g>; })}
      </g>}
      {vis(12243, 12397) > 0 && <g opacity={vis(12243, 12397)}>
        <Pop F={F} a={12252} x={960} y={230} size={70}>LÉA, 7 ANS</Pop>
        <g><ellipse cx={560} cy={640} rx={80} ry={170} fill={SKIN} stroke={INK} strokeWidth={8} /><circle cx={560} cy={400} r={72} fill={SKIN} stroke={INK} strokeWidth={8} />
          <Thermo x={760} y0={420} y1={740} level={0.8 - 0.12 * ramp(F, 12321, 12392)} deg="" /></g>
        <g opacity={pop(F, 12294)}><ellipse cx={1180} cy={720} rx={52} ry={100} fill={SKIN} stroke={INK} strokeWidth={8} /><circle cx={1180} cy={575} r={52} fill={SKIN} stroke={INK} strokeWidth={8} />
          <path d="M1128,566 C1128,505 1232,505 1232,566 Z" fill="#F27BB4" stroke={INK} strokeWidth={7} /><circle cx={1180} cy={512} r={14} fill="#ffffff" stroke={INK} strokeWidth={5} />
          <Thermo x={1350} y0={420} y1={740} level={0.8 - 0.62 * ramp(F, 12321, 12392)} deg="" cold /></g>
        <Pop F={F} a={12321} x={960} y={930} size={60} color={RED}>UN ENFANT REFROIDIT PLUS VITE</Pop>
      </g>}
    </Card>
  );
};
/** the end: subscribe */
export const Subscribe: React.FC<{ k: number }> = ({ k }) => {
  const F = useCurrentFrame(); if (!k) return null; const a = pop(F, 15664), b = pop(F, 15680);
  return (<AbsoluteFill style={{ pointerEvents: "none", justifyContent: "flex-end", alignItems: "center", paddingBottom: 130 }}>
    <div style={{ transform: `scale(${a})`, background: "#e0302a", borderRadius: 26, padding: "22px 60px", border: "10px solid #10121e", ...T, fontSize: 88, color: "#ffffff" }}>ABONNE-TOI !</div>
    <div style={{ marginTop: 20, transform: `scale(${b})`, ...T, fontSize: 56, color: "#ffffff", WebkitTextStroke: "9px #10213f", paintOrder: "stroke" }}>POUR PLUS DE « ET SI… »</div>
  </AbsoluteFill>);
};

/** BIP-BIP ! when the bip-bip rings */
const BEEP_AT = [7880, 8050, 8160, 8319, 8353, 8620];
export const Beep: React.FC<{ on: boolean }> = ({ on }) => {
  const F = useCurrentFrame(); if (!on) return null; const b = BEEP_AT.find((x) => F >= x && F < x + 22); if (b === undefined) return null;
  const k = pop(F, b) * (1 - ramp(F, b + 16, b + 22)), j = 6 * Math.sin(F * 3);
  return (<AbsoluteFill style={{ pointerEvents: "none" }}><div style={{ position: "absolute", right: 150, top: 120, transform: `scale(${k}) rotate(${-8 + j * 0.3}deg) translate(${j}px,0)`,
    ...T, fontSize: 120, color: "#ff3a2a", WebkitTextStroke: "12px #10121e", paintOrder: "stroke" }}>BIP-BIP !</div></AbsoluteFill>);
};
/** a big stamped figure (−25 °C ressenti, −18 °C dehors, 34 °C) */
export const Stamp: React.FC<{ s?: { t: string; sub?: string; f0: number; f1?: number; color?: string } }> = ({ s }) => {
  const F = useCurrentFrame(); if (!s || F < s.f0) return null; const f1 = s.f1 ?? s.f0 + 45; if (F >= f1) return null;
  const k = pop(F, s.f0) * (1 - ramp(F, f1 - 6, f1));
  return (<AbsoluteFill style={{ pointerEvents: "none", justifyContent: "center", alignItems: "center" }}>
    <div style={{ transform: `scale(${k}) rotate(-5deg)`, textAlign: "center", ...T }}>
      <div style={{ fontSize: 200, color: s.color ?? "#9fe0ff", WebkitTextStroke: "16px #10213f", paintOrder: "stroke", lineHeight: 1 }}>{s.t}</div>
      {s.sub && <div style={{ fontSize: 70, color: "#ffffff", WebkitTextStroke: "10px #10213f", paintOrder: "stroke" }}>{s.sub}</div>}
    </div></AbsoluteFill>);
};
/** night over the village (the car scene) */
export const Night: React.FC<{ k: number }> = ({ k }) => k <= 0 ? null : (
  <AbsoluteFill style={{ pointerEvents: "none", background: `rgba(6,10,40,${0.55 * k})` }} />
);
