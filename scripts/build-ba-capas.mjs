/**
 * Capas temáticas de Buenos Aires desde BA Data (data.buenosaires.gob.ar).
 * Genera public/data/capas/<id>.json (GeoJSON compacto) y public/data/capas/index.json.
 *
 * Cada entidad lleva en `properties`:
 *   n  nombre que se muestra en la ficha
 *   i  filas de la ficha: [[etiqueta, valor], …] (opcional)
 *   c  color propio (líneas de subte)
 *   h  altura en metros (arbolado)
 * Uso: node scripts/build-ba-capas.mjs   (necesita acceso a cdn.buenosaires.gob.ar)
 */
import { mkdirSync, writeFileSync } from 'node:fs';

const CDN = 'https://cdn.buenosaires.gob.ar/datosabiertos/datasets/';
const UA = { 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36' };
const OUT = 'public/data/capas';
mkdirSync(OUT, { recursive: true });

async function text(path) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(CDN + path, { headers: UA });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const buf = new Uint8Array(await r.arrayBuffer());
      let t = new TextDecoder('utf-8').decode(buf);
      // algunos CSV vienen en Latin-1
      if (t.includes('\uFFFD')) t = new TextDecoder('latin1').decode(buf);
      return t.replace(/^\uFEFF/, '');
    } catch (e) {
      if (i === 2) throw new Error(`${path}: ${e.message}`);
      await new Promise((res) => setTimeout(res, 3000));
    }
  }
}
const geojson = async (path) => JSON.parse(await text(path));

/** CSV con comillas; detecta «,» o «;». */
function csv(t) {
  const first = t.slice(0, t.indexOf('\n'));
  const sep = (first.match(/;/g) ?? []).length > (first.match(/,/g) ?? []).length ? ';' : ',';
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) {
      if (ch === '"' && t[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === sep) { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && t[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
    } else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const head = rows.shift().map((h) => h.trim());
  return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]?.trim() ?? ''])));
}

