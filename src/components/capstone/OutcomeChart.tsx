import type { CapstoneAnswer, CapstoneProbe } from "@/lib/capstone-helpers";

/**
 * One row per price option: thin bar = likely range (low to high), tick =
 * typical result, dashed line = the reader's profit floor.
 */
export function OutcomeChart({
  probe,
  answer,
}: {
  probe: CapstoneProbe;
  answer: CapstoneAnswer;
}) {
  const floor = probe.limit.atLeast;
  const values = [floor, ...probe.candidates.flatMap((c) => [answer.outcomes[c.id].low, answer.outcomes[c.id].high])];
  const lo = Math.min(...values) * 0.95;
  const hi = Math.max(...values) * 1.05;
  const w = 640;
  const padL = 160;
  const padR = 24;
  const plotW = w - padL - padR;
  const x = (v: number) => padL + ((v - lo) / (hi - lo || 1)) * plotW;
  const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;
  const rowH = 70;
  const h = 24 + probe.candidates.length * rowH;

  return (
    <figure
      data-capstone="outcome-chart"
      className="mt-4 rounded-lg border border-line bg-surface p-4"
    >
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label="Simulated profit for each price">
        {probe.candidates.map((c, i) => {
          const o = answer.outcomes[c.id];
          const best = c.id === answer.action;
          const y = 28 + i * rowH;
          const left = x(o.low);
          const right = x(o.high);
          const mid = x(o.typical);
          const floorX = x(floor);
          return (
            <g key={c.id}>
              <text x="0" y={y + 4} className="fill-ink" fontSize="13" fontWeight={best ? 700 : 500}>
                {c.label}
                {best ? " ★" : ""}
              </text>
              <rect
                x={left}
                y={y}
                width={Math.max(2, right - left)}
                height="14"
                rx="3"
                className="fill-accent"
                opacity={best ? 0.85 : 0.4}
              />
              <rect x={mid - 2} y={y - 3} width="4" height="20" className="fill-ink" />
              <line
                x1={floorX}
                x2={floorX}
                y1={y - 6}
                y2={y + 20}
                stroke="currentColor"
                strokeDasharray="4 3"
                opacity={0.5}
              />
              <text x={padL} y={y + 36} className="fill-muted" fontSize="11">
                typical {money(o.typical)} · likely {money(o.low)} to {money(o.high)}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="mt-1 flex justify-between text-xs tabular-nums text-muted">
        <span>{money(lo)}</span>
        <span>dashed line: need at least {money(floor)}</span>
        <span>{money(hi)}</span>
      </div>
      <figcaption className="mt-3 text-sm text-muted">
        Each bar covers the likely range of next month&apos;s profit across 10,000 possible months.
        The dark tick is the typical month. The dashed line is the product team&apos;s floor.
      </figcaption>
    </figure>
  );
}
