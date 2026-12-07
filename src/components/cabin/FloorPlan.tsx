import type { CabinType, Zone } from "@/content/cabins";

/**
 * A to-scale floor plan for one cabin type (3 Dec 2026), drawn from its data in src/content/cabins.ts: 100 px
 * per metre, bed end on the left, tow bar on the right. Each type has its own layout and feature (a glass wall,
 * a porthole, a loft with a ladder, a daybed, a dining table), and every plan shows what makes it a towable
 * cabin: the wheels under the floor and the tow bar. The plan is a sample, like the rest of the type's data.
 */
const S = 100; // px per metre
const INK = "#1C2B30";
const LAGOON = "#0F5C63";
const SLATE = "#56636A";
const SHELL = "#F7F6F2";
const TIDE = "#DCEBE8";
const GLASS = "#A9D3D6";

type Props = { cabin: CabinType };

export function FloorPlan({ cabin }: Props) {
  const { plan, lengthM: L, widthM: W } = cabin;
  const left = 1.2; // metres of margin for the width dimension (room for the rotated "2.5 m" label, 7 Dec 2026)
  const top = 0.85; // metres of margin for the length dimension and top wheels
  const right = 1.75; // tow bar and label
  const bottom = 1.55; // deck, bottom wheels, scale bar
  const vbW = (left + L + right) * S;
  const vbH = (top + W + bottom) * S;
  const X = (m: number) => (left + m) * S;
  const Y = (m: number) => (top + m) * S;
  const ln = (m: number) => m * S;

  const zoneMid = (z: Zone) => (z.from + z.to) / 2;
  /** Font size that keeps a label inside its zone (about 0.56 em per character). */
  const fit = (z: Zone, label: string, max: number) => Math.min(max, ((z.to - z.from - 0.2) * S) / (label.length * 0.56));
  const doorFrom = plan.door.at - 0.4;
  const doorTo = plan.door.at + 0.4;
  const deckFrom = plan.door.at - plan.deck / 2;
  const doorWallY = plan.door.side === "bottom" ? W : 0;
  const deckY = plan.door.side === "bottom" ? W + 0.12 : -1.0;

  return (
    <svg
      viewBox={`0 0 ${vbW} ${vbH}`}
      role="img"
      aria-label={`Floor plan of the ${cabin.name} cabin, ${L} by ${W} metres: ${plan.zones
        .map((z) => (z.kind === "bed" ? `${z.bed} bed` : z.kind === "bath" ? "toilet and shower" : z.label.toLowerCase()))
        .join(", ")}, the door on the ${plan.door.side === "bottom" ? "long front" : "back"} wall with a deck, ${
        plan.axles.length
      } axles under the floor and a tow bar at the end.`}
      className="h-auto w-full"
      style={{ fontFamily: "var(--font-sans)" }}
    >
      {/* Wheels under the floor (drawn first, behind everything), one pair per axle. */}
      {plan.axles.map((a) => (
        <g key={a} fill="none" stroke={SLATE} strokeWidth={2} strokeDasharray="6 5">
          <rect x={X(a - 0.36)} y={Y(-0.24)} width={ln(0.72)} height={ln(0.2)} rx={8} />
          <rect x={X(a - 0.36)} y={Y(W + 0.04)} width={ln(0.72)} height={ln(0.2)} rx={8} />
        </g>
      ))}

      {/* Tow bar (A-frame) and coupling. */}
      <g stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round">
        <line x1={X(L)} y1={Y(W * 0.18)} x2={X(L + 1.15)} y2={Y(W / 2)} />
        <line x1={X(L)} y1={Y(W * 0.82)} x2={X(L + 1.15)} y2={Y(W / 2)} />
        <circle cx={X(L + 1.25)} cy={Y(W / 2)} r={ln(0.09)} fill={SHELL} />
      </g>
      <text x={X(L + 1.25)} y={Y(W / 2 + 0.62)} textAnchor="middle" fontSize={20} fill={SLATE}>
        Tow bar
      </text>

      {/* Deck outside the door. */}
      <g>
        <rect x={X(deckFrom)} y={Y(deckY)} width={ln(plan.deck)} height={ln(0.88)} fill={SHELL} stroke={INK} strokeWidth={2} />
        {Array.from({ length: 5 }, (_, i) => (
          <line
            key={i}
            x1={X(deckFrom)}
            x2={X(deckFrom + plan.deck)}
            y1={Y(deckY + 0.15 * (i + 1))}
            y2={Y(deckY + 0.15 * (i + 1))}
            stroke={SLATE}
            strokeOpacity={0.35}
            strokeWidth={2}
          />
        ))}
        <text x={X(plan.door.at)} y={Y(deckY + 0.62)} textAnchor="middle" fontSize={24} fontWeight={600} fill={INK}>
          Entry &middot; Deck
        </text>
      </g>

      {/* Floor and outer walls. */}
      <rect x={X(0)} y={Y(0)} width={ln(L)} height={ln(W)} fill={SHELL} stroke={INK} strokeWidth={10} />

      {/* Loft above part of the cabin. */}
      {plan.loft && (
        <g>
          <rect
            x={X(plan.loft.from + 0.06)}
            y={Y(0.06)}
            width={ln(plan.loft.to - plan.loft.from - 0.12)}
            height={ln(W - 0.12)}
            fill={TIDE}
            fillOpacity={0.45}
            stroke={LAGOON}
            strokeWidth={3}
            strokeDasharray="10 7"
          />
        </g>
      )}

      {/* Zones: furniture and inner walls. */}
      {plan.zones.map((z) => {
        if (z.kind === "bed") {
          const bw = z.bed === "queen" ? 1.52 : 1.37;
          const y0 = (W - bw) / 2;
          return (
            <g key="bed">
              <rect x={X(0.08)} y={Y(y0)} width={ln(2.0)} height={ln(bw)} rx={8} fill="#fff" stroke={INK} strokeWidth={3} />
              <rect x={X(0.15)} y={Y(y0 + 0.1)} width={ln(0.42)} height={ln(bw / 2 - 0.15)} rx={8} fill={TIDE} stroke={INK} strokeWidth={2} />
              <rect x={X(0.15)} y={Y(y0 + bw / 2 + 0.05)} width={ln(0.42)} height={ln(bw / 2 - 0.15)} rx={8} fill={TIDE} stroke={INK} strokeWidth={2} />
              <text x={X(1.32)} y={Y(W / 2 - 0.04)} textAnchor="middle" fontSize={30} fontWeight={600} fill={INK}>
                Bed
              </text>
              <text x={X(1.32)} y={Y(W / 2 + 0.28)} textAnchor="middle" fontSize={20} fill={SLATE}>
                {z.bed === "queen" ? "Queen" : "Double"}
              </text>
            </g>
          );
        }
        if (z.kind === "kitchen") {
          const w = z.to - z.from - 0.2;
          return (
            <g key="kitchen">
              <rect x={X(z.from + 0.1)} y={Y(0.06)} width={ln(w)} height={ln(0.6)} fill="#fff" stroke={INK} strokeWidth={3} />
              {z.burners ? (
                <>
                  <circle cx={X(z.from + 0.4)} cy={Y(0.36)} r={ln(0.13)} fill="none" stroke={INK} strokeWidth={3} />
                  <circle cx={X(z.from + 0.75)} cy={Y(0.36)} r={ln(0.13)} fill="none" stroke={INK} strokeWidth={3} />
                </>
              ) : (
                <circle cx={X(z.from + 0.45)} cy={Y(0.36)} r={ln(0.1)} fill={TIDE} stroke={INK} strokeWidth={3} />
              )}
              <rect x={X(z.to - 0.7)} y={Y(0.1)} width={ln(0.5)} height={ln(0.52)} fill={TIDE} stroke={INK} strokeWidth={2} />
              <text x={X(zoneMid(z))} y={Y(1.12)} textAnchor="middle" fontSize={fit(z, z.label, 26)} fontWeight={600} fill={INK}>
                {z.label}
              </text>
            </g>
          );
        }
        if (z.kind === "living") {
          const mid = zoneMid(z);
          return (
            <g key="living">
              {z.item === "bench" && (
                <rect x={X(z.from + 0.15)} y={Y(W - 0.58)} width={ln(z.to - z.from - 0.3)} height={ln(0.5)} rx={6} fill={TIDE} stroke={INK} strokeWidth={3} />
              )}
              {z.item === "daybed" && (
                <>
                  <rect x={X(z.from + 0.12)} y={Y(W - 0.88)} width={ln(z.to - z.from - 0.24)} height={ln(0.8)} rx={8} fill="#fff" stroke={INK} strokeWidth={3} />
                  <rect x={X(z.from + 0.2)} y={Y(W - 0.8)} width={ln(0.35)} height={ln(0.64)} rx={8} fill={TIDE} stroke={INK} strokeWidth={2} />
                </>
              )}
              {z.item === "table" && (
                <>
                  <rect x={X(mid - 0.45)} y={Y(W / 2 - 0.35)} width={ln(0.9)} height={ln(0.7)} rx={6} fill="#fff" stroke={INK} strokeWidth={3} />
                  {[-0.25, 0.25].flatMap((dx) => [
                    <rect key={`t${dx}`} x={X(mid + dx - 0.16)} y={Y(W / 2 - 0.62)} width={ln(0.32)} height={ln(0.22)} rx={5} fill={TIDE} stroke={INK} strokeWidth={2} />,
                    <rect key={`b${dx}`} x={X(mid + dx - 0.16)} y={Y(W / 2 + 0.4)} width={ln(0.32)} height={ln(0.22)} rx={5} fill={TIDE} stroke={INK} strokeWidth={2} />,
                  ])}
                </>
              )}
              <text
                x={X(mid)}
                y={Y(z.item === "table" ? W / 2 - 0.74 : z.item === "daybed" ? W - 1.05 : W / 2)}
                textAnchor="middle"
                fontSize={fit(z, z.label, 24)}
                fontWeight={600}
                fill={INK}
              >
                {z.label}
              </text>
            </g>
          );
        }
        // Bath: inner wall with a door gap, shower and toilet.
        const wallX = X(z.from);
        return (
          <g key="bath">
            <rect x={X(z.from)} y={Y(0)} width={ln(z.to - z.from)} height={ln(W)} fill={TIDE} fillOpacity={0.55} />
            <line x1={wallX} y1={Y(0)} x2={wallX} y2={Y(W - 0.8)} stroke={INK} strokeWidth={6} />
            <line x1={wallX} y1={Y(W - 0.2)} x2={wallX} y2={Y(W)} stroke={INK} strokeWidth={6} />
            <path
              d={`M ${wallX} ${Y(W - 0.8)} A ${ln(0.6)} ${ln(0.6)} 0 0 1 ${X(z.from + 0.6)} ${Y(W - 0.2)}`}
              fill="none"
              stroke={SLATE}
              strokeWidth={2}
              strokeDasharray="6 5"
            />
            <rect x={X(z.to - 0.95)} y={Y(0.08)} width={ln(0.87)} height={ln(0.87)} fill="#fff" stroke={INK} strokeWidth={3} />
            <line x1={X(z.to - 0.95)} y1={Y(0.08)} x2={X(z.to - 0.08)} y2={Y(0.95)} stroke={SLATE} strokeWidth={1.5} />
            <line x1={X(z.to - 0.08)} y1={Y(0.08)} x2={X(z.to - 0.95)} y2={Y(0.95)} stroke={SLATE} strokeWidth={1.5} />
            <circle cx={X(z.to - 0.515)} cy={Y(0.515)} r={6} fill={INK} />
            <ellipse cx={X(z.to - 0.35)} cy={Y(W - 0.45)} rx={ln(0.22)} ry={ln(0.18)} fill="#fff" stroke={INK} strokeWidth={3} />
            <rect x={X(z.to - 0.15)} y={Y(W - 0.65)} width={ln(0.1)} height={ln(0.4)} fill="#fff" stroke={INK} strokeWidth={2} />
            <text x={X(zoneMid(z) - 0.1)} y={Y(W / 2 + 0.08)} textAnchor="middle" fontSize={22} fontWeight={600} fill={INK}>
              <tspan x={X(zoneMid(z) - 0.1)}>Toilet and</tspan>
              <tspan x={X(zoneMid(z) - 0.1)} dy={26}>
                shower
              </tspan>
            </text>
          </g>
        );
      })}

      {/* Ladder to the loft, and the loft label (above the furniture). */}
      {plan.loft && (
        <g>
          <g stroke={LAGOON} strokeWidth={3}>
            <line x1={X(plan.loft.ladder - 0.12)} y1={Y(W * 0.3)} x2={X(plan.loft.ladder - 0.12)} y2={Y(W * 0.7)} />
            <line x1={X(plan.loft.ladder + 0.12)} y1={Y(W * 0.3)} x2={X(plan.loft.ladder + 0.12)} y2={Y(W * 0.7)} />
            {[0.36, 0.46, 0.56, 0.66].map((f) => (
              <line key={f} x1={X(plan.loft!.ladder - 0.12)} x2={X(plan.loft!.ladder + 0.12)} y1={Y(W * f)} y2={Y(W * f)} />
            ))}
          </g>
          <text x={X((plan.loft.from + plan.loft.to) / 2)} y={Y(0.32)} textAnchor="middle" fontSize={20} fontWeight={600} fill={LAGOON}>
            Loft above &middot; ladder up
          </text>
        </g>
      )}

      {/* Windows (light frames set into the wall). */}
      {plan.windows.map((w, i) => (
        <rect
          key={i}
          x={X(w.from)}
          y={Y((w.side === "top" ? 0 : W) - 0.05)}
          width={ln(w.to - w.from)}
          height={ln(0.1)}
          fill="#fff"
          stroke={LAGOON}
          strokeWidth={3}
        />
      ))}

      {/* Glass wall. */}
      {plan.glass && plan.glass.side !== "end" && (
        <g>
          <rect
            x={X(plan.glass.from ?? 0)}
            y={Y((plan.glass.side === "top" ? 0 : W) - 0.07)}
            width={ln((plan.glass.to ?? L) - (plan.glass.from ?? 0))}
            height={ln(0.14)}
            fill={GLASS}
            stroke={LAGOON}
            strokeWidth={3}
          />
          <text
            x={X(((plan.glass.from ?? 0) + (plan.glass.to ?? L)) / 2)}
            y={Y(plan.glass.side === "bottom" ? W + 0.42 : -0.32)}
            textAnchor="middle"
            fontSize={22}
            fontWeight={600}
            fill={LAGOON}
          >
            Glass wall
          </text>
        </g>
      )}
      {plan.glass?.side === "end" && (
        <g>
          <rect x={X(-0.07)} y={Y(0.05)} width={ln(0.14)} height={ln(W - 0.1)} fill={GLASS} stroke={LAGOON} strokeWidth={3} />
          <text x={X(-0.2)} y={Y(W / 2)} textAnchor="middle" fontSize={20} fontWeight={600} fill={LAGOON} transform={`rotate(-90 ${X(-0.2)} ${Y(W / 2)})`}>
            Glass end wall
          </text>
        </g>
      )}
      {plan.porthole && (
        <g>
          <circle cx={X(0)} cy={Y(W / 2)} r={ln(0.24)} fill={GLASS} stroke={LAGOON} strokeWidth={4} />
          <text x={X(-0.38)} y={Y(W / 2)} textAnchor="middle" fontSize={20} fontWeight={600} fill={LAGOON} transform={`rotate(-90 ${X(-0.38)} ${Y(W / 2)})`}>
            Round window
          </text>
        </g>
      )}

      {/* Door: a gap in the wall and its swing. */}
      <line x1={X(doorFrom)} y1={Y(doorWallY)} x2={X(doorTo)} y2={Y(doorWallY)} stroke={SHELL} strokeWidth={12} />
      <path
        d={
          plan.door.side === "bottom"
            ? `M ${X(doorFrom)} ${Y(W)} L ${X(doorFrom)} ${Y(W - 0.8)} A ${ln(0.8)} ${ln(0.8)} 0 0 1 ${X(doorTo)} ${Y(W)}`
            : `M ${X(doorFrom)} ${Y(0)} L ${X(doorFrom)} ${Y(0.8)} A ${ln(0.8)} ${ln(0.8)} 0 0 0 ${X(doorTo)} ${Y(0)}`
        }
        fill="none"
        stroke={SLATE}
        strokeWidth={2}
        strokeDasharray="6 5"
      />

      {/* Dimensions: length on top, width on the left. */}
      <g stroke={LAGOON} strokeWidth={2}>
        <line x1={X(0)} y1={Y(-0.55)} x2={X(L)} y2={Y(-0.55)} />
        <line x1={X(0)} y1={Y(-0.68)} x2={X(0)} y2={Y(-0.42)} />
        <line x1={X(L)} y1={Y(-0.68)} x2={X(L)} y2={Y(-0.42)} />
        <line x1={X(-0.72)} y1={Y(0)} x2={X(-0.72)} y2={Y(W)} />
        <line x1={X(-0.85)} y1={Y(0)} x2={X(-0.59)} y2={Y(0)} />
        <line x1={X(-0.85)} y1={Y(W)} x2={X(-0.59)} y2={Y(W)} />
      </g>
      <text x={X(L / 2)} y={Y(-0.63)} textAnchor="middle" fontSize={26} fontWeight={700} fill={INK}>
        {L.toFixed(1)} m
      </text>
      <text x={X(-0.8)} y={Y(W / 2)} textAnchor="middle" fontSize={26} fontWeight={700} fill={INK} transform={`rotate(-90 ${X(-0.8)} ${Y(W / 2)})`}>
        {Number(W.toFixed(2))} m
      </text>

      {/* Wheel note and scale bar. */}
      <text x={X(0)} y={Y(W + 1.38)} fontSize={20} fill={SLATE}>
        Dashed: {plan.axles.length} axles and wheels under the floor
      </text>
      <g>
        <rect x={X(L + 0.2)} y={Y(W + 1.1)} width={ln(0.5)} height={12} fill={INK} />
        <rect x={X(L + 0.7)} y={Y(W + 1.1)} width={ln(0.5)} height={12} fill="#fff" stroke={INK} strokeWidth={2} />
        <text x={X(L + 1.28)} y={Y(W + 1.1) + 11} fontSize={22} fontWeight={600} fill={INK}>
          1 m
        </text>
      </g>
    </svg>
  );
}
