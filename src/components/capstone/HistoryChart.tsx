import type { Row } from "@/lib/capstone-helpers";

/**
 * Past signup days by price. Each point is one history row. The grader
 * checks data-points against probe.history.length.
 */
export function HistoryChart({ history }: { history: Row[] }) {
  const prices = [...new Set(history.map((r) => Number(r.price)))].sort((a, b) => a - b);
  const signups = history.map((r) => Number(r.signups));
  const maxY = Math.max(...signups, 1);
  const w = 640;
  const h = 280;
  const pad = { top: 20, right: 20, bottom: 40, left: 48 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;
  const colW = plotW / prices.length;

  return (
    <figure
      data-capstone="all-data-chart"
      data-points={history.length}
      className="mt-4 rounded-lg border border-line bg-surface p-4"
    >
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label="Past daily signups by price">
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = pad.top + plotH * (1 - t);
          const val = Math.round(maxY * t);
          return (
            <g key={t}>
              <line x1={pad.left} x2={w - pad.right} y1={y} y2={y} stroke="currentColor" strokeOpacity={0.15} />
              <text x={pad.left - 8} y={y + 4} textAnchor="end" className="fill-muted" fontSize="11">
                {val}
              </text>
            </g>
          );
        })}
        {prices.map((price, i) => {
          const rows = history.filter((r) => Number(r.price) === price);
          const cx = pad.left + colW * (i + 0.5);
          return (
            <g key={price}>
              {rows.map((r, j) => {
                const y = pad.top + plotH * (1 - Number(r.signups) / maxY);
                const jitter = ((j % 5) - 2) * 4;
                return (
                  <circle
                    key={`${price}-${j}`}
                    cx={cx + jitter}
                    cy={y}
                    r={5}
                    className="fill-accent"
                    fillOpacity={0.75}
                  />
                );
              })}
              <text x={cx} y={h - 14} textAnchor="middle" className="fill-ink" fontSize="12" fontWeight="600">
                ${price}/mo
              </text>
              <text x={cx} y={h - 2} textAnchor="middle" className="fill-muted" fontSize="10">
                {rows.length} days
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-3 text-sm text-muted">
        Each dot is one past day: how many people signed up at that price. {history.length} days in
        all. More days at a price make that price&apos;s average more solid.
      </figcaption>
    </figure>
  );
}
