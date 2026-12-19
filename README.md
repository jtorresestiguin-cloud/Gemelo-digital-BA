# Gemelo Digital Buenos Aires

Gemelo digital 3D de la Ciudad Autónoma de Buenos Aires que funciona en el navegador.
Parte del [gemelo digital de València](https://github.com/jtorresestiguin-cloud/Gemelo-digital-VLC)
y reutiliza su motor (mapa, ciudad fotorrealista, visitas guiadas, modo dron y grabación de vídeo)
con datos de Buenos Aires.

Web: https://jtorresestiguin-cloud.github.io/Gemelo-digital-BA/

## Qué muestra

- **Ciudad fotorrealista 3D**: modelos de Google a través de Cesium ion. El token se guarda en
  el secreto del repositorio `CESIUM_ION_TOKEN` (Settings → Secrets and variables → Actions).
- **Servicios públicos** (unos 3.500), con filtros por categoría y buscador:
  hospitales, CeSAC y centros médicos barriales, escuelas estatales, bibliotecas, museos y centros
  culturales, polideportivos y clubes de barrio, centros de jubilados y de primera infancia,
  ferias itinerantes, comisarías, bomberos y sedes comunales.
- **Las 15 comunas** con sus límites oficiales.
- **8 visitas guiadas** (casco histórico, Avenida de Mayo, Puerto Madero, La Boca, Retiro y
  Recoleta, Palermo, palacios y cúpulas, tango y fútbol) y unos 40 **monumentos con ficha**.
- Controles para moverse: Ir a, Girar, Dron, Visita guiada y Solo mapa.

## Datos

| Datos | Fuente |
|---|---|
| Servicios públicos y comunas | [BA Data](https://data.buenosaires.gob.ar), Gobierno de la Ciudad de Buenos Aires |
| Ubicación de monumentos y sedes comunales | OpenStreetMap (Nominatim) |
| Cartografía base | OpenStreetMap · OpenFreeMap |
| Ciudad 3D | Google Photorealistic 3D Tiles (Cesium ion) |

BA Data no admite peticiones desde el navegador, así que el workflow **«Actualizar datos de
Buenos Aires»** (`scripts/build-ba-data.mjs`) descarga los datos una vez al mes, los guarda en
`public/data/` y vuelve a publicar la web.

## Desarrollo

```bash
npm ci
npm run dev      # servidor local
npm test         # pruebas
npm run build    # compilación
```

Cada envío a `main` se publica en GitHub Pages con el workflow «Desplegar en GitHub Pages».

## Pendiente

- Capas en vivo de Buenos Aires: Subte, EcoBici, colectivos y trenes. Parte de ellas necesitan
  una clave gratuita de la API de Transporte de la Ciudad.
- Análisis «ciudad de los 15 minutos» con los radios censales de Buenos Aires.
- El modo completo heredado de València (escenarios de puerto, metro y sensores simulados)
  sigue en el código pero no se usa; algunas de sus pruebas están desactivadas hasta adaptarlo.
