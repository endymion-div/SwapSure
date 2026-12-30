import { useState } from 'react';
import { CheckCircle2, Eye, Search, XCircle } from 'lucide-react';
import type { SwapHistoryEntry } from '../types/swapsure';
import { formatDateTime, formatKm } from '../utils/matching';
import { Modal } from './Modal';
import { HistoryOutcomeText } from './StatusText';

interface HistoryViewProps {
  history: SwapHistoryEntry[];
  selectedEntry: SwapHistoryEntry | null;
  onSelectEntry: (entry: SwapHistoryEntry | null) => void;
  onStartNewSwap: () => void;
}

export function HistoryView({
  history,
  selectedEntry,
  onSelectEntry,
  onStartNewSwap,
}: HistoryViewProps) {
  const [search, setSearch] = useState('');
  const [outcomeFilter, setOutcomeFilter] = useState<'all' | 'completed' | 'no-match'>('all');

  const filtered = history.filter((entry) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      entry.driverId.toLowerCase().includes(q) ||
      entry.stationId.toLowerCase().includes(q) ||
      (entry.selectedBatteryId?.toLowerCase().includes(q) ?? false) ||
      entry.shortExplanation.toLowerCase().includes(q);
    const matchesOutcome =
      outcomeFilter === 'all' ||
      (outcomeFilter === 'completed'
        ? entry.outcome === 'Completed'
        : entry.outcome !== 'Completed');
    return matchesSearch && matchesOutcome;
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Auditable local log · Completed swaps and refused unsafe matches
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-slate-900 dark:text-white">
          Swap History
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Open any entry to review the full range calculation and eligibility checks.
        </p>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-[#111827] ops-card p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
            aria-hidden="true"
          />
          <label htmlFor="history-search" className="sr-only">
            Search swap history
          </label>
          <input
            id="history-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by driver, battery, or station…"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90 pl-9 pr-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
        </div>

        <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 p-1 self-start">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'completed', label: 'Completed' },
              { id: 'no-match', label: 'No Match' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setOutcomeFilter(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                outcomeFilter === tab.id
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-[#111827] ops-card overflow-hidden">
        {history.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              No swap history yet
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Complete a swap or trigger a no-match evaluation in New Swap to record transactions here.
            </p>
            <button
              type="button"
              onClick={onStartNewSwap}
              className="mt-4 rounded-lg bg-teal-700 dark:bg-teal-500 px-4 py-2 text-sm font-semibold text-white dark:text-slate-950 hover:bg-teal-800 dark:hover:bg-teal-400"
            >
              Go to New Swap
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              No history entries match your filters
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setOutcomeFilter('all');
              }}
              className="mt-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 text-xs font-medium text-slate-600 dark:text-slate-400">
                  <th className="py-3 pl-5 pr-3">Timestamp</th>
                  <th className="py-3 px-3">Driver ID</th>
                  <th className="py-3 px-3">Station</th>
                  <th className="py-3 px-3 text-right">Trip</th>
                  <th className="py-3 px-3">Battery</th>
                  <th className="py-3 px-3">Outcome</th>
                  <th className="py-3 px-3">Explanation</th>
                  <th className="py-3 pl-3 pr-5 text-right">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80 text-sm">
                {filtered.map((entry) => (
                  <tr
                    key={entry.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/45 transition-colors"
                  >
                    <td className="py-3.5 pl-5 pr-3 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {formatDateTime(entry.timestamp)}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-xs font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                      {entry.driverId}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {entry.stationId}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-xs tabular-nums text-slate-800 dark:text-slate-200 whitespace-nowrap">
                      {formatKm(entry.tripDistanceKm)}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-xs font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                      {entry.selectedBatteryId ?? '—'}
                    </td>
                    <td className="py-3.5 px-3">
                      <HistoryOutcomeText outcome={entry.outcome} />
                    </td>
                    <td className="py-3.5 px-3 text-xs text-slate-600 dark:text-slate-400 max-w-xs truncate">
                      {entry.shortExplanation}
                    </td>
                    <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectEntry(entry)}
                        aria-label={`Inspect swap record ${entry.id}`}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Inspect</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Audit Detail Modal */}
      <Modal
        open={Boolean(selectedEntry)}
        title={selectedEntry ? `Swap Record ${selectedEntry.id}` : ''}
        description={
          selectedEntry
            ? `${formatDateTime(selectedEntry.timestamp)} · ${selectedEntry.stationName} (${selectedEntry.stationId})`
            : undefined
        }
        onClose={() => onSelectEntry(null)}
        maxWidthClass="max-w-2xl"
      >
        {selectedEntry && (
          <div className="space-y-5 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
              <HistoryOutcomeText outcome={selectedEntry.outcome} />
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Decision time: {selectedEntry.decisionTimeMs.toFixed(2)} ms (browser prototype measurement)
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-4">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Driver</p>
                <p className="mt-1 font-mono font-semibold text-slate-900 dark:text-white">
                  {selectedEntry.driverId}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Trip / Required</p>
                <p className="mt-1 font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                  {formatKm(selectedEntry.tripDistanceKm)} / {formatKm(selectedEntry.requiredRangeKm)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Load / Vehicle</p>
                <p className="mt-1 font-medium text-slate-900 dark:text-slate-100">
                  {selectedEntry.loadCategory} ({selectedEntry.loadMultiplier.toFixed(2)}×)
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedEntry.vehicleCategory}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Assigned Pack</p>
                <p className="mt-1 font-mono font-semibold text-slate-900 dark:text-white">
                  {selectedEntry.selectedBatteryId ?? 'Unassigned'}
                </p>
                {selectedEntry.estimatedUsableRangeKm !== null && (
                  <p className="font-mono text-xs text-teal-800 dark:text-teal-300 tabular-nums">
                    {formatKm(selectedEntry.estimatedUsableRangeKm)} est.
                  </p>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
                Decision Explanation
              </h3>
              <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                {selectedEntry.fullExplanation}
              </p>
              {selectedEntry.alternativeNote && (
                <p className="mt-2 rounded-lg border border-teal-200 dark:border-teal-500/35 bg-teal-50 dark:bg-teal-950/40 px-3.5 py-2 text-xs font-medium text-teal-900 dark:text-teal-200">
                  Alternative suggested: {selectedEntry.alternativeNote}
                </p>
              )}
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                Eligibility Checks (demo settings: {selectedEntry.thresholds.minHealthPercent}% health / {selectedEntry.thresholds.minChargePercent}% charge)
              </h3>
              <ul className="divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800">
                {selectedEntry.checks.map((check) => (
                  <li
                    key={check.label}
                    className="flex items-center justify-between gap-4 px-4 py-2.5 text-xs"
                  >
                    <span className="flex items-center gap-2 font-medium text-slate-800 dark:text-slate-200">
                      {check.passed ? (
                        <CheckCircle2
                          className="h-4 w-4 text-teal-600 dark:text-teal-400 shrink-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <XCircle
                          className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span>{check.label}</span>
                    </span>
                    <span className="font-mono text-slate-600 dark:text-slate-400 text-right tabular-nums">
                      {check.detail}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {selectedEntry.rejectedSummary.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-2">
                  Rejected Packs at {selectedEntry.stationId}
                </h3>
                <ul className="divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800">
                  {selectedEntry.rejectedSummary.map((rej) => (
                    <li
                      key={rej.batteryId}
                      className="flex flex-col gap-1 px-4 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between"
                    >
                      <span className="font-mono font-semibold text-slate-900 dark:text-white">
                        {rej.batteryId}{' '}
                        <span className="font-sans font-normal text-slate-500 dark:text-slate-400">
                          ({rej.status} · {formatKm(rej.estimatedUsableRangeKm)} est.)
                        </span>
                      </span>
                      <span className="text-rose-700 dark:text-rose-400 font-medium">
                        {rej.reason}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => onSelectEntry(null)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
