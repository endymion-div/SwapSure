import type {
  AppStateData,
  BatteryPack,
  DemoDriver,
  SimulatorPreset,
  Station,
  SwapHistoryEntry,
  ThresholdSettings,
  VehicleCategory,
} from '../types/swapsure';

export const RESERVE_MULTIPLIER = 1.15;

export const LOAD_MULTIPLIERS = {
  Light: 1.0,
  Standard: 1.1,
  Heavy: 1.25,
} as const;

export const VEHICLE_CATEGORIES: VehicleCategory[] = [
  'Cargo E-Loader',
  'Passenger E-Rickshaw',
  'Delivery Scooter',
  'Fleet Two-Wheeler',
];

export const DEFAULT_SETTINGS: ThresholdSettings = {
  minHealthPercent: 70,
  minChargePercent: 20,
};

export const DEMO_DRIVERS: DemoDriver[] = [
  { id: 'DRV-204', name: 'Arjun Sen (Demo)', defaultVehicle: 'Cargo E-Loader' },
  { id: 'DRV-318', name: 'Meera Das (Demo)', defaultVehicle: 'Passenger E-Rickshaw' },
  { id: 'DRV-412', name: 'Rohan Roy (Demo)', defaultVehicle: 'Delivery Scooter' },
  { id: 'DRV-509', name: 'Nadia Khan (Demo)', defaultVehicle: 'Fleet Two-Wheeler' },
];

export const SEED_STATIONS: Station[] = [
  {
    id: 'KOL-01',
    name: 'Park Street Demo Hub',
    district: 'Central Zone',
    distancesKm: {
      'KOL-01': 0,
      'KOL-02': 7,
    },
  },
  {
    id: 'KOL-02',
    name: 'Salt Lake Demo Bay',
    district: 'East Sector',
    distancesKm: {
      'KOL-01': 7,
      'KOL-02': 0,
    },
  },
];

export const SEED_BATTERIES: BatteryPack[] = [
  {
    id: 'BS-104',
    stationId: 'KOL-01',
    ratedRangeKm: 90,
    stateOfChargePercent: 78,
    stateOfHealthPercent: 95,
    chargeCycles: 215,
    status: 'Available',
    faultFlag: false,
  },
  {
    id: 'BS-221',
    stationId: 'KOL-01',
    ratedRangeKm: 95,
    stateOfChargePercent: 62,
    stateOfHealthPercent: 98,
    chargeCycles: 175,
    status: 'Available',
    faultFlag: false,
  },
  {
    id: 'BS-309',
    stationId: 'KOL-01',
    ratedRangeKm: 100,
    stateOfChargePercent: 90,
    stateOfHealthPercent: 80,
    chargeCycles: 510,
    status: 'Available',
    faultFlag: false,
  },
  {
    id: 'BS-114',
    stationId: 'KOL-01',
    ratedRangeKm: 80,
    stateOfChargePercent: 95,
    stateOfHealthPercent: 98,
    chargeCycles: 90,
    status: 'Available',
    faultFlag: true,
    faultNote: 'BMS temperature sensor variance flagged in demo check.',
  },
  {
    id: 'BS-420',
    stationId: 'KOL-01',
    ratedRangeKm: 100,
    stateOfChargePercent: 50,
    stateOfHealthPercent: 92,
    chargeCycles: 140,
    status: 'Charging',
    faultFlag: false,
    rechargeEtaMinutes: 8,
  },
  {
    id: 'BS-502',
    stationId: 'KOL-02',
    ratedRangeKm: 140,
    stateOfChargePercent: 92,
    stateOfHealthPercent: 94,
    chargeCycles: 120,
    status: 'Available',
    faultFlag: false,
  },
];

export const SIMULATOR_PRESETS: SimulatorPreset[] = [
  {
    id: 'heavy-suitable',
    title: 'Heavy trip, suitable match',
    description: '45 km heavy load at KOL-01. Recommends BS-104 with the tightest safe margin.',
    driverId: 'DRV-204',
    stationId: 'KOL-01',
    tripDistanceKm: 45,
    loadCategory: 'Heavy',
    vehicleCategory: 'Cargo E-Loader',
  },
  {
    id: 'heavy-no-local',
    title: 'Heavy long trip, no local match',
    description: '75 km heavy load at KOL-01. No local pack qualifies; points to BS-502 at KOL-02.',
    driverId: 'DRV-318',
    stationId: 'KOL-01',
    tripDistanceKm: 75,
    loadCategory: 'Heavy',
    vehicleCategory: 'Cargo E-Loader',
  },
  {
    id: 'standard-multiple',
    title: 'Standard trip, multiple suitable batteries',
    description: '38 km standard load at KOL-01. Three packs qualify; picks smallest positive surplus.',
    driverId: 'DRV-412',
    stationId: 'KOL-01',
    tripDistanceKm: 38,
    loadCategory: 'Standard',
    vehicleCategory: 'Delivery Scooter',
  },
];

