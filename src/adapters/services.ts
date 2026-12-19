/**
 * Servicios públicos de la Ciudad de Buenos Aires.
 *
 * Proceden de BA Data (data.buenosaires.gob.ar): hospitales, CeSAC, escuelas estatales,
 * bibliotecas, museos, polideportivos, clubes de barrio, centros de jubilados, ferias,
 * comisarías, bomberos y sedes comunales. scripts/build-ba-data.mjs los descarga una vez
 * al mes (el portal no admite peticiones desde el navegador) y los deja en
 * public/data/servicios-ba.json, ya clasificados.
 */
import { zoneFor } from '../core/geo';
import type { LngLat, PublicService, ServiceCategory } from '../core/types';

export const SERVICE_CATEGORIES: { id: ServiceCategory; label: string; color: string }[] = [
  { id: 'health', label: 'Salud', color: '#2a78d6' },
  { id: 'education', label: 'Educación', color: '#eb6834' },
  { id: 'culture', label: 'Cultura', color: '#1baf7a' },
  { id: 'sport', label: 'Deporte', color: '#eda100' },
  { id: 'social', label: 'Servicios sociales', color: '#e87ba4' },
  { id: 'market', label: 'Ferias', color: '#008300' },
  { id: 'administration', label: 'Sedes comunales', color: '#6250d6' },
  { id: 'emergency', label: 'Emergencias y seguridad', color: '#e34948' },
];

/** Registro compacto del archivo generado. */
export interface ServiceItem {
  c: ServiceCategory;
  k: string;
  n: string;
  ll: LngLat;
  /** dirección, teléfono, web, horario, detalle */
  a?: string;
  t?: string;
  w?: string;
  h?: string;
  d?: string;
  /** hospital con guardia */
  e?: 1;
  /** número de comuna */
  z?: number;
}

export interface ServicesDoc {
  built: string;
  sources: { id: string; name: string; url: string }[];
  items: ServiceItem[];
}

const CATS = new Set(SERVICE_CATEGORIES.map((c) => c.id));

export function parseServices(doc: ServicesDoc): PublicService[] {
  const out: PublicService[] = [];
  doc.items.forEach((x, i) => {
    if (!CATS.has(x.c) || !Array.isArray(x.ll) || !x.n) return;
    out.push({
      id: `ba-${x.c}-${i}`,
      name: x.n,
      category: x.c,
      kind: x.k,
      lngLat: x.ll,
      zoneId: x.z ? `comuna-${x.z}` : zoneFor(x.ll),
      address: x.a,
      phone: x.t,
      website: x.w && /^https?:\/\//.test(x.w) ? x.w : undefined,
      openingHours: x.h,
      emergency: x.e === 1 || undefined,
      publicFunded: true,
      detail: x.d,
    });
  });
  return out;
}

const CACHE_KEY = 'ba-twin-services-v1';
export const SERVICES_TTL = 24 * 3600_000;

export function readServicesCache(): { t: number; data: PublicService[] } | undefined {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
}

function writeServicesCache(data: PublicService[]) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), data }));
  } catch {
    /* sin espacio o almacenamiento bloqueado: se vuelve a pedir la próxima vez */
  }
}

export async function fetchServices(): Promise<PublicService[]> {
  const r = await fetch(`${import.meta.env.BASE_URL}data/servicios-ba.json`);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const data = parseServices((await r.json()) as ServicesDoc);
  if (!data.length) throw new Error('archivo vacío');
  writeServicesCache(data);
  return data;
}
