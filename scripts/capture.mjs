// Abre la web PUBLICADA, activa la ciudad fotorrealista y guarda capturas de varios puntos.
// Se ejecuta en GitHub Actions (workflow «Capturas de la web»).
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';

const URL = process.env.SITE_URL ?? 'https://jtorresestiguin-cloud.github.io/Gemelo-digital-BA/';
const OUT = 'capturas';
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const stats = { tiles: 0, tileErrors: 0, ion: 0, errors: [] };
page.on('response', (r) => {
  const u = r.url();
  if (u.includes('tile.googleapis.com')) (r.ok() ? stats.tiles++ : stats.tileErrors++);
  if (u.includes('api.cesium.com')) stats.ion = r.status();
  if (r.status() >= 400) stats.errors.push(`${r.status()} ${u.slice(0, 160)}`);
});
page.on('pageerror', (e) => stats.errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') stats.errors.push(m.text().slice(0, 200)); });

const shot = async (file) => {
  try {
    await page.screenshot({ path: `${OUT}/${file}`, timeout: 180_000 });
    console.log('captura', file);
  } catch (e) {
    console.log('sin captura', file, e.message.split('\n')[0]);
  }
};
const clean = async (name) => {
  await page.keyboard.press('r');
  await page.waitForTimeout(1000);
  await shot(name);
  await page.keyboard.press('r');
};

await page.goto(`${URL}?video=1`, { waitUntil: 'networkidle', timeout: 90_000 });
// la ciudad fotorrealista se activa sola al abrir (si hay token de Cesium ion)
await page.waitForTimeout(45_000);
await shot('01-inicio.png');

for (const [name, label] of [['02-plaza-mayo', 'Plaza de Mayo'], ['03-puerto-madero', 'Puerto Madero'], ['04-la-boca', 'La Boca'], ['05-recoleta', 'Recoleta'], ['06-palermo', 'Bosques de Palermo'], ['07-ciudad', 'Toda la ciudad']]) {
  await page.click(`.goto >> text=${label}`).catch(() => console.log('sin atajo', label));
  await page.waitForTimeout(30_000);
  await clean(`${name}.png`);
}

// servicios públicos: todas las categorías
await page.locator('.services button.link', { hasText: 'Todas' }).click().catch(() => console.log('sin botón Todas'));
await page.waitForTimeout(8000);
console.log('Servicios:', (await page.locator('.services').innerText().catch(() => '')).slice(0, 600));
await page.click('.goto >> text=Microcentro');
await page.waitForTimeout(30_000);
await shot('08-servicios-centro.png');

// ficha de un monumento (Obelisco) y de un servicio
const openCard = async (layer, name) => {
  const p = await page.evaluate(({ layer, name }) => {
    const m = window.__map;
    if (!m) return null;
    const fs = m.queryRenderedFeatures({ layers: [layer] });
    const f = (name && fs.find((x) => x.properties.name === name)) || fs[0];
    return f ? { ...m.project(f.geometry.coordinates), name: f.properties.name } : null;
  }, { layer, name });
  console.log('ficha', layer, p);
  if (!p) return;
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(4000);
};
await page.evaluate(() => window.__map?.jumpTo({ center: [-58.38163, -34.60371], zoom: 16.4, pitch: 55, bearing: 0 }));
await page.waitForTimeout(20_000);
await openCard('vlc-monuments', 'Obelisco');
await shot('09-ficha-obelisco.png');
console.log('Ficha:', await page.locator('.maplibregl-popup').innerText().catch(() => 'sin ficha'));
await page.keyboard.press('Escape');
await page.locator('.maplibregl-popup-close-button').click().catch(() => {});
await openCard('vlc-services');
await shot('10-ficha-servicio.png');
console.log('Ficha:', await page.locator('.maplibregl-popup').innerText().catch(() => 'sin ficha'));

writeFileSync(`${OUT}/stats.json`, JSON.stringify(stats, null, 2));
console.log(JSON.stringify({ ...stats, errors: stats.errors.slice(0, 30) }, null, 2));
await browser.close();
