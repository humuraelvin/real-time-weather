"use client";

import { Droplet } from "lucide-react";
import WeatherIcon from "./WeatherIcon";
import { wmo } from "@/lib/wmo";
import { fmtTemp, type Forecast, type Unit } from "@/lib/weather";

function dayName(iso: string, i: number) {
  if (i === 0) return "Today";
  if (i === 1) return "Tomorrow";
  return new Date(iso + "T12:00:00").toLocaleDateString("en-GB", { weekday: "long" });
}

export default function DailyForecast({ data, unit }: { data: Forecast; unit: Unit }) {
  const d = data.daily;
  const weekMin = Math.min(...d.temperature_2m_min);
  const weekMax = Math.max(...d.temperature_2m_max);
  const span = Math.max(weekMax - weekMin, 1);

  return (
    <section className="glass p-5 sm:p-6" aria-labelledby="daily-heading">
      <h2 id="daily-heading" className="text-base font-semibold">
        7-day forecast
      </h2>
      <ol className="mt-2 divide-y divide-white/10">
        {d.time.map((t, i) => {
          const info = wmo(d.weather_code[i]);
          const lo = d.temperature_2m_min[i];
          const hi = d.temperature_2m_max[i];
          const left = ((lo - weekMin) / span) * 100;
          const width = ((hi - lo) / span) * 100;
          const pop = d.precipitation_probability_max[i] ?? 0;
          return (
            <li key={t} className="grid grid-cols-[5.5rem_2.5rem_1fr_3rem] items-center gap-3 py-2.5 sm:grid-cols-[7rem_2.5rem_9rem_3.5rem_1fr]">
              <span className="text-sm font-medium">{dayName(t, i)}</span>
              <WeatherIcon kind={info.kind} isDay size={32} animated={false} title={info.label} />
              <span className="hidden truncate text-sm text-white/75 sm:block">{info.label}</span>
              <span className={`flex items-center gap-0.5 text-xs ${pop >= 30 ? "text-sky-200" : "text-white/45"}`}>
                <Droplet className="h-3 w-3" aria-hidden />
                {pop}%
              </span>
              <div className="flex items-center gap-2 text-sm">
                <span className="w-8 text-right text-white/70">{fmtTemp(lo, unit)}</span>
                <div className="relative h-1.5 flex-1 rounded-full bg-white/15" aria-hidden>
                  <div className="temp-bar absolute h-full rounded-full" style={{ left: `${left}%`, width: `${Math.max(width, 4)}%` }} />
                </div>
                <span className="w-8 font-semibold">{fmtTemp(hi, unit)}</span>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
