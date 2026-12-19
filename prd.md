# Campaign Profit Lab | Product requirements

[Live application](https://campaign-profit-lab.vercel.app) · [Decision memo](MEMO.md)

## Decision and audience

A retail growth lead is deciding whether to send another promotional email, which version to send, and whether tighter targeting is worth the complexity. They need to distinguish sales caused by the campaign from sales that would have happened without it. A growth lead should be able to explain the decision in plain English. Analysts can check the customer counts, assumptions and uncertainty behind it.

**Real data:** The 2008 [Hillstrom MineThatData challenge](https://blog.minethatdata.com/2008/03/minethatdata-e-mail-analytics-and-data.html?m=0) describes 64,000 past customers randomized to a men’s-merchandise email, a women’s-merchandise email, or no email. Outcomes cover the following two weeks. The labels describe the merchandise featured, not recipient gender.

## Core flow

1. **Decision:** Show Send, Test again, or Hold for the selected email and current assumptions. Say why in one plain sentence. Default assumptions must be conspicuously labeled illustrative.
2. **Effect:** Compare both emails with the same randomized no-email baseline. Show extra buyers and extra spend per 10,000 assigned customers, with an uncertainty range. Show visits, purchase rate, and spend per assigned customer as supporting metrics.
3. **Economics:** Adjust contribution margin and all-in incremental contact cost. Show estimated change in contribution, break-even contact cost, and conditions under which the recommendation flips. Keep measured outcomes visually distinct from modeled profit.
4. **Targeting:** Compare a simple targeting rule with no send and the best blanket policy on held-out data. Show the rule and sample sizes. If evidence is weak, recommend another test; do not declare a winner from exploratory slices.

## Scope

The static site serves only aggregate data. The campaign comparison, calculator, targeting check and methods panel run in the browser without a login or backend. The two-week experiment measures customer spend. It cannot establish realized profit, acquisition cost, lifetime value or long-term retention. Applying the result to a current audience requires a fresh test.

## Acceptance

- A nontechnical user can explain in 30 seconds how the no-email group changes the story and what would reverse the recommendation (usability target).
- At a zero-margin, positive-cost setting, no campaign recommends Send. At the point-estimate break-even cost, the recommendation reflects uncertainty rather than pretending the estimate is exact.
- The in-app result matches the analyst export for the same assumptions. A reader can trace each observed metric to the arm and denominator. No missing data silently becomes zero.
