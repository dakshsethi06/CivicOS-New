"use client";
import { useMemo, useState } from "react";
import { Plus, RotateCcw, Trash2 } from "lucide-react";
import { ForecastChart } from "@/components/analytics/forecast-chart";

/**
 * What-if forecaster. The same method as the trained water-forecast model, run in the browser on every edit:
 * three candidate methods (last year, average of the last three, straight-line trend) are backtested one year
 * ahead on the entered series, the lowest-error one forecasts the next three years, and the 80% range comes
 * from that method's own test errors, widened with distance.
 */
const METHODS = {
  naive: { label: "Last year's value", fn: (h) => h[h.length - 1] },
  mean3: { label: "Average of the last three years", fn: (h) => avg(h.slice(-3)) },
  trend: { label: "Straight-line trend", fn: (h, k) => Math.max(0, linFit(h)(h.length - 1 + k)) },
};
const HORIZONS = [1, 2, 3];

function avg(a) { return a.reduce((s, v) => s + v, 0) / a.length; }
function linFit(ys) {
  const xs = ys.map((_, i) => i), mx = avg(xs), my = avg(ys);
  const sxx = xs.reduce((s, x) => s + (x - mx) ** 2, 0);
  const b = sxx ? xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) / sxx : 0;
  return (x) => my + b * (x - mx);
}
function quantile(a, q) {
  const s = [...a].sort((x, y) => x - y), pos = (s.length - 1) * q, lo = Math.floor(pos), hi = Math.ceil(pos);
  return s[lo] + (s[hi] - s[lo]) * (pos - lo);
}

export function forecastSeries(points, { relative = true, max = Infinity } = {}) {
  const pts = points.filter((p) => Number.isFinite(p.year) && Number.isFinite(p.value)).sort((a, b) => a.year - b.year);
  const ys = pts.map((p) => p.value);
  if (ys.length < 2) return null;
  // backtest one year ahead: forecast each year from every year before it (at least three)
  const errs = Object.fromEntries(Object.keys(METHODS).map((m) => [m, []]));
  for (let i = 3; i < ys.length; i++) {
    for (const [m, { fn }] of Object.entries(METHODS)) {
      const p = fn(ys.slice(0, i), 1), e = Math.abs(p - ys[i]);
      if (!relative) errs[m].push(e);
      else if (ys[i] > 0) errs[m].push(e / ys[i]);
    }
  }
  const tested = errs.naive.length;
  const score = Object.fromEntries(Object.entries(errs).map(([m, e]) => [m, e.length ? avg(e) : null]));
  const chosen = tested ? Object.keys(METHODS).reduce((a, b) => (score[b] < score[a] ? b : a)) : "naive";
  // 80% range: the chosen method's own test errors; with too few tests, a cautious default
  const q1 = tested >= 2 ? quantile(errs[chosen], 0.8) : tested === 1 ? errs[chosen][0] * 1.5 : relative ? 0.1 : Math.max(0.1, Math.abs(ys.at(-1)) * 0.1);
  const last = pts.at(-1).year;
  let prevQ = 0;
  const forecasts = HORIZONS.map((h) => {
    // never a zero-width range: at least 2% (or 0.05 points) per year ahead, however well the past fitted
    const floor = (relative ? 0.02 : 0.05) * Math.sqrt(h);
    const q = Math.max(q1 * Math.sqrt(h), floor, prevQ); prevQ = q;
    const v = Math.min(max, Math.max(0, METHODS[chosen].fn(ys, h)));
    const lower = Math.max(0, relative ? v * (1 - q) : v - q), upper = Math.min(max, relative ? v * (1 + q) : v + q);
    return { year: last + h, value: v, lower, upper };
  });
  return { history: pts, forecasts, chosen, score, tested, q1 };
}

export function LiveForecast({ series }) {
  if (!series?.length) return null;
  return <LiveForecastInner series={series} />;
}

