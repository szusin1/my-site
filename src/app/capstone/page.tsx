import { ComingSoon } from "@/components/ComingSoon";
import { HistoryChart } from "@/components/capstone/HistoryChart";
import { OutcomeChart } from "@/components/capstone/OutcomeChart";
import { RecipeDag } from "@/components/capstone/RecipeDag";
import { loadLatest } from "@/lib/capstone-store";
import { simulateAll } from "@/lib/capstone-simulate";

export const metadata = { title: "Capstone — Pricing Decision" };

// Freshness contract: re-render on every request so the grader never sees
// a cached copy from before your API answered.
export const dynamic = "force-dynamic";

function money(n: number): string {
  return Math.round(n).toLocaleString("en-US");
}

function chanceWords(p: number): string {
  const per100 = Math.round(p * 100);
  if (per100 <= 0) return "less than 1 month in 100";
  if (per100 === 1) return "1 month in 100";
  return `${per100} months in 100`;
}

export default async function CapstonePage() {
  const latest = await loadLatest();

  if (!latest) {
    return (
      <ComingSoon
        lane={5}
        title="Capstone: Live Decision Service"
        description="A full advocacy report on a decision domain I choose (staffing, inventory, pricing, or channels). Built after Lane 5."
      />
    );
  }

  const { probe, answer } = latest;
  // Same seeded runs the decide route used, so the report's numbers match.
  const results = simulateAll(probe);
  if (!results) {
    return (
      <ComingSoon
        lane={5}
        title="Capstone: Live Decision Service"
        description="simulateRun() is not written yet, so this report has nothing to show."
      />
    );
  }

  const chosen = probe.candidates.find((c) => c.id === answer.action) ?? probe.candidates[0];
  const other = probe.candidates.find((c) => c.id !== answer.action) ?? probe.candidates[1];
  const chosenOut = answer.outcomes[chosen.id];
  const otherOut = answer.outcomes[other.id];
  const beatPct = Math.round(answer.chanceActionBeatsOther * 100);
  const shortIn100 = Math.round(chosenOut.chanceShort * 100);
  const reader = String(probe.scenario.params.reader);
  const unitCost = Number(probe.scenario.params.unitCost);
  const periodName = String(probe.scenario.params.periodName);

  return (
    <main className="mx-auto max-w-3xl px-6 py-14">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">
        Lane 5 · report for {reader}
      </p>
      <h1 className="mt-3 text-4xl font-bold">
        Charge {chosen.label}: it clears the profit floor more reliably
      </h1>
      <p className="mt-4 max-w-prose text-muted">
        This page walks through next {periodName}&apos;s pricing choice the same way the live
        service does: 10,000 possible months, both prices side by side, then the option that
        stays inside the product team&apos;s risk limit.
      </p>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">The decision</h2>
        <p className="mt-2 max-w-prose text-muted">{probe.scenario.narrative}</p>
        <p className="mt-3 max-w-prose text-muted">{probe.limit.plain}</p>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">The recommendation</h2>
        <p data-capstone="recommendation" className="mt-3 max-w-prose text-lg">
          Charge {chosen.label}. Among prices that miss the ${money(probe.limit.atLeast)} floor no
          more often than {reader} will accept, this one has the stronger typical month.
        </p>
        <ul className="mt-4 space-y-2 text-lg">
          <li>
            Choice id:{" "}
            <strong data-capstone="action" className="text-accent">
              {answer.action}
            </strong>
          </li>
          <li>
            Typical profit next {periodName}: $
            <strong data-capstone="typical-result" className="text-accent">
              {money(chosenOut.typical)}
            </strong>
          </li>
          <li>
            Chance of falling short:{" "}
            <strong data-capstone="chance-short" className="text-accent">
              {shortIn100} in 100
            </strong>
          </li>
        </ul>
        <p className="mt-3 max-w-prose text-muted">
          {chosen.label} typically lands near ${money(chosenOut.typical)} (likely range $
          {money(chosenOut.low)} to ${money(chosenOut.high)}). {other.label} typically lands near $
          {money(otherOut.typical)}, but it falls short {chanceWords(otherOut.chanceShort)} — above
          the 1-in-10 limit. In the same simulated month, {chosen.label} beats {other.label} about{" "}
          {beatPct} times in 100.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">What past days looked like</h2>
        <p className="mt-2 max-w-prose text-muted">
          Each signup earns the price minus ${unitCost} in serving cost. The chart below is the
          history the recipe rests on.
        </p>
        <HistoryChart history={probe.history} />
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">What next {periodName} looks like under each price</h2>
        <p className="mt-2 max-w-prose text-muted">
          We replay the recipe 10,000 times. Each run is one possible {periodName}. The picture
          compares both options against the ${money(probe.limit.atLeast)} floor.
        </p>
        <OutcomeChart probe={probe} answer={answer} />
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">The recipe</h2>
        <p className="mt-2 max-w-prose text-muted">
          Uncertain averages are drawn once. Daily signups swing around those averages. Profit is
          the month&apos;s signups times the margin at that price.
        </p>
        <RecipeDag probe={probe} />
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">How sure can you be?</h2>
        <p data-capstone="uncertainty" className="mt-3 max-w-prose text-muted">
          The averages rest on a limited past: fewer days at a price leave a wider swing in that
          price&apos;s average. Even so, across 10,000 possible months, {chosen.label} stays above
          the floor in about {100 - shortIn100} months out of 100, which is inside the risk the
          product team said it can live with.
        </p>
      </section>
    </main>
  );
}
