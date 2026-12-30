import { useState, type FormEvent } from 'react';
import { AlertTriangle, CheckCircle2, Pencil, Plus, Search } from 'lucide-react';
import type { BatteryPack, BatteryStatus, LoadCategory, Station } from '../types/swapsure';
import { calculateEstimatedUsableRangeKm, formatKm } from '../utils/matching';
import { ChargeBar } from './EnergyVisuals';
import { Modal } from './Modal';
import { BatteryStatusText } from './StatusText';

interface InventoryViewProps {
  stations: Station[];
  batteries: BatteryPack[];
  selectedLoad: LoadCategory;
  tripDistanceKm: number | null;
  onAddBattery: (pack: BatteryPack) => void;
  onUpdateBattery: (pack: BatteryPack) => void;
}

const STATUS_OPTIONS: BatteryStatus[] = [
  'Available',
  'Charging',
  'In Use',
  'Under Inspection',
  'Fault Flagged',
];

const LOAD_OPTIONS: LoadCategory[] = ['Light', 'Standard', 'Heavy'];

interface BatteryFormState {
  id: string;
  stationId: string;
  ratedRangeKm: string;
  stateOfChargePercent: string;
  stateOfHealthPercent: string;
  chargeCycles: string;
  status: BatteryStatus;
  faultFlag: boolean;
  faultNote: string;
  rechargeEtaMinutes: string;
}

function createEmptyForm(defaultStationId: string): BatteryFormState {
  return {
    id: '',
    stationId: defaultStationId,
    ratedRangeKm: '100',
    stateOfChargePercent: '85',
    stateOfHealthPercent: '95',
    chargeCycles: '0',
    status: 'Available',
    faultFlag: false,
    faultNote: '',
    rechargeEtaMinutes: '10',
  };
}

function batteryToForm(pack: BatteryPack): BatteryFormState {
  return {
    id: pack.id,
    stationId: pack.stationId,
    ratedRangeKm: String(pack.ratedRangeKm),
    stateOfChargePercent: String(pack.stateOfChargePercent),
    stateOfHealthPercent: String(pack.stateOfHealthPercent),
    chargeCycles: String(pack.chargeCycles),
    status: pack.status,
    faultFlag: pack.faultFlag,
    faultNote: pack.faultNote ?? '',
    rechargeEtaMinutes: String(pack.rechargeEtaMinutes ?? 10),
  };
}

