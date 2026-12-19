import { useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import { arms, model, money, names } from "./model";
import { Calculator, start } from "./Calculator";
import { Evidence } from "./Evidence";
import { Details, Methods } from "./Details";
import "./style.css";

function App() {
  const [index, select] = useState(1),
    [draft, set] = useState(start);
  const dialog = useRef<HTMLDialogElement>(null);
  const s = { margin: parseFloat(draft.margin), cost: parseFloat(draft.cost) };
  const r = model(arms[index].lift?.spend, s);
  const action = r?.action ?? "Insufficient evidence";
  const offer = names[index].toLowerCase();
  const headline = !r
    ? action
    : action === "Send"
      ? "Send the " + offer
      : action === "Hold"
        ? "Hold the " + offer
        : "Test again before sending the " + offer;
  const reason = !r ? (
    "Enter a margin and a cost to see the recommendation."
  ) : action === "Send" ? (
    <>
      At {s.margin}% margin and ${draft.cost.startsWith(".") ? "0" : ""}
      {draft.cost} per email, we estimate{" "}
      <strong>
        {money(r.net[0], Math.abs(r.net[0]) < 1 ? 2 : 0)} after costs per 10,000
        customers
      </strong>
      . Even the low estimate is positive.
    </>
  ) : action === "Hold" ? (
    "Even at the top of the 95% range, the email would at best break even."
  ) : (
    "Extra sales might cover costs, but we can’t rule out breaking even or losing money."
  );
  return (
    <>
      <header>
        <div className="wrap between">
          <div className="brand">
            <svg viewBox="0 0 36 36" width="34" height="34" fill="currentColor">
              <path d="M1 15 10 10V32H1ZM14 9 23 4V32H14ZM27 4 36 0V32H27Z" />
            </svg>
            Campaign Profit Lab
          </div>
          <div className="meta">
            <span>Hillstrom experiment · 2008</span>
            <button onClick={() => dialog.current?.showModal()}>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15" />
              </svg>
              Methods
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        <div className="hero">
          <h1>Should we send this email again?</h1>
          <div className="picker">
            {["Men’s", "Women’s"].map((label, i) => (
              <button
                key={label}
                aria-pressed={index === i + 1}
                onClick={() => select(i + 1)}
              >
                {label} email
              </button>
            ))}
          </div>
        </div>
        <div
          role="status"
          className={
            "decision " +
            (action === "Send" ? "send" : action === "Hold" ? "hold" : "test")
          }
        >
          <div className="call">
            <div className="kicker">
              <i aria-hidden="true">
                {action === "Send" ? "✓" : action === "Hold" ? "Ⅱ" : "?"}
              </i>
              Recommendation · Illustrative scenario
            </div>
            <h2>{headline}</h2>
            <p>{reason}</p>
          </div>
          <svg
            className="plane"
            aria-hidden="true"
            viewBox="0 0 290 126"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          >
            <path
              d="M5 83C54 124 143 115 129 74S53 92 136 91Q167 90 199 61"
              strokeDasharray="5 6"
              strokeLinecap="round"
            />
            <g transform="rotate(-9 230 46)">
              <path d="M177 35 275 9 232 84 215 54Z" fill="currentColor" />
              <path d="M215 54 275 9 206 46 200 73Z" fill="#174c49" />
              <path d="M200 73 221 64 215 54Z" fill="#367a70" />
              <path d="M177 35 275 9 206 46Z" fill="#f8f7f3" />
            </g>
          </svg>
        </div>
        <div className="panel">
          <Evidence index={index} />
          <Calculator draft={draft} set={set} result={r} />
        </div>
        {r && (
          <details>
            <summary>What would change this decision?</summary>
            <p>
              {r.high <= 0 ? (
                "With no margin, extra sales can’t cover any positive cost."
              ) : (
                <>
                  At {s.margin}% margin, send below about {money(r.low, 4)} per
                  email. Test again between that point and {money(r.high, 4)}.
                  At or above the upper threshold, hold.
                </>
              )}{" "}
              These cutoffs use the full 95% range. At the average break-even
              price, the expected gain is zero. Check actual costs and repeat
              the experiment with today’s customers before scaling.
            </p>
          </details>
        )}
        <Details index={index} s={s} />
      </main>
      <dialog ref={dialog}>
        <button className="close" onClick={() => dialog.current?.close()}>
          Close ×
        </button>
        <Methods />
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
