import { useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  MapPin,
  Play,
  ShieldCheck,
  ShieldX,
  XCircle,
} from 'lucide-react';
import {
  DEMO_DRIVERS,
  LOAD_MULTIPLIERS,
  SIMULATOR_PRESETS,
  VEHICLE_CATEGORIES,
} from '../data/seedData';
import type {
  BatteryPack,
  LoadCategory,
  MatchResult,
  SimulatorPreset,
  Station,
  ThresholdSettings,
  VehicleCategory,
} from '../types/swapsure';
import { formatKm, validateTripInput } from '../utils/matching';
import { RadialGauge, RangeEnvelopeMeter } from './EnergyVisuals';
import { BatteryStatusText } from './StatusText';

interface NewSwapViewProps {
  stations: Station[];
  batteries: BatteryPack[];
  settings: ThresholdSettings;
  driverId: string;
  tripDistanceInput: string;
  loadCategory: LoadCategory;
  vehicleCategory: VehicleCategory;
  stationId: string;
  matchResult: MatchResult | null;
  swapCompletedId: string | null;
  onChangeDriverId: (val: string) => void;
  onChangeDistance: (val: string) => void;
  onChangeLoad: (val: LoadCategory) => void;
  onChangeVehicle: (val: VehicleCategory) => void;
  onChangeStation: (val: string) => void;
  onFindBestBattery: (override?: {
    driverId: string;
    tripDistanceKm: number;
    loadCategory: LoadCategory;
    vehicleCategory: VehicleCategory;
    stationId: string;
  }) => void;
  onRunPreset: (preset: SimulatorPreset) => void;
  onCompleteSwap: () => void;
  onViewHistory: () => void;
  onViewInventory: () => void;
}

const LOAD_OPTIONS: LoadCategory[] = ['Light', 'Standard', 'Heavy'];

