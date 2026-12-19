/**
 * Datos estáticos de la Ciudad Autónoma de Buenos Aires.
 * Centros aproximados de las 15 comunas (los límites oficiales se cargan desde BA Data).
 * Los elementos de más abajo (metro, puerto, sensores…) solo los usa el modo completo
 * heredado del gemelo de València y no se muestran en el modo simple.
 */
import type { LngLat, MetroLine } from '../core/types';

export const CITY_CENTER: LngLat = [-58.3816, -34.6037];
export const CITY_BOUNDS: [LngLat, LngLat] = [
  [-58.535, -34.706],
  [-58.335, -34.526],
];

export interface Zone {
  id: string;
  /** número oficial de comuna (1–15) */
  code: number;
  name: string;
  /** barrios que forman la comuna */
  barrios?: string;
  center: LngLat;
  /** zonas bajas, más expuestas a inundaciones */
  floodProne?: boolean;
}

/** Las 15 comunas de Buenos Aires (centros aproximados). */
export const ZONES: Zone[] = [
  { id: 'comuna-1', code: 1, name: 'Comuna 1', barrios: 'Retiro, San Nicolás, Puerto Madero, San Telmo, Monserrat y Constitución', center: [-58.3720, -34.6070] },
  { id: 'comuna-2', code: 2, name: 'Comuna 2', barrios: 'Recoleta', center: [-58.3930, -34.5880] },
  { id: 'comuna-3', code: 3, name: 'Comuna 3', barrios: 'Balvanera y San Cristóbal', center: [-58.4030, -34.6130] },
  { id: 'comuna-4', code: 4, name: 'Comuna 4', barrios: 'La Boca, Barracas, Parque Patricios y Nueva Pompeya', center: [-58.3900, -34.6430], floodProne: true },
  { id: 'comuna-5', code: 5, name: 'Comuna 5', barrios: 'Almagro y Boedo', center: [-58.4190, -34.6150] },
  { id: 'comuna-6', code: 6, name: 'Comuna 6', barrios: 'Caballito', center: [-58.4420, -34.6170] },
  { id: 'comuna-7', code: 7, name: 'Comuna 7', barrios: 'Flores y Parque Chacabuco', center: [-58.4520, -34.6360] },
  { id: 'comuna-8', code: 8, name: 'Comuna 8', barrios: 'Villa Soldati, Villa Riachuelo y Villa Lugano', center: [-58.4650, -34.6750], floodProne: true },
  { id: 'comuna-9', code: 9, name: 'Comuna 9', barrios: 'Liniers, Mataderos y Parque Avellaneda', center: [-58.5030, -34.6520] },
  { id: 'comuna-10', code: 10, name: 'Comuna 10', barrios: 'Villa Real, Monte Castro, Versalles, Floresta, Vélez Sarsfield y Villa Luro', center: [-58.4970, -34.6280] },
  { id: 'comuna-11', code: 11, name: 'Comuna 11', barrios: 'Villa Devoto, Villa del Parque, Villa Santa Rita y Villa General Mitre', center: [-58.4950, -34.6030] },
  { id: 'comuna-12', code: 12, name: 'Comuna 12', barrios: 'Coghlan, Saavedra, Villa Urquiza y Villa Pueyrredón', center: [-58.4900, -34.5650] },
  { id: 'comuna-13', code: 13, name: 'Comuna 13', barrios: 'Núñez, Belgrano y Colegiales', center: [-58.4530, -34.5580] },
  { id: 'comuna-14', code: 14, name: 'Comuna 14', barrios: 'Palermo', center: [-58.4250, -34.5780] },
  { id: 'comuna-15', code: 15, name: 'Comuna 15', barrios: 'Chacarita, Villa Crespo, Paternal, Villa Ortúzar, Agronomía y Parque Chas', center: [-58.4600, -34.5900] },
];

export const ZONE_BY_ID: Record<string, Zone> = Object.fromEntries(ZONES.map((z) => [z.id, z]));

export const METRO_LINES: Omit<MetroLine, 'delayMin' | 'status'>[] = [
  { id: 'L1', name: 'Línia 1', color: '#e3b505' },
  { id: 'L2', name: 'Línia 2', color: '#d6006f' },
  { id: 'L3', name: 'Línia 3', color: '#c1272d' },
  { id: 'L4', name: 'Línia 4 (tramvia)', color: '#1b5e9e' },
  { id: 'L5', name: 'Línia 5', color: '#009b3a' },
  { id: 'L6', name: 'Línia 6 (tramvia)', color: '#8e5ea2' },
  { id: 'L7', name: 'Línia 7', color: '#e87722' },
  { id: 'L8', name: 'Línia 8 (tramvia)', color: '#00a3ad' },
  { id: 'L9', name: 'Línia 9', color: '#a77b47' },
  { id: 'L10', name: 'Línia 10', color: '#7cb342' },
];

export interface MetroStation {
  id: string;
  name: string;
  lngLat: LngLat;
  lines: string[];
}

