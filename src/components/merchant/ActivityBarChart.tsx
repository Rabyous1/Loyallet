"use client";

import { useMemo, useState } from "react";

const chartData: Record<string, number[]> = {
  "7j": [38, 52, 44, 67, 71, 48, 84],
  "30j": [
    30, 45, 38, 52, 48, 60, 55, 70, 42, 65, 50, 75, 68, 80, 58, 72, 55, 78, 62, 85, 70, 90, 65, 80, 75, 88, 72, 95, 78,
    88,
  ],
  "90j": [40, 55, 48, 62, 70, 58, 80, 65, 72, 85],
};

const labels: Record<string, string[]> = {
  "7j": ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"],
  "30j": Array.from({ length: 30 }, (_, i) => String(i + 1)),
  "90j": ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Jul", "Aoû", "Sep", "Oct"],
};

export function ActivityBarChart() {
  const [period, setPeriod] = useState<keyof typeof chartData>("7j");

  const { bars, max } = useMemo(() => {
    const data = chartData[period];
    const lbl = labels[period];
    const m = Math.max(...data);
    return {
      max: m,
      bars: data.map((v, i) => ({
        v,
        label: lbl[i] ?? "",
        isMax: v === m,
      })),
    };
  }, [period]);

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <div className="card-title">Activité clients</div>
          <div className="card-subtitle">Scans QR par jour</div>
        </div>
        <div className="tab-row">
          {(["7j", "30j", "90j"] as const).map((p) => (
            <button
              key={p}
              type="button"
              className={`tab ${period === p ? "active" : ""}`}
              onClick={() => setPeriod(p)}
            >
              {p}
            </button>
          ))}
        </div>
      </div>
      <div className="bar-chart">
        {bars.map((b) => (
          <div key={b.label} className="bar-wrap">
            <div
              className="bar"
              style={{
                height: `${(b.v / max) * 100}%`,
                background: b.isMax
                  ? "linear-gradient(180deg, var(--gold-light), var(--gold))"
                  : "rgba(255,255,255,.15)",
              }}
            />
            <div className="bar-label">{b.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
