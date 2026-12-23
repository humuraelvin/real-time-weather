export type IconKind =
  | "clear"
  | "partly"
  | "cloudy"
  | "fog"
  | "drizzle"
  | "rain"
  | "snow"
  | "storm";

export interface WmoInfo {
  label: string;
  kind: IconKind;
}

const TABLE: Record<number, WmoInfo> = {
  0: { label: "Clear sky", kind: "clear" },
  1: { label: "Mainly clear", kind: "clear" },
  2: { label: "Partly cloudy", kind: "partly" },
  3: { label: "Overcast", kind: "cloudy" },
  45: { label: "Fog", kind: "fog" },
  48: { label: "Icy fog", kind: "fog" },
  51: { label: "Light drizzle", kind: "drizzle" },
  53: { label: "Drizzle", kind: "drizzle" },
  55: { label: "Heavy drizzle", kind: "drizzle" },
  56: { label: "Freezing drizzle", kind: "drizzle" },
  57: { label: "Heavy freezing drizzle", kind: "drizzle" },
  61: { label: "Light rain", kind: "rain" },
  63: { label: "Rain", kind: "rain" },
  65: { label: "Heavy rain", kind: "rain" },
  66: { label: "Freezing rain", kind: "rain" },
  67: { label: "Heavy freezing rain", kind: "rain" },
  71: { label: "Light snow", kind: "snow" },
  73: { label: "Snow", kind: "snow" },
  75: { label: "Heavy snow", kind: "snow" },
  77: { label: "Snow grains", kind: "snow" },
  80: { label: "Light showers", kind: "rain" },
  81: { label: "Showers", kind: "rain" },
  82: { label: "Violent showers", kind: "rain" },
  85: { label: "Snow showers", kind: "snow" },
  86: { label: "Heavy snow showers", kind: "snow" },
  95: { label: "Thunderstorm", kind: "storm" },
  96: { label: "Thunderstorm with hail", kind: "storm" },
  99: { label: "Thunderstorm with heavy hail", kind: "storm" },
};

export function wmo(code: number | undefined | null): WmoInfo {
  if (code == null) return { label: "Unknown", kind: "cloudy" };
  return TABLE[code] ?? { label: "Unsettled", kind: "cloudy" };
}

export type Phase = "day" | "night" | "dawn" | "dusk";

/** Pick the sky phase from a local ISO time string (Open-Meteo returns local time with timezone=auto). */
export function phaseFor(localTime: string, isDay: boolean, sunrise?: string, sunset?: string): Phase {
  const h = Number(localTime.slice(11, 13));
  const m = Number(localTime.slice(14, 16));
  const t = h + m / 60;
  const sr = sunrise ? Number(sunrise.slice(11, 13)) + Number(sunrise.slice(14, 16)) / 60 : 6;
  const ss = sunset ? Number(sunset.slice(11, 13)) + Number(sunset.slice(14, 16)) / 60 : 18;
  if (Math.abs(t - sr) <= 0.75) return "dawn";
  if (Math.abs(t - ss) <= 0.75) return "dusk";
  return isDay ? "day" : "night";
}

export function skyTheme(kind: IconKind, phase: Phase): string {
  if (phase === "dawn" || phase === "dusk") {
    if (kind === "clear" || kind === "partly") return "sky-golden";
    if (kind === "storm") return "sky-storm";
    if (kind === "rain" || kind === "drizzle") return "sky-rain-night";
    return "sky-cloudy-night";
  }
  const night = phase === "night";
  switch (kind) {
    case "clear":
      return night ? "sky-clear-night" : "sky-clear-day";
    case "partly":
      return night ? "sky-clear-night" : "sky-partly-day";
    case "cloudy":
      return night ? "sky-cloudy-night" : "sky-cloudy-day";
    case "fog":
      return night ? "sky-cloudy-night" : "sky-fog";
    case "drizzle":
    case "rain":
      return night ? "sky-rain-night" : "sky-rain-day";
    case "snow":
      return night ? "sky-cloudy-night" : "sky-snow";
    case "storm":
      return "sky-storm";
  }
}
