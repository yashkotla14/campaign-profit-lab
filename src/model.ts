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
