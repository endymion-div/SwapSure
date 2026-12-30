import { LOAD_MULTIPLIERS, RESERVE_MULTIPLIER } from '../data/seedData';
import type {
  BatteryEvaluation,
  BatteryPack,
  ChargingAlternative,
  EligibilityCheck,
  LoadCategory,
  MatchResult,
  NearbyAlternative,
  Station,
  SwapHistoryEntry,
  ThresholdSettings,
  TripRequest,
} from '../types/swapsure';

export function roundTo1(value: number): number {
  return Math.round((value + 1e-9) * 10) / 10;
}

export function formatKm(value: number): string {
  return `${roundTo1(value).toFixed(1)} km`;
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getLoadMultiplier(loadCategory: LoadCategory): number {
  return LOAD_MULTIPLIERS[loadCategory];
}

export function calculateRequiredRangeKm(tripDistanceKm: number): number {
  return tripDistanceKm * RESERVE_MULTIPLIER;
}

export function calculateEstimatedUsableRangeKm(
  ratedRangeKm: number,
  stateOfChargePercent: number,
  stateOfHealthPercent: number,
  loadCategory: LoadCategory
): number {
  const multiplier = getLoadMultiplier(loadCategory);
  return (
    (ratedRangeKm * (stateOfChargePercent / 100) * (stateOfHealthPercent / 100)) /
    multiplier
  );
}

export function validateTripInput(
  driverId: string,
  distanceInput: string,
  stationId: string,
  stations: Station[]
): { valid: boolean; errors: { driverId?: string; tripDistanceKm?: string; stationId?: string } } {
  const errors: { driverId?: string; tripDistanceKm?: string; stationId?: string } = {};

  if (!driverId.trim()) {
    errors.driverId = 'Enter or select a driver ID before matching.';
  }

  const trimmedDist = distanceInput.trim();
  const parsed = Number(trimmedDist);
  if (!trimmedDist || Number.isNaN(parsed)) {
    errors.tripDistanceKm = 'Enter a valid expected trip distance in kilometres.';
  } else if (parsed <= 0) {
    errors.tripDistanceKm = 'Trip distance must be greater than 0 km.';
  } else if (parsed > 500) {
    errors.tripDistanceKm = 'Enter a realistic single-trip distance up to 500 km.';
  }

  if (!stationId || !stations.some((s) => s.id === stationId)) {
    errors.stationId = 'Select a valid station.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function evaluateBattery(
  battery: BatteryPack,
  stationName: string,
  requiredRangeKm: number,
  loadCategory: LoadCategory,
  thresholds: ThresholdSettings
): BatteryEvaluation {
  const estimatedUsableRangeKm = calculateEstimatedUsableRangeKm(
    battery.ratedRangeKm,
    battery.stateOfChargePercent,
    battery.stateOfHealthPercent,
    loadCategory
  );
  const projectedFullRangeKm = calculateEstimatedUsableRangeKm(
    battery.ratedRangeKm,
    100,
    battery.stateOfHealthPercent,
    loadCategory
  );
  const surplusKm = estimatedUsableRangeKm - requiredRangeKm;

  const isStatusAvailable = battery.status === 'Available';
  const hasNoFault = !battery.faultFlag && battery.status !== 'Fault Flagged';
  const meetsHealth = battery.stateOfHealthPercent >= thresholds.minHealthPercent;
  const meetsCharge = battery.stateOfChargePercent >= thresholds.minChargePercent;
  const meetsRange = estimatedUsableRangeKm >= requiredRangeKm;

  const statusDetail = isStatusAvailable
    ? 'Status is Available'
    : `Status is ${battery.status}`;

  const checks: EligibilityCheck[] = [
    {
      label: 'Status is Available',
      passed: isStatusAvailable,
      detail: statusDetail,
    },
    {
      label: 'No active fault flag',
      passed: hasNoFault,
      detail: hasNoFault
        ? 'No fault flag reported'
        : battery.faultNote || 'Fault flag is active',
    },
    {
      label: `Minimum health (${thresholds.minHealthPercent}%)`,
      passed: meetsHealth,
      detail: `State of health: ${battery.stateOfHealthPercent}%`,
    },
    {
      label: `Minimum charge (${thresholds.minChargePercent}%)`,
      passed: meetsCharge,
      detail: `State of charge: ${battery.stateOfChargePercent}%`,
    },
    {
      label: `Estimated range >= ${formatKm(requiredRangeKm)}`,
      passed: meetsRange,
      detail: `Estimated usable range: ${formatKm(estimatedUsableRangeKm)}`,
    },
  ];

  const rejectionReasons: string[] = [];

  // Put safety/status blockers first so the headline reason is maximally clear
  if (!hasNoFault) {
    rejectionReasons.push('Fault flag is active');
  }
  if (!isStatusAvailable) {
    if (battery.status === 'Charging') {
      rejectionReasons.push('Currently charging');
    } else if (battery.status === 'In Use') {
      rejectionReasons.push('Currently in use');
    } else if (battery.status === 'Under Inspection') {
      rejectionReasons.push('Under inspection');
    } else if (battery.status === 'Fault Flagged' && hasNoFault) {
      rejectionReasons.push('Fault flag is active');
    }
  }
  if (!meetsHealth) {
    rejectionReasons.push('Below minimum health setting');
  }
  if (!meetsCharge) {
    rejectionReasons.push('Below minimum charge setting');
  }
  if (!meetsRange) {
    rejectionReasons.push('Estimated range is below the trip requirement');
  }

  const eligible = rejectionReasons.length === 0;

  return {
    battery,
    stationName,
    estimatedUsableRangeKm,
    projectedFullRangeKm,
    surplusKm,
    eligible,
    rejectionReasons,
    primaryReason: eligible ? 'Meets all eligibility rules' : rejectionReasons[0],
    checks,
    rank: null,
  };
}

function compareEligible(a: BatteryEvaluation, b: BatteryEvaluation): number {
  // Smallest positive range surplus first (preserve larger packs for longer trips)
  const surplusDiff = a.surplusKm - b.surplusKm;
  if (Math.abs(surplusDiff) > 1e-6) return surplusDiff;

  // Tie-breaker 1: higher state of health
  const healthDiff = b.battery.stateOfHealthPercent - a.battery.stateOfHealthPercent;
  if (healthDiff !== 0) return healthDiff;

  // Tie-breaker 2: fewer charge cycles
  return a.battery.chargeCycles - b.battery.chargeCycles;
}

export function findBestBattery(
  request: TripRequest,
  batteries: BatteryPack[],
  stations: Station[],
  thresholds: ThresholdSettings
): MatchResult {
  const start =
    typeof performance !== 'undefined' && typeof performance.now === 'function'
      ? performance.now()
      : Date.now();

  const stationMap = new Map(stations.map((s) => [s.id, s]));
  const currentStation = stationMap.get(request.stationId) ?? stations[0];
  const loadMultiplier = getLoadMultiplier(request.loadCategory);
  const requiredRangeKm = calculateRequiredRangeKm(request.tripDistanceKm);
  const reserveKm = requiredRangeKm - request.tripDistanceKm;

  const localPacks = batteries.filter((b) => b.stationId === currentStation.id);
  const localEvaluated = localPacks.map((b) =>
    evaluateBattery(b, currentStation.name, requiredRangeKm, request.loadCategory, thresholds)
  );

  const eligibleLocal = localEvaluated.filter((e) => e.eligible).sort(compareEligible);
  eligibleLocal.forEach((ev, idx) => {
    ev.rank = idx + 1;
  });

  const ineligibleLocal = localEvaluated
    .filter((e) => !e.eligible)
    .sort((a, b) => b.estimatedUsableRangeKm - a.estimatedUsableRangeKm);

  const localEvaluations = [...eligibleLocal, ...ineligibleLocal];

  const finish = (
    partial: Omit<MatchResult, 'decisionTimeMs' | 'evaluatedAt'>
  ): MatchResult => {
    const end =
      typeof performance !== 'undefined' && typeof performance.now === 'function'
        ? performance.now()
        : Date.now();
    const elapsed = Math.max(0.1, Math.round((end - start) * 100) / 100);
    return {
      ...partial,
      decisionTimeMs: elapsed,
      evaluatedAt: new Date().toISOString(),
    };
  };

  if (eligibleLocal.length > 0) {
    const recommended = eligibleLocal[0];
    const extraCount = eligibleLocal.length - 1;
    const rankNote =
      extraCount > 0
        ? ` Out of ${eligibleLocal.length} eligible packs, it has the smallest positive safety margin (+${formatKm(recommended.surplusKm)}), keeping higher-surplus packs available for longer trips.`
        : '';

    const explanation = `Recommended: ${recommended.battery.id}. The trip needs ${formatKm(requiredRangeKm)} including the 15% reserve. This battery has an estimated usable range of ${formatKm(recommended.estimatedUsableRangeKm)}, has no active fault, and meets the demo health (${thresholds.minHealthPercent}%) and charge (${thresholds.minChargePercent}%) thresholds.${rankNote}`;

    return finish({
      outcome: 'matched',
      request,
      thresholds,
      loadMultiplier,
      requiredRangeKm,
      reserveKm,
      recommended,
      localEvaluations,
      nearbyAlternatives: [],
      chargingAlternative: null,
      headline: `Recommended: ${recommended.battery.id}`,
      explanation,
    });
  }

  // No local eligible battery: search other demo stations
  const nearbyAlternatives: NearbyAlternative[] = [];
  for (const station of stations) {
    if (station.id === currentStation.id) continue;
    const distanceKm = currentStation.distancesKm[station.id] ?? 0;
    const remotePacks = batteries.filter((b) => b.stationId === station.id);
    const remoteEligible = remotePacks
      .map((b) =>
        evaluateBattery(b, station.name, requiredRangeKm, request.loadCategory, thresholds)
      )
      .filter((e) => e.eligible)
      .sort(compareEligible);

    for (const ev of remoteEligible) {
      nearbyAlternatives.push({
        type: 'nearby-station',
        station,
        distanceKm,
        evaluation: ev,
      });
    }
  }

  nearbyAlternatives.sort((a, b) => {
    const distDiff = a.distanceKm - b.distanceKm;
    if (distDiff !== 0) return distDiff;
    return compareEligible(a.evaluation, b.evaluation);
  });

  if (nearbyAlternatives.length > 0) {
    const best = nearbyAlternatives[0];
    const explanation = `No battery at ${currentStation.id} can safely cover ${formatKm(requiredRangeKm)} (including the 15% reserve). Nearest eligible demo option is ${best.evaluation.battery.id} at ${best.station.name} (${best.station.id}), approximately ${best.distanceKm} km away (demo estimate), with an estimated usable range of ${formatKm(best.evaluation.estimatedUsableRangeKm)}.`;

    return finish({
      outcome: 'no-match-nearby',
      request,
      thresholds,
      loadMultiplier,
      requiredRangeKm,
      reserveKm,
      recommended: null,
      localEvaluations,
      nearbyAlternatives,
      chargingAlternative: null,
      headline: 'No safe match at this station',
      explanation,
    });
  }

  // No nearby station eligible: search soonest suitable battery currently charging
  const chargingCandidates: ChargingAlternative[] = [];
  for (const battery of batteries) {
    if (battery.status !== 'Charging') continue;
    if (battery.faultFlag) continue;
    if (battery.stateOfHealthPercent < thresholds.minHealthPercent) continue;

    const station = stationMap.get(battery.stationId) ?? currentStation;
    const evaluation = evaluateBattery(
      battery,
      station.name,
      requiredRangeKm,
      request.loadCategory,
      thresholds
    );

    if (evaluation.projectedFullRangeKm >= requiredRangeKm) {
      const distanceKm =
        station.id === currentStation.id ? 0 : currentStation.distancesKm[station.id] ?? 0;
      const neededChargeRatio =
        (requiredRangeKm * loadMultiplier) /
        (battery.ratedRangeKm * (battery.stateOfHealthPercent / 100));
      const projectedChargePercent = Math.min(
        100,
        Math.max(battery.stateOfChargePercent, Math.ceil(neededChargeRatio * 100))
      );

      chargingCandidates.push({
        type: 'charging-soon',
        station,
        distanceKm,
        etaMinutes: battery.rechargeEtaMinutes ?? 15,
        evaluation,
        projectedChargePercent,
      });
    }
  }

  chargingCandidates.sort((a, b) => {
    if (a.etaMinutes !== b.etaMinutes) return a.etaMinutes - b.etaMinutes;
    return a.distanceKm - b.distanceKm;
  });

  if (chargingCandidates.length > 0) {
    const soonest = chargingCandidates[0];
    const locationPhrase =
      soonest.station.id === currentStation.id
        ? `at this station (${soonest.station.id})`
        : `at ${soonest.station.name} (${soonest.station.id}, ${soonest.distanceKm} km demo distance)`;

    const explanation = `No available battery across the demo stations can safely cover ${formatKm(requiredRangeKm)}. The soonest suitable charging pack is ${soonest.evaluation.battery.id} ${locationPhrase}, with a demo recharge ETA of ${soonest.etaMinutes} minutes to reach ~${soonest.projectedChargePercent}% charge.`;

    return finish({
      outcome: 'no-match-charging',
      request,
      thresholds,
      loadMultiplier,
      requiredRangeKm,
      reserveKm,
      recommended: null,
      localEvaluations,
      nearbyAlternatives: [],
      chargingAlternative: soonest,
      headline: 'No safe match at this station',
      explanation,
    });
  }

  return finish({
    outcome: 'no-match-uncovered',
    request,
    thresholds,
    loadMultiplier,
    requiredRangeKm,
    reserveKm,
    recommended: null,
    localEvaluations,
    nearbyAlternatives: [],
    chargingAlternative: null,
    headline: 'No safe match at this station',
    explanation: `This trip (${formatKm(requiredRangeKm)} including the 15% reserve) cannot currently be covered by the demo inventory at any station or by any charging battery. Leave the swap unassigned.`,
  });
}

export function buildHistoryEntryFromMatch(
  result: MatchResult,
  stationName: string,
  completed: boolean
): SwapHistoryEntry {
  const idSuffix = Math.random().toString(36).slice(2, 6).toUpperCase();
  const id = `SWP-${Date.now().toString().slice(-5)}-${idSuffix}`;

  const rejectedSummary = result.localEvaluations
    .filter((ev) => !ev.eligible)
    .map((ev) => ({
      batteryId: ev.battery.id,
      status: ev.battery.status,
      estimatedUsableRangeKm: roundTo1(ev.estimatedUsableRangeKm),
      reason: ev.primaryReason,
    }));

  if (completed && result.recommended) {
    return {
      id,
      timestamp: new Date().toISOString(),
      driverId: result.request.driverId.trim(),
      stationId: result.request.stationId,
      stationName,
      tripDistanceKm: result.request.tripDistanceKm,
      requiredRangeKm: roundTo1(result.requiredRangeKm),
      loadCategory: result.request.loadCategory,
      loadMultiplier: result.loadMultiplier,
      vehicleCategory: result.request.vehicleCategory,
      selectedBatteryId: result.recommended.battery.id,
      estimatedUsableRangeKm: roundTo1(result.recommended.estimatedUsableRangeKm),
      surplusKm: roundTo1(result.recommended.surplusKm),
      outcome: 'Completed',
      shortExplanation: `Assigned ${result.recommended.battery.id} (${formatKm(result.recommended.estimatedUsableRangeKm)} est. vs ${formatKm(result.requiredRangeKm)} req.).`,
      fullExplanation: result.explanation,
      thresholds: { ...result.thresholds },
      checks: result.recommended.checks.map((c) => ({ ...c })),
      rejectedSummary,
      decisionTimeMs: result.decisionTimeMs,
    };
  }

  let outcome: SwapHistoryEntry['outcome'] = 'No Safe Match (Uncovered)';
  let shortExplanation = `No safe pack covered ${formatKm(result.requiredRangeKm)} in demo inventory.`;
  let alternativeNote: string | undefined;

  if (result.outcome === 'no-match-nearby' && result.nearbyAlternatives.length > 0) {
    const best = result.nearbyAlternatives[0];
    outcome = 'No Safe Match (Nearby Suggested)';
    shortExplanation = `No local safe match. Suggested ${best.evaluation.battery.id} at ${best.station.id} (${best.distanceKm} km demo).`;
    alternativeNote = `${best.evaluation.battery.id} at ${best.station.name} (${best.station.id}) · ${formatKm(best.evaluation.estimatedUsableRangeKm)} est. range · ${best.distanceKm} km demo distance`;
  } else if (result.outcome === 'no-match-charging' && result.chargingAlternative) {
    const ch = result.chargingAlternative;
    outcome = 'No Safe Match (Charging Suggested)';
    shortExplanation = `No available match. Soonest charging pack: ${ch.evaluation.battery.id} (~${ch.etaMinutes} min demo ETA).`;
    alternativeNote = `${ch.evaluation.battery.id} at ${ch.station.name} (${ch.station.id}) · ${ch.etaMinutes} min demo recharge ETA to ~${ch.projectedChargePercent}%`;
  }

  return {
    id,
    timestamp: new Date().toISOString(),
    driverId: result.request.driverId.trim(),
    stationId: result.request.stationId,
    stationName,
    tripDistanceKm: result.request.tripDistanceKm,
    requiredRangeKm: roundTo1(result.requiredRangeKm),
    loadCategory: result.request.loadCategory,
    loadMultiplier: result.loadMultiplier,
    vehicleCategory: result.request.vehicleCategory,
    selectedBatteryId: null,
    estimatedUsableRangeKm: null,
    surplusKm: null,
    outcome,
    shortExplanation,
    fullExplanation: result.explanation,
    thresholds: { ...result.thresholds },
    checks: [
      {
        label: 'Local eligible packs',
        passed: false,
        detail: `0 of ${result.localEvaluations.length} packs at ${result.request.stationId} met all safety rules`,
      },
      {
        label: 'Alternative search',
        passed: result.outcome !== 'no-match-uncovered',
        detail: alternativeNote || 'No nearby available or suitable charging pack found',
      },
    ],
    rejectedSummary,
    alternativeNote,
    decisionTimeMs: result.decisionTimeMs,
  };
}
