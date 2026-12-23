"use client";

import { Droplets, Eye, Gauge, Sunrise, Sunset, Wind } from "lucide-react";
import WeatherIcon from "./WeatherIcon";
import { wmo } from "@/lib/wmo";
import { compass, fmtTemp, placeLabel, uvLabel, type Forecast, type Place, type Unit } from "@/lib/weather";

interface Props {
  place: Place;
  data: Forecast;
  unit: Unit;
}

function clock(iso: string) {
  return iso.slice(11, 16);
}

function longDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
}

export default function CurrentHero({ place, data, unit }: Props) {
  const c = data.current;
  const info = wmo(c.weather_code);
  const isDay = c.is_day === 1;
  const hi = data.daily.temperature_2m_max[0];
  const lo = data.daily.temperature_2m_min[0];

  const facts = [
    { icon: Droplets, label: "Humidity", value: `${c.relative_humidity_2m}%`, sub: `${c.precipitation.toFixed(1)} mm rain now` },
    { icon: Wind, label: "Wind", value: `${Math.round(c.wind_speed_10m)} km/h`, sub: `${compass(c.wind_direction_10m)} · gusts ${Math.round(c.wind_gusts_10m)}` },
    { icon: Eye, label: "UV index", value: c.uv_index.toFixed(1), sub: uvLabel(c.uv_index) },
    { icon: Gauge, label: "Pressure", value: `${Math.round(c.pressure_msl)} hPa`, sub: `${c.cloud_cover}% cloud cover` },
    { icon: Sunrise, label: "Sunrise", value: clock(data.daily.sunrise[0]), sub: "local time" },
    { icon: Sunset, label: "Sunset", value: clock(data.daily.sunset[0]), sub: "local time" },
  ];

  return (
    <section className="glass p-6 sm:p-8" aria-labelledby="current-heading">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h1 id="current-heading" className="text-xl font-semibold tracking-tight sm:text-2xl">
          {placeLabel(place)}
        </h1>
        <p className="text-sm text-white/75">
          {longDate(c.time)} · {clock(c.time)} <span className="text-white/55">{data.timezone_abbreviation}</span>
        </p>
      </div>

      <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
        <WeatherIcon kind={info.kind} isDay={isDay} size={132} title={info.label} className="shrink-0 -my-2 drop-shadow-lg" />
        <div>
          <div className="flex items-start">
            <span className="text-[6.5rem] font-light leading-none tracking-[-0.04em] sm:text-[8rem]">
              {Math.round(unit === "C" ? c.temperature_2m : c.temperature_2m * 1.8 + 32)}
            </span>
            <span className="mt-3 text-3xl font-light text-white/80">°{unit}</span>
          </div>
          <p className="mt-1 text-xl font-medium">{info.label}</p>
          <p className="mt-1 text-white/75">
            Feels like {fmtTemp(c.apparent_temperature, unit)} · High {fmtTemp(hi, unit)} · Low {fmtTemp(lo, unit)}
          </p>
        </div>
      </div>

      <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {facts.map(({ icon: Icon, label, value, sub }) => (
          <div key={label} className="rounded-2xl bg-white/10 px-4 py-3 ring-1 ring-inset ring-white/10">
            <dt className="flex items-center gap-1.5 text-xs text-white/70">
              <Icon className="h-3.5 w-3.5" aria-hidden />
              {label}
            </dt>
            <dd className="mt-1 text-lg font-semibold leading-tight">{value}</dd>
            <dd className="text-xs text-white/60">{sub}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
