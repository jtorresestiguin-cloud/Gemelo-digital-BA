/**
 * Catálogo de capas temáticas de Buenos Aires (datos de BA Data, generados por
 * scripts/build-ba-capas.mjs en public/data/capas/<id>.json).
 */
export type CapaKind = 'point' | 'line' | 'fill';

export interface CapaDef {
  id: string;
  label: string;
  icon: string;
  kind: CapaKind;
  /** color fijo; las entidades con propiedad `c` usan su propio color */
  color: string;
  /** a partir de qué zoom se dibuja (capas muy densas) */
  minzoom?: number;
  /** a partir de qué zoom se rotulan los nombres (sin valor, no se rotulan) */
  labelZoom?: number;
  /** radio del punto en píxeles */
  radius?: number;
  /** capas con muchos puntos: al alejarse se agrupan en círculos con el número de puntos */
  cluster?: boolean;
  hint?: string;
  source: string;
}

export interface CapaGroup {
  id: string;
  label: string;
  capas: CapaDef[];
}

const BA = 'BA Data · Gobierno de la Ciudad de Buenos Aires';

export const CAPA_GROUPS: CapaGroup[] = [
  {
    id: 'transporte', label: 'Transporte', capas: [
      { id: 'subte-lineas', label: 'Líneas de subte', icon: '🚇', kind: 'line', color: '#64748b', source: `${BA} (SBASE)` },
      { id: 'subte-estaciones', label: 'Estaciones de subte', icon: 'Ⓢ', kind: 'point', color: '#64748b', radius: 5, labelZoom: 14, source: `${BA} (SBASE)` },
      { id: 'subte-bocas', label: 'Bocas de subte (accesibilidad)', icon: '♿', kind: 'point', color: '#64748b', radius: 3.5, minzoom: 14, hint: 'Se ven al acercarse. Toca una para saber si tiene ascensor o rampa.', source: `${BA} (SBASE)` },
      { id: 'ecobici', label: 'Estaciones de EcoBici', icon: '🚲', kind: 'point', cluster: true, color: '#f59e0b', radius: 4, source: BA },
    ],
  },
  {
    id: 'verde', label: 'Verde y medio ambiente', capas: [
      { id: 'espacios-verdes', label: 'Plazas y parques', icon: '🌳', kind: 'fill', color: '#22c55e', source: BA },
      { id: 'arbolado', label: 'Arbolado de plazas y parques', icon: '🌲', kind: 'point', color: '#15803d', radius: 2.5, minzoom: 15, hint: 'Más de 50.000 árboles: se ven al acercarse.', source: BA },
      { id: 'puntos-verdes', label: 'Puntos Verdes (reciclaje)', icon: '♻️', kind: 'point', color: '#16a34a', radius: 6, source: `${BA} (Agencia de Protección Ambiental)` },
      { id: 'aire', label: 'Calidad del aire', icon: '🌬', kind: 'point', color: '#0ea5e9', radius: 9, labelZoom: 11, hint: 'Estaciones de la Agencia de Protección Ambiental, con su último dato publicado.', source: `${BA} (Agencia de Protección Ambiental)` },
    ],
  },
  {
    id: 'salud', label: 'Salud', capas: [
      { id: 'farmacias', label: 'Farmacias', icon: '💊', kind: 'point', cluster: true, color: '#10b981', radius: 3.5, source: BA },
      { id: 'maternidades', label: 'Hospitales con maternidad', icon: '👶', kind: 'point', color: '#ec4899', radius: 7, labelZoom: 13, source: BA },
    ],
  },
  {
    id: 'ciudad', label: 'Ciudad', capas: [
      { id: 'barrios', label: 'Barrios (48)', icon: '🏘', kind: 'fill', color: '#a78bfa', labelZoom: 11.5, source: BA },
      { id: 'barrios-populares', label: 'Barrios populares', icon: '🏚', kind: 'fill', color: '#f97316', source: `${BA} (Desarrollo Humano y Hábitat)` },
      { id: 'wifi', label: 'Wi-Fi público', icon: '📶', kind: 'point', cluster: true, color: '#3b82f6', radius: 3.5, source: BA },
      { id: 'edificios-publicos', label: 'Edificios públicos', icon: '🏛', kind: 'point', cluster: true, color: '#6366f1', radius: 3.5, source: BA },
    ],
  },
  {
    id: 'cultura', label: 'Cultura y ocio', capas: [
      { id: 'teatros', label: 'Teatros', icon: '🎭', kind: 'point', cluster: true, color: '#e11d48', radius: 4, source: `${BA} (Cultura)` },
      { id: 'cines', label: 'Salas de cine', icon: '🎬', kind: 'point', color: '#9333ea', radius: 5, source: `${BA} (Cultura)` },
      { id: 'bares-notables', label: 'Bares notables', icon: '☕', kind: 'point', color: '#b45309', radius: 5, source: `${BA} (Cultura)` },
      { id: 'milongas', label: 'Milongas y tanguerías', icon: '💃', kind: 'point', color: '#be123c', radius: 5, source: `${BA} (Cultura)` },
      { id: 'murales', label: 'Murales', icon: '🎨', kind: 'point', cluster: true, color: '#d946ef', radius: 4, source: `${BA} (Cultura)` },
      { id: 'calesitas', label: 'Calesitas', icon: '🎠', kind: 'point', color: '#f472b6', radius: 5, source: `${BA} (Cultura)` },
      { id: 'fuentes', label: 'Fuentes', icon: '⛲', kind: 'point', cluster: true, color: '#06b6d4', radius: 4, source: BA },
    ],
  },
];

export const CAPAS: CapaDef[] = CAPA_GROUPS.flatMap((g) => g.capas);
export const capaById = (id: string) => CAPAS.find((c) => c.id === id);

/** Colores oficiales de las líneas de subte (para la leyenda). */
export const SUBTE_LINES: [string, string][] = [
  ['A', '#18cdf3'], ['B', '#eb0909'], ['C', '#233aa8'], ['D', '#029a3b'], ['E', '#6d2d91'], ['H', '#ffd400'],
];

/** Filas de la ficha de una entidad: vienen como lista o, al pasar por MapLibre, como texto JSON. */
export function capaRows(p: Record<string, unknown>): [string, string][] {
  let i = p.i;
  if (typeof i === 'string') {
    try { i = JSON.parse(i); } catch { i = []; }
  }
  const out = Array.isArray(i) ? (i as unknown[]).filter((r): r is [string, string] => Array.isArray(r) && r.length === 2).map(([k, v]) => [String(k), String(v)] as [string, string]) : [];
  if (typeof p.h === 'number' && p.h > 0) out.unshift(['Altura', `${p.h} m`]);
  return out;
}