export function InventoryView({
  stations,
  batteries,
  selectedLoad,
  tripDistanceKm,
  onAddBattery,
  onUpdateBattery,
}: InventoryViewProps) {
  const [search, setSearch] = useState('');
  const [stationFilter, setStationFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [previewLoad, setPreviewLoad] = useState<LoadCategory>(selectedLoad);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<BatteryFormState>(() =>
    createEmptyForm(stations[0]?.id ?? 'KOL-01')
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    tone: 'teal' | 'rose';
    message: string;
  } | null>(null);

  const stationMap = new Map(stations.map((s) => [s.id, s]));

  const filtered = batteries.filter((pack) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      pack.id.toLowerCase().includes(q) ||
      pack.stationId.toLowerCase().includes(q) ||
      (stationMap.get(pack.stationId)?.name.toLowerCase().includes(q) ?? false);
    const matchesStation = stationFilter === 'all' || pack.stationId === stationFilter;
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'Fault Flagged'
        ? pack.faultFlag || pack.status === 'Fault Flagged'
        : pack.status === statusFilter);
    return matchesSearch && matchesStation && matchesStatus;
  });

  const openAdd = () => {
    setEditingId(null);
    setForm(createEmptyForm(stationFilter !== 'all' ? stationFilter : stations[0]?.id ?? 'KOL-01'));
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (pack: BatteryPack) => {
    setEditingId(pack.id);
    setForm(batteryToForm(pack));
    setFormError(null);
    setModalOpen(true);
  };

  const handleQuickStatusChange = (pack: BatteryPack, newStatus: BatteryStatus) => {
    const nextFault = newStatus === 'Fault Flagged' ? true : pack.faultFlag;
    const updated: BatteryPack = {
      ...pack,
      status: newStatus,
      faultFlag: nextFault,
      rechargeEtaMinutes:
        newStatus === 'Charging' ? pack.rechargeEtaMinutes ?? 10 : pack.rechargeEtaMinutes,
    };
    onUpdateBattery(updated);

    if (newStatus === 'Fault Flagged' || nextFault) {
      setFeedback({
        tone: 'rose',
        message: `${pack.id} saved with Fault Flag active (${newStatus}). Excluded from all swap matches.`,
      });
    } else {
      setFeedback({
        tone: 'teal',
        message: `${pack.id} status updated to ${newStatus}.`,
      });
    }
  };

  const handleSave = (event: FormEvent) => {
    event.preventDefault();
    const trimmedId = form.id.trim().toUpperCase();
    if (!trimmedId) {
      setFormError('Battery ID is required (for example BS-610).');
      return;
    }
    if (!editingId && batteries.some((b) => b.id.toUpperCase() === trimmedId)) {
      setFormError(`Battery ID ${trimmedId} already exists in the demo inventory.`);
      return;
    }

    const ratedRangeKm = Number(form.ratedRangeKm);
    const soc = Number(form.stateOfChargePercent);
    const soh = Number(form.stateOfHealthPercent);
    const cycles = Number(form.chargeCycles);
    const eta = Number(form.rechargeEtaMinutes);

    if (Number.isNaN(ratedRangeKm) || ratedRangeKm <= 0 || ratedRangeKm > 500) {
      setFormError('Rated range must be between 1 and 500 km.');
      return;
    }
    if (Number.isNaN(soc) || soc < 0 || soc > 100) {
      setFormError('State of charge must be between 0% and 100%.');
      return;
    }
    if (Number.isNaN(soh) || soh < 0 || soh > 100) {
      setFormError('State of health must be between 0% and 100%.');
      return;
    }
    if (Number.isNaN(cycles) || cycles < 0) {
      setFormError('Charge cycles cannot be negative.');
      return;
    }
    if (form.status === 'Charging' && (Number.isNaN(eta) || eta < 1 || eta > 240)) {
      setFormError('Enter a demo recharge ETA between 1 and 240 minutes.');
      return;
    }

    const nextFault = form.status === 'Fault Flagged' ? true : form.faultFlag;
    const savedPack: BatteryPack = {
      id: editingId ?? trimmedId,
      stationId: form.stationId,
      ratedRangeKm: Math.round(ratedRangeKm),
      stateOfChargePercent: Math.round(soc),
      stateOfHealthPercent: Math.round(soh),
      chargeCycles: Math.round(cycles),
      status: form.status,
      faultFlag: nextFault,
      faultNote: nextFault ? form.faultNote.trim() || 'Flagged by operator in demo inventory.' : undefined,
      rechargeEtaMinutes: form.status === 'Charging' ? Math.round(eta) : undefined,
    };

    if (editingId) {
      onUpdateBattery(savedPack);
    } else {
      onAddBattery(savedPack);
    }

    setModalOpen(false);
    if (nextFault || savedPack.status === 'Fault Flagged') {
      setFeedback({
        tone: 'rose',
        message: `${savedPack.id} saved with an active fault flag. It will be excluded from every swap match until cleared.`,
      });
    } else {
      setFeedback({
        tone: 'teal',
        message: editingId
          ? `Saved demo updates for ${savedPack.id}.`
          : `Added ${savedPack.id} to ${savedPack.stationId} demo inventory.`,
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Fictional demo pack inventory · Saved locally in your browser
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-slate-900 dark:text-white">
            Battery Inventory
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Search, filter, add, or update demo packs and fault flags.
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-b from-teal-600 to-teal-700 dark:from-teal-400 dark:to-teal-500 px-4 py-2.5 text-sm font-semibold text-white dark:text-slate-950 shadow-sm hover:from-teal-700 hover:to-teal-800 dark:hover:from-teal-300 dark:hover:to-teal-400 transition-all whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Demo Battery</span>
        </button>
      </div>

      {feedback && (
        <div
          role="status"
          className={`rounded-2xl border px-4 py-3.5 flex items-start justify-between gap-4 text-sm ${
            feedback.tone === 'rose'
              ? 'border-rose-300 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200'
              : 'border-teal-300 dark:border-teal-500/40 bg-teal-50 dark:bg-teal-950/50 text-teal-900 dark:text-teal-200'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {feedback.tone === 'rose' ? (
              <AlertTriangle
                className="h-4.5 w-4.5 mt-0.5 shrink-0 text-rose-700 dark:text-rose-400"
                aria-hidden="true"
              />
            ) : (
              <CheckCircle2
                className="h-4.5 w-4.5 mt-0.5 shrink-0 text-teal-700 dark:text-teal-400"
                aria-hidden="true"
              />
            )}
            <span className="font-medium">{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs font-semibold underline underline-offset-2 shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Search & filters bar */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-[#111827] ops-card p-4 space-y-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12 items-center">
          <div className="md:col-span-5 relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500"
              aria-hidden="true"
            />
            <label htmlFor="inventory-search" className="sr-only">
              Search batteries
            </label>
            <input
              id="inventory-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by battery ID or station…"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90 pl-9 pr-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
            />
          </div>

          <div className="md:col-span-3">
            <label htmlFor="inventory-station-filter" className="sr-only">
              Filter by station
            </label>
            <select
              id="inventory-station-filter"
              value={stationFilter}
              onChange={(e) => setStationFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              <option value="all">All stations</option>
              {stations.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id} — {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4">
            <label htmlFor="inventory-status-filter" className="sr-only">
              Filter by status
            </label>
            <select
              id="inventory-status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/90 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              <option value="all">All statuses</option>
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-slate-100 dark:border-slate-800 pt-3 sm:flex-row sm:items-center sm:justify-between text-xs text-slate-600 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-2">
            <span>Est. usable range load preview:</span>
            <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 p-0.5">
              {LOAD_OPTIONS.map((load) => (
                <button
                  key={load}
                  type="button"
                  onClick={() => setPreviewLoad(load)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    previewLoad === load
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {load}
                </button>
              ))}
            </div>
          </div>
          {tripDistanceKm ? (
            <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
              Active trip context: {formatKm(tripDistanceKm)} ({formatKm(tripDistanceKm * 1.15)} req.)
            </span>
          ) : (
            <span className="text-slate-500 dark:text-slate-400">
              Showing {filtered.length} of {batteries.length} packs
            </span>
          )}
        </div>
      </div>

      {/* Inventory table */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-[#111827] ops-card overflow-hidden">
        {filtered.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              No batteries match your current filters
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Clear the search query or switch the station/status filters to view packs.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStationFilter('all');
                setStatusFilter('all');
              }}
              className="mt-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 text-xs font-medium text-slate-600 dark:text-slate-400">
                  <th className="py-3 pl-5 pr-3">Battery ID</th>
                  <th className="py-3 px-3">Station</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">SoC</th>
                  <th className="py-3 px-3 text-right">SoH</th>
                  <th className="py-3 px-3 text-right">Rated</th>
                  <th className="py-3 px-3 text-right">Est. ({previewLoad})</th>
                  <th className="py-3 px-3 text-right">Cycles</th>
                  <th className="py-3 px-3">Fault</th>
                  <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80 text-sm">
                {filtered.map((pack) => {
                  const usableKm = calculateEstimatedUsableRangeKm(
                    pack.ratedRangeKm,
                    pack.stateOfChargePercent,
                    pack.stateOfHealthPercent,
                    previewLoad
                  );
                  const meetsTrip =
                    tripDistanceKm !== null ? usableKm >= tripDistanceKm * 1.15 : null;
                  const isFaulted = pack.faultFlag || pack.status === 'Fault Flagged';

                  return (
                    <tr
                      key={pack.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/45 transition-colors"
                    >
                      <td className="py-3.5 pl-5 pr-3 font-mono text-xs font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                        {pack.id}
                      </td>
                      <td className="py-3.5 px-3 text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        <span className="font-mono font-medium text-slate-900 dark:text-slate-100">
                          {pack.stationId}
                        </span>
                        {pack.status === 'Charging' && pack.rechargeEtaMinutes !== undefined && (
                          <span className="block text-[11px] text-amber-800 dark:text-amber-300 tabular-nums">
                            Demo ETA: {pack.rechargeEtaMinutes} min
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="space-y-1">
                          <BatteryStatusText status={pack.status} faultFlag={pack.faultFlag} />
                          <label htmlFor={`status-${pack.id}`} className="sr-only">
                            Change status for {pack.id}
                          </label>
                          <select
                            id={`status-${pack.id}`}
                            value={pack.status}
                            onChange={(e) =>
                              handleQuickStatusChange(pack, e.target.value as BatteryStatus)
                            }
                            className="block rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-0.5 text-xs text-slate-700 dark:text-slate-200"
                          >
                            {STATUS_OPTIONS.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-right whitespace-nowrap">
                        <ChargeBar
                          percent={pack.stateOfChargePercent}
                          status={pack.status}
                          faultFlag={pack.faultFlag}
                        />
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono text-xs tabular-nums text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {pack.stateOfHealthPercent}%
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {pack.ratedRangeKm} km
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono text-xs tabular-nums whitespace-nowrap">
                        <span
                          className={
                            meetsTrip === true
                              ? 'font-semibold text-teal-800 dark:text-teal-300'
                              : meetsTrip === false
                              ? 'text-slate-500 dark:text-slate-400'
                              : 'font-medium text-slate-900 dark:text-slate-100'
                          }
                        >
                          {formatKm(usableKm)}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-right font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {pack.chargeCycles}
                      </td>
                      <td className="py-3.5 px-3 text-xs whitespace-nowrap">
                        {isFaulted ? (
                          <span className="font-semibold text-rose-700 dark:text-rose-400">
                            Active
                          </span>
                        ) : (
                          <span className="text-slate-500 dark:text-slate-400">Clear</span>
                        )}
                      </td>
                      <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEdit(pack)}
                          aria-label={`Edit ${pack.id}`}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Battery Modal */}
      <Modal
        open={modalOpen}
        title={editingId ? `Edit Battery ${editingId}` : 'Add Demo Battery'}
        description="Values are fictional demo parameters saved in browser localStorage."
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {formError && (
            <div className="rounded-lg border border-rose-300 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-950/50 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:text-rose-200">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="bat-id"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Battery ID
              </label>
              <input
                id="bat-id"
                type="text"
                value={form.id}
                disabled={Boolean(editingId)}
                onChange={(e) => setForm((f) => ({ ...f, id: e.target.value }))}
                placeholder="e.g. BS-610"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white disabled:bg-slate-100 dark:disabled:bg-slate-800/70 disabled:text-slate-500"
              />
            </div>

            <div>
              <label
                htmlFor="bat-station"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Station
              </label>
              <select
                id="bat-station"
                value={form.stationId}
                onChange={(e) => setForm((f) => ({ ...f, stationId: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white"
              >
                {stations.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.id} — {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <label
                htmlFor="bat-rated"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Rated (km)
              </label>
              <input
                id="bat-rated"
                type="number"
                min="1"
                max="500"
                value={form.ratedRangeKm}
                onChange={(e) => setForm((f) => ({ ...f, ratedRangeKm: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label
                htmlFor="bat-soc"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Charge (%)
              </label>
              <input
                id="bat-soc"
                type="number"
                min="0"
                max="100"
                value={form.stateOfChargePercent}
                onChange={(e) =>
                  setForm((f) => ({ ...f, stateOfChargePercent: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label
                htmlFor="bat-soh"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Health (%)
              </label>
              <input
                id="bat-soh"
                type="number"
                min="0"
                max="100"
                value={form.stateOfHealthPercent}
                onChange={(e) =>
                  setForm((f) => ({ ...f, stateOfHealthPercent: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label
                htmlFor="bat-cycles"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Cycles
              </label>
              <input
                id="bat-cycles"
                type="number"
                min="0"
                value={form.chargeCycles}
                onChange={(e) => setForm((f) => ({ ...f, chargeCycles: e.target.value }))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="bat-status"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Status
              </label>
              <select
                id="bat-status"
                value={form.status}
                onChange={(e) => {
                  const status = e.target.value as BatteryStatus;
                  setForm((f) => ({
                    ...f,
                    status,
                    faultFlag: status === 'Fault Flagged' ? true : f.faultFlag,
                  }));
                }}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-white"
              >
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            {form.status === 'Charging' && (
              <div>
                <label
                  htmlFor="bat-eta"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                >
                  Demo Recharge ETA (min)
                </label>
                <input
                  id="bat-eta"
                  type="number"
                  min="1"
                  max="240"
                  value={form.rechargeEtaMinutes}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, rechargeEtaMinutes: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
                />
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 p-3.5 space-y-2.5">
            <label className="flex items-center gap-2.5 text-sm font-medium text-slate-800 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={form.faultFlag || form.status === 'Fault Flagged'}
                disabled={form.status === 'Fault Flagged'}
                onChange={(e) => setForm((f) => ({ ...f, faultFlag: e.target.checked }))}
                className="h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-rose-600 focus:ring-rose-500"
              />
              <span>Active fault flag (excludes battery from matching)</span>
            </label>
            {(form.faultFlag || form.status === 'Fault Flagged') && (
              <div>
                <label
                  htmlFor="bat-fault-note"
                  className="block text-xs text-slate-600 dark:text-slate-400 mb-1"
                >
                  Fault note (optional)
                </label>
                <input
                  id="bat-fault-note"
                  type="text"
                  value={form.faultNote}
                  onChange={(e) => setForm((f) => ({ ...f, faultNote: e.target.value }))}
                  placeholder="e.g. Connector thermal check required"
                  className="w-full rounded-lg border border-rose-200 dark:border-rose-500/40 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-teal-700 dark:bg-teal-500 px-4 py-2 text-sm font-semibold text-white dark:text-slate-950 hover:bg-teal-800 dark:hover:bg-teal-400"
            >
              {editingId ? 'Save Changes' : 'Add Battery'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
