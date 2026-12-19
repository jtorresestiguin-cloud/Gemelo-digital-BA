import { afterEach, describe, expect, it } from 'vitest';
import { approximateDistricts, parseDistricts } from './districts';
import { polygonsContain, setDistrictPolygons, zoneFor } from '../core/geo';
import { ZONES } from '../data/static';

afterEach(() => setDistrictPolygons(null));

describe('comunas', () => {
  it('los polígonos aproximados contienen su propio centroide', () => {
    const d = approximateDistricts();
    expect(d).toHaveLength(ZONES.length);
    for (const z of ZONES) expect(polygonsContain(d.find((x) => x.zoneId === z.id)!.polygons, z.center)).toBe(true);
  });

  it('con polígonos cargados, zoneFor usa punto-en-polígono (y respeta huecos)', () => {
    const square = (x: number, y: number, s: number) => [[x, y], [x + s, y], [x + s, y + s], [x, y + s], [x, y]] as [number, number][];
    setDistrictPolygons([
      { zoneId: 'comuna-6', polygons: [[square(-58.40, -34.62, 0.02), square(-58.395, -34.615, 0.005)]] },
    ]);
    // dentro del cuadrado: aunque el centroide más cercano sea otro, manda el polígono
    expect(zoneFor([-58.398, -34.602])).toBe('comuna-6');
    // en el hueco: cae al centroide más cercano
    expect(zoneFor([-58.393, -34.613])).not.toBe('comuna-6');
  });

  it('reconoce las comunas oficiales por código o por nombre', () => {
    const poly = { type: 'Polygon', coordinates: [[[-58.38, -34.61], [-58.37, -34.61], [-58.37, -34.60], [-58.38, -34.61]]] };
    const features = ZONES.map((z, i) => ({
      geometry: poly,
      properties: i % 2 ? { comuna: z.code } : { nombre: z.name.toUpperCase() },
    }));
    expect(parseDistricts({ features }).map((d) => d.zoneId).sort()).toEqual(ZONES.map((z) => z.id).sort());
  });
});