/** Texto codificado dos veces («MEJÃ\u008dA» → «MEJÍA»). */
const demojibake = (s) => (/Ã[\u0080-\u00bf]|Ã./.test(s) ? Buffer.from(s, 'latin1').toString('utf8').replace(/\uFFFD/g, '') || s : s);
const clean = (v) => {
  const s = v === null || v === undefined ? '' : demojibake(String(v)).replace(/\s+/g, ' ').trim();
  return s && !/^(null|s\/d|s\/m|-|0|none|nan)$/i.test(s) ? s : undefined;
};
const SMALL = new Set(['de', 'del', 'la', 'las', 'el', 'los', 'y', 'e', 'en', 'a', 'al', 'por', 'con', 'sin']);
const title = (s) => {
  if (!s || s !== s.toUpperCase()) return s;
  return s.toLowerCase().split(' ').map((w, i) => (i > 0 && SMALL.has(w) ? w : w.replace(/^(\p{L})/u, (c) => c.toUpperCase()))).join(' ')
    .replace(/\b(Caba|Gcba|Ii|Iii|Iv|Vi|Vii|Ba)\b/g, (m) => m.toUpperCase());
};
const num = (v) => Number(String(v ?? '').replace(',', '.'));
const round = (x) => Math.round(x * 1e5) / 1e5;
const inCity = ([x, y]) => x > -58.56 && x < -58.31 && y > -34.72 && y < -34.51;
const pt = (x, y) => {
  const c = [num(x), num(y)];
  return Number.isFinite(c[0]) && Number.isFinite(c[1]) && inCity(c) ? [round(c[0]), round(c[1])] : undefined;
};
const wktPoint = (w) => {
  const m = /POINT\s*\(\s*(-?[\d.]+)\s+(-?[\d.]+)/i.exec(w ?? '');
  return m ? pt(m[1], m[2]) : undefined;
};
const rows = (pairs) => pairs.filter(([, v]) => clean(v) !== undefined).map(([k, v]) => [k, clean(v)]);
const yes = (v) => /^(true|si|sí|1)$/i.test(String(v ?? '').trim());

/** Simplificación de Douglas-Peucker (tolerancia en grados) y redondeo a 5 decimales. */
function simplify(ring, tol) {
  if (ring.length <= 4) return ring.map(([x, y]) => [round(x), round(y)]);
  // anillo cerrado: el primer y el último punto coinciden, así que se parte por el punto más lejano
  const [fx, fy] = ring[0], [lx, ly] = ring[ring.length - 1];
  if (fx === lx && fy === ly) {
    let k = 1, far = -1;
    ring.forEach(([x, y], i) => { const d = Math.hypot(x - fx, y - fy); if (d > far) { far = d; k = i; } });
    if (k > 0 && k < ring.length - 1) {
      const a = dp(ring.slice(0, k + 1), tol), b = dp(ring.slice(k), tol);
      const out = [...a, ...b.slice(1)].map(([x, y]) => [round(x), round(y)]);
      return out.length >= 4 ? out : ring.map(([x, y]) => [round(x), round(y)]);
    }
  }
  const out = dp(ring, tol).map(([x, y]) => [round(x), round(y)]);
  return out.length >= 2 ? out : ring.map(([x, y]) => [round(x), round(y)]);
}

/** Douglas-Peucker sobre una polilínea abierta. */
function dp(ring, tol) {
  if (ring.length <= 2) return ring;
  const keep = new Uint8Array(ring.length);
  keep[0] = keep[ring.length - 1] = 1;
  const stack = [[0, ring.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = ring[a], [bx, by] = ring[b];
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1e-12;
    let best = -1, bi = -1;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs(dy * ring[i][0] - dx * ring[i][1] + bx * ay - by * ax) / len;
      if (d > best) { best = d; bi = i; }
    }
    if (best > tol) { keep[bi] = 1; stack.push([a, bi], [bi, b]); }
  }
  return ring.filter((_, i) => keep[i]);
}
const simplifyGeom = (g, tol) => {
  if (g.type === 'Polygon') return { type: 'Polygon', coordinates: g.coordinates.map((r) => simplify(r, tol)) };
  if (g.type === 'MultiPolygon') return { type: 'MultiPolygon', coordinates: g.coordinates.map((p) => p.map((r) => simplify(r, tol))) };
  if (g.type === 'LineString') return { type: 'LineString', coordinates: simplify(g.coordinates, tol) };
  if (g.type === 'MultiLineString') return { type: 'MultiLineString', coordinates: g.coordinates.map((l) => simplify(l, tol)) };
  return g;
};
const ptOf = (f) => {
  const g = f.geometry;
  const c = g?.type === 'Point' ? g.coordinates : g?.type === 'MultiPoint' ? g.coordinates[0] : undefined;
  return c ? pt(c[0], c[1]) : undefined;
};
const feature = (geometry, props) => {
  const p = { n: props.n };
  if (props.i?.length) p.i = props.i;
  if (props.c) p.c = props.c;
  if (props.h !== undefined) p.h = props.h;
  return { type: 'Feature', geometry, properties: p };
};
const point = (at, props) => feature({ type: 'Point', coordinates: at }, props);

const index = {};
async function layer(id, dataset, build) {
  try {
    const features = (await build()).filter((f) => f && f.geometry && f.properties.n);
    if (!features.length) throw new Error('sin entidades');
    const body = JSON.stringify({ type: 'FeatureCollection', features });
    writeFileSync(`${OUT}/${id}.json`, body);
    index[id] = { count: features.length, kb: Math.round(body.length / 1024), dataset: `https://data.buenosaires.gob.ar/dataset/${dataset}` };
    console.log(`✓ ${id}: ${features.length} (${index[id].kb} kB)`);
  } catch (e) {
    console.log(`::warning::${id}: ${e.message}`);
  }
}

// ── Transporte
const SUBTE_COLORS = { A: '#18cdf3', B: '#eb0909', C: '#233aa8', D: '#029a3b', E: '#6d2d91', H: '#ffd400', P: '#f7941d' };
const lineaOf = (p) => String(p.linea ?? p.LINEA ?? p.lineas ?? p.nombre ?? p.name ?? '').replace(/^l[ií]nea\s*/i, '').trim().toUpperCase().slice(0, 1);
await layer('subte-lineas', 'subte-estaciones', async () => {
  const fc = await geojson('sbase/subte-estaciones/red_subte.geojson');
  console.log('  red_subte props:', JSON.stringify(fc.features?.[0]?.properties ?? {}).slice(0, 300));
  return fc.features.map((f) => {
    const l = lineaOf(f.properties ?? {});
    return feature(simplifyGeom(f.geometry, 0.00002), { n: l ? `Línea ${l}` : 'Subte', c: SUBTE_COLORS[l] ?? '#64748b' });
  });
});
await layer('subte-estaciones', 'subte-estaciones', async () => {
  const fc = await geojson('sbase/subte-estaciones/estaciones_de_subte.geojson');
  return fc.features.map((f) => {
    const p = f.properties ?? {};
    const l = lineaOf(p);
    const at = ptOf(f);
    return at && point(at, { n: title(clean(p.estacion)), c: SUBTE_COLORS[l] ?? '#64748b', i: rows([['Línea', l]]) });
  });
});
await layer('subte-bocas', 'bocas-subte', async () => {
  const fc = await geojson('sbase/bocas-subte/bocas-de-subte.geojson');
  return fc.features.map((f) => {
    const p = f.properties ?? {};
    const at = ptOf(f);
    const acc = [yes(p.ascensor) && 'ascensor', yes(p.rampa) && 'rampa', yes(p.escalera_m) && 'escalera mecánica', yes(p.salvaescal) && 'salvaescaleras'].filter(Boolean).join(', ');
    return at && point(at, {
      n: `Boca de ${title(clean(p.estacion)) ?? 'subte'}`, c: SUBTE_COLORS[lineaOf(p)] ?? '#64748b',
      i: rows([['Línea', lineaOf(p)], ['Sentido', p.destino_bo], ['Dirección', p.dom_orig ?? `${p.calle ?? ''} ${p.altura ?? ''}`], ['Accesibilidad', acc || 'solo escaleras'], ['Cierra los fines de semana', yes(p.cierra_fin) ? 'Sí' : undefined]]),
    });
  });
});
await layer('ecobici', 'estaciones-bicicletas-publicas', async () => {
  const fc = await geojson('transporte-y-obras-publicas/estaciones-bicicletas-publicas/nuevas-estaciones-bicicletas-publicas.geojson');
  return fc.features.map((f) => {
    const p = f.properties ?? {};
    const at = ptOf(f) ?? pt(p.longitud, p.latitud);
    return at && point(at, { n: `EcoBici · ${title(clean(p.nombre)) ?? p.numero_de_estacion}`, i: rows([['Estación nº', p.numero_de_estacion], ['Dirección', p.direccion], ['Barrio', title(clean(p.barrio))]]) });
  });
});

// ── Verde y medio ambiente
await layer('espacios-verdes', 'espacios-verdes', async () => {
  const fc = await geojson('secretaria-de-desarrollo-urbano/espacios-verdes/espacio_verde_publico.geojson');
  return fc.features.map((f) => {
    const p = f.properties ?? {};
    const area = Number(p.area);
    return f.geometry && feature(simplifyGeom(f.geometry, 0.00007), {
      n: clean(p.nombre) ?? title(clean(p.clasificac)) ?? 'Espacio verde',
      i: rows([['Tipo', title(clean(p.clasificac))], ['Superficie', area > 0 ? `${Math.round(area).toLocaleString('es-AR')} m²` : undefined], ['Barrio', p.barrio]]),
    });
  });
});
await layer('arbolado', 'arbolado-espacios-verdes', async () => {
  const t = await text('ministerio-de-espacio-publico-e-higiene-urbana/arbolado-espacios-verdes/arbolado-en-espacios-verdes.csv');
  return csv(t).map((r) => {
    const at = pt(r.long, r.lat);
    const h = Math.round(num(r.altura_tot));
    return at && point(at, { n: clean(r.nombre_com) ?? 'Árbol', h: Number.isFinite(h) ? h : 0 });
  });
});
await layer('puntos-verdes', 'puntos-verdes', async () => {
  const fc = await geojson('agencia-de-proteccion-ambiental/puntos-verdes/puntos_verdes.geojson');
  return fc.features.map((f) => {
    const p = f.properties ?? {};
    const at = ptOf(f);
    return at && point(at, { n: `Punto Verde ${clean(p.nombre) ?? ''}`.trim(), i: rows([['Tipo', p.tipo], ['Recibe', p.materiales], ['Horario', p.horario], ['Dirección', p.direccion]]) });
  });
});
await layer('aire', 'calidad-aire', async () => {
  const st = csv(await text('agencia-de-proteccion-ambiental/calidad-aire/estaciones-ambientales.csv'));
  const data = csv(await text('agencia-de-proteccion-ambiental/calidad-aire/calidad-aire.csv'));
  const MON = { JAN: '01', FEB: '02', MAR: '03', APR: '04', MAY: '05', JUN: '06', JUL: '07', AUG: '08', SEP: '09', OCT: '10', NOV: '11', DEC: '12' };
  const day = (s) => {
    const m = /^(\d{2})([A-Z]{3})(\d{4})/.exec(s ?? '');
    if (m) return `${m[3]}-${MON[m[2]]}-${m[1]}`;
    const iso = /^(\d{4}-\d{2}-\d{2})/.exec(s ?? '');
    return iso?.[1];
  };
  const key = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z]+/g, '_').replace(/^_|_$/g, '');
  return st.map((s) => {
    const at = pt(s.long, s.lat);
    const k = key(s.nombre ?? '');
    const last = (pol) => {
      for (let i = data.length - 1; i >= 0; i--) {
        const r = data[i];
        const v = num(r[`${pol}_${k}`]);
        if (r[`${pol}_${k}`] !== '' && Number.isFinite(v)) return { v, d: day(r.FECHA), h: r.HORA };
      }
      return undefined;
    };
    const no2 = last('NO2'), pm10 = last('PM10'), co = last('CO');
    const latest = [no2, pm10, co].filter((x) => x?.d).sort((a, b) => (a.d < b.d ? -1 : 1)).pop();
    // estaciones que dejaron de medir hace más de un año: no se muestran
    if (!latest || Date.now() - Date.parse(latest.d) > 365 * 86400_000) return undefined;
    const [y, m, d] = latest.d.split('-');
    const when = `${d}/${m}/${y}${latest.h ? `, ${latest.h} h` : ''}`;
    return at && point(at, {
      n: `Estación ${title(clean(s.nombre))}`,
      i: rows([['NO₂', no2 && `${no2.v} µg/m³`], ['PM10', pm10 && `${pm10.v} µg/m³`], ['CO', co && `${co.v} ppm`], ['Último dato', when], ['Dirección', title(clean(s.direccion))], ['Mide', s.parametrios_medidos]]),
    });
  });
});

