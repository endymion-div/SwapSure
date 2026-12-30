import { useState, type FormEvent } from 'react';
import { CheckCircle2, RotateCcw, Save } from 'lucide-react';
import type { ThresholdSettings } from '../types/swapsure';
import { Modal } from './Modal';

interface SettingsViewProps {
  settings: ThresholdSettings;
  onSaveSettings: (next: ThresholdSettings) => void;
  onResetDemoData: () => void;
}

export function SettingsView({
  settings,
  onSaveSettings,
  onResetDemoData,
}: SettingsViewProps) {
  const [minHealth, setMinHealth] = useState(settings.minHealthPercent);
  const [minCharge, setMinCharge] = useState(settings.minChargePercent);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleSave = (event: FormEvent) => {
    event.preventDefault();
    const clampedHealth = Math.min(100, Math.max(0, Math.round(minHealth)));
    const clampedCharge = Math.min(100, Math.max(0, Math.round(minCharge)));
    setMinHealth(clampedHealth);
    setMinCharge(clampedCharge);
    onSaveSettings({
      minHealthPercent: clampedHealth,
      minChargePercent: clampedCharge,
    });
    setSavedNotice(
      `Saved illustrative demo thresholds: ${clampedHealth}% minimum health and ${clampedCharge}% minimum charge.`
    );
  };

  const handleConfirmReset = () => {
    onResetDemoData();
    setMinHealth(70);
    setMinCharge(20);
    setConfirmResetOpen(false);
    setSavedNotice(
      'Demo data restored to original sample stations, batteries, settings (70% / 20%), and history.'
    );
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Configurable demo settings — not real operational standards
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-slate-900 dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Adjust the illustrative eligibility thresholds used by SwapSure’s matching engine. Changes are saved to localStorage.
        </p>
      </div>

      {savedNotice && (
        <div
          role="status"
          className="rounded-2xl border border-teal-300 dark:border-teal-500/40 bg-teal-50 dark:bg-teal-950/50 px-4 py-3 text-sm font-medium text-teal-900 dark:text-teal-200 flex items-center gap-2.5"
        >
          <CheckCircle2
            className="h-4.5 w-4.5 text-teal-700 dark:text-teal-400 shrink-0"
            aria-hidden="true"
          />
          <span>{savedNotice}</span>
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-[#111827] ops-card p-6 space-y-6"
      >
        <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Illustrative Matching Thresholds
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            These defaults (70% health, 20% charge) are prototype demo controls only, not official Battery Smart thresholds.
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-4">
            <label
              htmlFor="min-health-range"
              className="text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              Minimum State of Health (SoH)
            </label>
            <div className="flex items-center gap-2">
              <label htmlFor="min-health-number" className="sr-only">
                Minimum state of health percentage
              </label>
              <input
                id="min-health-number"
                type="number"
                min="0"
                max="100"
                value={minHealth}
                onChange={(e) => setMinHealth(Number(e.target.value))}
                className="w-20 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-right font-mono text-sm tabular-nums text-slate-900 dark:text-white"
              />
              <span className="font-mono text-sm text-slate-600 dark:text-slate-400">%</span>
            </div>
          </div>
          <input
            id="min-health-range"
            type="range"
            min="0"
            max="100"
            step="1"
            value={minHealth}
            onChange={(e) => setMinHealth(Number(e.target.value))}
            className="w-full accent-teal-700 dark:accent-teal-400"
          />
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Batteries below this health percentage are excluded from swap recommendations.
          </p>
        </div>

        <div className="space-y-3 border-t border-slate-100 dark:border-slate-800 pt-5">
          <div className="flex items-center justify-between gap-4">
            <label
              htmlFor="min-charge-range"
              className="text-sm font-medium text-slate-800 dark:text-slate-200"
            >
              Minimum State of Charge (SoC)
            </label>
            <div className="flex items-center gap-2">
              <label htmlFor="min-charge-number" className="sr-only">
                Minimum state of charge percentage
              </label>
              <input
                id="min-charge-number"
                type="number"
                min="0"
                max="100"
                value={minCharge}
                onChange={(e) => setMinCharge(Number(e.target.value))}
                className="w-20 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-right font-mono text-sm tabular-nums text-slate-900 dark:text-white"
              />
              <span className="font-mono text-sm text-slate-600 dark:text-slate-400">%</span>
            </div>
          </div>
          <input
            id="min-charge-range"
            type="range"
            min="0"
            max="100"
            step="1"
            value={minCharge}
            onChange={(e) => setMinCharge(Number(e.target.value))}
            className="w-full accent-teal-700 dark:accent-teal-400"
          />
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Batteries below this charge percentage are excluded even if rated range is high.
          </p>
        </div>

        <div className="flex items-center justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-b from-teal-600 to-teal-700 dark:from-teal-400 dark:to-teal-500 px-4 py-2.5 text-sm font-semibold text-white dark:text-slate-950 shadow-sm hover:from-teal-700 hover:to-teal-800 dark:hover:from-teal-300 dark:hover:to-teal-400 transition-all"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>Save Thresholds</span>
          </button>
        </div>
      </form>

      {/* Reset Demo Data card */}
      <section className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-[#111827] ops-card p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Reset Demo Data
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Restore original fictional stations (KOL-01, KOL-02), batteries, default thresholds (70% / 20%), and sample swap history.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setConfirmResetOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-rose-300 dark:border-rose-500/40 bg-white dark:bg-rose-950/30 px-4 py-2.5 text-sm font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition-colors whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Reset Demo Data</span>
        </button>
      </section>

      <Modal
        open={confirmResetOpen}
        title="Confirm demo data reset"
        description="This will overwrite your localStorage changes and restore the original sample stations, batteries, thresholds, and swap history."
        onClose={() => setConfirmResetOpen(false)}
      >
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => setConfirmResetOpen(false)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirmReset}
            className="rounded-lg bg-rose-700 dark:bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-800 dark:hover:bg-rose-500"
          >
            Confirm Reset
          </button>
        </div>
      </Modal>
    </div>
  );
}
