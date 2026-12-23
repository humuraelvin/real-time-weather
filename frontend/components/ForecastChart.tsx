"use client";

import { useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { convert, hourlyStart, type Forecast, type Unit } from "@/lib/weather";

type Mode = "temp" | "rain";

interface Point {
  t: string;
  label: string;
  temp: number;
  pop: number;
}

export default function ForecastChart({ data, unit }: { data: Forecast; unit: Unit }) {
  const [mode, setMode] = useState<Mode>("temp");
  const start = hourlyStart(data);
  const points: Point[] = data.hourly.time.slice(start, start + 24).map((t, i) => ({
    t,
    label: t.slice(11, 16),
    temp: Math.round(convert(data.hourly.temperature_2m[start + i], unit) * 10) / 10,
    pop: data.hourly.precipitation_probability[start + i] ?? 0,
  }));

  const temps = points.map((p) => p.temp);
  const min = Math.floor(Math.min(...temps) - 1);
  const max = Math.ceil(Math.max(...temps) + 1);

  return (
    <section className="glass p-5 sm:p-6" aria-labelledby="chart-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="chart-heading" className="text-base font-semibold">
          {mode === "temp" ? `Temperature, next 24 hours (°${unit})` : "Chance of rain, next 24 hours (%)"}
        </h2>
        <div role="tablist" aria-label="Chart measure" className="flex rounded-full bg-white/10 p-1 ring-1 ring-inset ring-white/15">
          {(["temp", "rain"] as Mode[]).map((m) => (
            <button
              key={m}
              role="tab"
              aria-selected={mode === m}
              onClick={() => setMode(m)}
              className={`rounded-full px-3.5 py-1 text-sm transition focus-ring ${mode === m ? "bg-white text-slate-900 font-medium" : "text-white/80 hover:text-white"}`}
            >
              {m === "temp" ? "Temperature" : "Rain chance"}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 h-56 w-full sm:h-64">
        <ResponsiveContainer width="100%" height="100%">
          {mode === "temp" ? (
            <AreaChart data={points} margin={{ top: 10, right: 8, left: -6, bottom: 0 }}>
              <defs>
                <linearGradient id="tempFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FFD166" stopOpacity={0.55} />
                  <stop offset="100%" stopColor="#FFD166" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.12)" />
              <XAxis dataKey="label" interval={3} tick={{ fill: "rgba(255,255,255,0.7)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis domain={[min, max]} tick={{ fill: "rgba(255,255,255,0.7)", fontSize: 12 }} axisLine={false} tickLine={false} width={48} tickFormatter={(v: number) => `${v}°`} />
              <Tooltip content={<ChartTip unit={unit} mode="temp" />} cursor={{ stroke: "rgba(255,255,255,0.45)", strokeWidth: 1 }} />
              <Area type="monotone" dataKey="temp" stroke="#FFD166" strokeWidth={2} fill="url(#tempFill)" activeDot={{ r: 5, fill: "#FFD166", stroke: "rgba(15,23,42,0.6)", strokeWidth: 2 }} isAnimationActive={false} />
            </AreaChart>
          ) : (
            <BarChart data={points} margin={{ top: 10, right: 8, left: -6, bottom: 0 }} barCategoryGap={3}>
              <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.12)" />
              <XAxis dataKey="label" interval={3} tick={{ fill: "rgba(255,255,255,0.7)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: "rgba(255,255,255,0.7)", fontSize: 12 }} axisLine={false} tickLine={false} width={48} tickFormatter={(v: number) => `${v}%`} />
              <Tooltip content={<ChartTip unit={unit} mode="rain" />} cursor={{ fill: "rgba(255,255,255,0.1)" }} />
              <Bar dataKey="pop" fill="#8EC5FF" radius={[4, 4, 0, 0]} isAnimationActive={false} />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
      <details className="mt-3 text-sm text-white/70">
        <summary className="cursor-pointer select-none focus-ring rounded">Show as table</summary>
        <div className="mt-2 max-h-56 overflow-auto rounded-xl bg-white/5">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-white/10 text-xs text-white/70">
              <tr>
                <th className="px-3 py-2 font-medium">Hour</th>
                <th className="px-3 py-2 font-medium">Temperature</th>
                <th className="px-3 py-2 font-medium">Rain chance</th>
              </tr>
            </thead>
            <tbody>
              {points.map((p) => (
                <tr key={p.t} className="border-t border-white/10">
                  <td className="px-3 py-1.5">{p.label}</td>
                  <td className="px-3 py-1.5">{Math.round(p.temp)}°{unit}</td>
                  <td className="px-3 py-1.5">{p.pop}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}

function ChartTip({ active, payload, unit, mode }: { active?: boolean; payload?: Array<{ payload: Point }>; unit: Unit; mode: Mode }) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="glass-solid rounded-xl px-3 py-2 text-sm shadow-lg">
      <div className="text-white/70">{p.label}</div>
      <div className="font-semibold">{mode === "temp" ? `${Math.round(p.temp)}°${unit}` : `${p.pop}% chance of rain`}</div>
    </div>
  );
}
