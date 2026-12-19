/** Descarga bajo demanda de las capas temáticas (una sola vez por capa). */
export type CapaStatus = 'loading' | 'ready' | 'error';

export interface CapasState {
  data: Record<string, GeoJSON.FeatureCollection>;
  status: Record<string, CapaStatus>;
  built?: string;
}

class CapasStore {
  private state: CapasState = { data: {}, status: {} };
  private listeners = new Set<() => void>();
  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };
  get = () => this.state;
  private set(patch: Partial<CapasState>) {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((l) => l());
  }

  load(id: string): void {
    const s = this.state.status[id];
    if (s === 'loading' || s === 'ready') return;
    this.set({ status: { ...this.state.status, [id]: 'loading' } });
    fetch(`${import.meta.env.BASE_URL}data/capas/${id}.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json() as Promise<GeoJSON.FeatureCollection>;
      })
      .then((fc) => this.set({ data: { ...this.state.data, [id]: fc }, status: { ...this.state.status, [id]: 'ready' } }))
      .catch(() => this.set({ status: { ...this.state.status, [id]: 'error' } }));
  }
}

export const capas = new CapasStore();
