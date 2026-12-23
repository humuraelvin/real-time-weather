"use client";

import { Droplet } from "lucide-react";
import WeatherIcon from "./WeatherIcon";
import { wmo } from "@/lib/wmo";
import { fmtTemp, hourlyStart, type Forecast, type Unit } from "@/lib/weather";

export default function HourlyStrip({ data, unit }: { data: Forecast; unit: Unit }) {
  const start = hourlyStart(data);
  const hours = data.hourly.time.slice(start, start + 24).map((t, i) => {
    const idx = start + i;
    return {
      time: t,
      temp: data.hourly.temperature_2m[idx],
      pop: data.hourly.precipitation_probability[idx] ?? 0,
      code: data.hourly.weather_code[idx],
      isDay: data.hourly.is_day[idx] === 1,
    };
  });

  return (
    <section className="glass p-5 sm:p-6" aria-labelledby="hourly-heading">
      <h2 id="hourly-heading" className="text-base font-semibold">
        Next 24 hours
      </h2>
      <ol className="scroll-fade -mx-5 mt-3 flex gap-1 overflow-x-auto px-5 pb-2 sm:-mx-6 sm:px-6" aria-label="Hourly forecast">
        {hours.map((h, i) => {
          const info = wmo(h.code);
          const newDay = h.time.slice(11, 13) === "00" && i > 0;
          return (
            <li
              key={h.time}
              className={`flex w-[68px] shrink-0 flex-col items-center rounded-2xl py-3 ${i === 0 ? "bg-white/15" : ""} ${newDay ? "ml-2 border-l border-white/20" : ""}`}
            >
              <span className="text-xs text-white/70">{i === 0 ? "Now" : h.time.slice(11, 16)}</span>
              <WeatherIcon kind={info.kind} isDay={h.isDay} size={34} animated={false} title={info.label} className="my-1.5" />
              <span className="text-base font-semibold">{fmtTemp(h.temp, unit)}</span>
              <span className={`mt-0.5 flex items-center gap-0.5 text-[11px] ${h.pop >= 30 ? "text-sky-200" : "text-white/45"}`}>
                <Droplet className="h-3 w-3" aria-hidden />
                {h.pop}%
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
