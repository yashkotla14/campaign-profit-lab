# Campaign Profit Lab | Analysis and build requirements

## Data and quality

Fetch the CSV linked by the [original publisher](https://blog.minethatdata.com/2008/03/minethatdata-e-mail-analytics-and-data.html?m=0). If unavailable, use a traceable mirror, validate its schema and totals, and disclose it. Record URL, checksum, retrieval date and dataset version. Verify expected row count and three treatment labels; audit arm allocation, missingness, binary outcomes, nonnegative spend, and inconsistent records before estimating effects. Do not deduplicate lookalike rows without an identifier. Never commit raw customer rows to public app assets; honor redistribution terms.

**Grain:** one assigned customer per record, one arm, two-week observation. Use all assigned customers for intent-to-treat estimates. Spend is USD and includes observed zeros; never replace unknown spend or assignments with zero. Document exclusions if any and show denominators.

## Metric contract

| Metric | Definition |
|---|---|
| Visit rate / purchase rate | Customers who visited / purchased divided by all assigned in that arm |
| Spend per assigned customer | Total observed two-week spend divided by assigned customers, including nonbuyers |
| Absolute purchase lift | Email purchase rate minus no-email rate, in percentage points |
| Extra buyers / spend per 10,000 | 10,000 × email-minus-control difference in purchase probability / mean spend |
| Modeled incremental contribution per contact | Incremental spend per assigned customer × assumed contribution margin minus assumed incremental contact cost |
| Break-even contact cost | Incremental spend per assigned customer × assumed contribution margin; if nonpositive, no positive-cost break-even |

Call the spend outcome “customer spend” or “sales,” not observed profit. The margin assumption is the share after variable product/fulfillment costs and before campaign contact cost; avoid double counting. Contact cost is modeled per planned contact, not per click or purchase. Scaling assumes a future audience comparable to the experiment and constant per-contact economics. If both arms share the same control, do not add estimated gains or treat estimates as independent.

## Uncertainty and recommendation

Make spend lift the primary economic outcome; conversion and visits are explanatory. Compute 95% intervals: use a seeded arm-stratified bootstrap for mean spend differences (retain zeros), and an appropriate difference-of-proportions interval for conversion. Disclose method and intervals’ scope. If inferring across both primary comparisons, account for multiplicity or mark intervals as comparison-wise. Do not infer that one email beats the other merely because one is significant versus control; compute a direct contrast if making that claim.

For a selected arm and fixed scenario, transform the spend interval by the margin and contact cost. **Send (historical scenario)** if lower bound is strictly positive, **Hold** if upper bound is nonpositive, **Test again** if it crosses zero. Give “Insufficient evidence” rather than an action if required data are missing. These rules are proposed portfolio decision rules, not universal business policy.

## Targeting

Prespecify a few interpretable, pre-treatment segments (e.g., recency buckets or prior category purchases). Never target using post-campaign visits, purchases, or spending. Split once, seeded and stratified by assignment, into rule selection and untouched evaluation. Select a small rule and blanket comparator on the selection sample. On evaluation data, estimate policy value using the randomized assignment probabilities and only matching observed assignments with appropriate inverse-probability weighting. Compare targeted, blanket, and no-send policies on the same holdout, under the same scenario, with paired uncertainty. Set and disclose minimum per-arm segment counts; if thin or inconclusive, don’t claim targeting wins. Optional only after the primary analysis reconciles.

## Static implementation and tests

Python and DuckDB audit the source and write versioned JSON and CSV summaries. React, TypeScript and Vite deliver a static site on Vercel Hobby. The browser calculates scenarios locally using the shared formulas in [model.ts](src/model.ts) and the defaults from [analysis.py](analysis.py). The deployed files contain no credentials or individual customer records.

Test definitions on labeled synthetic fixtures, then reconcile real arm totals to the source. Test missing versus zero, 10,000 scaling, overlapping/shared control interpretation, scenario thresholds, empty segments, deterministic reruns, slider/number input parity, and matching CSV exports. Keep analysis-specific tests even if the UI library changes.
