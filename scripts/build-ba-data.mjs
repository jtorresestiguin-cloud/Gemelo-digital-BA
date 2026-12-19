/**
 * Descarga los datos abiertos de la Ciudad de Buenos Aires (BA Data, data.buenosaires.gob.ar)
 * y genera dos archivos compactos para la web:
 *   public/data/servicios-ba.json  servicios públicos clasificados por categoría
 *   public/data/comunas-ba.json    límites de las 15 comunas (simplificados)
 * Uso: node scripts/build-ba-data.mjs   (necesita acceso a cdn.buenosaires.gob.ar)
 */
import { mkdirSync, writeFileSync } from 'node:fs';

const CDN = 'https://cdn.buenosaires.gob.ar/datosabiertos/datasets/';
const UA = { 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36' };

const nominatim = (q) => fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=ar&viewbox=-58.54,-34.52,-58.33,-34.71&bounded=1&q=${encodeURIComponent(q)}`,
  { headers: { 'user-agent': 'gemelo-digital-ba/0.1 (open data demo)' } }).then((x) => x.json()).catch(() => []);

async function geojson(path) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(CDN + path, { headers: UA });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return JSON.parse((await r.text()).replace(/^\uFEFF/, ''));
    } catch (e) {
      if (i === 2) throw new Error(`${path}: ${e.message}`);
      await new Promise((res) => setTimeout(res, 3000));
    }
  }
}

const clean = (v) => {
  const s = v === null || v === undefined ? '' : String(v).replace(/\s+/g, ' ').trim();
  return s && !/^(null|s\/d|-|0)$/i.test(s) ? s : undefined;
};
const SMALL = new Set(['de', 'del', 'la', 'las', 'el', 'los', 'y', 'e', 'en', 'a', 'al', 'por', 'con']);
/** «MUSEO DE ARTE» → «Museo de Arte»; respeta lo que ya viene en mayúsculas y minúsculas. */
const title = (s) => {
  if (!s) return s;
  if (s !== s.toUpperCase()) return s;
  return s.toLowerCase().split(' ').map((w, i) => (i > 0 && SMALL.has(w) ? w : w.replace(/^(\p{L})/u, (c) => c.toUpperCase()))).join(' ')
    .replace(/\b(Caba|Gcba|Cesac|Ii|Iii|Iv|Vi|Vii)\b/g, (m) => m.toUpperCase());
};
const web = (v) => {
  const s = clean(v)?.split(/[\s|,;]+/)[0];
  if (!s || !/\./.test(s)) return undefined;
  return /^https?:\/\//i.test(s) ? s : `https://${s}`;
};
const comunaOf = (v) => {
  const n = Number(String(v ?? '').replace(/\D+/g, ''));
  return n >= 1 && n <= 15 ? n : undefined;
};
const round = (x) => Math.round(x * 1e5) / 1e5;
const inCity = ([x, y]) => x > -58.56 && x < -58.31 && y > -34.72 && y < -34.51;
const pointOf = (f) => {
  const g = f.geometry;
  const c = g?.type === 'Point' ? g.coordinates : g?.type === 'MultiPoint' ? g.coordinates[0] : undefined;
  if (c && inCity(c)) return [round(c[0]), round(c[1])];
  const p = f.properties ?? {};
  const x = Number(p.LONGITUD ?? p.long ?? p.x), y = Number(p.LATITUD ?? p.lat ?? p.y);
  return inCity([x, y]) ? [round(x), round(y)] : undefined;
};

const items = [];
const sources = [];
const stats = {};

async function add(id, name, dataset, path, map) {
  try {
    const fc = await geojson(path);
    let n = 0;
    for (const f of fc.features ?? []) {
      const p = f.properties ?? {};
      const at = pointOf(f);
      const r = at && map(p);
      if (!r || !r.n) continue;
      const it = { c: r.c, k: r.k, n: r.n, ll: at };
      for (const key of ['a', 't', 'w', 'h', 'd']) if (r[key]) it[key] = r[key];
      if (r.e) it.e = 1;
      const com = comunaOf(r.com);
      if (com) it.z = com;
      items.push(it);
      n++;
    }
    sources.push({ id, name, url: `https://data.buenosaires.gob.ar/dataset/${dataset}` });
    stats[id] = n;
    console.log(`✓ ${name}: ${n}`);
  } catch (e) {
    stats[id] = 0;
    console.log(`::warning::${name}: ${e.message}`);
  }
}

