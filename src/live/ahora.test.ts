import { describe, expect, it } from 'vitest';
import { aqiLevel, parseAhora, weatherText, windFrom } from './ahora';

describe('ahora (tiempo y aire en vivo)', () => {
  it('lee la respuesta de Open-Meteo', () => {
    const a = parseAhora(
      { current: { temperature_2m: 28.3, apparent_temperature: 31.4, relative_humidity_2m: 51, precipitation: 0, weather_code: 1, wind_speed_10m: 14, wind_direction_10m: 90, is_day: 1 } },
      { current: { us_aqi: 41, pm2_5: 6.7, pm10: 7.7, nitrogen_dioxide: 2.6, ozone: 106 } },
      1,
    );
    expect(a).toMatchObject({ temp: 28.3, feels: 31.4, aqi: 41, pm25: 6.7, day: true, at: 1 });
  });
  it('funciona sin datos de aire y falla sin tiempo', () => {
    expect(parseAhora({ current: { temperature_2m: 10 } }, null).aqi).toBeUndefined();
    expect(() => parseAhora({}, null)).toThrow();
  });
  it('traduce códigos, viento e índice', () => {
    expect(weatherText(0).text).toBe('Despejado');
    expect(weatherText(63).icon).toBe('🌧️');
    expect(windFrom(90)).toBe('E');
    expect(windFrom(350)).toBe('N');
    expect(aqiLevel(41).text).toBe('Buena');
    expect(aqiLevel(120).tone).toBe('bad');
  });
});