export function NewSwapView({
  stations,
  batteries,
  settings,
  driverId,
  tripDistanceInput,
  loadCategory,
  vehicleCategory,
  stationId,
  matchResult,
  swapCompletedId,
  onChangeDriverId,
  onChangeDistance,
  onChangeLoad,
  onChangeVehicle,
  onChangeStation,
  onFindBestBattery,
  onRunPreset,
  onCompleteSwap,
  onViewHistory,
  onViewInventory,
}: NewSwapViewProps) {
  const [errors, setErrors] = useState<{
    driverId?: string;
    tripDistanceKm?: string;
    stationId?: string;
  }>({});
  const [whyOpen, setWhyOpen] = useState(true);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const validation = validateTripInput(driverId, tripDistanceInput, stationId, stations);
    setErrors(validation.errors);
    if (!validation.valid) return;

    onFindBestBattery({
      driverId: driverId.trim(),
      tripDistanceKm: Number(tripDistanceInput.trim()),
      loadCategory,
      vehicleCategory,
      stationId,
    });
  };

  const handlePresetClick = (preset: SimulatorPreset) => {
    setErrors({});
    onRunPreset(preset);
  };

  const recommendedLivePack = matchResult?.recommended
    ? batteries.find((b) => b.id === matchResult.recommended?.battery.id)
    : null;
  const canCompleteSwap = Boolean(
    matchResult &&
      matchResult.outcome === 'matched' &&
      matchResult.recommended &&
      !swapCompletedId &&
      recommendedLivePack &&
      recommendedLivePack.status === 'Available' &&
      !recommendedLivePack.faultFlag &&
      recommendedLivePack.stationId === matchResult.request.stationId
  );

  const isRecommendedNoLongerAvailable = Boolean(
    matchResult?.recommended &&
      !swapCompletedId &&
      recommendedLivePack &&
      (recommendedLivePack.status !== 'Available' ||
        recommendedLivePack.faultFlag ||
        recommendedLivePack.stationId !== matchResult.request.stationId)
  );

  const numericDistance = Number(tripDistanceInput);
  const previewRequiredKm =
    tripDistanceInput.trim() && !Number.isNaN(numericDistance) && numericDistance > 0
      ? numericDistance * 1.15
      : null;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Deterministic rule engine · Illustrative thresholds: {settings.minHealthPercent}% health / {settings.minChargePercent}% charge
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-slate-900 dark:text-white">
          New Swap
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Enter expected trip details to find the tightest safe battery match at the current station.
        </p>
      </div>

      {/* Demo Simulator presets bar */}
      <section
        aria-label="Demo Simulator scenarios"
        className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-[#111827] ops-card p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Demo Simulator
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Load an example trip using the live deterministic matching rules
          </p>
        </div>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
          {SIMULATOR_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handlePresetClick(preset)}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300/90 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/70 px-3 py-2 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-teal-50 dark:hover:bg-teal-500/15 hover:border-teal-300 dark:hover:border-teal-500/40 hover:text-teal-900 dark:hover:text-teal-300 transition-colors whitespace-nowrap"
            >
              <Play className="h-3.5 w-3.5 text-teal-700 dark:text-teal-400 shrink-0" aria-hidden="true" />
              <span className="truncate">{preset.title}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
        {/* Swap Input Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="xl:col-span-5 rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-[#111827] ops-card p-6 space-y-5"
        >
          <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Trip & Driver Details
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              All distance estimates include a 15% safety reserve.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="driver-id-input"
                className="text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                Driver ID
              </label>
              <label htmlFor="demo-driver-select" className="sr-only">
                Choose a demo driver
              </label>
              <select
                id="demo-driver-select"
                value={DEMO_DRIVERS.some((d) => d.id === driverId) ? driverId : ''}
                onChange={(e) => {
                  const chosen = DEMO_DRIVERS.find((d) => d.id === e.target.value);
                  if (chosen) {
                    onChangeDriverId(chosen.id);
                    onChangeVehicle(chosen.defaultVehicle);
                    setErrors((prev) => ({ ...prev, driverId: undefined }));
                  }
                }}
                className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-1 text-xs text-slate-700 dark:text-slate-200"
              >
                <option value="">Choose demo driver…</option>
                {DEMO_DRIVERS.map((driver) => (
                  <option key={driver.id} value={driver.id}>
                    {driver.id} · {driver.name.replace(' (Demo)', '')}
                  </option>
                ))}
              </select>
            </div>
            <input
              id="driver-id-input"
              type="text"
              value={driverId}
              onChange={(e) => {
                onChangeDriverId(e.target.value);
                if (errors.driverId) setErrors((prev) => ({ ...prev, driverId: undefined }));
              }}
              placeholder="e.g. DRV-204"
              aria-invalid={Boolean(errors.driverId)}
              aria-describedby={errors.driverId ? 'driver-id-error' : undefined}
              className={`w-full rounded-lg border px-3.5 py-2.5 font-mono text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 ${
                errors.driverId
                  ? 'border-rose-400 dark:border-rose-500 bg-rose-50/40 dark:bg-rose-950/30'
                  : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90'
              }`}
            />
            {errors.driverId && (
              <p id="driver-id-error" className="text-xs font-medium text-rose-700 dark:text-rose-400">
                {errors.driverId}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="station-select"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              Current Station
            </label>
            <select
              id="station-select"
              value={stationId}
              onChange={(e) => {
                onChangeStation(e.target.value);
                if (errors.stationId) setErrors((prev) => ({ ...prev, stationId: undefined }));
              }}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            >
              {stations.map((station) => (
                <option key={station.id} value={station.id}>
                  {station.id} — {station.name} ({station.district})
                </option>
              ))}
            </select>
            {errors.stationId && (
              <p className="text-xs font-medium text-rose-700 dark:text-rose-400">{errors.stationId}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="trip-distance-input"
                className="text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                Expected Trip Distance (km)
              </label>
              {previewRequiredKm !== null && (
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  With 15% reserve: {formatKm(previewRequiredKm)}
                </span>
              )}
            </div>
            <input
              id="trip-distance-input"
              type="number"
              inputMode="decimal"
              min="1"
              max="500"
              step="0.5"
              value={tripDistanceInput}
              onChange={(e) => {
                onChangeDistance(e.target.value);
                if (errors.tripDistanceKm) {
                  setErrors((prev) => ({ ...prev, tripDistanceKm: undefined }));
                }
              }}
              placeholder="e.g. 45"
              aria-invalid={Boolean(errors.tripDistanceKm)}
              aria-describedby={errors.tripDistanceKm ? 'trip-distance-error' : undefined}
              className={`w-full rounded-lg border px-3.5 py-2.5 font-mono text-sm tabular-nums text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 ${
                errors.tripDistanceKm
                  ? 'border-rose-400 dark:border-rose-500 bg-rose-50/40 dark:bg-rose-950/30'
                  : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90'
              }`}
            />
            {errors.tripDistanceKm && (
              <p
                id="trip-distance-error"
                className="text-xs font-medium text-rose-700 dark:text-rose-400"
              >
                {errors.tripDistanceKm}
              </p>
            )}
          </div>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-slate-800 dark:text-slate-200">
              Load Category
            </legend>
            <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200/70 dark:border-slate-800 p-1">
              {LOAD_OPTIONS.map((option) => {
                const active = loadCategory === option;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChangeLoad(option)}
                    className={`rounded-lg px-3 py-2 text-center transition-colors ${
                      active
                        ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm ring-1 ring-slate-200/80 dark:ring-slate-600'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <span className="block text-sm font-semibold">{option}</span>
                    <span className="block font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      {LOAD_MULTIPLIERS[option].toFixed(2)}×
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="space-y-1.5">
            <label
              htmlFor="vehicle-select"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              Vehicle Category (Demo)
            </label>
            <select
              id="vehicle-select"
              value={vehicleCategory}
              onChange={(e) => onChangeVehicle(e.target.value as VehicleCategory)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            >
              {VEHICLE_CATEGORIES.map((vehicle) => (
                <option key={vehicle} value={vehicle}>
                  {vehicle}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-b from-teal-600 to-teal-700 dark:from-teal-400 dark:to-teal-500 px-4 py-3 text-sm font-semibold text-white dark:text-slate-950 shadow-sm hover:from-teal-700 hover:to-teal-800 dark:hover:from-teal-300 dark:hover:to-teal-400 transition-all"
          >
            <span>Find Best Battery</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>

        {/* Recommendation / No-Match Result Panel */}
        <div className="xl:col-span-7 space-y-6">
          {!matchResult ? (
            <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-[#111827] ops-card px-6 py-14 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500">
                <ShieldCheck className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
                Ready to match a battery
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
                Enter trip details on the left and press <strong>Find Best Battery</strong>, or load one of the Demo Simulator scenarios above to see explainable results.
              </p>
            </div>
          ) : (
            <>
              {/* Swap completed confirmation */}
              {swapCompletedId && (
                <div
                  role="status"
                  className="rounded-2xl border border-teal-300 dark:border-teal-500/40 bg-teal-50 dark:bg-teal-950/50 p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="h-5 w-5 text-teal-700 dark:text-teal-400 mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-sm font-semibold text-teal-950 dark:text-teal-200">
                        Swap completed — {swapCompletedId} marked as In Use
                      </p>
                      <p className="text-xs text-teal-800 dark:text-teal-300/80 mt-0.5">
                        Inventory updated and auditable record saved to Swap History (localStorage).
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={onViewHistory}
                      className="text-xs font-semibold text-teal-900 dark:text-teal-200 underline underline-offset-2 hover:text-teal-700 dark:hover:text-white whitespace-nowrap"
                    >
                      View History
                    </button>
                    <button
                      type="button"
                      onClick={onViewInventory}
                      className="text-xs font-semibold text-teal-900 dark:text-teal-200 underline underline-offset-2 hover:text-teal-700 dark:hover:text-white whitespace-nowrap"
                    >
                      View Inventory
                    </button>
                  </div>
                </div>
              )}

              {/* MATCHED STATE */}
              {matchResult.outcome === 'matched' && matchResult.recommended && (
                <section
                  aria-label="Recommended battery result"
                  className="rounded-2xl border border-teal-300/90 dark:border-teal-500/40 bg-white dark:bg-[#111827] ops-card overflow-hidden"
                >
                  <div className="relative overflow-hidden bg-gradient-to-br from-teal-50 via-white to-emerald-50/40 dark:from-teal-950/60 dark:via-[#111827] dark:to-slate-900 border-b border-teal-200/80 dark:border-teal-500/25 px-6 py-5">
                    <div
                      className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-teal-400/15 dark:bg-teal-400/10 blur-3xl"
                      aria-hidden="true"
                    />
                    <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-teal-800 dark:text-teal-300">
                          <ShieldCheck className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                          <span className="text-xs font-semibold">Safe match verified</span>
                          <span aria-hidden="true" className="text-teal-400 dark:text-teal-600">
                            ·
                          </span>
                          <span className="font-mono text-xs tabular-nums">
                            {matchResult.decisionTimeMs.toFixed(2)} ms (browser prototype measurement)
                          </span>
                        </div>
                        <h2 className="mt-2 font-mono text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                          {matchResult.headline}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300 max-w-2xl">
                          {matchResult.explanation}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Key metrics + Radial SoC/SoH gauges */}
                  <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-12 border-b border-slate-200/80 dark:border-slate-800">
                    <div className="sm:col-span-6 grid grid-cols-3 gap-2 items-center">
                      <div>
                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          Required
                        </p>
                        <p className="mt-0.5 font-mono text-base sm:text-lg font-semibold tabular-nums text-slate-900 dark:text-white whitespace-nowrap">
                          {formatKm(matchResult.requiredRangeKm)}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          +{formatKm(matchResult.reserveKm)} res.
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          Est. Usable
                        </p>
                        <p className="mt-0.5 font-mono text-base sm:text-lg font-semibold tabular-nums text-teal-700 dark:text-teal-300 whitespace-nowrap">
                          {formatKm(matchResult.recommended.estimatedUsableRangeKm)}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          {matchResult.request.loadCategory} ({matchResult.loadMultiplier.toFixed(2)}×)
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          Margin
                        </p>
                        <p className="mt-0.5 font-mono text-base sm:text-lg font-semibold tabular-nums text-teal-700 dark:text-teal-300 whitespace-nowrap">
                          +{formatKm(matchResult.recommended.surplusKm)}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          Tightest fit
                        </p>
                      </div>
                    </div>

                    <div className="sm:col-span-6 flex items-center gap-4 sm:justify-end sm:border-l sm:border-slate-200/80 dark:sm:border-slate-800 sm:pl-4">
                      <RadialGauge
                        value={matchResult.recommended.battery.stateOfChargePercent}
                        label="Charge"
                        sublabel="SoC"
                        tone="teal"
                      />
                      <RadialGauge
                        value={matchResult.recommended.battery.stateOfHealthPercent}
                        label="Health"
                        sublabel={`${matchResult.recommended.battery.chargeCycles} cycles`}
                        tone="slate"
                      />
                    </div>
                  </div>

                  {/* Range Safety Envelope */}
                  <div className="px-6 py-5 border-b border-slate-200/80 dark:border-slate-800">
                    <RangeEnvelopeMeter
                      tripDistanceKm={matchResult.request.tripDistanceKm}
                      requiredKm={matchResult.requiredRangeKm}
                      usableKm={matchResult.recommended.estimatedUsableRangeKm}
                      ratedKm={matchResult.recommended.battery.ratedRangeKm}
                    />
                  </div>

                  {/* Action footer */}
                  <div className="px-6 py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between bg-slate-50/70 dark:bg-slate-900/50">
                    <button
                      type="button"
                      onClick={() => setWhyOpen((prev) => !prev)}
                      aria-expanded={whyOpen}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-800 dark:text-slate-200 hover:text-teal-800 dark:hover:text-teal-300 transition-colors"
                    >
                      <span>Why this battery?</span>
                      {whyOpen ? (
                        <ChevronUp className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>

                    {canCompleteSwap ? (
                      <button
                        type="button"
                        onClick={onCompleteSwap}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-b from-teal-600 to-teal-700 dark:from-teal-400 dark:to-teal-500 px-5 py-2.5 text-sm font-semibold text-white dark:text-slate-950 shadow-sm hover:from-teal-700 hover:to-teal-800 dark:hover:from-teal-300 dark:hover:to-teal-400 transition-all whitespace-nowrap"
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        <span>Complete Swap</span>
                      </button>
                    ) : isRecommendedNoLongerAvailable ? (
                      <p className="text-xs font-medium text-amber-800 dark:text-amber-300">
                        This pack is no longer Available. Run Find Best Battery again to re-evaluate.
                      </p>
                    ) : null}
                  </div>

                  {whyOpen && (
                    <div className="border-t border-slate-200/80 dark:border-slate-800 px-6 py-5 space-y-4 bg-white dark:bg-[#111827]">
                      <div className="rounded-xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 p-4 font-mono text-xs text-slate-700 dark:text-slate-300 space-y-1.5">
                        <p>
                          Required range = {matchResult.request.tripDistanceKm} km × 1.15 ={' '}
                          <strong className="text-slate-900 dark:text-white">
                            {formatKm(matchResult.requiredRangeKm)}
                          </strong>
                        </p>
                        <p>
                          Usable range = {matchResult.recommended.battery.ratedRangeKm} km ×{' '}
                          {(matchResult.recommended.battery.stateOfChargePercent / 100).toFixed(2)} ×{' '}
                          {(matchResult.recommended.battery.stateOfHealthPercent / 100).toFixed(2)} ÷{' '}
                          {matchResult.loadMultiplier.toFixed(2)} ={' '}
                          <strong className="text-teal-800 dark:text-teal-300">
                            {formatKm(matchResult.recommended.estimatedUsableRangeKm)}
                          </strong>
                        </p>
                        <p>
                          Safety surplus = {formatKm(matchResult.recommended.estimatedUsableRangeKm)}{' '}
                          − {formatKm(matchResult.requiredRangeKm)} ={' '}
                          <strong className="text-teal-800 dark:text-teal-300">
                            +{formatKm(matchResult.recommended.surplusKm)}
                          </strong>
                        </p>
                      </div>

                      <div>
                        <h3 className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                          Eligibility Checks for {matchResult.recommended.battery.id}
                        </h3>
                        <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
                          {matchResult.recommended.checks.map((check) => (
                            <li
                              key={check.label}
                              className="flex items-center justify-between gap-4 py-2 text-sm"
                            >
                              <span className="flex items-center gap-2 text-slate-800 dark:text-slate-200">
                                <CheckCircle2
                                  className="h-4 w-4 text-teal-600 dark:text-teal-400 shrink-0"
                                  aria-hidden="true"
                                />
                                <span>{check.label}</span>
                              </span>
                              <span className="font-mono text-xs text-slate-600 dark:text-slate-400 text-right tabular-nums">
                                {check.detail}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </section>
              )}

              {/* NO SAFE MATCH STATE */}
              {matchResult.outcome !== 'matched' && (
                <section
                  aria-label="No safe match alert"
                  className="rounded-2xl border border-rose-300/90 dark:border-rose-500/40 bg-white dark:bg-[#111827] ops-card overflow-hidden"
                >
                  <div className="bg-gradient-to-br from-rose-50 via-white to-rose-50/40 dark:from-rose-950/60 dark:via-[#111827] dark:to-slate-900 border-b border-rose-200/80 dark:border-rose-500/25 px-6 py-5">
                    <div className="flex flex-wrap items-center gap-2 text-rose-800 dark:text-rose-300">
                      <ShieldX className="h-5 w-5 shrink-0" aria-hidden="true" />
                      <span className="text-xs font-semibold">Unsafe match refused</span>
                      <span aria-hidden="true" className="text-rose-300 dark:text-rose-600">
                        ·
                      </span>
                      <span className="font-mono text-xs tabular-nums">
                        {matchResult.decisionTimeMs.toFixed(2)} ms (browser prototype measurement)
                      </span>
                    </div>
                    <h2 className="mt-2 text-2xl font-bold tracking-tight text-rose-950 dark:text-rose-100">
                      No safe match at this station
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-rose-900 dark:text-rose-200/90">
                      {matchResult.explanation}
                    </p>
                  </div>

                  <div className="p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-4 text-sm">
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Trip Requirement (incl. 15% reserve)
                        </p>
                        <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
                          {formatKm(matchResult.requiredRangeKm)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Load Multiplier
                        </p>
                        <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
                          {matchResult.request.loadCategory} ({matchResult.loadMultiplier.toFixed(2)}×)
                        </p>
                      </div>
                    </div>

                    {matchResult.outcome === 'no-match-nearby' &&
                      matchResult.nearbyAlternatives.length > 0 && (
                        <div className="rounded-xl border border-teal-200 dark:border-teal-500/35 bg-teal-50/60 dark:bg-teal-950/35 p-5 space-y-3">
                          <div className="flex items-center gap-2 text-teal-900 dark:text-teal-300">
                            <MapPin className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                            <h3 className="text-sm font-semibold">
                              Nearby Station Alternative (Demo Estimate)
                            </h3>
                          </div>
                          {matchResult.nearbyAlternatives.map((alt) => (
                            <div
                              key={alt.evaluation.battery.id}
                              className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-t border-teal-200/70 dark:border-teal-500/20 pt-3 first:border-t-0 first:pt-0"
                            >
                              <div>
                                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                  <span className="font-mono">{alt.evaluation.battery.id}</span> at{' '}
                                  {alt.station.name} ({alt.station.id})
                                </p>
                                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 tabular-nums">
                                  {alt.evaluation.battery.stateOfChargePercent}% charge ·{' '}
                                  {alt.evaluation.battery.stateOfHealthPercent}% health ·{' '}
                                  {alt.evaluation.battery.chargeCycles} cycles
                                </p>
                              </div>
                              <div className="text-left sm:text-right">
                                <p className="font-mono text-sm font-semibold text-teal-800 dark:text-teal-300 tabular-nums">
                                  {formatKm(alt.evaluation.estimatedUsableRangeKm)} est. range
                                </p>
                                <p className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                                  {alt.distanceKm} km from {matchResult.request.stationId} (demo estimate)
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                    {matchResult.outcome === 'no-match-charging' &&
                      matchResult.chargingAlternative && (
                        <div className="rounded-xl border border-amber-200 dark:border-amber-500/35 bg-amber-50/60 dark:bg-amber-950/35 p-5 space-y-2">
                          <div className="flex items-center gap-2 text-amber-900 dark:text-amber-300">
                            <Clock className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                            <h3 className="text-sm font-semibold">
                              Soonest Suitable Charging Battery (Demo Estimate)
                            </h3>
                          </div>
                          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between pt-1">
                            <div>
                              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                <span className="font-mono">
                                  {matchResult.chargingAlternative.evaluation.battery.id}
                                </span>{' '}
                                at {matchResult.chargingAlternative.station.name} (
                                {matchResult.chargingAlternative.station.id})
                              </p>
                              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 tabular-nums">
                                Currently {matchResult.chargingAlternative.evaluation.battery.stateOfChargePercent}% charged · needs ~{matchResult.chargingAlternative.projectedChargePercent}% for this trip
                              </p>
                            </div>
                            <div className="text-left sm:text-right">
                              <p className="font-mono text-sm font-semibold text-amber-900 dark:text-amber-300 tabular-nums">
                                ETA: {matchResult.chargingAlternative.etaMinutes} min
                              </p>
                              <p className="text-xs text-slate-600 dark:text-slate-400">
                                {matchResult.chargingAlternative.distanceKm === 0
                                  ? 'At current station (demo estimate)'
                                  : `${matchResult.chargingAlternative.distanceKm} km away (demo estimate)`}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                    {matchResult.outcome === 'no-match-uncovered' && (
                      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-4 flex items-start gap-3">
                        <AlertTriangle
                          className="h-5 w-5 text-rose-700 dark:text-rose-400 mt-0.5 shrink-0"
                          aria-hidden="true"
                        />
                        <div className="text-sm text-slate-700 dark:text-slate-300">
                          <p className="font-semibold text-slate-900 dark:text-white">
                            Trip cannot currently be covered by the demo inventory
                          </p>
                          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                            No available or charging pack in any demo station can reach{' '}
                            {formatKm(matchResult.requiredRangeKm)} at {matchResult.request.loadCategory} load. The swap has been left unassigned and logged in Swap History.
                          </p>
                        </div>
                      </div>
                    )}

                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      This no-match outcome was automatically recorded in Swap History for auditability.
                    </p>
                  </div>
                </section>
              )}

              {/* Comparison Table of All Local Batteries */}
              <section
                aria-label="Battery evaluation comparison"
                className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-[#111827] ops-card overflow-hidden"
              >
                <div className="border-b border-slate-200/80 dark:border-slate-800 px-6 py-4">
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                    Station Pack Comparison ({matchResult.request.stationId})
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Every pack evaluated against {formatKm(matchResult.requiredRangeKm)} required range and demo safety rules
                  </p>
                </div>

                {matchResult.localEvaluations.length === 0 ? (
                  <div className="px-6 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                    No batteries are currently assigned to {matchResult.request.stationId}.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 text-xs font-medium text-slate-600 dark:text-slate-400">
                          <th className="py-3 pl-6 pr-3">Pack</th>
                          <th className="py-3 px-3">Status</th>
                          <th className="py-3 px-3 text-right">Est. Range</th>
                          <th className="py-3 px-3 text-right">SoC / SoH</th>
                          <th className="py-3 pl-3 pr-6">Decision</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80 text-sm">
                        {matchResult.localEvaluations.map((ev) => {
                          const isWinner =
                            matchResult.recommended?.battery.id === ev.battery.id;
                          return (
                            <tr
                              key={ev.battery.id}
                              className={
                                isWinner
                                  ? 'bg-teal-50/50 dark:bg-teal-500/10'
                                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                              }
                            >
                              <td className="py-3.5 pl-6 pr-3 font-mono text-xs font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                                {ev.battery.id}
                                {ev.rank === 1 && (
                                  <span className="ml-2 font-sans font-semibold text-teal-700 dark:text-teal-300">
                                    #1 Match
                                  </span>
                                )}
                                {ev.rank !== null && ev.rank > 1 && (
                                  <span className="ml-2 font-sans font-medium text-slate-500 dark:text-slate-400">
                                    #{ev.rank} Eligible
                                  </span>
                                )}
                              </td>
                              <td className="py-3.5 px-3">
                                <BatteryStatusText
                                  status={ev.battery.status}
                                  faultFlag={ev.battery.faultFlag}
                                />
                              </td>
                              <td className="py-3.5 px-3 text-right font-mono text-xs tabular-nums text-slate-900 dark:text-slate-100 whitespace-nowrap">
                                {formatKm(ev.estimatedUsableRangeKm)}
                                <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                                  {ev.surplusKm >= 0 ? '+' : ''}
                                  {formatKm(ev.surplusKm)}
                                </span>
                              </td>
                              <td className="py-3.5 px-3 text-right font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                                {ev.battery.stateOfChargePercent}% / {ev.battery.stateOfHealthPercent}%
                                <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                                  {ev.battery.chargeCycles} cyc
                                </span>
                              </td>
                              <td className="py-3.5 pl-3 pr-6 text-xs">
                                {ev.eligible ? (
                                  isWinner ? (
                                    <span className="inline-flex items-center gap-1.5 font-medium text-teal-800 dark:text-teal-300">
                                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                      <span>Selected (smallest positive surplus)</span>
                                    </span>
                                  ) : (
                                    <span className="text-slate-600 dark:text-slate-400">
                                      Eligible — ranked lower (larger margin)
                                    </span>
                                  )
                                ) : (
                                  <span className="inline-flex items-start gap-1.5 text-rose-700 dark:text-rose-400 font-medium">
                                    <XCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                                    <span>{ev.rejectionReasons.join('; ')}</span>
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
