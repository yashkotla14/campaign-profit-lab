import { test } from "node:test";
import assert from "node:assert/strict";
import { model, policy, arms, target, defaults, csv } from "../src/model.ts";
test("strict thresholds, break-even and scaling on fixture", () => {
  const sales = [1, 0.5, 1.5];
  const run = (cost) => model(sales, { cost, margin: 50 });
  assert.deepEqual(run(0.2).net, [3000, (0.25 - 0.2) * 10000, 5500]);
  assert.equal(run(0.249).action, "Send");
  for (const c of [0.25, 0.5, 0.749]) assert.equal(run(c).action, "Test again");
  assert.equal(run(0.75).action, "Hold");
  assert.equal(model([-1, -2, 0], defaults).action, "Hold");
  for (const a of arms.slice(1))
    assert.equal(model(a.lift.spend, { cost: 0.01, margin: 0 }).action, "Hold");
});
test("unknown is distinct from zero", () => {
  for (const x of [undefined, [], [null, 0, 0], [NaN, 0, 1]])
    assert.equal(model(x, defaults), null);
  assert.equal(model([0, 0, 0], defaults).action, "Hold");
});
test("paired policy and selected CSV use same economics", () => {
  const s = { margin: 35, cost: 0.11 };
  const paired = policy(target.paired, s)[0];
  assert.ok(
    Math.abs(
      paired - policy(target.targeted, s)[0] + policy(target.all, s)[0],
    ) < 1e-8,
  );
  assert.ok(csv(2, s).includes("Women’s email,35,0.11,Test again"));
  assert.ok(csv(2, s).includes(model(arms[2].lift.spend, s).net.join(",")));
});
