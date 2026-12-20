import type { BigFive } from "@/lib/types";

/** Grafik radar lima dimensi kepribadian (SVG, animasi pop). */
export function Radar({ bigFive }: { bigFive: BigFive }) {
  const dims: [string, number][] = [
    ["Keterbukaan", bigFive.openness],
    ["Kehati-hatian", bigFive.conscientiousness],
    ["Ekstroversi", bigFive.extraversion],
    ["Keramahan", bigFive.agreeableness],
    ["Stabilitas", bigFive.stability],
  ];
  const cx = 110;
  const cy = 104;
  const R = 70;

  const pt = (i: number, r: number): [number, number] => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  };
  const poly = (scale: number) =>
    dims
      .map((_, i) => pt(i, R * scale).map((n) => n.toFixed(1)).join(","))
      .join(" ");
  const dataPoly = dims
    .map(([_, v], i) => pt(i, (R * Math.max(v, 6)) / 100).map((n) => n.toFixed(1)).join(","))
    .join(" ");

  return (
    <svg
      viewBox="0 0 220 208"
      className="w-full max-w-[330px]"
      role="img"
      aria-label="Grafik radar lima dimensi kepribadian"
    >
      {[1, 0.75, 0.5, 0.25].map((s) => (
        <polygon key={s} points={poly(s)} fill="none" stroke="var(--border)" strokeWidth="1" />
      ))}
      {dims.map((_, i) => {
        const [x, y] = pt(i, R);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--border)" strokeWidth="1" />;
      })}
      <g
        className="pop"
        style={{
          transformBox: "fill-box",
          transformOrigin: "center",
          animationDelay: "0.35s",
        }}
      >
        <polygon
          points={dataPoly}
          fill="color-mix(in srgb, var(--accent) 22%, transparent)"
          stroke="var(--accent)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {dims.map(([_, v], i) => {
          const [x, y] = pt(i, (R * Math.max(v, 6)) / 100);
          return <circle key={i} cx={x} cy={y} r="3.4" fill="var(--accent)" />;
        })}
      </g>
      {dims.map(([label, v], i) => {
        const [x, y] = pt(i, R + 24);
        return (
          <g key={label}>
            <text
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="9.5"
              fill="var(--text-muted)"
              fontFamily="var(--font-body)"
            >
              {label}
            </text>
            <text
              x={x}
              y={y + 11}
              textAnchor="middle"
              fontSize="9"
              fontWeight="700"
              fill="var(--accent)"
              fontFamily="var(--font-body)"
            >
              {v}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
