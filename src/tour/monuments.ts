/**
 * Fichas breves de los monumentos que aparecen en las visitas guiadas.
 * La lista se construye a partir de las paradas de CURATED_TOURS (sin duplicados);
 * aquí solo se añade un texto corto y, cuando se conoce, la época y la autoría.
 */
import type { LngLat } from '../core/types';
import { CURATED_TOURS } from './curated';
import type { TourStop } from './tours';

export interface MonumentInfo {
  /** época o fecha, p. ej. «1392–1398» */
  when?: string;
  who?: string;
  text: string;
  /** horario y precio para visitarlo por dentro (orientativos) */
  visit?: Visit;
}

export interface Visit {
  hours?: string;
  price: string;
  /** página oficial donde confirmar horario y precio */
  url: string;
}

/** Mes en que se revisaron las webs oficiales enlazadas. */
export const VISIT_CHECKED = 'dic. 2026';

const WEB = 'Horarios y entradas en la web oficial';

export interface Monument {
  id: string;
  name: string;
  lngLat: LngLat;
  info: MonumentInfo;
  /** encuadre de cámara de la parada original */
  view: Pick<TourStop, 'zoom' | 'pitch' | 'bearing'>;
  /** visitas en las que aparece y en qué parada */
  tours: { id: string; title: string; stop: number }[];
}

/** Paradas que son zonas amplias, no un monumento concreto. */
const AREAS = new Set(['Plaza de Mayo', 'Puerto Madero']);

const VISITS: Record<string, Visit> = {
  'Casa Rosada': { price: 'Visitas guiadas gratuitas los fines de semana, con reserva previa', url: 'https://www.casarosada.gob.ar/' },
  'Teatro Colón': { price: 'Visitas guiadas todos los días · entradas en la web oficial', url: 'https://teatrocolon.org.ar/' },
  'Palacio Barolo': { price: 'Visitas guiadas con reserva (incluyen el faro)', url: 'https://palaciobarolo.com.ar/' },
  'Museo Nacional de Bellas Artes': { hours: 'Martes a domingo', price: 'Gratis', url: 'https://www.bellasartes.gob.ar/' },
  MALBA: { price: WEB, url: 'https://www.malba.org.ar/' },
  'Planetario Galileo Galilei': { price: WEB, url: 'https://planetario.gob.ar/' },
  'Jardín Japonés': { price: WEB, url: 'https://jardinjapones.org.ar/' },
  'Museo Evita': { price: WEB, url: 'https://museoevita.org.ar/' },
  'Fundación Proa': { price: WEB, url: 'https://proa.org/' },
};