function LiveForecastInner({ series }) {
  const [key, setKey] = useState(series[0]?.key);
  const active = series.find((s) => s.key === key) ?? series[0];
  const [edits, setEdits] = useState(() => Object.fromEntries(series.map((s) => [s.key, s.history.map((h) => ({ ...h }))])));
  const rows = edits[active.key];
  const setRows = (next) => setEdits((e) => ({ ...e, [active.key]: next }));
  const result = useMemo(() => forecastSeries(rows.map((r) => ({ year: Number(r.year), value: r.value === "" ? NaN : Number(r.value) })),
    { relative: active.relative, max: active.max ?? Infinity }), [rows, active]);
  const nf = new Intl.NumberFormat("en-IN", { minimumFractionDigits: active.decimals, maximumFractionDigits: active.decimals });
  const fmt = (v) => `${nf.format(v)}${active.unit === "%" ? "%" : ` ${active.unit}`}`;
  const changed = JSON.stringify(rows) !== JSON.stringify(active.history);
  const input = "w-full rounded-md border border-line bg-raised px-2 py-1.5 text-sm tabular-nums text-ink focus:border-accent focus:outline-none";

  return (
    <div className="rounded-xl border border-line bg-panel p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold tracking-tight">Try your own figures: live forecast</h3>
          <p className="mt-1 max-w-3xl text-sm text-muted">
            Change any year’s value, or add a year. The forecast updates as you type, using the same method as the model:
            three methods are tested one year ahead on your figures, the most accurate one predicts the next three years,
            and the 80% range comes from its test errors.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {series.map((s) => (
            <button key={s.key} type="button" onClick={() => setKey(s.key)}
              className={`rounded-lg border px-3 py-1.5 text-xs ${s.key === active.key ? "border-accent bg-accent-soft font-medium text-accent" : "border-line text-muted hover:text-ink"}`}>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,260px)_1fr]">
        <div>
          <div className="grid grid-cols-[72px_1fr_28px] gap-x-2 gap-y-1.5 text-xs text-muted">
            <span>Year</span><span>{active.unit === "%" ? "Value, %" : `Value, ${active.unit}`}</span><span />
            {rows.map((r, i) => (
              <div key={i} className="contents">
                <input type="number" aria-label="Year" className={input} value={r.year}
                  onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, year: e.target.value } : x)))} />
                <input type="number" step="any" aria-label={`Value for ${r.year}`} className={input} value={r.value}
                  onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} />
                <button type="button" title="Remove this year" aria-label={`Remove ${r.year}`} disabled={rows.length <= 2}
                  onClick={() => setRows(rows.filter((_, j) => j !== i))} className="flex items-center justify-center text-faint hover:text-danger disabled:opacity-30">
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => {
              const lastRow = rows.at(-1);
              setRows([...rows, { year: Number(lastRow?.year ?? new Date().getFullYear()) + 1, value: lastRow?.value ?? "" }]);
            }} className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-xs text-ink hover:bg-raised">
              <Plus className="size-3.5" /> Add year
            </button>
            <button type="button" disabled={!changed} onClick={() => setRows(active.history.map((h) => ({ ...h })))}
              className="inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-xs text-ink hover:bg-raised disabled:opacity-40">
              <RotateCcw className="size-3.5" /> Reset to published
            </button>
          </div>
        </div>

        <div className="min-w-0">
          {result ? (
            <>
              <ForecastChart history={result.history} forecasts={result.forecasts} decimals={active.decimals} unit={active.unit} />
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {result.forecasts.map((f) => (
                  <div key={f.year} className="rounded-lg border border-line bg-raised px-3 py-2.5">
                    <p className="text-xs text-muted">{active.yearLabel ? active.yearLabel(f.year) : f.year} prediction</p>
                    <p className="mt-0.5 text-xl font-semibold tabular-nums">{fmt(f.value)}</p>
                    <p className="text-xs text-muted tabular-nums">80% range {fmt(f.lower)} to {fmt(f.upper)}</p>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs text-muted">
                Method chosen: <span className="font-medium text-ink">{METHODS[result.chosen].label}</span>
                {result.tested ? (
                  <> — tested on {result.tested} past year{result.tested === 1 ? "" : "s"}, average miss{" "}
                    {Object.entries(result.score).map(([m, s], i) => (
                      <span key={m}>{i ? ", " : ""}{METHODS[m].label.toLowerCase()} {active.relative ? `${(s * 100).toFixed(1)}%` : `${s.toFixed(2)} points`}</span>
                    ))}.</>
                ) : <> — enter at least four years so the methods can be tested; until then last year’s value is used.</>}
                {changed ? <span className="ml-1 text-warn">Your figures, not published data.</span> : null}
              </p>
            </>
          ) : <p className="text-sm text-muted">Enter at least two years with values.</p>}
        </div>
      </div>
    </div>
  );
}
