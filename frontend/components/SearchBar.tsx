"use client";

import { useEffect, useId, useRef, useState } from "react";
import { LoaderCircle, LocateFixed, MapPin, Search, X } from "lucide-react";
import { searchPlaces, placeLabel, type Place } from "@/lib/weather";

interface Props {
  onPick: (p: Place) => void;
  onLocate: () => void;
  locating: boolean;
}

export default function SearchBar({ onPick, onLocate, locating }: Props) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Place[]>([]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [active, setActive] = useState(-1);
  const [err, setErr] = useState<string | null>(null);
  const listId = useId();
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (q.trim().length < 2) {
      setResults([]);
      setBusy(false);
      return;
    }
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setBusy(true);
      setErr(null);
      try {
        const r = await searchPlaces(q, ctrl.signal);
        setResults(r);
        setOpen(true);
        setActive(r.length ? 0 : -1);
      } catch (e) {
        if ((e as Error).name !== "AbortError") setErr("Search is unavailable right now.");
      } finally {
        if (!ctrl.signal.aborted) setBusy(false);
      }
    }, 250);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const pick = (p: Place) => {
    onPick(p);
    setQ("");
    setResults([]);
    setOpen(false);
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open || !results.length) {
      if (e.key === "Enter" && results[0]) pick(results[0]);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (a + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (results[active]) pick(results[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div ref={wrapRef} className="relative flex w-full items-stretch gap-2">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/60" aria-hidden />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => results.length && setOpen(true)}
          onKeyDown={onKey}
          placeholder="Search a city"
          aria-label="Search a city"
          aria-autocomplete="list"
          aria-controls={listId}
          aria-expanded={open}
          role="combobox"
          autoComplete="off"
          className="glass-input h-12 w-full rounded-full pl-11 pr-11 text-[15px] placeholder:text-white/55"
        />
        <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center">
          {busy ? (
            <LoaderCircle className="h-4 w-4 animate-spin text-white/70" aria-label="Searching" />
          ) : q ? (
            <button
              type="button"
              onClick={() => {
                setQ("");
                setResults([]);
              }}
              aria-label="Clear search"
              className="grid h-8 w-8 place-items-center rounded-full text-white/70 hover:bg-white/15 focus-ring"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        {open && (results.length > 0 || err) && (
          <ul
            id={listId}
            role="listbox"
            className="glass-solid absolute left-0 right-0 top-[calc(100%+8px)] z-30 overflow-hidden rounded-2xl p-1.5 shadow-xl"
          >
            {err && <li className="px-3 py-2 text-sm text-white/80">{err}</li>}
            {results.map((p, i) => (
              <li
                key={p.id}
                role="option"
                aria-selected={i === active}
                onMouseEnter={() => setActive(i)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  pick(p);
                }}
                className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${
                  i === active ? "bg-white/20" : ""
                }`}
              >
                <MapPin className="h-4 w-4 shrink-0 text-white/70" aria-hidden />
                <span className="truncate">
                  <span className="font-medium">{p.name}</span>
                  <span className="text-white/65">{placeLabel(p).slice(p.name.length)}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <button
        type="button"
        onClick={onLocate}
        disabled={locating}
        aria-label="Use my location"
        title="Use my location"
        className="glass-btn grid h-12 w-12 shrink-0 place-items-center rounded-full focus-ring disabled:opacity-60"
      >
        {locating ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <LocateFixed className="h-5 w-5" />}
      </button>
    </div>
  );
}