// ── Salud
await layer('farmacias', 'farmacias', async () => {
  const fc = await geojson('ministerio-de-salud/farmacias/farmacias.geojson');
  return fc.features.map((f) => {
    const p = f.properties ?? {};
    const at = ptOf(f) ?? pt(p.long, p.lat);
    return at && point(at, { n: clean(p.objeto) ?? 'Farmacia', i: rows([['Dirección', [clean(p.calle_nomb), clean(p.altura)].filter(Boolean).join(' ')], ['Teléfono', p.telefono], ['Barrio', p.barrio]]) });
  });
});
await layer('maternidades', 'hospitales-con-maternidades', async () => {
  const fc = await geojson('secretaria-para-la-igualdad-de-genero/hospitales-con-maternidades/hospitales-con-maternidades.geojson');
  return fc.features.map((f) => {
    const p = f.properties ?? {};
    const at = ptOf(f);
    return at && point(at, { n: title(clean(p.nombre)), i: rows([['Tipo', p.tipo], ['Dirección', title(clean(p.dom_norma))], ['Teléfono', p.telefono], ['Guardia', p.guardia]]) });
  });
});

// ── Ciudad
await layer('barrios', 'barrios', async () => {
  const fc = await geojson('innovacion-transformacion-digital/barrios/barrios.geojson');
  return fc.features.map((f) => {
    const p = f.properties ?? {};
    const km2 = Number(p.area_metro) / 1e6;
    return feature(simplifyGeom(f.geometry, 0.00004), { n: title(clean(p.nombre)), i: rows([['Comuna', p.comuna], ['Superficie', km2 > 0 ? `${km2.toFixed(1).replace('.', ',')} km²` : undefined]]) });
  });
});
await layer('barrios-populares', 'barrios-populares', async () => {
  const fc = await geojson('ministerio-de-desarrollo-humano-y-habitat/barrios-populares/barrios_populares_poligono.geojson');
  return fc.features.map((f) => {
    const p = f.properties ?? {};
    return feature(simplifyGeom(f.geometry, 0.00001), { n: clean(p.nombre) ?? 'Barrio popular', i: rows([['Tipo', p.tipo]]) });
  });
});
await layer('wifi', 'puntos-wi-fi-publicos', async () => {
  const t = await text('innovacion-transformacion-digital/puntos-wi-fi-publicos/sitios-de-wifi.csv').catch(async () => {
    // la ruta del archivo no sigue el patrón habitual: se busca en el catálogo
    const j = await (await fetch('https://data.buenosaires.gob.ar/api/3/action/package_show?id=puntos-wi-fi-publicos', { headers: UA })).json();
    const url = j.result.resources.find((r) => /sitios-de-wifi\.csv/.test(r.url))?.url;
    return text(url.replace(CDN, ''));
  });
  return csv(t).map((r) => {
    const at = pt(r.long, r.lat);
    return at && point(at, { n: clean(r.nombre), i: rows([['Tipo', r.subcategor ?? r.tipo], ['Estado', /disp|dsip/i.test(r.estado) ? 'Disponible' : r.estado], ['Dirección', [title(clean(r.calle_nombre)), clean(r.calle_altura)].filter(Boolean).join(' ')], ['Barrio', r.barrio]]) });
  });
});
await layer('edificios-publicos', 'edificios-publicos', async () => {
  const j = await (await fetch('https://data.buenosaires.gob.ar/api/3/action/package_show?id=edificios-publicos', { headers: UA })).json();
  const url = j.result.resources.find((r) => /\.csv$/i.test(r.url))?.url;
  return csv(await text(url.replace(CDN, ''))).map((r) => {
    const at = pt(r.long, r.lat);
    const n = title(clean(r.nivel_get_2) ?? clean(r.nivel_get_1) ?? clean(r.nivel_gest));
    return at && point(at, { n, i: rows([['Depende de', title(clean(r.nivel_gest))], ['Área', title(clean(r.nivel_get_1))], ['Dirección', [title(clean(r.calle)), clean(r.altura)].filter(Boolean).join(' ')], ['Barrio', title(clean(r.barrio))]]) });
  });
});

