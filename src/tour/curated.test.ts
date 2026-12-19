import { describe, expect, it } from 'vitest';
import { CURATED_TOURS } from './curated';
import { parseTour } from './tours';
import { buildTimeline } from './camera';

describe('visitas guiadas temáticas', () => {
  it('tienen ids únicos', () => {
    const ids = CURATED_TOURS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(CURATED_TOURS.map((t) => [t.title, t] as const))('%s es un guion válido dentro de Buenos Aires', (_title, tour) => {
    expect(parseTour(JSON.parse(JSON.stringify(tour))).stops.length).toBe(tour.stops.length);
    expect(tour.stops.length).toBeGreaterThanOrEqual(5);
    for (const s of tour.stops) {
      const [lng, lat] = s.center;
      expect(lng).toBeGreaterThan(-58.54);
      expect(lng).toBeLessThan(-58.33);
      expect(lat).toBeGreaterThan(-34.71);
      expect(lat).toBeLessThan(-34.52);
    }
    expect(buildTimeline(tour).duration).toBeGreaterThan(10);
  });
});

import { MONUMENTS } from './monuments';
import { monumentHtml } from '../map/CityMap';

describe('fichas de monumentos', () => {
  it('cada monumento tiene texto, visita e id único y su ficha propia', () => {
    expect(MONUMENTS.length).toBeGreaterThan(35);
    expect(new Set(MONUMENTS.map((m) => m.id)).size).toBe(MONUMENTS.length);
    for (const m of MONUMENTS) {
      expect(m.info.text.length, m.name).toBeGreaterThan(20);
      expect(m.info.text.length, m.name).toBeLessThan(160);
      expect(m.tours.length).toBeGreaterThan(0);
      // ninguna parada se queda sin ficha propia (el subtítulo de la visita es más corto)
      expect(m.info.text.length, m.name).toBeGreaterThan(40);
    }
  });

  it('los monumentos repetidos se unen y enlazan a todas sus visitas', () => {
    const barolo = MONUMENTS.find((m) => m.name === 'Palacio Barolo')!;
    expect(barolo.tours.map((t) => t.id)).toEqual(expect.arrayContaining(['avenida-mayo', 'arquitectura']));
    const html = monumentHtml(barolo);
    expect(html).toContain('data-tour="arquitectura"');
    expect(html).toContain('google.com/maps/dir');
  });
});

describe('visitas por dentro', () => {
  it('los monumentos visitables muestran horario, precio y enlace oficial', () => {
    const visitable = MONUMENTS.filter((m) => m.info.visit);
    expect(visitable.map((m) => m.name)).toEqual(expect.arrayContaining(['Teatro Colón', 'Casa Rosada', 'Museo Nacional de Bellas Artes']));
    for (const m of visitable) expect(m.info.visit!.url).toMatch(/^https:\/\//);
    const html = monumentHtml(MONUMENTS.find((m) => m.name === 'Museo Nacional de Bellas Artes')!);
    expect(html).toContain('🎟 Gratis');
    expect(html).toContain('confirmar en la web oficial');
  });
});
