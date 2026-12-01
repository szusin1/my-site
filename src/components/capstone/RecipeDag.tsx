import type { CapstoneProbe } from "@/lib/capstone-helpers";

/**
 * The recipe as a simple left-to-right picture: average → daily signups →
 * profit, once per price option. data-nodes must match dag.nodes.length.
 */
export function RecipeDag({ probe }: { probe: CapstoneProbe }) {
  const nodes = probe.dag.nodes;
  const w = 720;
  const h = 220;
  const cols = ["once", "daily", "result"] as const;
  const byRepeat = Object.fromEntries(cols.map((r) => [r, nodes.filter((n) => n.repeat === r)])) as Record<
    (typeof cols)[number],
    typeof nodes
  >;

  const positions = new Map<string, { x: number; y: number }>();
  cols.forEach((repeat, col) => {
    const group = byRepeat[repeat];
    group.forEach((n, row) => {
      positions.set(n.id, {
        x: 90 + col * 240,
        y: 50 + row * (140 / Math.max(group.length, 1)),
      });
    });
  });

  return (
    <figure
      data-capstone="dag"
      data-nodes={nodes.length}
      className="mt-4 rounded-lg border border-line bg-surface p-4"
    >
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label="Recipe for next month's profit">
        {probe.dag.edges.map(([from, to]) => {
          const a = positions.get(from);
          const b = positions.get(to);
          if (!a || !b) return null;
          return (
            <line
              key={`${from}-${to}`}
              x1={a.x + 70}
              y1={a.y}
              x2={b.x - 70}
              y2={b.y}
              stroke="currentColor"
              strokeOpacity={0.35}
              markerEnd="url(#arrow)"
            />
          );
        })}
        <defs>
          <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" className="fill-muted" />
          </marker>
        </defs>
        {nodes.map((n) => {
          const p = positions.get(n.id);
          if (!p) return null;
          return (
            <g key={n.id}>
              <rect
                x={p.x - 70}
                y={p.y - 22}
                width="140"
                height="44"
                rx="8"
                className="fill-paper stroke-line"
                strokeWidth="1"
              />
              <text x={p.x} y={p.y - 2} textAnchor="middle" className="fill-ink" fontSize="11" fontWeight="600">
                {n.id}
              </text>
              <text x={p.x} y={p.y + 14} textAnchor="middle" className="fill-muted" fontSize="10">
                {n.repeat}
              </text>
            </g>
          );
        })}
      </svg>
      <ul className="mt-3 space-y-1 text-sm text-muted">
        {nodes.map((n) => (
          <li key={n.id}>
            <span className="font-medium text-ink">{n.id}:</span> {n.plain}
          </li>
        ))}
      </ul>
    </figure>
  );
}