// ── Cultura y ocio (la mayoría, del relevamiento de espacios culturales)
const espacios = (await geojson('ministerio-de-cultura/espacios-culturales/espacios-culturales.geojson')).features;
const fromEspacios = (filter, label) => espacios.filter((f) => filter(f.properties ?? {})).map((f) => {
  const p = f.properties ?? {};
  const at = ptOf(f) ?? pt(p.LONGITUD, p.LATITUD);
  return at && point(at, { n: title(clean(p.ESTABLECIM)), i: rows([['Tipo', label], ['Dirección', title(clean(p.DIRECCION)?.replace(/,\s*CABA$/i, ''))], ['Barrio', title(clean(p.BARRIO))], ['Teléfono', p.TELEFONO], ['Web', p.WEB]]) });
});
await layer('teatros', 'espacios-culturales', async () => fromEspacios((p) => p.FUNCION_PR === 'SALA DE TEATRO', 'Sala de teatro'));
await layer('cines', 'espacios-culturales', async () => fromEspacios((p) => p.FUNCION_PR === 'SALA DE CINE', 'Sala de cine'));
await layer('bares-notables', 'espacios-culturales', async () => fromEspacios((p) => p.FUNCION_PR === 'BAR' && /NOTABLE/.test(p.SUBCATEGOR ?? ''), 'Bar notable'));
await layer('milongas', 'espacios-culturales', async () => fromEspacios((p) => /MILONGA/.test(p.SUBCATEGOR ?? ''), 'Milonga o tanguería'));
await layer('calesitas', 'espacios-culturales', async () => fromEspacios((p) => p.FUNCION_PR === 'CALESITA', 'Calesita'));
await layer('murales', 'murales', async () => {
  const j = await (await fetch('https://data.buenosaires.gob.ar/api/3/action/package_show?id=murales', { headers: UA })).json();
  const url = j.result.resources.find((r) => /\.csv$/i.test(r.url))?.url;
  return csv(await text(url.replace(CDN, ''))).map((r) => {
    const at = wktPoint(r.wkt);
    const year = Math.round(num(r.f_e));
    return at && point(at, { n: title(clean(r.nombre)) === 'Sin Titulo' ? 'Mural sin título' : title(clean(r.nombre)), i: rows([['Autor', title(clean(r.autores))], ['Técnica', title(clean(r.tecnica))], ['Año', year > 1800 ? String(year) : undefined], ['Lugar', title(clean(r.caract_sit))], ['Dirección', title(clean(r.direccion))]]) });
  });
});
await layer('fuentes', 'fuentes', async () => {
  const j = await (await fetch('https://data.buenosaires.gob.ar/api/3/action/package_show?id=fuentes', { headers: UA })).json();
  const urls = j.result.resources.filter((r) => /\.csv$/i.test(r.url)).map((r) => r.url);
  const out = [];
  for (const url of urls) {
    for (const r of csv(await text(url.replace(CDN, '')))) {
      const at = pt(r.X, r.Y);
      if (at) out.push(point(at, { n: title(clean(r.NOMBRE ?? r.FUENTE)) ?? 'Fuente', i: rows([['Ubicación', title(clean(r.UBICACION))], ['Lugar', /VIA/i.test(r.TIPO_UBICACION ?? r.LUGAR ?? '') ? 'Vía pública' : 'Espacio verde']]) }));
    }
  }
  return out;
});

writeFileSync(`${OUT}/index.json`, JSON.stringify({ built: new Date().toISOString().slice(0, 10), layers: index }));
const missing = 21 - Object.keys(index).length;
console.log(`capas: ${Object.keys(index).length} de 21${missing ? ` (faltan ${missing})` : ''}`);
if (Object.keys(index).length < 15) throw new Error('demasiadas capas sin datos');
