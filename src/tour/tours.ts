/**
 * Guiones de recorridos aéreos. Un guion es un JSON sencillo (paradas con cámara y rótulo),
 * así que se puede escribir a mano, pedírselo a Claude o generarlo a partir de los datos.
 */
import type { LngLat, PublicService } from '../core/types';
import { distanceKm } from '../core/geo';

export interface TourStop {
  name: string;
  subtitle?: string;
  center: LngLat;
  zoom: number;
  pitch: number;
  bearing: number;
  /** segundos que la cámara se queda girando alrededor de la parada */
  hold?: number;
}

export interface Tour {
  id: string;
  title: string;
  description?: string;
  stops: TourStop[];
}

export const LANDMARK_TOUR: Tour = {
  id: 'vuelo-buenos-aires',
  title: 'Vuelo por Buenos Aires',
  description: 'Del Obelisco al Río de la Plata: el centro, el puerto, La Boca, Recoleta y Palermo.',
  stops: [
    { name: 'Buenos Aires', subtitle: 'Gemelo digital de la ciudad', center: [-58.4100, -34.6100], zoom: 12.2, pitch: 45, bearing: -20, hold: 2 },
    { name: 'Obelisco', subtitle: 'La avenida 9 de Julio · 1936', center: [-58.38163, -34.60371], zoom: 16.4, pitch: 66, bearing: 0, hold: 3.5 },
    { name: 'Teatro Colón', subtitle: 'Uno de los grandes teatros de ópera del mundo', center: [-58.38319, -34.60109], zoom: 17, pitch: 66, bearing: -60, hold: 3.5 },
    { name: 'Congreso de la Nación', subtitle: 'Al final de la Avenida de Mayo', center: [-58.39271, -34.60980], zoom: 16.8, pitch: 64, bearing: 270, hold: 3.5 },
    { name: 'Plaza de Mayo', subtitle: 'Casa Rosada, Cabildo y Catedral', center: [-58.37218, -34.60845], zoom: 16.4, pitch: 62, bearing: 80, hold: 4 },
    { name: 'Puerto Madero', subtitle: 'Los antiguos diques y el Puente de la Mujer', center: [-58.36400, -34.60900], zoom: 15.4, pitch: 62, bearing: 20, hold: 3.5 },
    { name: 'La Boca', subtitle: 'Caminito y La Bombonera', center: [-58.36350, -34.63750], zoom: 15.8, pitch: 62, bearing: -30, hold: 3.5 },
    { name: 'Recoleta', subtitle: 'El cementerio y la Floralis Genérica', center: [-58.39350, -34.58500], zoom: 15.6, pitch: 62, bearing: 40, hold: 3.5 },
    { name: 'Bosques de Palermo', subtitle: 'Lagos, rosedal y planetario', center: [-58.41400, -34.57250], zoom: 15, pitch: 60, bearing: 120, hold: 3.5 },
    { name: 'Buenos Aires', subtitle: 'Gemelo Digital Buenos Aires', center: [-58.4000, -34.6000], zoom: 12.6, pitch: 50, bearing: 200, hold: 3 },
  ],
};

/** Valida un guion cargado desde un archivo JSON y lo normaliza. */
export function parseTour(json: unknown): Tour {
  const t = json as Partial<Tour>;
  if (!t || typeof t !== 'object' || !Array.isArray(t.stops) || t.stops.length < 2) {
    throw new Error('El guion necesita al menos dos paradas («stops»)');
  }
  const num = (v: unknown, def: number, lo: number, hi: number) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : def;
  };
  const stops = t.stops.map((s, i): TourStop => {
    const c = (s as TourStop).center;
    if (!Array.isArray(c) || c.length !== 2 || !c.every((v) => Number.isFinite(Number(v)))) {
      throw new Error(`La parada ${i + 1} no tiene unas coordenadas «center» válidas [lng, lat]`);
    }
    const [lng, lat] = [Number(c[0]), Number(c[1])];
    if (Math.abs(lng) > 180 || Math.abs(lat) > 85) throw new Error(`La parada ${i + 1} tiene coordenadas fuera de rango`);
    return {
      name: String((s as TourStop).name ?? `Parada ${i + 1}`),
      subtitle: (s as TourStop).subtitle ? String((s as TourStop).subtitle) : undefined,
      center: [lng, lat],
      zoom: num((s as TourStop).zoom, 15.5, 3, 20),
      pitch: num((s as TourStop).pitch, 60, 0, 75),
      bearing: num((s as TourStop).bearing, 0, -360, 360),
      hold: num((s as TourStop).hold, 3, 0, 30),
    };
  });
  return { id: String(t.id ?? 'guion-propio'), title: String(t.title ?? 'Recorrido'), description: t.description ? String(t.description) : undefined, stops };
}

/** Ordena paradas para un recorrido corto (vecino más próximo desde la más al oeste). */
function orderByProximity<T extends { lngLat: LngLat }>(items: T[]): T[] {
  if (items.length < 3) return items;
  const rest = [...items];
  rest.sort((a, b) => a.lngLat[0] - b.lngLat[0]);
  const out = [rest.shift()!];
  while (rest.length) {
    const last = out[out.length - 1].lngLat;
    let bi = 0;
    rest.forEach((x, i) => { if (distanceKm(last, x.lngLat) < distanceKm(last, rest[bi].lngLat)) bi = i; });
    out.push(rest.splice(bi, 1)[0]);
  }
  return out;
}

/**
 * Recorrido generado con los datos del gemelo (p. ej. hospitales públicos o mercados).
 * Las cámaras van rotando para que cada parada se vea desde otro ángulo.
 */
export function tourFromServices(services: PublicService[], opts: { title: string; filter: (s: PublicService) => boolean; max?: number }): Tour | undefined {
  const picked = orderByProximity(services.filter(opts.filter)).slice(0, opts.max ?? 8);
  if (picked.length < 2) return undefined;
  const mid: LngLat = [picked.reduce((a, s) => a + s.lngLat[0], 0) / picked.length, picked.reduce((a, s) => a + s.lngLat[1], 0) / picked.length];
  return {
    id: `datos-${opts.title.toLowerCase().replace(/\s+/g, '-')}`,
    title: opts.title,
    description: 'Recorrido generado automáticamente a partir de los datos abiertos de la Ciudad de Buenos Aires.',
    stops: [
      { name: opts.title, subtitle: `${picked.length} paradas · datos abiertos de BA Data`, center: mid, zoom: 12.6, pitch: 45, bearing: -15, hold: 2 },
      ...picked.map((s, i): TourStop => ({
        name: s.name, subtitle: [s.kind, s.address].filter(Boolean).join(' · '),
        center: s.lngLat, zoom: 16.8, pitch: 65, bearing: (i * 67) % 360, hold: 3,
      })),
      { name: 'Buenos Aires', subtitle: 'Gemelo Digital Buenos Aires', center: mid, zoom: 12.8, pitch: 50, bearing: 40, hold: 2.5 },
    ],
  };
}
