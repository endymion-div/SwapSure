import { useEffect, useState } from 'react';
import { ArrowLeftRight, Menu } from 'lucide-react';
import { DashboardView } from './components/DashboardView';
import { HistoryView } from './components/HistoryView';
import { InventoryView } from './components/InventoryView';
import { NewSwapView } from './components/NewSwapView';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import { ThemeToggle } from './components/ThemeToggle';
import type {
  AppStateData,
  BatteryPack,
  LoadCategory,
  MatchResult,
  NavSection,
  SimulatorPreset,
  SwapHistoryEntry,
  ThresholdSettings,
  VehicleCategory,
} from './types/swapsure';
import { buildHistoryEntryFromMatch, findBestBattery } from './utils/matching';
import { loadAppState, resetAppState, saveAppState } from './utils/storage';

const THEME_STORAGE_KEY = 'swapsure_theme_v1';

const SECTION_LABELS: Record<NavSection, string> = {
  dashboard: 'Dashboard',
  'new-swap': 'New Swap',
  inventory: 'Battery Inventory',
  history: 'Swap History',
  settings: 'Settings',
};

function getInitialTheme(): 'light' | 'dark' {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);
  const [appState, setAppState] = useState<AppStateData>(() => loadAppState());
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Swap workflow state
  const [driverId, setDriverId] = useState('DRV-204');
  const [tripDistanceInput, setTripDistanceInput] = useState('45');
  const [loadCategory, setLoadCategory] = useState<LoadCategory>('Heavy');
  const [vehicleCategory, setVehicleCategory] = useState<VehicleCategory>('Cargo E-Loader');
  const [matchResult, setMatchResult] = useState<MatchResult | null>(null);
  const [swapCompletedId, setSwapCompletedId] = useState<string | null>(null);
  const [selectedHistoryEntry, setSelectedHistoryEntry] = useState<SwapHistoryEntry | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage failures
    }
  }, [theme]);

  useEffect(() => {
    saveAppState(appState);
  }, [appState]);

  const activeStation =
    appState.stations.find((s) => s.id === appState.activeStationId) ?? appState.stations[0];

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleChangeStation = (stationId: string) => {
    setAppState((prev) => ({ ...prev, activeStationId: stationId }));
    setMatchResult(null);
    setSwapCompletedId(null);
  };

  const evaluateAndRecord = (params: {
    driverId: string;
    tripDistanceKm: number;
    loadCategory: LoadCategory;
    vehicleCategory: VehicleCategory;
    stationId: string;
  }) => {
    const result = findBestBattery(
      params,
      appState.batteries,
      appState.stations,
      appState.settings
    );
    setMatchResult(result);
    setSwapCompletedId(null);

    if (result.outcome !== 'matched') {
      const stationName =
        appState.stations.find((s) => s.id === params.stationId)?.name ?? params.stationId;
      const entry = buildHistoryEntryFromMatch(result, stationName, false);
      setAppState((prev) => ({
        ...prev,
        activeStationId: params.stationId,
        history: [entry, ...prev.history],
      }));
    } else {
      setAppState((prev) => ({
        ...prev,
        activeStationId: params.stationId,
      }));
    }
  };

  const handleRunPreset = (preset: SimulatorPreset) => {
    setDriverId(preset.driverId);
    setTripDistanceInput(String(preset.tripDistanceKm));
    setLoadCategory(preset.loadCategory);
    setVehicleCategory(preset.vehicleCategory);
    setActiveSection('new-swap');

    evaluateAndRecord({
      driverId: preset.driverId,
      tripDistanceKm: preset.tripDistanceKm,
      loadCategory: preset.loadCategory,
      vehicleCategory: preset.vehicleCategory,
      stationId: preset.stationId,
    });
  };

  const handleCompleteSwap = () => {
    if (!matchResult || !matchResult.recommended || swapCompletedId) return;
    const batteryId = matchResult.recommended.battery.id;

    // Guard against stale assignment if battery status changed
    const livePack = appState.batteries.find((b) => b.id === batteryId);
    if (!livePack || livePack.status !== 'Available' || livePack.faultFlag) {
      return;
    }

    const stationName =
      appState.stations.find((s) => s.id === matchResult.request.stationId)?.name ??
      matchResult.request.stationId;
    const entry = buildHistoryEntryFromMatch(matchResult, stationName, true);

    setAppState((prev) => ({
      ...prev,
      batteries: prev.batteries.map((b) =>
        b.id === batteryId ? { ...b, status: 'In Use' } : b
      ),
      history: [entry, ...prev.history],
    }));
    setSwapCompletedId(batteryId);
  };

  const handleAddBattery = (pack: BatteryPack) => {
    setAppState((prev) => ({
      ...prev,
      batteries: [...prev.batteries, pack],
    }));
  };

  const handleUpdateBattery = (pack: BatteryPack) => {
    setAppState((prev) => ({
      ...prev,
      batteries: prev.batteries.map((b) => (b.id === pack.id ? pack : b)),
    }));
  };

  const handleSaveSettings = (nextSettings: ThresholdSettings) => {
    setAppState((prev) => ({
      ...prev,
      settings: nextSettings,
    }));
    setMatchResult(null);
    setSwapCompletedId(null);
  };

  const handleResetDemoData = () => {
    const fresh = resetAppState();
    setAppState(fresh);
    setDriverId('DRV-204');
    setTripDistanceInput('45');
    setLoadCategory('Heavy');
    setVehicleCategory('Cargo E-Loader');
    setMatchResult(null);
    setSwapCompletedId(null);
    setSelectedHistoryEntry(null);
  };

  const parsedTripDistance = Number(tripDistanceInput);
  const activeTripDistanceKm =
    tripDistanceInput.trim() && !Number.isNaN(parsedTripDistance) && parsedTripDistance > 0
      ? parsedTripDistance
      : null;

  return (
    <div className="min-h-screen app-canvas text-slate-900 dark:text-slate-100 transition-colors duration-150">
      <Sidebar
        activeSection={activeSection}
        onNavigate={setActiveSection}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="lg:pl-60 flex min-h-screen flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-[#0B101C]/85 backdrop-blur-md px-4 sm:px-6 lg:px-8 transition-colors duration-150">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white lg:hidden shrink-0"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="font-semibold text-slate-900 dark:text-white truncate">
                {SECTION_LABELS[activeSection]}
              </span>
              <span
                aria-hidden="true"
                className="text-slate-300 dark:text-slate-600 hidden sm:inline"
              >
                /
              </span>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400 hidden sm:inline whitespace-nowrap">
                {activeStation.id}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle theme={theme} onToggle={handleToggleTheme} />
            {activeSection !== 'new-swap' && activeSection !== 'dashboard' && (
              <button
                type="button"
                onClick={() => setActiveSection('new-swap')}
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-b from-teal-600 to-teal-700 dark:from-teal-400 dark:to-teal-500 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-white dark:text-slate-950 hover:from-teal-700 hover:to-teal-800 dark:hover:from-teal-300 dark:hover:to-teal-400 transition-colors whitespace-nowrap shrink-0"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                <span>New Swap</span>
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 max-w-7xl w-full mx-auto">
          {activeSection === 'dashboard' && (
            <DashboardView
              stations={appState.stations}
              activeStationId={activeStation.id}
              onChangeStation={handleChangeStation}
              batteries={appState.batteries}
              history={appState.history}
              settings={appState.settings}
              onStartNewSwap={() => setActiveSection('new-swap')}
              onRunPreset={handleRunPreset}
              onViewHistory={() => setActiveSection('history')}
              onInspectHistoryItem={(entry) => {
                setSelectedHistoryEntry(entry);
                setActiveSection('history');
              }}
              onViewInventory={() => setActiveSection('inventory')}
            />
          )}

          {activeSection === 'new-swap' && (
            <NewSwapView
              stations={appState.stations}
              batteries={appState.batteries}
              settings={appState.settings}
              driverId={driverId}
              tripDistanceInput={tripDistanceInput}
              loadCategory={loadCategory}
              vehicleCategory={vehicleCategory}
              stationId={activeStation.id}
              matchResult={matchResult}
              swapCompletedId={swapCompletedId}
              onChangeDriverId={(val) => {
                setDriverId(val);
                setSwapCompletedId(null);
              }}
              onChangeDistance={(val) => {
                setTripDistanceInput(val);
                setSwapCompletedId(null);
              }}
              onChangeLoad={(val) => {
                setLoadCategory(val);
                setSwapCompletedId(null);
              }}
              onChangeVehicle={(val) => setVehicleCategory(val)}
              onChangeStation={handleChangeStation}
              onFindBestBattery={(override) => {
                if (override) evaluateAndRecord(override);
              }}
              onRunPreset={handleRunPreset}
              onCompleteSwap={handleCompleteSwap}
              onViewHistory={() => setActiveSection('history')}
              onViewInventory={() => setActiveSection('inventory')}
            />
          )}

          {activeSection === 'inventory' && (
            <InventoryView
              stations={appState.stations}
              batteries={appState.batteries}
              selectedLoad={loadCategory}
              tripDistanceKm={activeTripDistanceKm}
              onAddBattery={handleAddBattery}
              onUpdateBattery={handleUpdateBattery}
            />
          )}

          {activeSection === 'history' && (
            <HistoryView
              history={appState.history}
              selectedEntry={selectedHistoryEntry}
              onSelectEntry={setSelectedHistoryEntry}
              onStartNewSwap={() => setActiveSection('new-swap')}
            />
          )}

          {activeSection === 'settings' && (
            <SettingsView
              settings={appState.settings}
              onSaveSettings={handleSaveSettings}
              onResetDemoData={handleResetDemoData}
            />
          )}
        </main>
      </div>
    </div>
  );
}
