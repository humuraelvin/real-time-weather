# Real-Time Weather

Live weather for any city: current conditions, the next 24 hours, a temperature and rain-chance chart, and a 7-day forecast. Data comes from the free, keyless [Open-Meteo](https://open-meteo.com/) APIs, so nothing needs configuring.

## Live demo

**https://real-time-weather-pi.vercel.app**

- Search any city (with suggestions) or use the location button
- Animated weather icons and a sky that shifts with conditions and time of day
- 24-hour strip, hourly temperature / rain-chance chart, 7-day outlook
- °C / °F toggle and recent searches, remembered in your browser
- Default city: Kigali

### Run locally

```bash
cd frontend
npm install
npm run dev
# open http://localhost:3000
```

Build for production with `npm run build && npm start`.

## Project layout

- `frontend/` - Next.js 15 (App Router), TypeScript, Tailwind CSS v4, Recharts, lucide-react
  - `app/` - layout, page, global styles (sky themes and icon animations)
  - `components/` - search, current conditions, hourly strip, chart, 7-day forecast
  - `lib/` - Open-Meteo client, WMO weather-code mapping, unit conversion, localStorage helpers
- `frontend/legacy/` - the original Create React App version (OpenWeatherMap), kept for history

## Data

- Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
- Forecast: `https://api.open-meteo.com/v1/forecast` (current, hourly and daily fields, `timezone=auto`)
- Reverse geocoding for the location button: BigDataCloud's free client endpoint (no key)

No API keys are used or required.
