import { ArrowRight, ArrowUpRight, Play } from 'lucide-react';
import { SIMULATOR_PRESETS } from '../data/seedData';
import type {
  BatteryPack,
  SimulatorPreset,
  Station,
  SwapHistoryEntry,
  ThresholdSettings,
} from '../types/swapsure';
import {
  calculateEstimatedUsableRangeKm,
  formatDateTime,
  formatKm,
} from '../utils/matching';
import { ChargeBar } from './EnergyVisuals';
import { BatteryStatusText, HistoryOutcomeText } from './StatusText';

interface DashboardViewProps {
  stations: Station[];
  activeStationId: string;
  onChangeStation: (stationId: string) => void;
  batteries: BatteryPack[];
  history: SwapHistoryEntry[];
  settings: ThresholdSettings;
  onStartNewSwap: () => void;
  onRunPreset: (preset: SimulatorPreset) => void;
  onViewHistory: () => void;
  onInspectHistoryItem: (entry: SwapHistoryEntry) => void;
  onViewInventory: () => void;
}

export function DashboardView({
  stations,
  activeStationId,
  onChangeStation,
  batteries,
  history,
  settings,
  onStartNewSwap,
  onRunPreset,
  onViewHistory,
  onInspectHistoryItem,
  onViewInventory,
}: DashboardViewProps) {
  const activeStation = stations.find((s) => s.id === activeStationId) ?? stations[0];
  const stationPacks = batteries.filter((b) => b.stationId === activeStation.id);

  const availablePacks = stationPacks.filter(
    (b) => b.status === 'Available' && !b.faultFlag
  );
  const availableCount = availablePacks.length;
  const faultCount = stationPacks.filter(
    (b) => b.faultFlag || b.status === 'Fault Flagged'
  ).length;
  const chargingCount = stationPacks.filter((b) => b.status === 'Charging').length;
  const totalCount = stationPacks.length;

  const totalRatedKm = stationPacks.reduce((sum, b) => sum + b.ratedRangeKm, 0);
  const readyUsableKm = availablePacks.reduce(
    (sum, b) =>
      sum +
      calculateEstimatedUsableRangeKm(
        b.ratedRangeKm,
        b.stateOfChargePercent,
        b.stateOfHealthPercent,
        'Standard'
      ),
    0
  );
  const readyPct = totalRatedKm > 0 ? Math.min(100, (readyUsableKm / totalRatedKm) * 100) : 0;

  const recentDecisions = history.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Hero station command header */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-[#111827] ops-card">
        <div
          className="pointer-events-none absolute inset-0 ops-grid-bg opacity-60 dark:opacity-50"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-teal-500/10 dark:bg-teal-400/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative p-5 sm:p-7 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Demo data only — not connected to live station systems
            </p>
            <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-slate-900 dark:text-white text-balance">
              Station Operations
            </h1>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
              Deterministic, trip-safe battery matching for{' '}
              <span className="font-semibold text-slate-900 dark:text-white">
                {activeStation.name}
              </span>{' '}
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                ({activeStation.id})
              </span>
            </p>

            {/* Real computed station reserve bar */}
            <div className="mt-4 max-w-md space-y-1.5">
              <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-400">
                  Ready usable range (Standard load)
                </span>
                <span className="font-mono font-semibold tabular-nums text-teal-800 dark:text-teal-300 whitespace-nowrap">
                  {formatKm(readyUsableKm)} / {totalRatedKm} km rated
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/90 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-teal-700 to-teal-500 dark:from-teal-500 dark:to-teal-300 transition-all duration-300"
                  style={{ width: `${readyPct}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:shrink-0">
            <div className="flex items-center gap-2">
              <label
                htmlFor="dashboard-station-select"
                className="text-xs font-medium text-slate-600 dark:text-slate-400 whitespace-nowrap"
              >
                Station
              </label>
              <select
                id="dashboard-station-select"
                value={activeStation.id}
                onChange={(e) => onChangeStation(e.target.value)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90 pl-3 pr-8 py-2 text-sm font-medium text-slate-900 dark:text-slate-100 shadow-xs focus:border-teal-600 dark:focus:border-teal-400"
              >
                {stations.map((station) => (
                  <option key={station.id} value={station.id}>
                    {station.id} — {station.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={onStartNewSwap}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-b from-teal-600 to-teal-700 dark:from-teal-400 dark:to-teal-500 px-4.5 py-2.5 text-sm font-semibold text-white dark:text-slate-950 shadow-sm hover:from-teal-700 hover:to-teal-800 dark:hover:from-teal-300 dark:hover:to-teal-400 transition-all whitespace-nowrap shrink-0"
            >
              <span>Start New Swap</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Station KPI strip */}
      <section aria-label="Station battery summary">
        <div className="grid grid-cols-2 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-[#111827] ops-card overflow-hidden lg:grid-cols-4">
          <div className="p-4 sm:p-5 border-b border-r border-slate-200/80 dark:border-slate-800 lg:border-b-0">
            <p className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400">
              Available for Swap
            </p>
            <p className="mt-1.5 font-mono text-2xl sm:text-3xl font-semibold tabular-nums text-teal-700 dark:text-teal-300">
              {availableCount}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              of {totalCount} at {activeStation.id} (no fault)
            </p>
          </div>

          <div className="p-4 sm:p-5 border-b border-slate-200/80 dark:border-slate-800 lg:border-b-0 lg:border-r">
            <p className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400">
              Active Fault Flags
            </p>
            <p className="mt-1.5 font-mono text-2xl sm:text-3xl font-semibold tabular-nums text-rose-700 dark:text-rose-400">
              {faultCount}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Excluded from matches
            </p>
          </div>

          <div className="p-4 sm:p-5 border-r border-slate-200/80 dark:border-slate-800">
            <p className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400">
              Currently Charging
            </p>
            <p className="mt-1.5 font-mono text-2xl sm:text-3xl font-semibold tabular-nums text-amber-700 dark:text-amber-300">
              {chargingCount}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Tracked for demo ETA
            </p>
          </div>

          <div className="p-4 sm:p-5">
            <p className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400">
              Demo Thresholds
            </p>
            <p className="mt-1.5 font-mono text-2xl sm:text-3xl font-semibold tabular-nums text-slate-900 dark:text-white">
              {settings.minHealthPercent}% / {settings.minChargePercent}%
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Min health / charge
            </p>
          </div>
        </div>
      </section>

      {/* Main split: Recent Swap Decisions + Station Packs | Demo Simulator */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-8 space-y-6">
          <section
            aria-label="Recent swap decisions"
            className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-[#111827] ops-card overflow-hidden"
          >
            <div className="flex items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 px-5 py-3.5">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Recent Swap Decisions
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Completed swaps and refused unsafe matches across demo stations
                </p>
              </div>
              <button
                type="button"
                onClick={onViewHistory}
                className="inline-flex items-center gap-1 text-sm font-medium text-teal-700 dark:text-teal-400 hover:text-teal-900 dark:hover:text-teal-300 whitespace-nowrap shrink-0"
              >
                <span>View all</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {recentDecisions.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  No swap decisions recorded yet.
                </p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Run a match in New Swap to create an auditable history entry.
                </p>
                <button
                  type="button"
                  onClick={onStartNewSwap}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-teal-700 dark:bg-teal-500 px-4 py-2 text-sm font-semibold text-white dark:text-slate-950 hover:bg-teal-800 dark:hover:bg-teal-400 transition-colors"
                >
                  Start New Swap
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 text-xs font-medium text-slate-600 dark:text-slate-400">
                      <th className="py-2.5 pl-5 pr-3">Time</th>
                      <th className="py-2.5 px-3">Driver</th>
                      <th className="py-2.5 px-3">Trip</th>
                      <th className="py-2.5 px-3">Battery</th>
                      <th className="py-2.5 pl-3 pr-5">Outcome</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80 text-sm">
                    {recentDecisions.map((entry) => (
                      <tr
                        key={entry.id}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                        onClick={() => onInspectHistoryItem(entry)}
                      >
                        <td className="py-3 pl-5 pr-3 font-mono text-xs text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
                          {formatDateTime(entry.timestamp)}
                        </td>
                        <td className="py-3 px-3 font-mono text-xs font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                          {entry.driverId}
                        </td>
                        <td className="py-3 px-3 font-mono text-xs text-slate-700 dark:text-slate-300 tabular-nums whitespace-nowrap">
                          {formatKm(entry.tripDistanceKm)} · {entry.loadCategory}
                        </td>
                        <td className="py-3 px-3 font-mono text-xs font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                          {entry.selectedBatteryId ?? 'Unassigned'}
                        </td>
                        <td className="py-3 pl-3 pr-5">
                          <HistoryOutcomeText outcome={entry.outcome} compact />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section
            aria-label="Current station packs"
            className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-[#111827] ops-card overflow-hidden"
          >
            <div className="flex items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 px-5 py-3.5">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Station Inventory ({activeStation.id})
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Live demo pack status and charge levels at {activeStation.name}
                </p>
              </div>
              <button
                type="button"
                onClick={onViewInventory}
                className="inline-flex items-center gap-1 text-sm font-medium text-teal-700 dark:text-teal-400 hover:text-teal-900 dark:hover:text-teal-300 whitespace-nowrap shrink-0"
              >
                <span>Manage all</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 text-xs font-medium text-slate-600 dark:text-slate-400">
                    <th className="py-2.5 pl-5 pr-3">Pack</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Charge</th>
                    <th className="py-2.5 px-3 text-right">Health</th>
                    <th className="py-2.5 pl-3 pr-5 text-right">Rated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80 text-sm">
                  {stationPacks.map((pack) => (
                    <tr
                      key={pack.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <td className="py-2.5 pl-5 pr-3 font-mono text-xs font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                        {pack.id}
                      </td>
                      <td className="py-2.5 px-3">
                        <BatteryStatusText status={pack.status} faultFlag={pack.faultFlag} />
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <ChargeBar
                          percent={pack.stateOfChargePercent}
                          status={pack.status}
                          faultFlag={pack.faultFlag}
                        />
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-xs tabular-nums text-slate-800 dark:text-slate-200 whitespace-nowrap">
                        {pack.stateOfHealthPercent}%
                      </td>
                      <td className="py-2.5 pl-3 pr-5 text-right font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {pack.ratedRangeKm} km
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <section
          aria-label="Demo Simulator quick scenarios"
          className="lg:col-span-4 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-[#111827] ops-card overflow-hidden"
        >
          <div className="border-b border-slate-200/80 dark:border-slate-800 px-5 py-3.5 bg-slate-50/50 dark:bg-slate-900/40">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Demo Simulator
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Launch a pre-filled scenario directly in New Swap
            </p>
          </div>
          <div className="divide-y divide-slate-200/80 dark:divide-slate-800">
            {SIMULATOR_PRESETS.map((preset) => (
              <div key={preset.id} className="p-4 flex flex-col gap-2.5">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {preset.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {preset.description}
                  </p>
                  <p className="mt-1.5 font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    {preset.stationId} · {preset.tripDistanceKm} km · {preset.loadCategory}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onRunPreset(preset)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/80 px-3 py-1.5 text-sm font-medium text-slate-900 dark:text-slate-100 hover:bg-teal-50 dark:hover:bg-teal-500/15 hover:border-teal-300 dark:hover:border-teal-500/40 hover:text-teal-900 dark:hover:text-teal-300 transition-colors"
                >
                  <Play className="h-3.5 w-3.5 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                  <span>Load Scenario</span>
                </button>
              </div>
            ))}
          </div>
          <div className="border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 px-5 py-3 flex items-center justify-between">
            <span className="text-xs text-slate-600 dark:text-slate-400">
              Network total:{' '}
              <strong className="font-mono tabular-nums text-slate-900 dark:text-white">
                {batteries.length}
              </strong>{' '}
              packs
            </span>
            <button
              type="button"
              onClick={onViewInventory}
              className="text-xs font-medium text-teal-700 dark:text-teal-400 hover:text-teal-900 dark:hover:text-teal-300 whitespace-nowrap"
            >
              Inspect inventory
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