// ── Salud
await add('hospitales', 'Hospitales', 'hospitales', 'ministerio-de-salud/hospitales/hospitales.geojson', (p) => ({
  c: 'health', k: clean(p.tipo) ?? 'Hospital', n: clean(p.nombre), a: clean(p.dirreccion ?? p.direccion), t: clean(p.telefono), w: web(p.web),
  d: [clean(p.especialid), clean(p.atencion)].filter(Boolean).join(' · '),
  e: /agudos|niños/i.test(String(p.tipo)), com: p.comuna,
}));
await add('cesac', 'Centros de Salud y Acción Comunitaria', 'centros-salud-accion-comunitaria-cesac', 'ministerio-de-salud/centros-salud-accion-comunitaria-cesac/centros_salud_nivel_1_cesac.geojson', (p) => ({
  c: 'health', k: 'Centro de salud (CeSAC)', n: clean(p.nombre), a: clean(p.direccion), t: clean(p.telefono), w: web(p.web),
  d: clean(p.especialid), com: p.comuna,
}));
await add('cmb', 'Centros Médicos Barriales', 'centros-medicos-barriales', 'ministerio-de-salud/centros-medicos-barriales/centros_medicos_barriales.geojson', (p) => ({
  c: 'health', k: 'Centro médico barrial', n: clean(p.nombre), a: clean(p.direccion), t: clean(p.telefono), w: web(p.web), d: clean(p.esp), com: p.comuna,
}));

// ── Educación (solo gestión estatal)
const nivel = (s) => {
  const v = String(s ?? '').toLowerCase();
  const k = [];
  if (/jard[ií]n|inicial/.test(v)) k.push('Nivel inicial');
  if (/primario/.test(v)) k.push('Primaria');
  if (/secundario/.test(v)) k.push('Secundaria');
  if (/superior/.test(v)) k.push('Superior');
  if (/formaci[oó]n profesional/.test(v)) k.push('Formación profesional');
  return k.length ? k.join(' · ') : 'Centro educativo';
};
await add('escuelas', 'Establecimientos educativos (estatales)', 'establecimientos-educativos', 'ministerio-de-educacion/establecimientos-educativos/establecimientos_educativos.geojson', (p) => {
  if (!/estatal/i.test(String(p.gestion))) return undefined;
  return { c: 'education', k: nivel(p.nivel_moda), n: clean(p.nombre), a: clean(p.dirreccion ?? p.direccion), d: clean(p.tipo), com: p.comuna };
});

// ── Cultura
await add('bibliotecas', 'Bibliotecas', 'bibliotecas', 'ministerio-de-cultura/bibliotecas/bibliotecas.geojson', (p) => ({
  c: 'culture', k: clean(p.tipo) ?? 'Biblioteca', n: clean(p.nombre), a: clean(p.dirreccion ?? p.direccion), t: clean(p.telefono), w: web(p.web), com: p.comuna,
}));
await add('cultura', 'Espacios culturales (museos y centros culturales)', 'espacios-culturales', 'ministerio-de-cultura/espacios-culturales/espacios-culturales.geojson', (p) => {
  const f = String(p.FUNCION_PR ?? '');
  if (!/^(MUSEO|CENTRO CULTURAL)$/.test(f)) return undefined;
  return {
    c: 'culture', k: f === 'MUSEO' ? 'Museo' : 'Centro cultural', n: title(clean(p.ESTABLECIM)),
    a: title(clean(p.DIRECCION)?.replace(/,\s*CABA$/i, '')), t: clean(p.TELEFONO), w: web(p.WEB), com: p.COMUNA,
  };
});

