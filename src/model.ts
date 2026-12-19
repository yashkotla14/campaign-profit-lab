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
