import React from 'react';

// Hand landmarks in MediaPipe's 21-point order: an open palm, fingers up.
const POINTS = [
  [100, 240], // 0 wrist
  [70, 225], [48, 200], [34, 176], [24, 154], // 1-4 thumb
  [72, 160], [66, 118], [63, 92], [61, 68], // 5-8 index
  [98, 155], [98, 108], [98, 78], [98, 52], // 9-12 middle
  [122, 160], [127, 116], [130, 88], [132, 64], // 13-16 ring
  [143, 170], [152, 136], [158, 114], [163, 94], // 17-20 pinky
];

const BONES = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [0, 17], [17, 18], [18, 19], [19, 20],
];

const TIPS = new Set([4, 8, 12, 16, 20]);

// Corner ticks of the detection box
const BOX = { x1: 98, y1: 16, x2: 320, y2: 307, t: 14 };

function GestureArt({ className = '' }) {
  const { x1, y1, x2, y2, t } = BOX;

  return (
    <svg
      viewBox="0 0 420 560"
      className={className}
      role="img"
      aria-label="A tracked open hand sends the forward command to the car"
    >
      <style>{`
        .ga-flow { stroke-dasharray: 3 6; animation: ga-flow 1.2s linear infinite; }
        .ga-tip { animation: ga-pulse 2.4s ease-in-out infinite; }
        .ga-car { animation: ga-drive 3s ease-in-out infinite; }
        .ga-trail { animation: ga-fade 1.2s linear infinite; }
        @keyframes ga-flow { to { stroke-dashoffset: -18; } }
        @keyframes ga-pulse { 0%, 100% { opacity: .15; } 50% { opacity: .5; } }
        @keyframes ga-drive { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
        @keyframes ga-fade { 0% { opacity: .6; } 100% { opacity: 0; } }
        @media (prefers-reduced-motion: reduce) {
          .ga-flow, .ga-tip, .ga-car, .ga-trail { animation: none; }
        }
      `}</style>

      {/* Detection box corners */}
      <g className="stroke-subtle" strokeWidth="1.5" fill="none">
        <path d={`M${x1} ${y1 + t}V${y1}H${x1 + t}`} />
        <path d={`M${x2 - t} ${y1}H${x2}V${y1 + t}`} />
        <path d={`M${x1} ${y2 - t}V${y2}H${x1 + t}`} />
        <path d={`M${x2 - t} ${y2}H${x2}V${y2 - t}`} />
      </g>

      {/* Hand skeleton */}
      <g transform="translate(78 -43) scale(1.4)">
        <g className="stroke-muted" strokeWidth="1.2" strokeLinecap="round" fill="none">
          {BONES.map(([a, b]) => (
            <line key={`${a}-${b}`} x1={POINTS[a][0]} y1={POINTS[a][1]} x2={POINTS[b][0]} y2={POINTS[b][1]} />
          ))}
        </g>
        {POINTS.map(([x, y], i) =>
          TIPS.has(i) ? (
            <g key={i}>
              <circle cx={x} cy={y} r="7" className="ga-tip fill-accent" />
              <circle cx={x} cy={y} r="3.2" className="fill-accent" />
            </g>
          ) : (
            <circle key={i} cx={x} cy={y} r="2.6" className="fill-fg" />
          )
        )}
      </g>

      {/* Readout */}
      <rect x="98" y="322" width="222" height="30" className="fill-raised" />
      <text x="110" y="341" className="fill-muted font-mono" fontSize="11" letterSpacing="0.5">
        PALM_OPEN · 0.97
      </text>
      <text x="308" y="341" textAnchor="end" className="fill-accent font-mono" fontSize="11">
        → forward
      </text>

      {/* Signal to the car */}
      <line x1="210" y1="352" x2="210" y2="398" className="ga-flow stroke-accent" strokeWidth="1.5" />

      {/* Car, top-down, heading up */}
      <g className="ga-car">
        {/* wheels */}
        <g className="fill-fg">
          <rect x="163" y="418" width="10" height="24" />
          <rect x="247" y="418" width="10" height="24" />
          <rect x="163" y="478" width="10" height="24" />
          <rect x="247" y="478" width="10" height="24" />
        </g>
        {/* body */}
        <rect x="175" y="405" width="70" height="110" className="fill-raised" />
        {/* board and camera */}
        <rect x="188" y="440" width="44" height="34" className="fill-surface" />
        <g className="fill-subtle">
          <rect x="193" y="446" width="10" height="6" />
          <rect x="207" y="446" width="20" height="6" />
          <rect x="193" y="458" width="34" height="2" />
          <rect x="193" y="464" width="22" height="2" />
        </g>
        <rect x="200" y="412" width="20" height="12" className="fill-fg" />
        <circle cx="210" cy="418" r="3" className="fill-accent" />
        {/* headlights */}
        <rect x="180" y="405" width="8" height="3" className="fill-accent" />
        <rect x="232" y="405" width="8" height="3" className="fill-accent" />
      </g>

      {/* Motion trail behind the car */}
      <g className="stroke-subtle" strokeWidth="1.5" strokeLinecap="round">
        <line x1="190" y1="528" x2="190" y2="548" className="ga-trail" />
        <line x1="210" y1="532" x2="210" y2="556" className="ga-trail" style={{ animationDelay: '.3s' }} />
        <line x1="230" y1="528" x2="230" y2="548" className="ga-trail" style={{ animationDelay: '.6s' }} />
      </g>
    </svg>
  );
}

export default GestureArt;
