export interface Place {
  id: string;
  name: string;
  country?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
}

export interface Forecast {
  timezone: string;
  timezone_abbreviation: string;
  current: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    is_day: number;
    precipitation: number;
    weather_code: number;
    cloud_cover: number;
    pressure_msl: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    wind_gusts_10m: number;
    uv_index: number;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    precipitation_probability: number[];
    weather_code: number[];
    is_day: number[];
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    sunrise: string[];
    sunset: string[];
    precipitation_probability_max: number[];
    uv_index_max: number[];
    wind_speed_10m_max: number[];
  };
}

export const KIGALI: Place = {
  id: "kigali",
  name: "Kigali",
  country: "Rwanda",
  admin1: "Kigali",
  latitude: -1.9441,
  longitude: 30.0619,
};

export type Unit = "C" | "F";

export function convert(celsius: number, unit: Unit): number {
  return unit === "C" ? celsius : celsius * 1.8 + 32;
}

export function fmtTemp(celsius: number, unit: Unit, withUnit = false): string {
  const v = Math.round(convert(celsius, unit));
  return withUnit ? `${v}°${unit}` : `${v}°`;
}

export function placeLabel(p: Place): string {
  const parts = [p.name];
  if (p.admin1 && p.admin1 !== p.name) parts.push(p.admin1);
  if (p.country) parts.push(p.country);
  return parts.join(", ");
}

interface GeoResult {
  id: number;
  name: string;
  country?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
}

export async function searchPlaces(query: string, signal?: AbortSignal): Promise<Place[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=7&language=en&format=json`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Search failed (${res.status})`);
  const json = (await res.json()) as { results?: GeoResult[] };
  return (json.results ?? []).map((r) => ({
    id: String(r.id),
    name: r.name,
    country: r.country,
    admin1: r.admin1,
    latitude: r.latitude,
    longitude: r.longitude,
  }));
}

export async function fetchForecast(lat: number, lon: number, signal?: AbortSignal): Promise<Forecast> {
  const params = new URLSearchParams({
    latitude: lat.toFixed(4),
    longitude: lon.toFixed(4),
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index",
    hourly: "temperature_2m,precipitation_probability,weather_code,is_day",
    daily:
      "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max,uv_index_max,wind_speed_10m_max",
    timezone: "auto",
    forecast_days: "7",
    wind_speed_unit: "kmh",
  });
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { signal });
  if (!res.ok) throw new Error(`Forecast failed (${res.status})`);
  return (await res.json()) as Forecast;
}

/** Best-effort place name for coordinates (keyless). Falls back to a generic label. */
export async function reversePlace(lat: number, lon: number): Promise<Place> {
  const fallback: Place = { id: `geo-${lat.toFixed(3)}-${lon.toFixed(3)}`, name: "Your location", latitude: lat, longitude: lon };
  try {
    const res = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`,
    );
    if (!res.ok) return fallback;
    const j = (await res.json()) as { city?: string; locality?: string; principalSubdivision?: string; countryName?: string };
    const name = j.city || j.locality;
    if (!name) return fallback;
    return { ...fallback, name, admin1: j.principalSubdivision, country: j.countryName };
  } catch {
    return fallback;
  }
}

/** Index into hourly arrays for the first hour at or after the current local time. */
export function hourlyStart(f: Forecast): number {
  const now = f.current.time.slice(0, 13);
  const i = f.hourly.time.findIndex((t) => t.slice(0, 13) >= now);
  return i < 0 ? 0 : i;
}

export function compass(deg: number): string {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(deg / 45) % 8];
}

export function uvLabel(uv: number): string {
  if (uv < 3) return "Low";
  if (uv < 6) return "Moderate";
  if (uv < 8) return "High";
  if (uv < 11) return "Very high";
  return "Extreme";
}

const RECENT_KEY = "rtw:recent";
const UNIT_KEY = "rtw:unit";

export function loadRecent(): Place[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    return raw ? (JSON.parse(raw) as Place[]) : [];
  } catch {
    return [];
  }
}

export function pushRecent(p: Place): Place[] {
  const list = [p, ...loadRecent().filter((x) => x.id !== p.id)].slice(0, 6);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(list));
  } catch {}
  return list;
}

export function loadUnit(): Unit {
  try {
    return localStorage.getItem(UNIT_KEY) === "F" ? "F" : "C";
  } catch {
    return "C";
  }
}

export function saveUnit(u: Unit) {
  try {
    localStorage.setItem(UNIT_KEY, u);
  } catch {}
}
