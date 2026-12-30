import { createSeedState } from '../data/seedData';
import type { AppStateData } from '../types/swapsure';

const STORAGE_KEY = 'swapsure_demo_state_v1';

export function loadAppState(): AppStateData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed = JSON.parse(raw) as Partial<AppStateData>;

    if (
      !parsed ||
      !Array.isArray(parsed.stations) ||
      !Array.isArray(parsed.batteries) ||
      !parsed.settings ||
      !Array.isArray(parsed.history)
    ) {
      return createSeedState();
    }

    const activeStationId = parsed.stations.some((s) => s.id === parsed.activeStationId)
      ? (parsed.activeStationId as string)
      : parsed.stations[0]?.id ?? 'KOL-01';

    return {
      stations: parsed.stations,
      batteries: parsed.batteries,
      settings: {
        minHealthPercent:
          typeof parsed.settings.minHealthPercent === 'number'
            ? Math.min(100, Math.max(0, parsed.settings.minHealthPercent))
            : 70,
        minChargePercent:
          typeof parsed.settings.minChargePercent === 'number'
            ? Math.min(100, Math.max(0, parsed.settings.minChargePercent))
            : 20,
      },
      history: parsed.history,
      activeStationId,
    };
  } catch {
    return createSeedState();
  }
}

export function saveAppState(state: AppStateData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted browser contexts
  }
}

export function resetAppState(): AppStateData {
  const seed = createSeedState();
  saveAppState(seed);
  return seed;
}