export const SEED_HISTORY: SwapHistoryEntry[] = [
  {
    id: 'SWP-DEMO-1002',
    timestamp: '2026-12-30T08:12:00.000Z',
    driverId: 'DRV-412',
    stationId: 'KOL-01',
    stationName: 'Park Street Demo Hub',
    tripDistanceKm: 32,
    requiredRangeKm: 36.8,
    loadCategory: 'Light',
    loadMultiplier: 1.0,
    vehicleCategory: 'Delivery Scooter',
    selectedBatteryId: 'BS-221',
    estimatedUsableRangeKm: 57.7,
    surplusKm: 20.9,
    outcome: 'Completed',
    shortExplanation: 'Demo record: BS-221 met the 36.8 km requirement with 20.9 km margin.',
    fullExplanation:
      'Sample seeded swap record. The 32 km Light load trip needed 36.8 km including the 15% safety reserve. BS-221 provided an estimated usable range of 57.7 km with no active fault and met demo health (70%) and charge (20%) settings.',
    thresholds: { minHealthPercent: 70, minChargePercent: 20 },
    checks: [
      { label: 'Status Available', passed: true, detail: 'Pack was Available' },
      { label: 'No active fault flag', passed: true, detail: 'No fault flag recorded' },
      { label: 'Minimum health (70%)', passed: true, detail: 'State of health: 98%' },
      { label: 'Minimum charge (20%)', passed: true, detail: 'State of charge: 62%' },
      { label: 'Required range (36.8 km)', passed: true, detail: 'Estimated usable range: 57.7 km' },
    ],
    rejectedSummary: [
      {
        batteryId: 'BS-114',
        status: 'Available',
        estimatedUsableRangeKm: 74.5,
        reason: 'Fault flag is active',
      },
      {
        batteryId: 'BS-420',
        status: 'Charging',
        estimatedUsableRangeKm: 46.0,
        reason: 'Currently charging',
      },
    ],
    decisionTimeMs: 0.4,
  },
  {
    id: 'SWP-DEMO-1001',
    timestamp: '2026-12-30T07:40:00.000Z',
    driverId: 'DRV-509',
    stationId: 'KOL-01',
    stationName: 'Park Street Demo Hub',
    tripDistanceKm: 80,
    requiredRangeKm: 92.0,
    loadCategory: 'Heavy',
    loadMultiplier: 1.25,
    vehicleCategory: 'Cargo E-Loader',
    selectedBatteryId: null,
    estimatedUsableRangeKm: null,
    surplusKm: null,
    outcome: 'No Safe Match (Nearby Suggested)',
    shortExplanation: 'Demo record: No pack at KOL-01 covered 92.0 km. Suggested BS-502 at KOL-02.',
    fullExplanation:
      'Sample seeded no-match record. The 80 km Heavy load trip needed 92.0 km including the 15% safety reserve. No battery at KOL-01 could safely cover the trip. BS-502 at KOL-02 (7 km demo distance) was suggested with 96.9 km estimated usable range.',
    thresholds: { minHealthPercent: 70, minChargePercent: 20 },
    checks: [
      { label: 'Local eligible batteries', passed: false, detail: '0 of 5 packs at KOL-01 met all rules' },
      { label: 'Nearby station search', passed: true, detail: 'BS-502 at KOL-02 (7 km demo distance)' },
    ],
    rejectedSummary: [
      {
        batteryId: 'BS-104',
        status: 'Available',
        estimatedUsableRangeKm: 53.4,
        reason: 'Estimated range is below the trip requirement',
      },
      {
        batteryId: 'BS-309',
        status: 'Available',
        estimatedUsableRangeKm: 57.6,
        reason: 'Estimated range is below the trip requirement',
      },
      {
        batteryId: 'BS-114',
        status: 'Available',
        estimatedUsableRangeKm: 59.6,
        reason: 'Fault flag is active',
      },
    ],
    alternativeNote: 'BS-502 at Salt Lake Demo Bay (KOL-02) · 96.9 km est. range · 7 km demo distance',
    decisionTimeMs: 0.6,
  },
];

export function createSeedState(): AppStateData {
  return {
    stations: SEED_STATIONS.map((s) => ({ ...s, distancesKm: { ...s.distancesKm } })),
    batteries: SEED_BATTERIES.map((b) => ({ ...b })),
    settings: { ...DEFAULT_SETTINGS },
    history: SEED_HISTORY.map((h) => ({
      ...h,
      thresholds: { ...h.thresholds },
      checks: h.checks.map((c) => ({ ...c })),
      rejectedSummary: h.rejectedSummary.map((r) => ({ ...r })),
    })),
    activeStationId: 'KOL-01',
  };
}