// ── Deporte
await add('polideportivos', 'Polideportivos', 'polideportivos', 'vicejefatura-de-gobierno/polideportivos/polideportivos.geojson', (p) => ({
  c: 'sport', k: 'Polideportivo', n: clean(p.nombre), a: clean(p.dirreccion ?? p.direccion), t: clean(p.telefono),
  d: [clean(p.actividade), clean(p.ingreso) && `Ingreso: ${clean(p.ingreso)}`].filter(Boolean).join(' · '), com: p.comuna,
}));
await add('clubes', 'Clubes de barrio', 'clubes', 'vicejefatura-de-gobierno/clubes/clubes.geojson', (p) => {
  if (!/barrio/i.test(String(p.tipo))) return undefined;
  return { c: 'sport', k: 'Club de barrio', n: clean(p.nombre), a: clean(p.direccion), t: clean(p.telefono), w: web(p.web), d: clean(p.actividade), com: p.comuna };
});

// ── Servicios sociales
await add('jubilados', 'Centros de Jubilados', 'centros-jubilados', 'ministerio-de-desarrollo-humano-y-habitat/centros-jubilados/centros_de_jubilados.geojson', (p) => ({
  c: 'social', k: 'Centro de jubilados', n: clean(p.nombre), a: clean(p.direccion), d: clean(p.destinatar), com: p.comuna,
}));
await add('cpi', 'Centros de Primera Infancia', 'centros-primera-infancia', 'ministerio-de-desarrollo-humano-y-habitat/centros-primera-infancia/centros_de_primera_infancia.geojson', (p) => ({
  c: 'social', k: 'Centro de primera infancia', n: clean(p.nombre), a: clean(p.direccion), t: clean(p.telefono), h: clean(p.horario), d: clean(p.destinatar), com: p.comuna,
}));
await add('caf', 'Centros de Acción Familiar', 'centros-de-accion-familiar', 'ministerio-de-desarrollo-humano-y-habitat/centros-de-accion-familiar/centros_de_accion_familiar.geojson', (p) => ({
  c: 'social', k: 'Centro de acción familiar', n: clean(p.nombre), a: clean(p.direccion), t: clean(p.telefono), w: web(p.web), d: clean(p.destinatar), com: p.comuna,
}));

// ── Mercados
await add('ferias', 'Ferias Itinerantes de Abastecimiento Barrial', 'ferias-mercados', 'ministerio-de-espacio-publico-e-higiene-urbana/ferias-mercados/ferias-itinerantes-de-abastecimiento-barrial.geojson', (p) => {
  const dia = clean(p.dia);
  return {
    c: 'market', k: 'Feria itinerante (FIAB)', n: clean(p.nombre), a: clean(p.ubicacion) ?? title(clean(p.direccion)),
    h: [dia && dia[0] + dia.slice(1).toLowerCase(), clean(p.horario)].filter(Boolean).join(', '), d: clean(p.productos), com: p.comuna,
  };
});

// ── Emergencias y seguridad
await add('comisarias', 'Comisarías de la Policía de la Ciudad', 'comisarias-policia-ciudad', 'ministerio-de-justicia-y-seguridad/comisarias-policia-ciudad/comisarias_policia.geojson', (p) => ({
  c: 'emergency', k: 'Comisaría', n: clean(p.nombre), a: title(clean(p.direccion)), t: clean(p.telefonos), com: p.comuna,
}));
await add('bomberos', 'Cuarteles y destacamentos de bomberos', 'cuarteles-destacamentos-bomberos', 'ministerio-de-justicia-y-seguridad/cuarteles-destacamentos-bomberos/cuarteles_destacamentos_bomberos.geojson', (p) => ({
  c: 'emergency', k: `Bomberos · ${clean(p.tipo) ?? 'cuartel'}`, n: clean(p.dcia) ?? 'Bomberos', a: clean(p.direcci), t: clean(p.tel), d: clean(p.gestion), com: p.comuna,
}));

