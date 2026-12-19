# Campaign Profit Lab | What we expect

## Deliverables in order

1. **Reproducible experiment audit:** three arm sizes and denominators, source checksum, missingness, and a check of the public reference result (roughly 68 extra buyers per 10,000 for the men’s email, per the [publisher’s follow-up](https://blog.minethatdata.com/2026/11/an-entire-bs-in-statistics-rendered.html)). Recalculate rather than hard-code the figure.
2. **One-page decision memo:** what to do under one stated scenario, what was observed, what was assumed, the uncertainty range, and what would change the call. Include a specific follow-up test for weak or conflicting evidence.
3. **Interactive dashboard:** recommendation, baseline versus incremental sales, two editable economics inputs, and methods. Add targeting only if it can be evaluated without leakage; an inconclusive result is acceptable.
4. **Verified release:** static Vercel portfolio URL, documented offline rebuild steps, test results, and a 90-second walkthrough. Do not claim a live deployment, adoption, or savings before verification.

## Memo outline

- **Decision:** One sentence. Name the email, audience, and Send/Test/Hold action under named assumptions.
- **Evidence:** Observed incremental sales and buyers per 10,000, compared with no email, plus uncertainty.
- **Economics:** Margin and cost assumptions, what break-even means, and the range of modeled contribution. State that actual costs were not supplied.
- **Next move:** Give the next controlled test, cost data to obtain, or reason not to scale. Clarify that the finding is from a historical two-week test.

## Recruiter demo

Open on the decision. Explain the no-email baseline in one sentence. Change the cost until the recommendation moves, then show which piece of evidence or assumption caused the change. Open the targeting tab and show whether it improved the held-out result. End by showing the analysis command and the source.

**Success:** A nontechnical reviewer can describe what was incremental and what is only modeled. An analyst can reproduce the metric and challenge the assumptions. Neither needs to run a backend.
