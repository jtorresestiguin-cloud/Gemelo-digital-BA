// Exploración de conjuntos de BA Data: recursos de cada uno y resumen de sus GeoJSON/CSV.
const BASE = 'https://data.buenosaires.gob.ar/api/3/action';
const UA = { 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36' };
const SETS = (process.env.SETS || '').split('|').filter(Boolean);
for (const id of SETS) {
  try {
    const j = await (await fetch(`${BASE}/package_show?id=${id}`, { headers: UA })).json();
    const p = j.result;
    console.log(`\n### ${id} — ${p?.title}`);
    for (const r of p?.resources ?? []) {
      console.log(`  - [${r.format}] ${r.name} :: ${r.url}`);
    }
    const res = (p?.resources ?? []).filter((r) => /geojson|json|csv/i.test(r.format + r.url)).slice(0, 3);
    for (const r of res) {
      try {
        const resp = await fetch(r.url, { headers: UA });
        const t = (await resp.text()).replace(/^\uFEFF/, '');
        if (/geojson|json/i.test(r.url) && t.trim().startsWith('{')) {
          const g = JSON.parse(t);
          const types = {};
          for (const f of g.features ?? []) types[f.geometry?.type ?? 'null'] = (types[f.geometry?.type ?? 'null'] ?? 0) + 1;
          console.log(`    > ${r.url.split('/').pop()} ${(t.length / 1024).toFixed(0)} kB n=${g.features?.length} ${JSON.stringify(types)}`);
          console.log(`      props: ${JSON.stringify(g.features?.[0]?.properties ?? {}).slice(0, 700)}`);
          console.log(`      geom: ${JSON.stringify(g.features?.[0]?.geometry ?? {}).slice(0, 110)}`);
        } else {
          const lines = t.split('\n');
          console.log(`    > ${r.url.split('/').pop()} ${(t.length / 1024).toFixed(0)} kB lines=${lines.length}`);
          console.log(`      ${lines.slice(0, 3).map((l) => l.slice(0, 400)).join('\n      ')}`);
        }
      } catch (e) { console.log(`    > ERROR ${r.url}: ${e.message}`); }
    }
  } catch (e) { console.log(`### ${id} ERROR ${e}`); }
}
// Búsqueda por palabras (SEARCH=a|b) y prueba de URLs (PROBE=url|url): estado, CORS y comienzo de la respuesta.
for (const q of (process.env.SEARCH || '').split('|').filter(Boolean)) {
  const j = await (await fetch(`${BASE}/package_search?rows=15&q=${encodeURIComponent(q)}`, { headers: UA })).json();
  console.log(`\n### búsqueda «${q}»: ${j.result?.count}`);
  for (const p of j.result?.results ?? []) console.log(`  - ${p.name} — ${p.title} (${p.metadata_modified?.slice(0, 10)})`);
}
for (const u of (process.env.PROBE || '').split('|').filter(Boolean)) {
  try {
    const r = await fetch(u, { headers: { ...UA, origin: 'https://jtorresestiguin-cloud.github.io' } });
    const t = await r.text();
    console.log(`\n### PROBE ${u.replace(/client_secret=[^&]+/, 'client_secret=***')}\n  ${r.status} ACAO=${r.headers.get('access-control-allow-origin')} type=${r.headers.get('content-type')} len=${t.length}\n  ${t.slice(0, 600)}`);
  } catch (e) { console.log(`### PROBE ${u} ERROR ${e.message}`); }
}