// ── Administración: sedes comunales (el archivo viene en coordenadas planas; se geolocalizan por su dirección)
try {
  const fc = await geojson('ministerio-de-educacion/sedes-comunales/sedes_comunales.geojson');
  let n = 0;
  for (const f of fc.features ?? []) {
    const p = f.properties ?? {};
    const dir = clean(p.dir);
    if (!dir) continue;
    let at = pointOf(f);
    if (!at) {
      await new Promise((res) => setTimeout(res, 1100));
      // «Lopez, Vicente 2050, 3 piso» → «Vicente Lopez 2050»; «Roca, Cnel. Av. 5252» → «Avenida Coronel Roca 5252»
      const street = dir.replace(/°/g, '').replace(/,?\s*\d+\s*piso.*$/i, '')
        .replace(/^([^,\d]+),\s*([^\d]+?)\s+(\d+)/, (_, a, b, n) => `${b} ${a} ${n}`)
        .replace(/\bPres\.\s*/g, 'Presidente ').replace(/\bCnel\.\s*/g, 'Coronel ').replace(/\bGral\.\s*/g, 'General ')
        .replace(/\s+/g, ' ').trim();
      const plain = /\bAv\.?\s/.test(street) ? `Avenida ${street.replace(/\bAv\.?\s*/, '')}` : street;
      // segundo intento sin iniciales («Presidente Uriburu Jose E. 1022» → «Presidente Uriburu Jose 1022»)
      let r = [];
      for (const cand of [plain, plain.replace(/\s\p{L}\.(?=\s)/gu, '')]) {
        const q = `${cand}, ${clean(p.bar) ?? ''}, Ciudad Autónoma de Buenos Aires`;
        r = await nominatim(q);
        if (r[0]) break;
        await new Promise((res) => setTimeout(res, 1100));
      }
      if (r[0]) at = [round(Number(r[0].lon)), round(Number(r[0].lat))];
    }
    if (!at) { console.log(`  sin ubicación: ${p.fna} (${dir})`); continue; }
    items.push({ c: 'administration', k: clean(p.gna) ?? 'Sede comunal', n: clean(p.fna) ?? 'Sede comunal', ll: at, a: dir, ...(web(p.web) ? { w: web(p.web) } : {}), ...(comunaOf(p.com) ? { z: comunaOf(p.com) } : {}) });
    n++;
  }
  sources.push({ id: 'sedes', name: 'Sedes Comunales', url: 'https://data.buenosaires.gob.ar/dataset/sedes-comunales' });
  stats.sedes = n;
  console.log(`✓ Sedes comunales: ${n}`);
} catch (e) {
  console.log(`::warning::Sedes comunales: ${e.message}`);
}

if (items.length < 1000) throw new Error(`demasiado pocos servicios (${items.length})`);
mkdirSync('public/data', { recursive: true });
const built = new Date().toISOString().slice(0, 10);
writeFileSync('public/data/servicios-ba.json', JSON.stringify({ built, sources, items }));
console.log(`servicios-ba.json: ${items.length} servicios`, stats);

// ── Comunas: polígonos simplificados (1 de cada 4 vértices, 5 decimales)
const fc = await geojson('innovacion-transformacion-digital/comunas/comunas.geojson');
const thin = (ring) => {
  const out = ring.filter((_, i) => i % 4 === 0 || i === ring.length - 1).map(([x, y]) => [round(x), round(y)]);
  return out.length >= 4 ? out : ring.map(([x, y]) => [round(x), round(y)]);
};
const comunas = {
  type: 'FeatureCollection',
  features: fc.features.map((f) => ({
    type: 'Feature',
    properties: { comuna: Number(f.properties.comuna), barrios: f.properties.barrios },
    geometry: f.geometry.type === 'Polygon'
      ? { type: 'Polygon', coordinates: f.geometry.coordinates.map(thin) }
      : { type: 'MultiPolygon', coordinates: f.geometry.coordinates.map((pg) => pg.map(thin)) },
  })),
};
if (comunas.features.length !== 15) throw new Error(`se esperaban 15 comunas y hay ${comunas.features.length}`);
writeFileSync('public/data/comunas-ba.json', JSON.stringify(comunas));
console.log('comunas-ba.json: 15 comunas');
