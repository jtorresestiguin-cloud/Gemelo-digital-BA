/**
 * «Ahora en Buenos Aires»: tiempo y calidad del aire en vivo (Open-Meteo, gratuito, sin clave, con CORS).
 * Se refresca cada 10 minutos; el tiempo se actualiza cada 15 min y el aire cada hora en origen.
 */
import { CITY_CENTER } from '../data/static';

export interface Ahora {
  temp: number;
  feels: number;
  humidity: number;
  rain: number;
  wind: number;
  windDir: number;
  code: number;
  day: boolean;
  aqi?: number;
  pm25?: number;
  pm10?: number;
  no2?: number;
  o3?: number;
  at: number;
}

const [LON, LAT] = CITY_CENTER;
const TZ = 'America/Argentina/Buenos_Aires';
export const WEATHER_URL = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,wind_speed_10m,wind_direction_10m,is_day&timezone=${encodeURIComponent(TZ)}`;
export const AIR_URL = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${LAT}&longitude=${LON}&current=us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone`;

/** Códigos meteorológicos WMO → icono y texto. */
export function weatherText(code: number, day = true): { icon: string; text: string } {
  if (code === 0) return { icon: day ? '☀️' : '🌙', text: 'Despejado' };
  if (code <= 2) return { icon: day ? '🌤️' : '🌙', text: 'Poco nuboso' };
  if (code === 3) return { icon: '☁️', text: 'Nublado' };
  if (code === 45 || code === 48) return { icon: '🌫️', text: 'Niebla' };
  if (code >= 51 && code <= 57) return { icon: '🌦️', text: 'Llovizna' };
  if (code >= 61 && code <= 67) return { icon: '🌧️', text: 'Lluvia' };
  if (code >= 71 && code <= 77) return { icon: '🌨️', text: 'Nieve' };
  if (code >= 80 && code <= 82) return { icon: '🌧️', text: 'Chaparrones' };
  if (code >= 95) return { icon: '⛈️', text: 'Tormenta' };
  return { icon: '🌡️', text: 'Variable' };
}

/** Índice de calidad del aire (escala US AQI, la habitual en Argentina) → nivel y color. */
export function aqiLevel(aqi: number): { text: string; color: string; tone: 'ok' | 'warn' | 'bad' } {
  if (aqi <= 50) return { text: 'Buena', color: '#16a34a', tone: 'ok' };
  if (aqi <= 100) return { text: 'Moderada', color: '#ca8a04', tone: 'warn' };
  if (aqi <= 150) return { text: 'Mala para sensibles', color: '#ea580c', tone: 'bad' };
  if (aqi <= 200) return { text: 'Mala', color: '#dc2626', tone: 'bad' };
  return { text: 'Muy mala', color: '#7e22ce', tone: 'bad' };
}

const COMPASS = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
export const windFrom = (deg: number) => COMPASS[Math.round((((deg % 360) + 360) % 360) / 45) % 8];

type Cur = Record<string, number>;

export function parseAhora(w: { current?: Cur }, a: { current?: Cur } | null, now = Date.now()): Ahora {
  const c = w.current;
  if (!c || typeof c.temperature_2m !== 'number') throw new Error('sin datos del tiempo');
  const q = a?.current ?? {};
  const n = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : undefined);
  return {
    temp: c.temperature_2m, feels: n(c.apparent_temperature) ?? c.temperature_2m, humidity: n(c.relative_humidity_2m) ?? 0,
    rain: n(c.precipitation) ?? 0, wind: n(c.wind_speed_10m) ?? 0, windDir: n(c.wind_direction_10m) ?? 0,
    code: n(c.weather_code) ?? -1, day: c.is_day !== 0,
    aqi: n(q.us_aqi), pm25: n(q.pm2_5), pm10: n(q.pm10), no2: n(q.nitrogen_dioxide), o3: n(q.ozone), at: now,
  };
}

export async function fetchAhora(): Promise<Ahora> {
  const get = async (u: string) => {
    const r = await fetch(u, { signal: AbortSignal.timeout(12_000) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json();
  };
  const [w, a] = await Promise.all([get(WEATHER_URL), get(AIR_URL).catch(() => null)]);
  return parseAhora(w, a);
}
