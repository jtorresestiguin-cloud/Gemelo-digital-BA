/**
 * Límites de las 15 comunas. Oficiales desde BA Data (public/data/comunas-ba.json, generado
 * por scripts/build-ba-data.mjs); si faltan, polígonos aproximados de Voronoi a partir de los
 * centros (coinciden exactamente con la asignación por centro más cercano).
 */
import { Delaunay } from 'd3-delaunay';
import type { LngLat } from '../core/types';
import type { Polygons } from '../core/geo';
import { CITY_BOUNDS, ZONES } from '../data/static';

export interface District {
  zoneId: string;
  name: string;
  polygons: Polygons;
}


const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

interface Feature { geometry: { type: string; coordinates: unknown } | null; properties: Record<string, unknown> }

export function parseDistricts(fc: { features: Feature[] }): District[] {
  const byCode = new Map(ZONES.map((z) => [z.code, z]));
  const byName = new Map(ZONES.map((z) => [norm(z.name), z]));
  const byZone = new Map<string, District>();
  for (const f of fc.features) {
    if (!f.geometry) continue;
    const p = f.properties ?? {};
    const code = Number(p.comuna ?? p.coddistrit ?? p.codigo);
    const name = String(p.nombre ?? p.name ?? p.nom ?? '');
    const zone = byCode.get(code) ?? byName.get(norm(name));
    if (!zone) continue;
    const polygons: Polygons =
      f.geometry.type === 'Polygon' ? [f.geometry.coordinates as LngLat[][]]
      : f.geometry.type === 'MultiPolygon' ? (f.geometry.coordinates as LngLat[][][])
      : [];
    if (!polygons.length) continue;
    // un distrito puede venir en varias entidades: se unen sus polígonos
    const prev = byZone.get(zone.id);
    byZone.set(zone.id, { zoneId: zone.id, name: zone.name, polygons: [...(prev?.polygons ?? []), ...polygons] });
  }
  const out = [...byZone.values()];
  if (out.length < ZONES.length / 2) throw new Error(`solo se reconocieron ${out.length} distritos`);
  return out;
}

export function approximateDistricts(): District[] {
  const [[x0, y0], [x1, y1]] = CITY_BOUNDS;
  const voronoi = Delaunay.from(ZONES.map((z) => z.center)).voronoi([x0, y0, x1, y1]);
  return ZONES.map((z, i) => ({
    zoneId: z.id,
    name: z.name,
    polygons: [[(voronoi.cellPolygon(i) ?? []) as LngLat[]]],
  }));
}

export async function fetchDistricts(): Promise<District[]> {
  const r = await fetch(`${import.meta.env.BASE_URL}data/comunas-ba.json`);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return parseDistricts(await r.json());
}
