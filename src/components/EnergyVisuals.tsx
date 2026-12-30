import type { BatteryStatus } from '../types/swapsure';
import { formatKm } from '../utils/matching';

interface ChargeBarProps {
  percent: number;
  status: BatteryStatus;
  faultFlag?: boolean;
  showLabel?: boolean;
}

export function ChargeBar({
  percent,
  status,
  faultFlag = false,
  showLabel = true,
}: ChargeBarProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  const fillClass =
    faultFlag || status === 'Fault Flagged'
      ? 'bg-rose-500 dark:bg-rose-400'
      : status === 'Charging'
      ? 'bg-amber-500 dark:bg-amber-400'
      : status === 'In Use'
      ? 'bg-slate-400 dark:bg-slate-500'
      : status === 'Under Inspection'
      ? 'bg-amber-600 dark:bg-amber-500'
      : clamped < 30
      ? 'bg-amber-500 dark:bg-amber-400'
      : 'bg-teal-600 dark:bg-teal-400';

  return (
    <div className="inline-flex items-center gap-2 justify-end">
      <div
        className="h-2 w-14 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700/80"
        aria-hidden="true"
      >
        <div
          className={`h-full rounded-full ${fillClass} transition-all duration-200`}
          style={{ width: `${clamped}%` }}
        />
      </div>
      {showLabel && (
        <span className="font-mono text-xs tabular-nums text-slate-800 dark:text-slate-200 w-9 text-right">
          {clamped}%
        </span>
      )}
    </div>
  );
}

interface RadialGaugeProps {
  value: number;
  label: string;
  sublabel: string;
  tone?: 'teal' | 'slate' | 'amber' | 'rose';
}

export function RadialGauge({
  value,
  label,
  sublabel,
  tone = 'teal',
}: RadialGaugeProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  const strokeClass =
    tone === 'teal'
      ? 'stroke-teal-600 dark:stroke-teal-400'
      : tone === 'amber'
      ? 'stroke-amber-500 dark:stroke-amber-400'
      : tone === 'rose'
      ? 'stroke-rose-600 dark:stroke-rose-400'
      : 'stroke-slate-600 dark:stroke-slate-300';

  return (
    <div className="flex items-center gap-3">
      <div className="relative h-14 w-14 shrink-0">
        <svg viewBox="0 0 60 60" className="h-full w-full -rotate-90" aria-hidden="true">
          <circle
            cx="30"
            cy="30"
            r={radius}
            fill="none"
            strokeWidth="5"
            className="stroke-slate-200 dark:stroke-slate-700/80"
          />
          <circle
            cx="30"
            cy="30"
            r={radius}
            fill="none"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className={`${strokeClass} transition-all duration-300`}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
          {Math.round(clamped)}%
        </span>
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
          {label}
        </p>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
          {sublabel}
        </p>
      </div>
    </div>
  );
}

interface RangeEnvelopeMeterProps {
  tripDistanceKm: number;
  requiredKm: number;
  usableKm: number;
  ratedKm: number;
}

export function RangeEnvelopeMeter({
  tripDistanceKm,
  requiredKm,
  usableKm,
  ratedKm,
}: RangeEnvelopeMeterProps) {
  const scaleMax = Math.max(ratedKm, usableKm, requiredKm) * 1.04;
  const tripPct = Math.min(100, (tripDistanceKm / scaleMax) * 100);
  const reserveWidthPct = Math.max(0, Math.min(100 - tripPct, ((requiredKm - tripDistanceKm) / scaleMax) * 100));
  const requiredPct = Math.min(100, (requiredKm / scaleMax) * 100);
  const usablePct = Math.min(100, (usableKm / scaleMax) * 100);

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
        <span className="font-medium text-slate-700 dark:text-slate-300">
          Range Safety Envelope
        </span>
        <span className="font-mono tabular-nums">
          Rated capacity: <strong className="text-slate-900 dark:text-slate-100">{ratedKm} km</strong>
        </span>
      </div>

      <div className="relative h-5 w-full rounded-lg bg-slate-100 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 overflow-hidden">
        {/* Usable range bar */}
        <div
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-teal-600 to-teal-500 dark:from-teal-500 dark:to-teal-300 transition-all duration-300"
          style={{ width: `${usablePct}%` }}
        />
        {/* 15% safety reserve overlay band */}
        <div
          className="absolute inset-y-0 bg-slate-900/15 dark:bg-slate-950/35 border-x border-slate-900/30 dark:border-white/25"
          style={{ left: `${tripPct}%`, width: `${reserveWidthPct}%` }}
          title={`15% safety reserve: ${formatKm(requiredKm - tripDistanceKm)}`}
        />
        {/* Required range threshold marker */}
        <div
          className="absolute inset-y-0 w-0.5 bg-slate-950 dark:bg-white shadow-sm"
          style={{ left: `${requiredPct}%` }}
          title={`Required range: ${formatKm(requiredKm)}`}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tabular-nums">
        <span className="text-slate-500 dark:text-slate-400">
          Trip: <strong className="text-slate-700 dark:text-slate-200">{formatKm(tripDistanceKm)}</strong>
        </span>
        <span className="text-slate-700 dark:text-slate-300">
          Required (+15%): <strong className="text-slate-900 dark:text-white">{formatKm(requiredKm)}</strong>
        </span>
        <span className="text-teal-800 dark:text-teal-300 font-semibold">
          Usable: {formatKm(usableKm)}
        </span>
      </div>
    </div>
  );
}
