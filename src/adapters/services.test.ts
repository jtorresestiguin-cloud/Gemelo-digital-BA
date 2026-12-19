import { describe, expect, it } from 'vitest';
import { parseServices, type ServicesDoc } from './services';

describe('servicios de Buenos Aires', () => {
  const doc: ServicesDoc = {
    built: '2026-12-19',
    sources: [],
    items: [
      { c: 'health', k: 'Hospital General de Agudos', n: 'Hospital Argerich', ll: [-58.3655, -34.6276], a: 'Pi y Margall 750', t: '4121-0700', w: 'https://www.buenosaires.gob.ar', e: 1, z: 4 },
      { c: 'culture', k: 'Museo', n: 'Museo de Arte Moderno', ll: [-58.3717, -34.6221] },
      { c: 'unknown' as never, k: 'x', n: 'descartado', ll: [-58.4, -34.6] },
      { c: 'sport', k: 'Polideportivo', n: '', ll: [-58.4, -34.6] },
    ],
  };
  it('convierte los registros compactos y descarta los inválidos', () => {
    const s = parseServices(doc);
    expect(s).toHaveLength(2);
    expect(s[0]).toMatchObject({ name: 'Hospital Argerich', category: 'health', zoneId: 'comuna-4', emergency: true, phone: '4121-0700', address: 'Pi y Margall 750' });
    expect(s[1].emergency).toBeUndefined();
    expect(s[1].zoneId).toMatch(/^comuna-\d+$/);
  });
});
