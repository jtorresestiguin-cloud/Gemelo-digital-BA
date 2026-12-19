// Exploración: campos de cada GeoJSON candidato y geocodificación (OSM Nominatim) de los monumentos.
const UA = { 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36' };
const CDN = 'https://cdn.buenosaires.gob.ar/datosabiertos/datasets/';
const FILES = `ministerio-de-salud/hospitales/hospitales.geojson
ministerio-de-salud/centros-salud-accion-comunitaria-cesac/centros_salud_nivel_1_cesac.geojson
ministerio-de-salud/centros-medicos-barriales/centros_medicos_barriales.geojson
ministerio-de-educacion/establecimientos-educativos/establecimientos_educativos.geojson
ministerio-de-cultura/bibliotecas/bibliotecas.geojson
ministerio-de-cultura/espacios-culturales/espacios-culturales.geojson
vicejefatura-de-gobierno/polideportivos/polideportivos.geojson
vicejefatura-de-gobierno/clubes/clubes.geojson
ministerio-de-justicia-y-seguridad/comisarias-policia-ciudad/comisarias_policia.geojson
ministerio-de-justicia-y-seguridad/cuarteles-destacamentos-bomberos/cuarteles_destacamentos_bomberos.geojson
ministerio-de-educacion/sedes-comunales/sedes_comunales.geojson
ministerio-de-desarrollo-humano-y-habitat/centros-jubilados/centros_de_jubilados.geojson
ministerio-de-desarrollo-humano-y-habitat/centros-primera-infancia/centros_de_primera_infancia.geojson
ministerio-de-desarrollo-humano-y-habitat/centros-de-accion-familiar/centros_de_accion_familiar.geojson
ministerio-de-espacio-publico-e-higiene-urbana/ferias-mercados/ferias-itinerantes-de-abastecimiento-barrial.geojson
innovacion-transformacion-digital/comunas/comunas.geojson
innovacion-transformacion-digital/barrios/barrios.geojson`.split('\n');
for (const f of FILES) {
  try {
    const r = await fetch(CDN + f, { headers: UA });
    const t = await r.text();
    const j = JSON.parse(t.replace(/^\uFEFF/, ''));
    const feats = j.features ?? [];
    const types = {};
    for (const x of feats) types[x.geometry?.type ?? 'null'] = (types[x.geometry?.type ?? 'null'] ?? 0) + 1;
    console.log(`\n### ${f} (${r.status}, ${(t.length / 1024).toFixed(0)} kB) n=${feats.length} ${JSON.stringify(types)} cors=${r.headers.get('access-control-allow-origin')}`);
    const p = feats[0]?.properties ?? {};
    console.log('  campos:', JSON.stringify(p).slice(0, 900));
    const g = feats[0]?.geometry;
    console.log('  geom0:', JSON.stringify(g)?.slice(0, 120));
    // valores distintos de campos de tipo (útiles para clasificar)
    for (const k of Object.keys(p)) {
      if (!/tipo|func|nivel|clase|categ|subtipo|tipest|area|estado|sector/i.test(k)) continue;
      const vals = {};
      for (const x of feats) { const v = String(x.properties?.[k] ?? ''); vals[v] = (vals[v] ?? 0) + 1; }
      const top = Object.entries(vals).sort((a, b) => b[1] - a[1]).slice(0, 25);
      console.log(`  · ${k}: ${top.map(([v, n]) => `${v}=${n}`).join(' | ').slice(0, 700)}`);
    }
  } catch (e) { console.log(`### ${f} ERROR ${e}`); }
}
const PLACES = (process.env.PLACES || '').split('|').filter(Boolean);
console.log('\n### GEOCODIFICACIÓN');
for (const q of PLACES) {
  try {
    const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=ar&viewbox=-58.54,-34.52,-58.33,-34.71&bounded=1&q=${encodeURIComponent(q)}`, { headers: { 'user-agent': 'gemelo-digital-ba/0.1 (open data demo)' } });
    const j = await r.json();
    console.log(`  ${q} => ${j[0] ? `[${Number(j[0].lon).toFixed(5)}, ${Number(j[0].lat).toFixed(5)}] ${j[0].display_name.slice(0, 90)}` : 'SIN RESULTADO'}`);
  } catch (e) { console.log(`  ${q} ERROR ${e}`); }
  await new Promise((r) => setTimeout(r, 1200));
}
