import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { csv, model, arms, money } from "../src/model.ts";
const b = await chromium.launch();
try {
  for (const width of [1360, 390, 320]) {
    const page = await b.newPage({ viewport: { width, height: 840 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e));
    const res = await page.goto(process.argv[2] || "http://localhost:4174");
    assert.equal(res.status(), 200);
    page.setDefaultTimeout(5000);
    const q = (sel) => page.locator(sel);
    const text = (sel) => q(sel).innerText();
    const status = async (action) =>
      assert.ok((await text(".decision")).includes(action));
    await status("Send");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    assert.ok(await q("dialog").isVisible());
    await page.keyboard.press("Escape");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Space");
    assert.ok((await text(".evidence")).includes("Women"));
    const observed = await text(".evidence");
    await q("#cost").fill("0.12");
    await status("Test again");
    await q('[aria-label="Cost per contact slider"]').press("ArrowRight");
    assert.equal(await q("#cost").inputValue(), "0.13");
    await q('[aria-label="Contribution margin slider"]').press("ArrowLeft");
    assert.equal(await q("#margin").inputValue(), "39");
    const s = { margin: 39, cost: 0.13 };
    const download = page.waitForEvent("download");
    await q("a[download]").click();
    assert.equal(
      await readFile(await (await download).path(), "utf8"),
      csv(2, s),
    );
    const r = model(arms[2].lift.spend, s);
    for (const n of r.net) assert.ok((await text(".model")).includes(money(n)));
    await q("#cost").fill(".50");
    await status("Hold");
    assert.equal(await text(".evidence"), observed);
    await q("#cost").fill("");
    await status("Insufficient evidence");
    await q(".calc button").click();
    await status("Send");
    assert.equal(await q("#cost").inputValue(), "0.05");
    assert.equal(await q("#margin").inputValue(), "40");
    await page.getByText("Targeting check").click();
    assert.ok((await text("main article")).includes("31,999"));
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    assert.deepEqual(errors, []);
    console.log(page.url(), width, "passed");
    await page.close();
  }
} finally {
  await b.close();
}
