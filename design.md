# Campaign Profit Lab | Visual and interaction design

## Direction

Make the page feel like a growth leader’s decision memo, not an admin template. Use warm white (#F8F7F3), ink (#172132), teal (#0F766E) for observed lift, slate (#53657A) for baseline, and amber (#A16207) for uncertainty. Use the words **Send**, **Test again**, and **Hold** alongside colors and icons. Use a clear sans serif, tabular numbers, and a compact hierarchy. One primary page, one focal chart. No decorative funnels, excessive KPI cards, neon gradients, or stock photos.

## Desktop layout

```text
CAMPAIGN PROFIT LAB             Historical randomized test · Methods
Did the campaign create sales?
[Men's merchandise email] [Women's merchandise email]
[TEST AGAIN]  One sentence explaining the recommendation

Baseline vs extra sales         | What has to be true to send?
Horizontal bars + range         | Margin [slider and number]
No email / Selected email      | Cost per contact [slider and number]
Extra buyers per 10,000        | Modeled contribution + break-even

[Experiment results] [Targeting check] [Download analysis]
```

Send / Test again / Hold shown in the wireframe is illustrative, not a preselected finding.

## Signature interactions

- Change the email and see observed outcomes, comparisons, and evidence update together.
- Change margin or cost and only the scenario outcomes update. Observed trial results must not move. Give editable keyboard inputs, reset, dollars/percent units, and inclusive validation.
- The main chart starts at zero for absolute sales bars. Show control baseline separately, show signed lift and a labeled interval, and handle negative lift without stacking it as an added gain. Offer equivalent table values and plain-English captions.
- At the break-even state say what changes next, not merely “0.” Make the range and assumptions visible beside it.
- Targeting can say “We couldn’t confirm a better audience.” Do not hide that behind a blank chart.

## Copy and accessibility

Use “Extra buyers per 10,000” instead of unexplained “incrementality,” and “Expected contribution under these assumptions” instead of “Profit generated.” On mobile, show decision, chart, assumptions, then supporting data. Avoid hover-only context, ensure visible focus, and check contrast and reduced motion. The page is ready when someone can answer “Why not send to everyone?” without opening the methods tab.
