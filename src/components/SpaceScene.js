// Astro / space scene in the same flat hand-drawn spirit as the old hills:
// a deep ink-navy panel, a black hole with a glowing accretion disk as the
// centerpiece, a starfield with sparkles and a small constellation, one
// ringed pastel planet, and a single shooting star. Pure vector SVG.

function sparklePath(cx, cy, s) {
  // Four-point sparkle star centred on (cx, cy) with radius s.
  const c = s * 0.16;
  return [
    `M ${cx} ${cy - s}`,
    `C ${cx + c} ${cy - c}, ${cx + c} ${cy - c}, ${cx + s} ${cy}`,
    `C ${cx + c} ${cy + c}, ${cx + c} ${cy + c}, ${cx} ${cy + s}`,
    `C ${cx - c} ${cy + c}, ${cx - c} ${cy + c}, ${cx - s} ${cy}`,
    `C ${cx - c} ${cy - c}, ${cx - c} ${cy - c}, ${cx} ${cy - s}`,
    "Z",
  ].join(" ");
}

export default function SpaceScene({ className = "" }) {
  // Deterministic starfield (seeded LCG) so server and client render the
  // exact same sky.
  let seed = 20261128;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const stars = Array.from({ length: 130 }, () => ({
    x: Math.round(rnd() * 1440),
    y: Math.round(rnd() * 720),
    r: (rnd() * 1.8 + 0.7).toFixed(1),
    o: (rnd() * 0.6 + 0.3).toFixed(2),
    warm: rnd() > 0.72,
  }));

  const constellation = [
    [118, 128], [208, 176], [302, 142], [384, 206], [472, 172],
  ];

  return (
    <svg className={className} viewBox="0 0 1440 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="space-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#141511" />
          <stop offset="55%" stopColor="#101623" />
          <stop offset="100%" stopColor="#0A0E1D" />
        </linearGradient>
        <radialGradient id="bh-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FF9F43" stopOpacity="0.5" />
          <stop offset="55%" stopColor="#FF9F43" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#FF9F43" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="disk-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#E3D44A" />
          <stop offset="52%" stopColor="#FF9F43" />
          <stop offset="100%" stopColor="#F2C230" />
        </linearGradient>
        <linearGradient id="streak-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFF8D6" stopOpacity="0" />
          <stop offset="100%" stopColor="#FFF8D6" stopOpacity="0.95" />
        </linearGradient>
      </defs>

      <rect width="1440" height="720" fill="url(#space-bg)" />

      {/* Starfield */}
      {stars.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={s.warm ? "#FFF3B0" : "#FDF6E3"} opacity={s.o} />
      ))}

      {/* Constellation, upper left */}
      <polyline
        points={constellation.map(([x, y]) => `${x},${y}`).join(" ")}
        fill="none"
        stroke="#FDF6E3"
        strokeWidth="1.4"
        opacity="0.32"
      />
      {constellation.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="3.4" fill="#FDF6E3" opacity="0.9" />
      ))}

      {/* Sparkle stars */}
      <path d={sparklePath(620, 130, 17)} fill="#FFF3B0" opacity="0.95" />
      <path d={sparklePath(1010, 470, 13)} fill="#FDF6E3" opacity="0.85" />
      <path d={sparklePath(300, 430, 11)} fill="#FFF3B0" opacity="0.8" />
      <path d={sparklePath(1290, 560, 15)} fill="#FDF6E3" opacity="0.9" />

      {/* Shooting star */}
      <line x1="238" y1="118" x2="452" y2="188" stroke="url(#streak-grad)" strokeWidth="4" strokeLinecap="round" />
      <circle cx="452" cy="188" r="4.5" fill="#FFF8D6" />
      <line x1="262" y1="98" x2="420" y2="152" stroke="url(#streak-grad)" strokeWidth="2" strokeLinecap="round" opacity="0.5" />

      {/* Small pastel moons, lower left */}
      <circle cx="168" cy="566" r="25" fill="#F5B8D0" opacity="0.9" />
      <circle cx="160" cy="558" r="6" fill="#0A0E1D" opacity="0.14" />
      <circle cx="238" cy="606" r="10" fill="#C8F0D8" opacity="0.85" />

      {/* Ringed planet, upper right */}
      <g transform="rotate(-16 1175 178)">
        <ellipse cx="1175" cy="178" rx="102" ry="24" fill="none" stroke="#F5B8D0" strokeWidth="11" opacity="0.75" />
      </g>
      <circle cx="1175" cy="178" r="44" fill="#BFE3F5" />
      <circle cx="1160" cy="164" r="9" fill="#6B93A8" opacity="0.35" />
      <circle cx="1192" cy="192" r="6" fill="#6B93A8" opacity="0.3" />
      <g transform="rotate(-16 1175 178)">
        <path d="M 1073 178 A 102 24 0 0 0 1277 178" fill="none" stroke="#F5B8D0" strokeWidth="11" strokeLinecap="round" />
      </g>

      {/* Black hole: glow, back of the disk, core, then the bright front arc */}
      <ellipse cx="740" cy="372" rx="440" ry="165" fill="url(#bh-glow)" />
      <g transform="rotate(-10 740 372)">
        <ellipse cx="740" cy="372" rx="388" ry="88" fill="none" stroke="#F2C230" strokeWidth="6" opacity="0.4" strokeDasharray="520 140" />
        <ellipse cx="740" cy="372" rx="352" ry="76" fill="none" stroke="#FF9F43" strokeWidth="21" opacity="0.5" strokeDasharray="430 110" />
        <ellipse cx="740" cy="372" rx="312" ry="65" fill="none" stroke="#E3D44A" strokeWidth="10" opacity="0.7" strokeDasharray="300 130" strokeDashoffset="120" />
      </g>
      <circle cx="740" cy="372" r="99" fill="none" stroke="#FFE9B0" strokeWidth="3" opacity="0.9" />
      <circle cx="740" cy="372" r="93" fill="#030304" />
      <g transform="rotate(-10 740 372)">
        <path d="M 388 372 A 352 76 0 0 0 1092 372" fill="none" stroke="url(#disk-grad)" strokeWidth="23" strokeLinecap="round" opacity="0.96" />
        <path d="M 428 372 A 312 65 0 0 0 1052 372" fill="none" stroke="#FFE9B0" strokeWidth="8" strokeLinecap="round" opacity="0.75" />
      </g>
    </svg>
  );
}
