import { describe, expect, it } from 'vitest';
import { CAPAS, capaById, capaRows } from './catalog';
import { capaHtml } from '../map/CityMap';

describe('capas temáticas', () => {
  it('tienen ids únicos y fuente', () => {
    expect(new Set(CAPAS.map((c) => c.id)).size).toBe(CAPAS.length);
    for (const c of CAPAS) expect(c.source.length).toBeGreaterThan(5);
  });

  it('leen las filas de la ficha tanto en lista como en texto JSON (como las devuelve MapLibre)', () => {
    const rows: [string, string][] = [['Dirección', 'Defensa 963'], ['Teléfono', '4300-0000']];
    expect(capaRows({ i: rows })).toEqual(rows);
    expect(capaRows({ i: JSON.stringify(rows) })).toEqual(rows);
    expect(capaRows({ i: 'no es json' })).toEqual([]);
    expect(capaRows({ h: 12 })).toEqual([['Altura', '12 m']]);
  });

  it('la ficha escapa el texto y enlaza la web', () => {
    const html = capaHtml(capaById('teatros')!, { n: 'Teatro <b>', i: [['Web', 'www.teatro.com.ar']] });
    expect(html).toContain('Teatro &lt;b&gt;');
    expect(html).toContain('href="https://www.teatro.com.ar"');
    expect(html).toContain('BA Data');
  });
});