export const METRO_STATIONS: MetroStation[] = [
  { id: 'xativa', name: 'Xàtiva', lngLat: [-0.3772, 39.4672], lines: ['L3', 'L5', 'L9'] },
  { id: 'colon', name: 'Colón', lngLat: [-0.3708, 39.4699], lines: ['L3', 'L5', 'L7', 'L9'] },
  { id: 'angel-guimera', name: 'Àngel Guimerà', lngLat: [-0.3878, 39.4693], lines: ['L1', 'L2', 'L3', 'L5', 'L9'] },
  { id: 'placa-espanya', name: "Plaça d'Espanya", lngLat: [-0.3845, 39.4665], lines: ['L1', 'L2', 'L7'] },
  { id: 'jesus', name: 'Jesús', lngLat: [-0.3828, 39.4574], lines: ['L1', 'L2', 'L7'] },
  { id: 'alameda', name: 'Alameda', lngLat: [-0.3650, 39.4716], lines: ['L3', 'L5', 'L7', 'L9'] },
  { id: 'arago', name: 'Aragó', lngLat: [-0.3560, 39.4745], lines: ['L5', 'L7'] },
  { id: 'amistat', name: 'Amistat', lngLat: [-0.3523, 39.4686], lines: ['L5', 'L7'] },
  { id: 'ayora', name: 'Ayora', lngLat: [-0.3446, 39.4648], lines: ['L5', 'L7'] },
  { id: 'maritim', name: 'Marítim', lngLat: [-0.3370, 39.4610], lines: ['L5', 'L6', 'L8'] },
  { id: 'facultats', name: 'Facultats', lngLat: [-0.3613, 39.4778], lines: ['L3', 'L9'] },
  { id: 'benimaclet', name: 'Benimaclet', lngLat: [-0.3592, 39.4853], lines: ['L3', 'L4', 'L6', 'L9'] },
  { id: 'campanar', name: 'Campanar', lngLat: [-0.3958, 39.4830], lines: ['L1', 'L2'] },
  { id: 'turia', name: 'Túria', lngLat: [-0.3897, 39.4758], lines: ['L1', 'L2'] },
  { id: 'empalme', name: 'Empalme', lngLat: [-0.3976, 39.4985], lines: ['L1', 'L2', 'L4'] },
  { id: 'russafa', name: 'Russafa', lngLat: [-0.3746, 39.4618], lines: ['L10'] },
  { id: 'alacant', name: 'Alacant', lngLat: [-0.3800, 39.4630], lines: ['L10'] },
  { id: 'arts-ciencies', name: 'Ciutat Arts i Ciències', lngLat: [-0.3539, 39.4553], lines: ['L10'] },
];

export interface PortAsset {
  id: string;
  name: string;
  kind: 'terminal' | 'gate' | 'berth';
  lngLat: LngLat;
}

/** Elementos del puerto (genéricos; los datos de los PLCs son simulados). */
export const PORT_ASSETS: PortAsset[] = [
  { id: 'term-norte', name: 'Terminal de contenedores Norte', kind: 'terminal', lngLat: [-0.3200, 39.4520] },
  { id: 'term-sur', name: 'Terminal de contenedores Sur', kind: 'terminal', lngLat: [-0.3165, 39.4380] },
  { id: 'atraque-este', name: 'Muelle de atraque Este', kind: 'berth', lngLat: [-0.3080, 39.4440] },
  { id: 'acceso-norte', name: 'Acceso Norte (camiones)', kind: 'gate', lngLat: [-0.3290, 39.4565] },
  { id: 'acceso-sur', name: 'Acceso Sur (V-30)', kind: 'gate', lngLat: [-0.3330, 39.4450] },
];

export const LANDMARKS: { name: string; lngLat: LngLat }[] = [
  { name: 'Obelisco', lngLat: [-58.38157, -34.60372] },
  { name: 'Casa Rosada', lngLat: [-58.37028, -34.60807] },
  { name: 'Teatro Colón', lngLat: [-58.38306, -34.60111] },
  { name: 'Congreso de la Nación', lngLat: [-58.39258, -34.60976] },
  { name: 'Puerto Madero', lngLat: [-58.36450, -34.60900] },
  { name: 'Caminito', lngLat: [-58.36303, -34.63925] },
];

