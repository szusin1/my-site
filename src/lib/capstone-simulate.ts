import { RUNS, draw, seededRandom, type CapstoneProbe } from "@/lib/capstone-helpers";

/**
 * Challenge 5: the simulation behind your decision service and your report.
 * Step 4 of the build guide ("Build Your Capstone", end of Lane 5 in the
 * course book) explains every line. Everything here is complete EXCEPT
 * simulateRun(), which is yours to write for the domain you chose.
 */

// TODO(yours): Step 4b of the build guide. Run the problem's recipe
// (probe.dag) once and return both options' results for that run, keyed by
// option id, for example { "shop-1": 4210, "shop-2": 4388 }.
//   - Draw every "once" node one time.
//   - Draw every "daily" or "weekly" node once per day or week of the period
//     (probe.scenario.params.periodLength), using the "once" value it is
//     centered on.
//   - Work out each "result" node as its `compute` text says.
// draw(probe, rand, id, center) does one draw for you.
export function simulateRun(probe: CapstoneProbe, rand: () => number): Record<string, number> | null {
  const days = Number(probe.scenario.params.periodLength);
  const unitCost = Number(probe.scenario.params.unitCost);

  // Prices from the two option ids (e.g. price-15 → 15). Practice problems
  // use different prices than yours; the recipe shape stays the same.
  const prices = probe.candidates.map((c) => Number(c.id.replace(/^price-/, "")));

  // Each price's average daily signups: drawn once per month.
  const avgs: Record<number, number> = {};
  for (const price of prices) {
    avgs[price] = draw(probe, rand, `avg-signups-${price}`);
  }

  // Every day of the month: signups vary around that average.
  const sums: Record<number, number> = Object.fromEntries(prices.map((p) => [p, 0]));
  for (let d = 0; d < days; d++) {
    for (const price of prices) {
      sums[price] += draw(probe, rand, `signups-${price}`, avgs[price]);
    }
  }

  // Profit = (price − unitCost) × month's signups.
  const out: Record<string, number> = {};
  for (const price of prices) {
    out[`price-${price}`] = (price - unitCost) * sums[price];
  }
  return out;
}

/**
 * Runs the recipe RUNS times and returns every option's list of results.
 * Seeded with the probe id, so the same problem always gives the same lists
 * (your report and your decide route see identical numbers).
 * Returns null until simulateRun() is written.
 */
export function simulateAll(probe: CapstoneProbe): Record<string, number[]> | null {
  const rand = seededRandom(probe.probeId);
  const results: Record<string, number[]> = {};
  for (const c of probe.candidates) results[c.id] = [];
  for (let i = 0; i < RUNS; i++) {
    const run = simulateRun(probe, rand);
    if (run === null) return null;
    for (const c of probe.candidates) {
      const v = run[c.id];
      if (typeof v !== "number" || !Number.isFinite(v)) {
        throw new Error(`simulateRun() gave no number for ${c.id} (Step 4b of the build guide)`);
      }
      results[c.id].push(v);
    }
  }
  return results;
}