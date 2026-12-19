import { useState, useSyncExternalStore } from 'react';
import { CAPA_GROUPS, SUBTE_LINES } from '../capas/catalog';
import { capas } from '../capas/store';

interface Props {
  enabled: string[];
  onToggle: (id: string) => void;
}

/** Panel «Capas de la ciudad»: datos abiertos de Buenos Aires agrupados por tema. */
export function CapasPanel({ enabled, onToggle }: Props) {
  const st = useSyncExternalStore(capas.subscribe, capas.get);
  const [open, setOpen] = useState<string | null>('transporte');
  const on = new Set(enabled);
  const status = (id: string) => {
    if (!on.has(id)) return '';
    const s = st.status[id];
    if (s === 'error') return 'No se pudo cargar';
    if (s !== 'ready') return 'Cargando…';
    return `${st.data[id].features.length.toLocaleString('es-ES')}`;
  };
  return (
    <div className="live capas">
      <h4>Capas de la ciudad <span className="muted small">datos abiertos de BA Data</span></h4>
      {CAPA_GROUPS.map((g) => {
        const active = g.capas.filter((c) => on.has(c.id)).length;
        return (
          <div key={g.id} className="capa-group">
            <button className="capa-group-head" onClick={() => setOpen(open === g.id ? null : g.id)} aria-expanded={open === g.id}>
              <span>{g.label}</span>
              <span className="muted small">{active ? `${active} activa${active > 1 ? 's' : ''} ` : ''}{open === g.id ? '▾' : '▸'}</span>
            </button>
            {open === g.id && g.capas.map((c) => (
              <div key={c.id} className="live-row">
                <label className="switch">
                  <span><span className="live-ico">{c.icon}</span>{c.label} <span className="muted small">{status(c.id)}</span></span>
                  <input type="checkbox" checked={on.has(c.id)} onChange={() => onToggle(c.id)} />
                  <i aria-hidden />
                </label>
                {on.has(c.id) && c.id === 'subte-lineas' && (
                  <div className="live-detail">
                    <div className="legend">{SUBTE_LINES.map(([l, col]) => <span key={l}><i className="bar" style={{ background: col }} />{l}</span>)}</div>
                  </div>
                )}
                {on.has(c.id) && c.hint && <div className="live-detail"><div className="muted small">{c.hint}</div></div>}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
