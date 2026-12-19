/**
 * Visitas guiadas temáticas por Buenos Aires.
 *
 * Paradas elegidas entre los lugares más visitados de la ciudad (casco histórico, Avenida
 * de Mayo, Puerto Madero, La Boca, Recoleta, Palermo…). Las coordenadas se comprobaron con
 * OpenStreetMap (Nominatim) en diciembre de 2026.
 */
import type { Tour } from './tours';

const T = (title: string, id: string, description: string, stops: Tour['stops']): Tour => ({ id, title, description, stops });

export const CURATED_TOURS: Tour[] = [
  T('Casco histórico: Plaza de Mayo y San Telmo', 'historico', 'Del corazón político del país a los adoquines de San Telmo (unas 2 h a pie).', [
    { name: 'Plaza de Mayo', subtitle: 'El centro político de la ciudad desde su fundación en 1580', center: [-58.37218, -34.60845], zoom: 15.8, pitch: 58, bearing: -70, hold: 2.5 },
    { name: 'Casa Rosada', subtitle: 'Sede de la Presidencia de la Nación', center: [-58.37028, -34.60807], zoom: 17.4, pitch: 64, bearing: 80, hold: 4 },
    { name: 'Cabildo de Buenos Aires', subtitle: 'Escenario de la Revolución de Mayo de 1810', center: [-58.37367, -34.60888], zoom: 17.8, pitch: 62, bearing: -100, hold: 4 },
    { name: 'Catedral Metropolitana', subtitle: 'Fachada neoclásica y mausoleo del general San Martín', center: [-58.37328, -34.60747], zoom: 17.8, pitch: 62, bearing: -20, hold: 4 },
    { name: 'Manzana de las Luces', subtitle: 'Iglesia de San Ignacio y túneles coloniales', center: [-58.37474, -34.61052], zoom: 17.8, pitch: 62, bearing: 200, hold: 3.5 },
    { name: 'Mercado de San Telmo', subtitle: 'Hierro y vidrio de 1897', center: [-58.37251, -34.61905], zoom: 17.8, pitch: 62, bearing: 150, hold: 3.5 },
    { name: 'Plaza Dorrego', subtitle: 'Antigüedades y tango los domingos', center: [-58.37178, -34.62049], zoom: 18, pitch: 62, bearing: 220, hold: 3.5 },
  ]),

  T('Avenida de Mayo y Corrientes', 'avenida-mayo', 'Cafés, palacios y teatros entre el Congreso y la avenida 9 de Julio.', [
    { name: 'Café Tortoni', subtitle: 'El café más antiguo del país · 1858', center: [-58.37814, -34.60869], zoom: 18, pitch: 62, bearing: 0, hold: 3.5 },
    { name: 'Palacio Barolo', subtitle: 'Mario Palanti, 1923 · inspirado en la Divina Comedia', center: [-58.38573, -34.60966], zoom: 17.4, pitch: 66, bearing: 40, hold: 4.5 },
    { name: 'Confitería del Molino', subtitle: 'Art nouveau en la esquina de Callao y Rivadavia', center: [-58.39196, -34.60907], zoom: 18, pitch: 62, bearing: 120, hold: 3.5 },
    { name: 'Congreso de la Nación', subtitle: 'Vittorio Meano · inaugurado en 1906', center: [-58.39271, -34.60980], zoom: 17.2, pitch: 64, bearing: 270, hold: 4.5 },
    { name: 'Obelisco', subtitle: '67,5 metros en la avenida 9 de Julio · 1936', center: [-58.38163, -34.60371], zoom: 16.8, pitch: 66, bearing: 0, hold: 4.5 },
    { name: 'Teatro Colón', subtitle: 'Uno de los grandes teatros de ópera del mundo · 1908', center: [-58.38319, -34.60109], zoom: 17.6, pitch: 64, bearing: -60, hold: 4.5 },
    { name: 'Teatro Nacional Cervantes', subtitle: 'Fachada inspirada en el plateresco español · 1921', center: [-58.38342, -34.59896], zoom: 18, pitch: 62, bearing: 200, hold: 3 },
  ]),

  T('Puerto Madero y la Costanera Sur', 'madero', 'Los antiguos diques del puerto, hoy el barrio más nuevo de la ciudad, y la reserva junto al río.', [
    { name: 'Puerto Madero', subtitle: 'Los diques del puerto de 1897, convertidos en barrio', center: [-58.36221, -34.61038], zoom: 15.2, pitch: 60, bearing: 20, hold: 3 },
    { name: 'Puente de la Mujer', subtitle: 'Santiago Calatrava, 2001', center: [-58.36513, -34.60802], zoom: 17.8, pitch: 64, bearing: 90, hold: 4.5 },
    { name: 'Fragata Presidente Sarmiento', subtitle: 'Buque escuela de 1897, hoy museo', center: [-58.36567, -34.60889], zoom: 18, pitch: 62, bearing: 30, hold: 3.5 },
    { name: 'Colección Amalia Lacroze de Fortabat', subtitle: 'Arte argentino junto al dique 4', center: [-58.36499, -34.59954], zoom: 17.8, pitch: 62, bearing: 140, hold: 3.5 },
    { name: 'Reserva Ecológica Costanera Sur', subtitle: 'Lagunas y pastizales a orillas del Río de la Plata', center: [-58.35274, -34.60695], zoom: 15.4, pitch: 58, bearing: 60, hold: 4 },
  ]),

  T('La Boca y el sur', 'boca', 'Colores, arte y fútbol a orillas del Riachuelo.', [
    { name: 'Usina del Arte', subtitle: 'Antigua usina eléctrica convertida en centro cultural', center: [-58.35712, -34.62876], zoom: 17.6, pitch: 62, bearing: 200, hold: 3.5 },
    { name: 'Fundación Proa', subtitle: 'Arte contemporáneo frente a la Vuelta de Rocha', center: [-58.36210, -34.63990], zoom: 18, pitch: 62, bearing: 30, hold: 3 },
    { name: 'Caminito', subtitle: 'La calle-museo de casas de chapa de colores', center: [-58.36257, -34.63936], zoom: 18, pitch: 64, bearing: 300, hold: 4.5 },
    { name: 'La Bombonera', subtitle: 'Estadio de Boca Juniors · 1940', center: [-58.36492, -34.63552], zoom: 17.2, pitch: 64, bearing: 20, hold: 4.5 },
    { name: 'Mercado de San Telmo', subtitle: 'Del sur al casco histórico', center: [-58.37251, -34.61905], zoom: 17.6, pitch: 62, bearing: 340, hold: 3 },
  ]),

  T('Retiro y Recoleta', 'recoleta', 'Palacios de la Belle Époque, el cementerio más famoso y los museos de la avenida del Libertador.', [
    { name: 'Torre Monumental', subtitle: 'La antigua Torre de los Ingleses · 1916', center: [-58.37374, -34.59218], zoom: 17.6, pitch: 64, bearing: 230, hold: 3.5 },
    { name: 'Plaza San Martín', subtitle: 'Las barrancas de Retiro', center: [-58.37590, -34.59464], zoom: 16.8, pitch: 60, bearing: 60, hold: 3 },
    { name: 'Edificio Kavanagh', subtitle: 'Rascacielos art déco de 1936', center: [-58.37460, -34.59532], zoom: 17.4, pitch: 66, bearing: 320, hold: 4 },
    { name: 'Palacio Paz', subtitle: 'Palacio de estilo francés · Círculo Militar', center: [-58.37739, -34.59590], zoom: 18, pitch: 62, bearing: 30, hold: 3 },
    { name: 'El Ateneo Grand Splendid', subtitle: 'Una librería dentro de un teatro de 1919', center: [-58.39426, -34.59598], zoom: 18, pitch: 62, bearing: 200, hold: 3 },
    { name: 'Basílica del Pilar', subtitle: 'Iglesia colonial de 1732', center: [-58.39220, -34.58672], zoom: 18, pitch: 62, bearing: 120, hold: 3 },
    { name: 'Cementerio de la Recoleta', subtitle: 'Panteones de mármol desde 1822', center: [-58.39360, -34.58766], zoom: 17.4, pitch: 64, bearing: 60, hold: 4.5 },
    { name: 'Museo Nacional de Bellas Artes', subtitle: 'La mayor colección pública de arte argentino', center: [-58.39292, -34.58392], zoom: 17.6, pitch: 62, bearing: 330, hold: 3.5 },
    { name: 'Floralis Genérica', subtitle: 'La flor de acero de Eduardo Catalano · 2002', center: [-58.39400, -34.58169], zoom: 17.8, pitch: 62, bearing: 0, hold: 4 },
  ]),

  T('Palermo y sus bosques', 'palermo', 'Museos, jardines y lagos en el gran pulmón verde de la ciudad.', [
    { name: 'MALBA', subtitle: 'Museo de Arte Latinoamericano de Buenos Aires', center: [-58.40339, -34.57688], zoom: 17.6, pitch: 62, bearing: 200, hold: 3.5 },
    { name: 'Museo Evita', subtitle: 'La vida de Eva Perón', center: [-58.41474, -34.58075], zoom: 18, pitch: 62, bearing: 60, hold: 3 },
    { name: 'Jardín Botánico Carlos Thays', subtitle: 'Miles de especies desde 1898', center: [-58.41726, -34.58259], zoom: 16.8, pitch: 60, bearing: 30, hold: 3.5 },
    { name: 'Monumento a los Españoles', subtitle: 'Regalo de la colectividad española por el Centenario', center: [-58.41535, -34.57552], zoom: 17.6, pitch: 62, bearing: 150, hold: 3 },
    { name: 'Jardín Japonés', subtitle: 'Lago, puentes y carpas koi', center: [-58.40926, -34.57514], zoom: 17.4, pitch: 62, bearing: 250, hold: 3.5 },
    { name: 'Rosedal de Palermo', subtitle: 'Rosas y lagos en el Parque Tres de Febrero', center: [-58.41340, -34.57301], zoom: 16.8, pitch: 60, bearing: 300, hold: 4 },
    { name: 'Planetario Galileo Galilei', subtitle: 'El platillo volador de Palermo · 1966', center: [-58.41172, -34.56965], zoom: 17.6, pitch: 64, bearing: 20, hold: 4 },
  ]),

  T('Palacios y cúpulas', 'arquitectura', 'Un paseo por la arquitectura ecléctica que convirtió a Buenos Aires en «la París de Sudamérica».', [
    { name: 'Palacio de Aguas Corrientes', subtitle: 'Un depósito de agua disfrazado de palacio · 1894', center: [-58.39468, -34.60031], zoom: 17.6, pitch: 64, bearing: 200, hold: 4 },
    { name: 'Confitería del Molino', subtitle: 'Francesco Gianotti · 1916', center: [-58.39196, -34.60907], zoom: 18, pitch: 62, bearing: 60, hold: 3 },
    { name: 'Palacio Barolo', subtitle: 'Cien metros de altura y un faro en la cúpula', center: [-58.38573, -34.60966], zoom: 17.2, pitch: 66, bearing: 300, hold: 4 },
    { name: 'Galerías Pacífico', subtitle: 'Cúpula con murales de Berni y Castagnino', center: [-58.37476, -34.59924], zoom: 18, pitch: 62, bearing: 150, hold: 3.5 },
    { name: 'Museo Fernández Blanco', subtitle: 'Arte hispanoamericano en el Palacio Noel', center: [-58.38012, -34.59080], zoom: 18, pitch: 62, bearing: 220, hold: 3 },
    { name: 'Edificio Kavanagh', subtitle: 'El rascacielos art déco frente a la plaza San Martín', center: [-58.37460, -34.59532], zoom: 17.2, pitch: 66, bearing: 120, hold: 4 },
  ]),

  T('Tango y fútbol', 'tango-futbol', 'Las dos grandes pasiones porteñas, del Abasto de Gardel a los estadios de Boca y River.', [
    { name: 'Museo Casa Carlos Gardel', subtitle: 'La casa del Abasto donde vivió el «Zorzal criollo»', center: [-58.40781, -34.60167], zoom: 18, pitch: 62, bearing: 30, hold: 3.5 },
    { name: 'Café Tortoni', subtitle: 'Tango en vivo en el café más antiguo del país', center: [-58.37814, -34.60869], zoom: 18, pitch: 62, bearing: 180, hold: 3 },
    { name: 'Plaza Dorrego', subtitle: 'Milonga al aire libre en San Telmo', center: [-58.37178, -34.62049], zoom: 18, pitch: 62, bearing: 90, hold: 3 },
    { name: 'Caminito', subtitle: 'El tango de Juan de Dios Filiberto le dio nombre', center: [-58.36257, -34.63936], zoom: 18, pitch: 64, bearing: 20, hold: 4 },
    { name: 'La Bombonera', subtitle: 'El estadio que «late» · Boca Juniors', center: [-58.36492, -34.63552], zoom: 17, pitch: 64, bearing: 200, hold: 4 },
    { name: 'Estadio Monumental', subtitle: 'River Plate · el estadio más grande del país', center: [-58.44971, -34.54530], zoom: 16.6, pitch: 62, bearing: 60, hold: 4.5 },
  ]),
];
