import { defaults, model, money, signed, type Scenario } from "./model";
export type Draft = { margin: string; cost: string };
export const start = {
  cost: defaults.cost.toFixed(2),
  margin: String(defaults.margin),
};
export function Calculator({
  draft,
  set,
  result,
}: {
  draft: Draft;
  set: (x: Draft) => void;
  result: ReturnType<typeof model>;
}) {
  function field(
    key: keyof Scenario,
    title: string,
    max: number,
    step: number,
  ) {
    const value = draft[key],
      pct = key === "margin";
    const update = (v: string) => set({ ...draft, [key]: v });
    const bad = !value || +value < 0 || (pct && +value > 100);
    return (
      <div className="field">
        <div className="between">
          <div>
            <label htmlFor={key}>{title}</label>
            <small>
              {pct
                ? "Share left after product and delivery costs"
                : "What it costs to send one email"}
            </small>
          </div>
          <div className="entry">
            {!pct && "$"}
            <input
              id={key}
              type="number"
              inputMode="decimal"
              min={0}
              max={pct ? 100 : undefined}
              step="any"
              aria-invalid={bad}
              value={value}
              onChange={(e) => update(e.target.value)}
            />
            {pct && "%"}
          </div>
        </div>
        <input
          aria-label={title + " slider"}
          type="range"
          min={0}
          max={Math.max(max, +value || 0)}
          step="any"
          value={bad ? 0 : value}
          style={{
            backgroundSize:
              (bad ? 0 : Math.min(100, (+value / max) * 100)) + "% 100%",
          }}
          onChange={(e) =>
            update(
              (Math.round(+e.target.value / step) * step).toFixed(pct ? 0 : 2),
            )
          }
          onKeyDown={(e) => {
            if (
              ["ArrowRight", "ArrowUp", "ArrowLeft", "ArrowDown"].includes(
                e.key,
              )
            ) {
              e.preventDefault();
              update(
                Math.min(
                  pct ? 100 : Infinity,
                  Math.max(
                    0,
                    +value +
                      (["ArrowRight", "ArrowUp"].includes(e.key)
                        ? step
                        : -step),
                  ),
                ).toFixed(pct ? 0 : 2),
              );
            }
          }}
        />
        {bad && (
          <small role="alert">
            {pct ? "Enter 0 to 100%." : "Enter a cost of $0 or more."}
          </small>
        )}
      </div>
    );
  }
  return (
    <section className="calc">
      <div className="between">
        <div className="eyebrow">Illustrative assumptions</div>
        <button onClick={() => set(start)}>↺ Reset</button>
      </div>
      <h2>Try your own costs</h2>
      {field("margin", "Contribution margin", 100, 1)}
      {field("cost", "Cost per contact", 0.5, 0.01)}
      {result && (
        <div className="model">
          <strong>
            Estimated {result.net[0] < 0 ? "loss" : "gain"} after costs per
            10,000
          </strong>
          <b>{signed(result.net[0], money)}</b>
          <small>
            95% range {money(result.net[1])} to {money(result.net[2])}
          </small>
          <div className="between">
            Break-even cost per email{" "}
            <strong>
              {result.even > 0 ? money(result.even, 4) : "None above $0"}
            </strong>
          </div>
        </div>
      )}
    </section>
  );
}
