import { useState } from "react";
import data from "./trial.v1.json";
import {
  arms,
  defaults,
  target,
  policy,
  policies,
  holdout,
  names,
  scale,
  direct,
  model,
  csv,
  money,
  num,
  valid,
  type Scenario,
} from "./model";
export function Methods() {
  return (
    <article>
      <h2>Methods & source</h2>
      <h3>Experiment audit</h3>
      <p>
        Kevin Hillstrom’s{" "}
        <a href="https://blog.minethatdata.com/2008/03/minethatdata-e-mail-analytics-and-data.html?m=0">
          2008 MineThatData experiment
        </a>{" "}
        randomized 64,000 past customers. Email names describe merchandise, not
        recipient gender. Outcomes span two weeks. The{" "}
        <a href={data.source}>publisher’s CSV</a> was retrieved {data.retrieved}{" "}
        via HTTP. Version {data.version}.
      </p>
      <p>
        SHA-256 <code>{data.sha256}</code>
      </p>
      <p>
        All 12 fields complete. Three expected arms, binary outcomes,
        nonnegative spend, no purchases without visits or mismatches between
        purchase and positive spend. No exclusions. Without IDs we retain
        lookalike records. Independent CSV and DuckDB totals agree.{" "}
        <a href="/arms.v1.csv">Download arm totals</a>.
      </p>
      <h3>Measuring the effect</h3>
      <p>
        Divide visits, purchases and spend by all assignments in each arm,
        including nonbuyers. Median spend is zero throughout. Subtract no email
        from each email, then multiply by 10,000 for extra buyers and sales.
        Purchase lift in percentage points uses 100 instead. The comparisons
        share a control, so don’t add them.
      </p>
      <p>
        Each 95% interval covers a single comparison without adjustment for
        multiple tests. We used 10,000 bootstrap draws within arms including
        zeros (seed 2008, percentile bounds) for spend and Newcombe’s Wilson
        score method for purchase differences.
      </p>
      <h3>Scenario rules</h3>
      <p>
        Multiply extra sales per assignment and each interval endpoint by the
        margin after product and fulfillment costs. Subtract all incremental
        cost per planned contact. The point estimate before contact cost gives
        the break-even price. Send if the lower bound exceeds zero, hold if the
        upper bound is at or below zero, otherwise test again.
      </p>
      <p>
        Costs were unavailable. This historical scenario assumes a comparable
        list and fixed economics. Intervals exclude uncertainty in costs, future
        demand and longer-term effects.
      </p>
      <h3>Targeting design</h3>
      <p>
        Split once within arms (seed 42). On {num(64000 - holdout)} selection
        records we compared each offer at 3, 6 and 9 months since last purchase,
        sending nothing outside the cutoff. We required {target.minimum} per arm
        on each side in both splits. We independently chose the best rule and
        blanket send by estimated contribution at {defaults.margin}% and{" "}
        {money(defaults.cost, 2)}. Changing inputs reprices these fixed
        policies.
      </p>
      <p>
        On each split, matching assignments contribute spend weighted by inverse
        arm probability (split size divided by arm size), averaged over the
        whole split. Charge cost on the planned audience share. We difference
        customer scores before estimating variance within each arm, summing arm
        mean variances for paired normal 95% intervals. This keeps shared
        observations paired.
      </p>
      <p>
        Rebuild with <code>.venv/bin/python analysis.py</code> after fetching
        the pinned CSV.
      </p>
    </article>
  );
}
function Experiment() {
  return (
    <article>
      <h2>Two-week experiment</h2>
      <p>
        The 64,000 past customers were randomly split into three groups. Men’s
        and women’s refer to the products featured in each email. Everyone
        counts, including people who spent nothing.
      </p>
      <div className="scroll" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th>Outcome</th>
              {names.map((n) => (
                <th key={n}>{n}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              "Assigned",
              "Visitors",
              "Visit rate",
              "Buyers",
              "Purchase rate",
              "Customer spend",
              "Spend per assigned customer",
              "Sales per 10,000",
              "Purchase lift vs no email",
              "Extra buyers per 10,000",
              "Extra sales per 10,000",
            ].map((title, i) => (
              <tr key={title}>
                <th>{title}</th>
                {arms.map((a) => (
                  <td key={a.segment}>
                    {[
                      num(a.n),
                      num(a.visitors),
                      (a.visitRate * 100).toFixed(3) + "%",
                      num(a.buyers),
                      (a.purchaseRate * 100).toFixed(3) + "%",
                      money(a.sales, 2),
                      money(a.mean, 5),
                      money(a.mean * scale),
                      a.lift && (a.lift.buyers[0] * 100).toFixed(3) + " pp",
                      a.lift && num(a.lift.buyers[0] * scale),
                      a.lift && money(a.lift.spend[0] * scale),
                    ][i] ?? "Baseline"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        In a direct comparison, the men’s email generated an estimated{" "}
        {money(direct.spend[0] * scale)} more in sales per 10,000 than the
        women’s email (95% interval {money(direct.spend[1] * scale)} to{" "}
        {money(direct.spend[2] * scale)}). Both comparisons against no email
        share the same baseline.
      </p>
    </article>
  );
}
function Target({ s }: { s: Scenario }) {
  const [, lo, hi] = policy(target.paired, s);
  return (
    <article>
      <h2>
        {!valid(s)
          ? "Insufficient evidence"
          : hi < 0
            ? "Sending to everyone beat targeting recent buyers."
            : lo <= 0
              ? "We couldn’t confirm a better audience."
              : policy(target.targeted, s)[1] > 0
                ? "Targeting performed better than both alternatives."
                : "Targeting beat sending to everyone but may not cover costs."}
      </h2>
      <p>
        Using half the data, we chose the {names[target.rule[0]].toLowerCase()}{" "}
        for customers who bought within {target.rule[1]} months (
        {(target.targeted.share * 100).toFixed(1)}% of the test group), versus
        the {names[target.blanket].toLowerCase()} for everyone. Both were
        evaluated on the other {num(holdout)} customers, who played no part in
        choosing the offers.
      </p>
      {valid(s) && (
        <>
          <h3>Modeled contribution per 10,000 eligible customers</h3>
          <table>
            <thead>
              <tr>
                <th>Comparison</th>
                <th>Estimate</th>
                <th>95% interval</th>
              </tr>
            </thead>
            <tbody>
              {policies.map(([label, r]) => {
                const [point, l, h] = policy(r, s);
                return (
                  <tr key={label}>
                    <th>{label}</th>
                    <td>{money(point)}</td>
                    <td>
                      {money(l)} to {money(h)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </>
      )}
      <p>
        Holdout counts (recent / total) ·{" "}
        {target.counts
          .map(([n, k], j) => names[j] + " " + num(k) + " / " + num(n))
          .join(" · ")}
        . The targeted policy matched{" "}
        {num(target.targeted.matches.reduce((a, b) => a + b))} assignments. See
        Methods for weighting and paired intervals.
      </p>
    </article>
  );
}
export function Details({ index, s }: { index: number; s: Scenario }) {
  const [targeting, set] = useState(false);
  return (
    <>
      <div className="tabs">
        {["Experiment results", "Targeting check"].map((t, i) => (
          <button
            key={t}
            aria-pressed={targeting === !!i}
            onClick={() => set(!!i)}
          >
            {t}
          </button>
        ))}
        {model(arms[index].lift?.spend, s) && (
          <a
            download="campaign-v1.csv"
            href={
              "data:text/csv;charset=utf-8," + encodeURIComponent(csv(index, s))
            }
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6" />
            </svg>
            Download analysis
          </a>
        )}
      </div>
      {targeting ? <Target s={s} /> : <Experiment />}
    </>
  );
}
