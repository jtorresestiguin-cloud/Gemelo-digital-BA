// Exploración de BA Data (CKAN): lista conjuntos de datos y recursos para elegir fuentes.
const BASE = 'https://data.buenosaires.gob.ar/api/3/action';
const UA = { 'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36' };
const TERMS = (process.env.TERMS || 'hospitales|centros de salud|establecimientos educativos|bibliotecas|museos|teatros|polideportivos|comisarias|bomberos|sedes comunales|centros culturales|espacios verdes|barrios|comunas|subte|ecobici|calidad del aire|monumentos|puntos de interes|ferias|mercados|farmacias|clubes de barrio|centros de jubilados').split('|');
const seen = new Set();
for (const q of TERMS) {
  try {
    const r = await fetch(`${BASE}/package_search?q=${encodeURIComponent(q)}&rows=6`, { headers: UA });
    const j = await r.json();
    console.log(`\n### ${q} (${r.status}) total=${j.result?.count}`);
    for (const p of j.result?.results ?? []) {
      if (seen.has(p.name)) { console.log(`  = ${p.name}`); continue; }
      seen.add(p.name);
      console.log(`  * ${p.name} — ${p.title} [${p.metadata_modified?.slice(0, 10)}]`);
      for (const res of p.resources ?? []) console.log(`      - ${res.format} ${res.name} :: ${res.url}`);
    }
  } catch (e) { console.log(`### ${q} ERROR ${e}`); }
}
