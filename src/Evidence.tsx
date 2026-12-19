import { arms, names, scale, money, num, signed } from "./model";
export function Evidence({ index }: { index: number }) {
  const a = arms[index],
    base = arms[0],
    lift = a.lift!;
  const max = Math.max(...arms.map((r) => r.mean));
  return (
    <section className="evidence">
      <div className="eyebrow">Observed · Two-week test</div>
      <h2>Sales with and without email</h2>
      <p>Both groups are shown per 10,000 customers for a fair comparison.</p>
      <div className="bars">
        {[0, index].map((j) => {
          const arm = arms[j];
          return (
            <div key={j}>
              <div className="between">
                <strong>
                  {names[j]} <small>{num(arm.n)} customers</small>
                </strong>
                <b>{money(arm.mean * scale)}</b>
              </div>
              <div
                className="bar"
                style={{ width: (arm.mean / max) * 100 + "%" }}
              >
                <div
                  style={{
                    width: Math.min(1, base.mean / arm.mean) * 100 + "%",
                  }}
                />
                {j !== 0 && lift.spend[0] > 0 && (
                  <b>{signed(lift.spend[0] * scale, money)}</b>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="legend">
        <span>Sales expected without email</span>
        <span>Extra sales from email</span>
      </div>
      <div className="effects">
        {(
          [
            [lift.spend, "Extra sales", money],
            [lift.buyers, "Extra buyers", num],
          ] as const
        ).map(([values, label, format]) => {
          const [point, lo, hi] = values.map((x) => x * scale);

          return (
            <div key={label}>
              <strong>{label} per 10,000</strong>
              <b>{signed(point, format)}</b>
              <small>
                95% range {format(lo)} to {format(hi)}
              </small>
            </div>
          );
        })}
      </div>
    </section>
  );
}
