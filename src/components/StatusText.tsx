import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  RefreshCw,
  ShieldAlert,
  Wrench,
  XCircle,
} from 'lucide-react';
import type { BatteryStatus, HistoryOutcome } from '../types/swapsure';

interface BatteryStatusTextProps {
  status: BatteryStatus;
  faultFlag?: boolean;
}

export function BatteryStatusText({ status, faultFlag }: BatteryStatusTextProps) {
  if (faultFlag && status === 'Available') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-rose-700 dark:text-rose-400 whitespace-nowrap">
        <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Available (Fault Flag)</span>
      </span>
    );
  }

  switch (status) {
    case 'Available':
      return (
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-800 dark:text-teal-300 whitespace-nowrap">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" aria-hidden="true" />
          <span>Available</span>
        </span>
      );
    case 'Charging':
      return (
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-800 dark:text-amber-300 whitespace-nowrap">
          <Clock className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          <span>Charging</span>
        </span>
      );
    case 'In Use':
      return (
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
          <RefreshCw className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" aria-hidden="true" />
          <span>In Use</span>
        </span>
      );
    case 'Under Inspection':
      return (
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-900 dark:text-amber-300 whitespace-nowrap">
          <Wrench className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" aria-hidden="true" />
          <span>Under Inspection</span>
        </span>
      );
    case 'Fault Flagged':
      return (
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-rose-700 dark:text-rose-400 whitespace-nowrap">
          <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
          <span>Fault Flagged</span>
        </span>
      );
  }
}

export function HistoryOutcomeText({
  outcome,
  compact = false,
}: {
  outcome: HistoryOutcome;
  compact?: boolean;
}) {
  if (outcome === 'Completed') {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-800 dark:text-teal-300 whitespace-nowrap">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" aria-hidden="true" />
        <span>Completed</span>
      </span>
    );
  }

  const label = compact
    ? outcome.includes('Nearby')
      ? 'No match · Nearby'
      : outcome.includes('Charging')
      ? 'No match · Charging'
      : 'No match'
    : outcome;

  return (
    <span
      title={outcome}
      className="inline-flex items-center gap-1.5 text-sm font-medium text-rose-700 dark:text-rose-400 whitespace-nowrap"
    >
      <XCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
