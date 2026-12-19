# Send the men’s merchandise email to the full past-customer list

At an illustrative 40% contribution margin and $0.05 per contact, I’d send the men’s offer to a comparable audience. Both emails clear the cost threshold. The men’s offer has the stronger sales evidence in this historical two-week experiment.

## How many sales did the email add?

Without email, 122 of 21,306 customers bought, spending $13,908.33. That’s $6,528 per 10,000 assignments we’d expect even without a campaign. Subtract that baseline before crediting either email.

| Offer | Buyers / assigned | Customer spend | Extra buyers per 10,000 | Extra sales per 10,000 |
|---|---:|---:|---:|---:|
| Men’s | 267 / 21,307 | $30,311.69 | 68 (50–86) | $7,698 ($4,877–$10,613) |
| Women’s | 189 / 21,387 | $23,038.11 | 31 (15–47) | $4,244 ($1,738–$6,831) |

The direct men’s minus women’s comparison gives $3,454 more sales per 10,000 ($371 to $6,533). All ranges are comparison-wise 95% intervals. The two lifts share a control and cannot be added. Raw CSV counts and cents reconcile exactly to DuckDB. The reference 68 is 68.05 rounded. No exclusions or deduplication. Merchandise labels describe the offer, regardless of recipient gender.

## What would change the call?

Actual costs were unavailable. At 40% after product and fulfillment costs, the men’s offer adds an estimated $2,579 in contribution per 10,000 after contact cost ($1,451 to $3,745). Average break-even is 30.79¢ per contact. At whole-cent costs, send through 19¢, test again at 20–42¢ and hold from 43¢. The women’s offer adds an estimated $1,198 ($195 to $2,232) at 5¢. These are scenarios, not realized profit.

Restricting the men’s offer to purchases in the last three months underperformed sending it to everyone on the 31,999-person holdout by about $2,025 per 10,000 eligible customers (paired 95% range about −$3,143 to −$907). Skip that restriction. Before applying a 2008 result today, confirm variable costs and randomize a fresh list between the men’s offer and no email. Measure two-week contribution per assignment and track opt-outs before expanding.

[Original release](https://blog.minethatdata.com/2008/03/minethatdata-e-mail-analytics-and-data.html?m=0) · [Reference](https://blog.minethatdata.com/2026/11/an-entire-bs-in-statistics-rendered.html) · [Audit and calculations](analysis.py)
