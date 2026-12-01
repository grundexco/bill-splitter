"use client";

import { useState } from "react";
import SaveSplit from "./SaveSplit";
import { formatCents, parseCents, splitBill } from "./split";

const TIP_PRESETS = [0, 15, 18, 20, 25];
const MIN_PEOPLE = 1;
const MAX_PEOPLE = 50;

export default function Home() {
  const [billInput, setBillInput] = useState("");
  const [tipPercent, setTipPercent] = useState(18);
  const [customTip, setCustomTip] = useState("");
  const [people, setPeople] = useState(2);

  const billCents = parseCents(billInput);
  const billError = billInput.trim() !== "" && billCents === null;
  const result = billCents !== null && billCents > 0 ? splitBill(billCents, tipPercent, people) : null;

  // Shares differ by at most a cent, so group them: "2 people pay $X, 1 pays $Y".
  const groups = result
    ? Object.entries(
        result.shares.reduce<Record<number, number>>((acc, s) => {
          acc[s] = (acc[s] ?? 0) + 1;
          return acc;
        }, {}),
      )
        .map(([cents, count]) => ({ cents: Number(cents), count }))
        .sort((a, b) => b.cents - a.cents)
    : [];

  function choosePreset(p: number) {
    setTipPercent(p);
    setCustomTip("");
  }

  function changeCustomTip(value: string) {
    setCustomTip(value);
    const n = Number(value);
    if (value.trim() !== "" && Number.isFinite(n) && n >= 0 && n <= 100) setTipPercent(n);
  }

  function changePeople(next: number) {
    setPeople(Math.min(MAX_PEOPLE, Math.max(MIN_PEOPLE, next)));
  }

  function reset() {
    setBillInput("");
    setTipPercent(18);
    setCustomTip("");
    setPeople(2);
  }

  return (
    <main className="page">
      <header className="masthead">
        <h1>Split the bill</h1>
        <p>Enter the bill, pick a tip, and see what everyone owes.</p>
      </header>

      <div className="layout">
        <section className="card inputs" aria-label="Bill details">
          <label className="field">
            <span className="label">Bill amount</span>
            <div className={`money ${billError ? "invalid" : ""}`}>
              <span aria-hidden="true">$</span>
              <input
                inputMode="decimal"
                placeholder="0.00"
                value={billInput}
                onChange={(e) => setBillInput(e.target.value)}
                aria-invalid={billError}
                aria-describedby={billError ? "bill-error" : undefined}
                autoFocus
              />
            </div>
            {billError && (
              <span id="bill-error" className="error">
                Enter an amount like 84.50
              </span>
            )}
          </label>

          <fieldset className="field">
            <legend className="label">Tip</legend>
            <div className="chips">
              {TIP_PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`chip ${customTip === "" && tipPercent === p ? "active" : ""}`}
                  aria-pressed={customTip === "" && tipPercent === p}
                  onClick={() => choosePreset(p)}
                >
                  {p}%
                </button>
              ))}
              <label className={`chip custom ${customTip !== "" ? "active" : ""}`}>
                <input
                  inputMode="decimal"
                  placeholder="Custom"
                  value={customTip}
                  onChange={(e) => changeCustomTip(e.target.value)}
                  aria-label="Custom tip percent"
                />
                <span aria-hidden="true">%</span>
              </label>
            </div>
          </fieldset>

          <div className="field">
            <span className="label" id="people-label">
              Number of people
            </span>
            <div className="stepper" role="group" aria-labelledby="people-label">
              <button
                type="button"
                onClick={() => changePeople(people - 1)}
                disabled={people <= MIN_PEOPLE}
                aria-label="One fewer person"
              >
                −
              </button>
              <output aria-live="polite">{people}</output>
              <button
                type="button"
                onClick={() => changePeople(people + 1)}
                disabled={people >= MAX_PEOPLE}
                aria-label="One more person"
              >
                +
              </button>
            </div>
          </div>

          <button type="button" className="reset" onClick={reset}>
            Start over
          </button>
        </section>

        <section className="card summary" aria-label="Split" aria-live="polite">
          <span className="label">Each person pays</span>
          <p className="per-person">{result ? formatCents(groups[0].cents) : "$0.00"}</p>

          {groups.length > 1 && (
            <p className="note">
              Cents don&apos;t divide evenly:{" "}
              {groups
                .map((g) => `${g.count} ${g.count === 1 ? "pays" : "pay"} ${formatCents(g.cents)}`)
                .join(", ")}
              .
            </p>
          )}

          <dl className="breakdown">
            <div>
              <dt>Bill</dt>
              <dd>{formatCents(result?.billCents ?? 0)}</dd>
            </div>
            <div>
              <dt>Tip ({tipPercent}%)</dt>
              <dd>{formatCents(result?.tipCents ?? 0)}</dd>
            </div>
            <div className="total">
              <dt>Total</dt>
              <dd>{formatCents(result?.totalCents ?? 0)}</dd>
            </div>
          </dl>

          <SaveSplit
            split={
              result && {
                bill_cents: result.billCents,
                tip_percent: tipPercent,
                people,
                tip_cents: result.tipCents,
                total_cents: result.totalCents,
                per_person_cents: groups[0].cents,
              }
            }
          />
        </section>
      </div>
    </main>
  );
}
