# Campaign Profit Lab

**Did the email create sales, or just take credit for sales that would have happened anyway?**

[Open the live app](https://campaign-profit-lab.vercel.app) · [Read the decision memo](MEMO.md) · [Inspect the aggregate data](src/trial.v1.json)

The men’s merchandise email added an estimated **68 buyers and $7,698 in sales per 10,000 customers** compared with no email. At an illustrative 40% margin and $0.05 per contact, that translates to $2,579 in modeled contribution. Restricting the offer to recent buyers underperformed sending it to everyone on the holdout.

This repository imports the completed project in topical commits. The original planning documents below describe the intended scope. See the memo and analysis for the results.

| Document | Start here for |
|---|---|
| [prd.md](prd.md) | Business decision, users, user flow, scope |
| [requirements.md](requirements.md) | Data contract, metrics, uncertainty, analysis and tests |
| [expectations.md](expectations.md) | Build order, executive memo and release gates |
| [design.md](design.md) | Dashboard composition, interaction, and copy |

## Rebuild

Use Python 3.12, uv and Node 26. Fetch once from the [original release](https://blog.minethatdata.com/2008/03/minethatdata-e-mail-analytics-and-data.html?m=0). The publisher linked plain HTTP. The pipeline verifies exact bytes against the initial retrieval before parsing. Keep the private cache outside public and dist.

```sh
mkdir -p .local
curl -fLsS "$(cat source.url)" -o .local/raw.csv
uv venv --python 3.12
uv pip install -r requirements.txt
npm ci
npx playwright install chromium
```

With dependencies and the CSV cached, rebuild offline with `.venv/bin/python analysis.py && npm run build`. The pipeline produces src/trial.v1.json for the bundle and public/arms.v1.csv. Run `.venv/bin/python -m unittest && npm test && npm run lint && npm run typecheck`. Start `npm run preview` and pass the printed URL to `node tests/browser.mjs http://localhost:4173` in another terminal. Deploy dist only.

## Audit

Retrieved 2026-12-16, release 2008.03.20, SHA-256 `0e5893329d8b93cefecc571777672028290ab69865718020c78c7284f291aece`. All 64,000 rows present. No missing fields, invalid outcome flags, negative or nonfinite spend, purchases without visits, spend/purchase disagreements or recency values outside 1–12 months. No exclusions. No identifier to establish duplicates. Python CSV/Decimal and DuckDB independently agree on assignment, visitors, buyers and cents by arm. Counts are within 54 of equal thirds. Unrounded purchase differences reproduce the [publisher’s rounded figures](https://blog.minethatdata.com/2026/11/an-entire-bs-in-statistics-rendered.html).

| Arm | Assigned | Visited | Bought | Spend USD |
|---|---:|---:|---:|---:|
| None | 21,306 | 2,262 | 122 | 13,908.33 |
| Men’s | 21,307 | 3,894 | 267 | 30,311.69 |
| Women’s | 21,387 | 3,238 | 189 | 23,038.11 |

Use Methods for formulas and inference. Holdout estimates condition on fixed arm sizes. For each arm, average matching spend with zero weight on mismatches, then sum those means. This equals weighting each match by split size / arm count before averaging over everyone. The two score components in the aggregate covariance are spend and planned contact share. For policy differences, subtract scores within person before computing covariance. Apply weights (margin fraction, negative cost) to the estimate and covariance for each scenario. Holdout independence applies to policy selection. The full experiment comparison uses all assignments, including the holdout.
