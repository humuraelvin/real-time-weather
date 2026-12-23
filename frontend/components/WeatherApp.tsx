"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CloudOff, History, RefreshCw } from "lucide-react";
import SearchBar from "./SearchBar";
import CurrentHero from "./CurrentHero";
import HourlyStrip from "./HourlyStrip";
import ForecastChart from "./ForecastChart";
import DailyForecast from "./DailyForecast";
import { HeroSkeleton, PanelSkeleton } from "./Skeletons";
import { phaseFor, skyTheme, wmo } from "@/lib/wmo";
import {
  KIGALI,
  fetchForecast,
  loadRecent,
  loadUnit,
  pushRecent,
  reversePlace,
  saveUnit,
  type Forecast,
  type Place,
  type Unit,
} from "@/lib/weather";

type Status = "loading" | "ready" | "error";

export default function WeatherApp() {
  const [place, setPlace] = useState<Place>(KIGALI);
  const [data, setData] = useState<Forecast | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<string | null>(null);
  const [unit, setUnit] = useState<Unit>("C");
  const [recent, setRecent] = useState<Place[]>([]);
  const [locating, setLocating] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const reqRef = useRef(0);

  const load = useCallback(async (p: Place, remember = true) => {
    const id = ++reqRef.current;
    setPlace(p);
    setStatus("loading");
    setError(null);
    try {
      const f = await fetchForecast(p.latitude, p.longitude);
      if (id !== reqRef.current) return;
      setData(f);
      setStatus("ready");
      setUpdatedAt(new Date());
      if (remember) setRecent(pushRecent(p));
    } catch (e) {
      if (id !== reqRef.current) return;
      setStatus("error");
      setError(e instanceof Error ? e.message : "Could not load the forecast.");
    }
  }, []);

  useEffect(() => {
    setUnit(loadUnit());
    setRecent(loadRecent());
    load(KIGALI, false);
  }, [load]);

  // Refresh every 10 minutes so "real-time" stays honest while the tab is open.
  useEffect(() => {
    const t = setInterval(() => {
      if (document.visibilityState === "visible") load(place, false);
    }, 10 * 60 * 1000);
    return () => clearInterval(t);
  }, [place, load]);

  const toggleUnit = () => {
    const next: Unit = unit === "C" ? "F" : "C";
    setUnit(next);
    saveUnit(next);
  };

  const locate = () => {
    if (!("geolocation" in navigator)) {
      setStatus("error");
      setError("Your browser does not support location.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const p = await reversePlace(pos.coords.latitude, pos.coords.longitude);
        setLocating(false);
        load(p);
      },
      (err) => {
        setLocating(false);
        setStatus("error");
        setError(
          err.code === err.PERMISSION_DENIED
            ? "Location access was denied. Allow it in your browser, or search for a city instead."
            : "Could not read your location. Try searching for a city instead.",
        );
      },
      { timeout: 10000, maximumAge: 5 * 60 * 1000 },
    );
  };

  const info = data ? wmo(data.current.weather_code) : null;
  const theme = data && info ? skyTheme(info.kind, phaseFor(data.current.time, data.current.is_day === 1, data.daily.sunrise[0], data.daily.sunset[0])) : "sky-loading";
  const night = theme.includes("night") || theme === "sky-storm";

  return (
    <div className={`sky ${theme} min-h-dvh`} data-night={night}>
      <div className="sky-fx" aria-hidden />
      <main className="relative mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-5 sm:px-6 sm:py-8">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 sm:w-52">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15 ring-1 ring-inset ring-white/20" aria-hidden>
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M7 17h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.3 10.1 3.5 3.5 0 0 0 7 17z" />
              </svg>
            </span>
            <span className="text-lg font-semibold tracking-tight">Real-Time Weather</span>
          </div>
          <div className="flex flex-1 items-center gap-2">
            <SearchBar onPick={(p) => load(p)} onLocate={locate} locating={locating} />
            <button
              type="button"
              onClick={toggleUnit}
              aria-label={`Switch to degrees ${unit === "C" ? "Fahrenheit" : "Celsius"}`}
              className="glass-btn relative flex h-12 shrink-0 items-center rounded-full px-1.5 text-sm font-medium focus-ring"
            >
              <span className={`rounded-full px-2.5 py-1.5 transition ${unit === "C" ? "bg-white text-slate-900" : "text-white/70"}`}>°C</span>
              <span className={`rounded-full px-2.5 py-1.5 transition ${unit === "F" ? "bg-white text-slate-900" : "text-white/70"}`}>°F</span>
            </button>
          </div>
        </header>

        {recent.length > 0 && (
          <nav aria-label="Recent searches" className="flex flex-wrap items-center gap-2 text-sm">
            <History className="h-4 w-4 text-white/60" aria-hidden />
            {recent.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => load(p)}
                aria-current={p.id === place.id ? "true" : undefined}
                className={`rounded-full px-3 py-1 ring-1 ring-inset transition focus-ring ${
                  p.id === place.id ? "bg-white/25 ring-white/30" : "bg-white/10 ring-white/15 hover:bg-white/20"
                }`}
              >
                {p.name}
                {p.country ? <span className="text-white/60">, {p.country}</span> : null}
              </button>
            ))}
          </nav>
        )}

        {status === "error" && (
          <div role="alert" className="glass flex flex-col items-start gap-3 p-5 sm:flex-row sm:items-center">
            <CloudOff className="h-6 w-6 shrink-0 text-white/80" aria-hidden />
            <div className="flex-1">
              <p className="font-medium">Forecast unavailable</p>
              <p className="text-sm text-white/75">{error}</p>
            </div>
            <button type="button" onClick={() => load(place, false)} className="glass-btn inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium focus-ring">
              <RefreshCw className="h-4 w-4" aria-hidden />
              Try again
            </button>
          </div>
        )}

        {status === "loading" && !data ? (
          <>
            <HeroSkeleton />
            <PanelSkeleton height={170} />
            <PanelSkeleton height={300} />
            <PanelSkeleton height={380} />
          </>
        ) : data ? (
          <div className={`flex flex-col gap-4 transition-opacity ${status === "loading" ? "opacity-60" : "opacity-100"}`} aria-busy={status === "loading"}>
            <CurrentHero place={place} data={data} unit={unit} />
            <HourlyStrip data={data} unit={unit} />
            <ForecastChart data={data} unit={unit} />
            <DailyForecast data={data} unit={unit} />
          </div>
        ) : null}

        <footer className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-white/60">
          <span>
            Weather data by{" "}
            <a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className="underline decoration-white/40 underline-offset-2 hover:text-white">
              Open-Meteo
            </a>
            . Times are shown in the location&apos;s local time zone.
          </span>
          {updatedAt && (
            <button type="button" onClick={() => load(place, false)} className="inline-flex items-center gap-1 rounded hover:text-white focus-ring">
              <RefreshCw className="h-3 w-3" aria-hidden />
              Updated {updatedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </button>
          )}
        </footer>
      </main>
    </div>
  );
}
