import { useEffect, useState } from 'react';
import { aqiLevel, fetchAhora, weatherText, windFrom, type Ahora } from '../live/ahora';

const REFRESH = 10 * 60_000;
const hhmm = (t: number) => new Date(t).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Argentina/Buenos_Aires' });
const f1 = (n: number) => n.toLocaleString('es-AR', { maximumFractionDigits: 1 });

/** Franja «Ahora en Buenos Aires»: tiempo y calidad del aire en vivo. */
export function AhoraBar() {
  const [now, setNow] = useState<Ahora | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let alive = true;
    const load = () => fetchAhora().then((a) => alive && (setNow(a), setError(false))).catch(() => alive && setError(true));
    load();
    const t = setInterval(load, REFRESH);
    return () => { alive = false; clearInterval(t); };
  }, []);
  if (!now) return error ? <div className="ahora"><span className="ahora-chip muted">Tiempo en vivo no disponible</span></div> : null;
  const w = weatherText(now.code, now.day);
  const q = now.aqi !== undefined ? aqiLevel(now.aqi) : undefined;
  return (
    <div className="ahora" aria-label="Ahora en Buenos Aires">
      <span className="ahora-live" title={`Actualizado a las ${hhmm(now.at)}`}><i />En vivo</span>
      <span className="ahora-chip" title={`${w.text}. Sensación térmica ${Math.round(now.feels)} °C`}>
        <b>{w.icon} {Math.round(now.temp)}°</b><small>{w.text}</small>
      </span>
      <span className="ahora-chip" title="Humedad relativa y lluvia en la última hora">
        <b>💧 {Math.round(now.humidity)}%</b><small>{now.rain > 0 ? `${f1(now.rain)} mm` : 'Sin lluvia'}</small>
      </span>
      <span className="ahora-chip" title="Viento a 10 m">
        <b>🌬️ {Math.round(now.wind)} km/h</b><small>del {windFrom(now.windDir)}</small>
      </span>
      {q && (
        <span className={`ahora-chip aqi ${q.tone}`} title={`Índice de calidad del aire ${now.aqi} (escala EE. UU.)${now.pm25 !== undefined ? ` · PM2,5 ${f1(now.pm25)} µg/m³` : ''}${now.o3 !== undefined ? ` · ozono ${Math.round(now.o3)} µg/m³` : ''}`}>
          <b><i style={{ background: q.color }} />Aire {q.text.toLowerCase()}</b><small>Índice {now.aqi}</small>
        </span>
      )}
    </div>
  );
}
