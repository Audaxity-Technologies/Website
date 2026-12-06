/**
 * Diagrams for the sample class deck.
 *
 * Drawn as inline SVG rather than shipped as images so they take the theme's
 * colours, stay sharp at any size, and can be read by a screen reader
 * through their titles. Each one is deliberately the kind of thing a biology
 * teacher would actually put on a projector.
 */

const ink = "var(--foreground)";
const muted = "var(--muted-foreground)";
const line = "var(--border-strong, var(--border))";
const signal = "var(--signal)";

function Label({
  x,
  y,
  children,
  anchor = "middle",
  size = 11,
  fill = muted,
}: {
  x: number;
  y: number;
  children: string;
  anchor?: "start" | "middle" | "end";
  size?: number;
  fill?: string;
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontSize={size}
      fill={fill}
      fontFamily="var(--font-mono)"
    >
      {children}
    </text>
  );
}

/** Light reactions feeding the Calvin cycle: what the last class produced. */
export function HandoffDiagram() {
  return (
    <svg viewBox="0 0 420 200" className="slide-figure" role="img">
      <title>
        Light reactions produce ATP and NADPH, which feed the Calvin cycle
      </title>

      <rect
        x="12"
        y="52"
        width="150"
        height="84"
        rx="6"
        fill="none"
        stroke={line}
      />
      <text x="87" y="88" textAnchor="middle" fontSize="14" fill={ink}>
        Light reactions
      </text>
      <Label x={87} y={108}>
        last class
      </Label>

      <path d="M166 78 H246" stroke={signal} strokeWidth="1.5" />
      <path
        d="M240 74 l6 4 -6 4"
        fill="none"
        stroke={signal}
        strokeWidth="1.5"
      />
      <Label x={206} y={68} fill={signal}>
        ATP
      </Label>

      <path d="M166 112 H246" stroke={signal} strokeWidth="1.5" />
      <path
        d="M240 108 l6 4 -6 4"
        fill="none"
        stroke={signal}
        strokeWidth="1.5"
      />
      <Label x={206} y={132} fill={signal}>
        NADPH
      </Label>

      <rect
        x="250"
        y="52"
        width="156"
        height="84"
        rx="6"
        fill="var(--ember-soft)"
        stroke={signal}
      />
      <text x="328" y="88" textAnchor="middle" fontSize="14" fill={ink}>
        Calvin cycle
      </text>
      <Label x={328} y={108} fill={signal}>
        today
      </Label>
    </svg>
  );
}

/** The cycle itself, as three stages around a ring. */
export function CycleDiagram() {
  const stages = [
    { label: "Fixation", note: "CO₂ joins RuBP", a: -90 },
    { label: "Reduction", note: "ATP + NADPH used", a: 30 },
    { label: "Regeneration", note: "RuBP remade", a: 150 },
  ];
  const cx = 210;
  const cy = 108;
  const r = 62;

  return (
    <svg viewBox="0 0 420 220" className="slide-figure" role="img">
      <title>
        The Calvin cycle runs in three stages: fixation, reduction and
        regeneration
      </title>

      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke={line}
        strokeDasharray="3 5"
      />

      {/* Direction of travel. */}
      <path
        d={`M ${cx + r} ${cy} A ${r} ${r} 0 0 1 ${cx} ${cy + r}`}
        fill="none"
        stroke={signal}
        strokeWidth="1.5"
      />
      <path
        d={`M ${cx + 4} ${cy + r - 5} l -4 5 5 3`}
        fill="none"
        stroke={signal}
        strokeWidth="1.5"
      />

      {stages.map((s) => {
        const rad = (s.a * Math.PI) / 180;
        const x = cx + Math.cos(rad) * r;
        const y = cy + Math.sin(rad) * r;
        const lx = cx + Math.cos(rad) * (r + 44);
        const ly = cy + Math.sin(rad) * (r + 30);
        return (
          <g key={s.label}>
            <circle cx={x} cy={y} r="7" fill={signal} />
            <text x={lx} y={ly} textAnchor="middle" fontSize="13" fill={ink}>
              {s.label}
            </text>
            <Label x={lx} y={ly + 16}>
              {s.note}
            </Label>
          </g>
        );
      })}

      <text x={cx} y={cy + 4} textAnchor="middle" fontSize="12" fill={muted}>
        ×3 turns
      </text>
    </svg>
  );
}

/** Carbon bookkeeping — the bit students get wrong. */
export function CarbonChart() {
  const bars = [
    { label: "CO₂ in", value: 3, note: "3 carbons" },
    { label: "G3P made", value: 6, note: "6 molecules" },
    { label: "G3P out", value: 1, note: "1 net" },
    { label: "RuBP back", value: 5, note: "5 recycled" },
  ];
  const max = 6;
  const baseY = 150;
  const h = 100;

  return (
    <svg viewBox="0 0 420 200" className="slide-figure" role="img">
      <title>
        Per three turns: three CO₂ in, six G3P made, one G3P out, five recycled
        to RuBP
      </title>

      <line x1="40" y1={baseY} x2="400" y2={baseY} stroke={line} />

      {bars.map((b, i) => {
        const bw = 54;
        const gap = 34;
        const x = 56 + i * (bw + gap);
        const bh = (b.value / max) * h;
        const highlight = b.label === "G3P out";
        return (
          <g key={b.label}>
            <rect
              x={x}
              y={baseY - bh}
              width={bw}
              height={bh}
              rx="3"
              fill={highlight ? signal : "var(--ember-soft)"}
              stroke={highlight ? signal : line}
            />
            <text
              x={x + bw / 2}
              y={baseY - bh - 8}
              textAnchor="middle"
              fontSize="13"
              fill={ink}
            >
              {b.value}
            </text>
            <Label x={x + bw / 2} y={baseY + 16} size={10}>
              {b.label}
            </Label>
            <Label x={x + bw / 2} y={baseY + 30} size={9}>
              {b.note}
            </Label>
          </g>
        );
      })}
    </svg>
  );
}

/** Where the energy goes — a simple comparison for the recap slide. */
export function YieldDiagram() {
  const rows = [
    { label: "ATP used", value: 9 },
    { label: "NADPH used", value: 6 },
  ];
  return (
    <svg viewBox="0 0 420 150" className="slide-figure" role="img">
      <title>
        Per three turns of the cycle: nine ATP and six NADPH are used
      </title>
      {rows.map((r, i) => {
        const y = 44 + i * 48;
        const w = (r.value / 9) * 250;
        return (
          <g key={r.label}>
            <text x="18" y={y + 4} fontSize="12" fill={ink}>
              {r.label}
            </text>
            <rect
              x="130"
              y={y - 10}
              width="250"
              height="18"
              rx="9"
              fill="var(--ember-soft)"
            />
            <rect
              x="130"
              y={y - 10}
              width={w}
              height="18"
              rx="9"
              fill={signal}
            />
            <text x="392" y={y + 4} textAnchor="end" fontSize="12" fill={ink}>
              {r.value}
            </text>
          </g>
        );
      })}
      <Label x={255} y={132}>
        per three turns, to make one G3P
      </Label>
    </svg>
  );
}

export const VISUALS = {
  handoff: HandoffDiagram,
  cycle: CycleDiagram,
  carbon: CarbonChart,
  yield: YieldDiagram,
} as const;

export type VisualKey = keyof typeof VISUALS;