const INFO: Record<string, MonumentInfo> = {
  'Casa Rosada': { when: 'concluida en 1898', text: 'Sede de la Presidencia. Su color rosado y el balcón sobre la Plaza de Mayo la hicieron famosa en todo el mundo.' },
  'Cabildo de Buenos Aires': { when: 'siglo XVIII', text: 'Sede del gobierno colonial. Aquí se formó la Primera Junta en mayo de 1810; hoy es museo.' },
  'Catedral Metropolitana': { text: 'Fachada neoclásica de doce columnas. En su interior está el mausoleo del general José de San Martín.' },
  'Manzana de las Luces': { when: 'siglos XVII–XVIII', text: 'Conjunto jesuita con la iglesia de San Ignacio, la más antigua de la ciudad, y túneles de la época colonial.' },
  'Mercado de San Telmo': { when: '1897', who: 'Juan Antonio Buschiazzo', text: 'Mercado de hierro y vidrio con puestos de comida, verdura y antigüedades.' },
  'Plaza Dorrego': { text: 'Plaza colonial de San Telmo. Los domingos se llena con la feria de antigüedades y bailarines de tango.' },
  'Café Tortoni': { when: '1858', text: 'El café más antiguo del país, punto de encuentro de escritores como Borges y Alfonsina Storni.' },
  'Palacio Barolo': { when: '1923', who: 'Mario Palanti', text: 'Sus 100 metros de altura siguen la estructura de la Divina Comedia de Dante: infierno, purgatorio y cielo.' },
  'Confitería del Molino': { when: '1916', who: 'Francesco Gianotti', text: 'Joya art nouveau en la esquina de Callao y Rivadavia, frente al Congreso.' },
  'Congreso de la Nación': { when: '1906', who: 'Vittorio Meano', text: 'Sede del Senado y la Cámara de Diputados, coronada por una gran cúpula de bronce.' },
  Obelisco: { when: '1936', who: 'Alberto Prebisch', text: 'Construido por los 400 años de la primera fundación de la ciudad. Mide 67,5 metros.' },
  'Teatro Colón': { when: '1908', text: 'Su acústica está considerada entre las mejores del mundo para la ópera y el ballet.' },
  'Teatro Nacional Cervantes': { when: '1921', text: 'Teatro con fachada inspirada en la Universidad de Alcalá de Henares.' },
  'Puente de la Mujer': { when: '2001', who: 'Santiago Calatrava', text: 'Puente peatonal giratorio cuya silueta evoca a una pareja bailando tango.' },
  'Fragata Presidente Sarmiento': { when: '1897', text: 'Buque escuela de la Armada que dio varias vueltas al mundo; hoy es un museo flotante.' },
  'Colección Amalia Lacroze de Fortabat': { when: '2008', who: 'Rafael Viñoly', text: 'Museo con la colección de arte reunida por Amalia Lacroze de Fortabat.' },
  'Reserva Ecológica Costanera Sur': { text: 'Unas 350 hectáreas de lagunas y pastizales ganadas al río, con senderos para caminar y ver aves.' },
  'Usina del Arte': { when: '1916', text: 'Antigua usina eléctrica de aire florentino convertida en centro cultural con sala de conciertos.' },
  'Fundación Proa': { text: 'Centro de arte contemporáneo en una casona italianizante frente a la Vuelta de Rocha.' },
  Caminito: { text: 'Calle-museo de casas de chapa pintadas de colores, bautizada por el tango de Juan de Dios Filiberto.' },
  'La Bombonera': { when: '1940', text: 'Estadio de Boca Juniors. Su forma de caja de bombones le dio el nombre.' },
  'Torre Monumental': { when: '1916', text: 'Torre del reloj regalada por la comunidad británica con motivo del Centenario de 1910.' },
  'Plaza San Martín': { text: 'Plaza sobre las barrancas de Retiro con la estatua ecuestre del general San Martín.' },
  'Edificio Kavanagh': { when: '1936', text: '120 metros de hormigón art déco: al inaugurarse fue el edificio más alto de Latinoamérica.' },
  'Palacio Paz': { when: '1902–1914', text: 'Palacio de estilo francés construido para la familia Paz; hoy es sede del Círculo Militar.' },
  'El Ateneo Grand Splendid': { when: '1919', text: 'Librería instalada en un antiguo teatro: conserva los palcos, el escenario y la cúpula pintada.' },
  'Basílica del Pilar': { when: '1732', text: 'Iglesia colonial junto al cementerio, con un retablo barroco dorado.' },
  'Cementerio de la Recoleta': { when: '1822', text: 'Panteones de mármol y esculturas; aquí descansa Eva Perón.' },
  'Museo Nacional de Bellas Artes': { text: 'La mayor colección pública de arte argentino, con obras de Goya, Rembrandt y Van Gogh.' },
  'Floralis Genérica': { when: '2002', who: 'Eduardo Catalano', text: 'Flor de acero y aluminio de 23 metros, pensada para abrir sus pétalos durante el día.' },
  MALBA: { when: '2001', text: 'Museo de arte latinoamericano con obras de Frida Kahlo, Diego Rivera y Xul Solar.' },
  'Museo Evita': { text: 'Casona de Palermo que fue hogar de la Fundación Eva Perón; hoy recorre la vida de Evita.' },
  'Jardín Botánico Carlos Thays': { when: '1898', who: 'Carlos Thays', text: 'Jardín con miles de especies de plantas, esculturas e invernaderos en pleno Palermo.' },
  'Monumento a los Españoles': { when: '1927', text: 'Monumento regalado por la colectividad española por el Centenario de la Revolución de Mayo.' },
  'Jardín Japonés': { text: 'Uno de los mayores jardines japoneses fuera de Japón, con lago, puentes y carpas koi.' },
  'Rosedal de Palermo': { when: '1914', text: 'Miles de rosales junto a los lagos del Parque Tres de Febrero.' },
  'Planetario Galileo Galilei': { when: '1966', text: 'Su edificio con forma de platillo volador es uno de los íconos de Palermo.' },
  'Palacio de Aguas Corrientes': { when: '1894', text: 'Revestido de terracota y cerámica esmaltada, por dentro escondía un gran depósito de agua.' },
  'Galerías Pacífico': { when: '1891', text: 'Galería comercial con una cúpula decorada por Berni, Castagnino y otros muralistas.' },
  'Museo Fernández Blanco': { text: 'Museo de arte hispanoamericano en el Palacio Noel, de estilo neocolonial.' },
  'Museo Casa Carlos Gardel': { text: 'La casa del Abasto donde vivió Carlos Gardel, hoy dedicada a su vida y al tango.' },
  'Estadio Monumental': { when: '1938', text: 'Estadio de River Plate, el más grande de la Argentina.' },
};

const slug = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** distancia aproximada en metros */
const dist = (a: LngLat, b: LngLat) => Math.hypot((a[0] - b[0]) * 86_000, (a[1] - b[1]) * 111_000);

function build(): Monument[] {
  const list: Monument[] = [];
  for (const tour of CURATED_TOURS) {
    tour.stops.forEach((s, i) => {
      if (AREAS.has(s.name)) return;
      const ref = { id: tour.id, title: tour.title, stop: i };
      const same = list.find((m) => m.name === s.name || dist(m.lngLat, s.center) < 35);
      if (same) {
        if (!same.tours.some((t) => t.id === tour.id)) same.tours.push(ref);
        return;
      }
      list.push({
        id: slug(s.name),
        name: s.name,
        lngLat: s.center,
        info: { ...(INFO[s.name] ?? { text: s.subtitle ?? '' }), visit: VISITS[s.name] },
        view: { zoom: s.zoom, pitch: s.pitch, bearing: s.bearing },
        tours: [ref],
      });
    });
  }
  return list;
}

export const MONUMENTS: Monument[] = build();

export const monumentById = (id: string) => MONUMENTS.find((m) => m.id === id);

export const monumentsGeo = (): GeoJSON.FeatureCollection => ({
  type: 'FeatureCollection',
  features: MONUMENTS.map((m) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: m.lngLat }, properties: { kind: 'monument', id: m.id, name: m.name } })),
});
