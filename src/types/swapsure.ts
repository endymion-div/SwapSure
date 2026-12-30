export type LoadCategory = 'Light' | 'Standard' | 'Heavy';

export type BatteryStatus =
  | 'Available'
  | 'Charging'
  | 'In Use'
  | 'Under Inspection'
  | 'Fault Flagged';

export type VehicleCategory =
  | 'Cargo E-Loader'
  | 'Passenger E-Rickshaw'
  | 'Delivery Scooter'
  | 'Fleet Two-Wheeler';

export type NavSection =
  | 'dashboard'
  | 'new-swap'
  | 'inventory'
  | 'history'
  | 'settings';

export interface Station {
  id: string;
  name: string;
  district: string;
  /** Fictional demo road distances to other stations in km */
  distancesKm: Record<string, number>;
}

export interface BatteryPack {
  id: string;
  stationId: string;
  ratedRangeKm: number;
  stateOfChargePercent: number;
  stateOfHealthPercent: number;
  chargeCycles: number;
  status: BatteryStatus;
  faultFlag: boolean;
  faultNote?: string;
  /** Demo recharge ETA in minutes when status is Charging */
  rechargeEtaMinutes?: number;
}

export interface DemoDriver {
  id: string;
  name: string;
  defaultVehicle: VehicleCategory;
}

export interface ThresholdSettings {
  minHealthPercent: number;
  minChargePercent: number;
}

export interface TripRequest {
  driverId: string;
  stationId: string;
  tripDistanceKm: number;
  loadCategory: LoadCategory;
  vehicleCategory: VehicleCategory;
}

export interface EligibilityCheck {
  label: string;
  passed: boolean;
  detail: string;
}

export interface BatteryEvaluation {
  battery: BatteryPack;
  stationName: string;
  estimatedUsableRangeKm: number;
  projectedFullRangeKm: number;
  surplusKm: number;
  eligible: boolean;
  rejectionReasons: string[];
  primaryReason: string;
  checks: EligibilityCheck[];
  rank: number | null;
}

export interface NearbyAlternative {
  type: 'nearby-station';
  station: Station;
  distanceKm: number;
  evaluation: BatteryEvaluation;
}

export interface ChargingAlternative {
  type: 'charging-soon';
  station: Station;
  distanceKm: number;
  etaMinutes: number;
  evaluation: BatteryEvaluation;
  projectedChargePercent: number;
}

export type MatchOutcome =
  | 'matched'
  | 'no-match-nearby'
  | 'no-match-charging'
  | 'no-match-uncovered';

export interface MatchResult {
  outcome: MatchOutcome;
  request: TripRequest;
  thresholds: ThresholdSettings;
  loadMultiplier: number;
  requiredRangeKm: number;
  reserveKm: number;
  recommended: BatteryEvaluation | null;
  localEvaluations: BatteryEvaluation[];
  nearbyAlternatives: NearbyAlternative[];
  chargingAlternative: ChargingAlternative | null;
  headline: string;
  explanation: string;
  decisionTimeMs: number;
  evaluatedAt: string;
}

export type HistoryOutcome =
  | 'Completed'
  | 'No Safe Match (Nearby Suggested)'
  | 'No Safe Match (Charging Suggested)'
  | 'No Safe Match (Uncovered)';

export interface SwapHistoryEntry {
  id: string;
  timestamp: string;
  driverId: string;
  stationId: string;
  stationName: string;
  tripDistanceKm: number;
  requiredRangeKm: number;
  loadCategory: LoadCategory;
  loadMultiplier: number;
  vehicleCategory: VehicleCategory;
  selectedBatteryId: string | null;
  estimatedUsableRangeKm: number | null;
  surplusKm: number | null;
  outcome: HistoryOutcome;
  shortExplanation: string;
  fullExplanation: string;
  thresholds: ThresholdSettings;
  checks: EligibilityCheck[];
  rejectedSummary: Array<{
    batteryId: string;
    status: BatteryStatus;
    estimatedUsableRangeKm: number;
    reason: string;
  }>;
  alternativeNote?: string;
  decisionTimeMs: number;
}

export interface SimulatorPreset {
  id: string;
  title: string;
  description: string;
  driverId: string;
  stationId: string;
  tripDistanceKm: number;
  loadCategory: LoadCategory;
  vehicleCategory: VehicleCategory;
}

export interface AppStateData {
  stations: Station[];
  batteries: BatteryPack[];
  settings: ThresholdSettings;
  history: SwapHistoryEntry[];
  activeStationId: string;
}