/** Tramos de las principales vías: se usan si el servicio municipal de tráfico no responde. */
export const FALLBACK_SEGMENTS: { id: string; name: string; coords: LngLat[] }[] = [
  { id: 'blasco-ibanez', name: 'Av. de Blasco Ibáñez', coords: [[-0.3640, 39.4760], [-0.3450, 39.4740], [-0.3330, 39.4720]] },
  { id: 'gv-marques-turia', name: 'Gran Via del Marqués del Túria', coords: [[-0.3770, 39.4640], [-0.3660, 39.4680]] },
  { id: 'gv-ferran-catolic', name: 'Gran Via de Ferran el Catòlic', coords: [[-0.3900, 39.4710], [-0.3880, 39.4640]] },
  { id: 'av-port', name: 'Av. del Port', coords: [[-0.3600, 39.4640], [-0.3450, 39.4620], [-0.3300, 39.4580]] },
  { id: 'tarongers', name: 'Av. dels Tarongers', coords: [[-0.3500, 39.4790], [-0.3300, 39.4800]] },
  { id: 'corts-valencianes', name: 'Av. de les Corts Valencianes', coords: [[-0.3990, 39.4930], [-0.4080, 39.5000]] },
  { id: 'pius-xii', name: 'Av. de Pius XII', coords: [[-0.3990, 39.4700], [-0.3950, 39.4810]] },
  { id: 'av-cid', name: 'Av. del Cid', coords: [[-0.3930, 39.4680], [-0.4100, 39.4660]] },
  { id: 'ausias-march', name: "Av. d'Ausiàs March", coords: [[-0.3750, 39.4560], [-0.3700, 39.4400]] },
  { id: 'peris-valero', name: 'Av. de Peris i Valero', coords: [[-0.3780, 39.4580], [-0.3620, 39.4600]] },
  { id: 'arago', name: "Av. d'Aragó", coords: [[-0.3580, 39.4700], [-0.3560, 39.4790]] },
  { id: 'franca', name: 'Av. de França', coords: [[-0.3560, 39.4590], [-0.3400, 39.4580]] },
  { id: 'v30-port', name: 'V-30 (accés port)', coords: [[-0.3400, 39.4480], [-0.3200, 39.4500]] },
  { id: 'colon', name: 'Carrer de Colón', coords: [[-0.3770, 39.4690], [-0.3700, 39.4700]] },
  { id: 'primat-reig', name: 'Av. del Primat Reig', coords: [[-0.3700, 39.4880], [-0.3600, 39.4830]] },
  { id: 'serreria', name: 'Av. de la Serrería', coords: [[-0.3380, 39.4720], [-0.3360, 39.4600]] },
];

/** Estaciones de la red de vigilancia de calidad del aire (respaldo si la API no responde). */
export const AIR_STATIONS_FALLBACK: { id: string; name: string; lngLat: LngLat }[] = [
  { id: 'pista-silla', name: 'Pista de Silla', lngLat: [-0.3770, 39.4580] },
  { id: 'avda-franca', name: 'Av. França', lngLat: [-0.3427, 39.4576] },
  { id: 'bulevard-sud', name: 'Bulevard Sud', lngLat: [-0.3963, 39.4504] },
  { id: 'moli-sol', name: 'Molí del Sol', lngLat: [-0.4087, 39.4809] },
  { id: 'politecnic', name: 'Politècnic', lngLat: [-0.3373, 39.4796] },
  { id: 'vivers', name: 'Vivers', lngLat: [-0.3696, 39.4796] },
  { id: 'centre', name: 'Centre', lngLat: [-0.3764, 39.4706] },
  { id: 'port', name: 'Port de València', lngLat: [-0.3220, 39.4480] },
];

/** Sensores de ruido IoT (simulados, publican por MQTT). */
export const NOISE_SENSORS: { id: string; lngLat: LngLat }[] = [
  { id: 'N01', lngLat: [-0.3760, 39.4740] },
  { id: 'N02', lngLat: [-0.3720, 39.4630] },
  { id: 'N03', lngLat: [-0.3880, 39.4700] },
  { id: 'N04', lngLat: [-0.3600, 39.4790] },
  { id: 'N05', lngLat: [-0.3450, 39.4620] },
  { id: 'N06', lngLat: [-0.3300, 39.4660] },
  { id: 'N07', lngLat: [-0.3970, 39.4840] },
  { id: 'N08', lngLat: [-0.3850, 39.4540] },
  { id: 'N09', lngLat: [-0.3650, 39.4510] },
  { id: 'N10', lngLat: [-0.3600, 39.4870] },
  { id: 'N11', lngLat: [-0.3730, 39.4950] },
  { id: 'N12', lngLat: [-0.4030, 39.4700] },
];

export interface CameraPreset {
  id: string;
  label: string;
  center: LngLat;
  zoom: number;
  pitch: number;
  bearing: number;
}

/** Atajos de cámara «Ir a…». */
export const CAMERA_PRESETS: CameraPreset[] = [
  { id: 'centre', label: 'Microcentro', center: [-58.3790, -34.6050], zoom: 15.4, pitch: 62, bearing: -30 },
  { id: 'plaza-mayo', label: 'Plaza de Mayo', center: [-58.3725, -34.6083], zoom: 16.4, pitch: 64, bearing: 80 },
  { id: 'madero', label: 'Puerto Madero', center: [-58.3640, -34.6110], zoom: 15.4, pitch: 62, bearing: 20 },
  { id: 'boca', label: 'La Boca', center: [-58.3620, -34.6370], zoom: 15.6, pitch: 60, bearing: -20 },
  { id: 'recoleta', label: 'Recoleta', center: [-58.3920, -34.5870], zoom: 15.6, pitch: 60, bearing: -40 },
  { id: 'palermo', label: 'Bosques de Palermo', center: [-58.4170, -34.5720], zoom: 14.8, pitch: 55, bearing: 40 },
  { id: 'city', label: 'Toda la ciudad', center: [-58.4400, -34.6150], zoom: 11.8, pitch: 40, bearing: -15 },
];
