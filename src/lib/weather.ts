import type { BilingualText, WeatherAlertState } from '../types/app';

const CACHE_KEY = 'ddembe_weather_cache_v1';

const DEFAULT_LAT = 0.3476;
const DEFAULT_LON = 32.5825;

function decodeWmoCode(code: number): { text: BilingualText; severity: 'normal' | 'advisory' | 'severe' } {
  if (code >= 95) {
    return {
      text: { en: 'Thunderstorm alert', lg: 'Okubwatuka n’enkuba ey’amaanyi' },
      severity: 'severe',
    };
  }
  if (code >= 80) {
    return {
      text: { en: 'Heavy rain showers', lg: 'Enkuba ey’amaanyi' },
      severity: 'advisory',
    };
  }
  if (code >= 61 && code <= 67) {
    return {
      text: { en: 'Persistent rainfall', lg: 'Enkuba etonnya' },
      severity: code >= 65 ? 'advisory' : 'normal',
    };
  }
  if (code >= 51 && code <= 57) {
    return {
      text: { en: 'Light drizzle', lg: 'Enkuba etono' },
      severity: 'normal',
    };
  }
  if (code === 45 || code === 48) {
    return {
      text: { en: 'Low visibility fog', lg: 'Olufu olw’oku nguudo' },
      severity: 'advisory',
    };
  }
  if (code === 3) {
    return { text: { en: 'Overcast skies', lg: 'Ebire bingi' }, severity: 'normal' };
  }
  if (code === 1 || code === 2) {
    return { text: { en: 'Partly cloudy', lg: 'Ebire bitono' }, severity: 'normal' };
  }
  return { text: { en: 'Clear skies', lg: 'Obudde bwerufu' }, severity: 'normal' };
}

export function getCachedWeather(): WeatherAlertState | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as WeatherAlertState;
  } catch {
    return null;
  }
}

export async function fetchLocalWeatherAlerts(
  lat?: number,
  lon?: number,
  locationLabel?: string
): Promise<WeatherAlertState> {
  const useLat = typeof lat === 'number' ? lat : DEFAULT_LAT;
  const useLon = typeof lon === 'number' ? lon : DEFAULT_LON;
  const label =
    locationLabel || (typeof lat === 'number' ? `${useLat.toFixed(2)}°, ${useLon.toFixed(2)}°` : 'Kampala');

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${useLat}&longitude=${useLon}&current=temperature_2m,precipitation,weather_code,wind_speed_10m&daily=precipitation_sum,wind_speed_10m_max&timezone=auto&forecast_days=1`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Weather service unavailable');
  }
  const data = await response.json();
  const code = Number(data?.current?.weather_code ?? 0);
  const temp = typeof data?.current?.temperature_2m === 'number' ? Math.round(data.current.temperature_2m) : null;
  const wind = typeof data?.current?.wind_speed_10m === 'number' ? Math.round(data.current.wind_speed_10m) : null;
  const precip = typeof data?.current?.precipitation === 'number' ? data.current.precipitation : 0;
  const maxPrecip = Number(data?.daily?.precipitation_sum?.[0] ?? 0);
  const maxWind = Number(data?.daily?.wind_speed_10m_max?.[0] ?? 0);

  const decoded = decodeWmoCode(code);
  const alerts: BilingualText[] = [];
  let severity = decoded.severity;

  if (code >= 95) {
    alerts.push({
      en: 'Thunderstorm risk detected. Seek sturdy indoor shelter and avoid flood-prone roads.',
      lg: 'Waliwo akabi k’enkuba n’okubwatuka. Dduka mu nyumba ey’amaanyi era weewale amazzi ku nguudo.',
    });
    severity = 'severe';
  }
  if (maxPrecip >= 25 || precip >= 8) {
    alerts.push({
      en: `Heavy rainfall forecast (${Math.round(Math.max(maxPrecip, precip))} mm). Watch for flash flooding in low-lying valleys.`,
      lg: `Enkuba y’amaanyi esuubirwa (${Math.round(Math.max(maxPrecip, precip))} mm). Weegendereze amataba.`,
    });
    if (severity === 'normal') severity = 'advisory';
  }
  if (maxWind >= 40 || (wind ?? 0) >= 35) {
    alerts.push({
      en: `High wind gusts up to ${Math.round(Math.max(maxWind, wind ?? 0))} km/h. Secure loose roofing and stay clear of trees.`,
      lg: `Empewo y’amaanyi (${Math.round(Math.max(maxWind, wind ?? 0))} km/h). Weewale emiti emikadde.`,
    });
    severity = 'severe';
  }

  const result: WeatherAlertState = {
    locationLabel: label,
    temperatureC: temp,
    windSpeedKmh: wind,
    precipitationMm: precip,
    conditionCode: code,
    conditionText: decoded.text,
    severity,
    alerts,
    updatedAt: Date.now(),
  };

  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(result));
  } catch {
    // Ignore storage quota issues
  }

  return result;
}
