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
