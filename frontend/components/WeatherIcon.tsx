import type { IconKind } from "@/lib/wmo";

interface Props {
  kind: IconKind;
  isDay?: boolean;
  size?: number;
  animated?: boolean;
  className?: string;
  title?: string;
}

/** Animated SVG weather glyphs driven by WMO weather codes. Motion lives in globals.css (.wx-*). */
export default function WeatherIcon({ kind, isDay = true, size = 48, animated = true, className = "", title }: Props) {
  const a = animated ? " wx-anim" : "";
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={`wx-icon${a} ${className}`}
      role="img"
      aria-label={title ?? kind}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {title ? <title>{title}</title> : null}
      {renderKind(kind, isDay)}
    </svg>
  );
}

function Sun({ cx = 32, cy = 32, r = 11 }: { cx?: number; cy?: number; r?: number }) {
  const rays = Array.from({ length: 8 }, (_, i) => (i * 360) / 8);
  return (
    <g className="wx-sun" style={{ transformOrigin: `${cx}px ${cy}px` }}>
      {rays.map((deg) => (
        <line
          key={deg}
          x1={cx}
          y1={cy - r - 4}
          x2={cx}
          y2={cy - r - 9}
          stroke="#FFD166"
          strokeWidth="3"
          transform={`rotate(${deg} ${cx} ${cy})`}
        />
      ))}
      <circle cx={cx} cy={cy} r={r} fill="#FFC247" />
    </g>
  );
}

function Moon({ cx = 32, cy = 32 }: { cx?: number; cy?: number }) {
  return (
    <g className="wx-moon">
      <path
        d={`M${cx + 6} ${cy - 12} a 13 13 0 1 0 8 20 a 10 10 0 0 1 -8 -20 z`}
        fill="#F2F4FF"
      />
      <circle cx={cx - 10} cy={cy - 9} r="1.3" fill="#F2F4FF" className="wx-star" />
      <circle cx={cx - 14} cy={cy + 2} r="1" fill="#F2F4FF" className="wx-star wx-star-2" />
    </g>
  );
}

function Cloud({ x = 0, y = 0, scale = 1, shade = "#FFFFFF", className = "" }: { x?: number; y?: number; scale?: number; shade?: string; className?: string }) {
  return (
    <g className={`wx-cloud ${className}`} transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        d="M18 44 h28 a9 9 0 0 0 0 -18 a12 12 0 0 0 -23 -3 a8 8 0 0 0 -5 21 z"
        fill={shade}
        opacity="0.96"
      />
    </g>
  );
}

function Drops({ count = 3, heavy = false }: { count?: number; heavy?: boolean }) {
  const xs = count === 2 ? [26, 38] : [22, 32, 42];
  return (
    <g className="wx-drops">
      {xs.map((x, i) => (
        <line
          key={x}
          x1={x}
          y1={48}
          x2={x - 2}
          y2={heavy ? 58 : 55}
          stroke="#8EC5FF"
          strokeWidth="3"
          className={`wx-drop wx-drop-${i + 1}`}
        />
      ))}
    </g>
  );
}

function Flakes() {
  const xs = [23, 32, 41];
  return (
    <g className="wx-flakes">
      {xs.map((x, i) => (
        <circle key={x} cx={x} cy={52} r="2.4" fill="#FFFFFF" className={`wx-flake wx-flake-${i + 1}`} />
      ))}
    </g>
  );
}

function renderKind(kind: IconKind, isDay: boolean) {
  switch (kind) {
    case "clear":
      return isDay ? <Sun /> : <Moon />;
    case "partly":
      return (
        <>
          {isDay ? <Sun cx={24} cy={24} r={9} /> : <Moon cx={26} cy={24} />}
          <Cloud x={8} y={6} scale={0.95} />
        </>
      );
    case "cloudy":
      return (
        <>
          <Cloud x={14} y={-2} scale={0.8} shade="#DCE4F2" className="wx-cloud-back" />
          <Cloud x={2} y={8} scale={1} />
        </>
      );
    case "fog":
      return (
        <g className="wx-fog">
          <Cloud x={6} y={-4} scale={0.9} shade="#E7ECF5" />
          <line x1="14" y1="46" x2="50" y2="46" stroke="#FFFFFF" strokeWidth="3" className="wx-fog-1" />
          <line x1="20" y1="53" x2="46" y2="53" stroke="#FFFFFF" strokeWidth="3" className="wx-fog-2" />
        </g>
      );
    case "drizzle":
      return (
        <>
          <Cloud x={6} y={0} scale={0.95} />
          <Drops count={2} />
        </>
      );
    case "rain":
      return (
        <>
          <Cloud x={6} y={0} scale={0.95} shade="#E9EEF7" />
          <Drops heavy />
        </>
      );
    case "snow":
      return (
        <>
          <Cloud x={6} y={0} scale={0.95} />
          <Flakes />
        </>
      );
    case "storm":
      return (
        <>
          <Cloud x={6} y={-2} scale={0.95} shade="#D5DCE8" />
          <polygon points="33,40 26,53 32,53 29,62 40,48 34,48 37,40" fill="#FFD166" className="wx-bolt" />
        </>
      );
  }
}
