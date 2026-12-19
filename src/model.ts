import data from "./trial.v1.json" with { type: "json" };
export const { arms, target, defaults, direct } = data;
export const names = ["No email", "Men’s email", "Women’s email"];
export const scale = 10000;
export const money = (x: number, d = 0) =>
  x.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  });
export const num = (x: number) => Math.round(x).toLocaleString("en-US");
export const signed = (x: number, format: (v: number) => string) =>
  Math.abs(x) < 0.5 ? format(0) : (x > 0 ? "+" : "") + format(x);
export type Scenario = { margin: number; cost: number };
export function valid({ margin, cost }: Scenario) {
  return (
    Number.isFinite(margin) &&
    margin >= 0 &&
    margin <= 100 &&
    Number.isFinite(cost) &&
    cost >= 0
  );
}
export function model(spend: number[] | undefined, s: Scenario) {
  if (
    !valid(s) ||
    !spend ||
    spend.length !== 3 ||
    !spend.every(Number.isFinite)
  )
    return null;
  const [even, low, high] = spend.map((x) => x * (s.margin / 100));
  const action = low > s.cost ? "Send" : high <= s.cost ? "Hold" : "Test again";
  const net = [even, low, high].map((x) => (x - s.cost) * scale);
  return net.every(Number.isFinite) ? { even, low, high, action, net } : null;
}
export function policy(r: typeof target.all, s: Scenario) {
  const m = s.margin / 100,
    c = s.cost,
    v = r.cov;
  const point = m * r.spend - c * r.share;
  const half =
    1.96 *
    Math.sqrt(
      Math.max(0, m * m * v[0][0] + c * c * v[1][1] - 2 * m * c * v[0][1]),
    );
  return [point, point - half, point + half].map((x) => x * scale);
}
export function csv(i: number, s: Scenario) {
  const a = arms[i],
    lift = a.lift!,
    result = model(lift.spend, s)!;
  const rows: (string | number)[][] = [
    [
      "dataset",
      "selected",
      "margin_pct",
      "contact_cost_usd",
      "decision",
      "break_even_usd",
      "sha256",
    ],
    [
      data.version,
      names[i],
      s.margin,
      s.cost,
      result.action,
      result.even > 0 ? result.even : "none",
      data.sha256,
    ],
    [],
    [
      "arm",
      "assigned",
      "visitors",
      "buyers",
      "total_usd",
      "visit_rate",
      "purchase_rate",
      "usd_per_assignment",
      "sales_per_10000",
    ],
    ...arms.map((r, j) => [
      names[j],
      r.n,
      r.visitors,
      r.buyers,
      r.sales,
      r.visitRate,
      r.purchaseRate,
      r.mean * scale,
    ]),
    [],
    ["comparison", "metric", "estimate", "low95", "high95"],
  ];
  for (const [label, e] of [
    [names[1], arms[1].lift!],
    [names[2], arms[2].lift!],
    ["Men minus women", direct],
  ] as const) {
    const vs = label.includes("minus") ? label : label + " vs no email";
    rows.push(
      [vs, "purchase lift pp", ...e.buyers.map((x) => x * 100)],
      [vs, "buyers per 10000", ...e.buyers.map((x) => x * scale)],
      [vs, "sales USD per 10000", ...e.spend.map((x) => x * scale)],
    );
  }
  rows.push(
    [
      names[i] + " vs no email",
      "modeled contribution USD per 10000",
      ...result.net,
    ],
    [],
    ["target", "months", "blanket", "holdout_n", "target_share"],
    [
      names[target.rule[0]],
      target.rule[1],
      names[target.blanket],
      holdout,
      target.targeted.share,
    ],
    ["policy", "metric", "estimate", "low95", "high95"],
  );
  for (const [label, r] of policies)
    rows.push([label, "modeled USD per 10000 eligible", ...policy(r, s)]);
  return rows.map((row) => row.join(",")).join("\r\n");
}
export const holdout = target.counts.reduce((n, r) => n + r[0], 0);
export const policies = [
  ["Targeted vs no email", target.targeted],
  ["Everyone vs no email", target.all],
  ["Targeted vs everyone", target.paired],
] as const;
