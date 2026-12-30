import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SETTINGS, SEED_BATTERIES, SEED_STATIONS } from '../data/seedData';
import type { BatteryPack } from '../types/swapsure';
import {
  calculateEstimatedUsableRangeKm,
  calculateRequiredRangeKm,
  findBestBattery,
  formatKm,
  validateTripInput,
} from './matching';

test('calculates required range with 15% safety reserve', () => {
  assert.ok(Math.abs(calculateRequiredRangeKm(45) - 51.75) < 1e-6);
  assert.equal(formatKm(calculateRequiredRangeKm(45)), '51.8 km');
  assert.ok(Math.abs(calculateRequiredRangeKm(75) - 86.25) < 1e-6);
  assert.equal(formatKm(calculateRequiredRangeKm(75)), '86.3 km');
});

test('calculates load-adjusted estimated usable range for BS-104', () => {
  const heavy = calculateEstimatedUsableRangeKm(90, 78, 95, 'Heavy');
  assert.ok(Math.abs(heavy - 53.352) < 1e-6);

  const standard = calculateEstimatedUsableRangeKm(90, 78, 95, 'Standard');
  assert.ok(Math.abs(standard - 66.69 / 1.1) < 1e-6);

  const light = calculateEstimatedUsableRangeKm(90, 78, 95, 'Light');
  assert.ok(Math.abs(light - 66.69) < 1e-6);
});

test('preset 1: heavy 45 km trip at KOL-01 recommends BS-104 over BS-309 and rejects faulty/charging/low packs', () => {
  const result = findBestBattery(
    {
      driverId: 'DRV-204',
      stationId: 'KOL-01',
      tripDistanceKm: 45,
      loadCategory: 'Heavy',
      vehicleCategory: 'Cargo E-Loader',
    },
    SEED_BATTERIES,
    SEED_STATIONS,
    DEFAULT_SETTINGS
  );

  assert.equal(result.outcome, 'matched');
  assert.equal(result.recommended?.battery.id, 'BS-104');
  assert.ok(Math.abs((result.recommended?.estimatedUsableRangeKm ?? 0) - 53.352) < 0.05);

  const byId = new Map(result.localEvaluations.map((e) => [e.battery.id, e]));
  assert.equal(byId.get('BS-104')?.rank, 1);
  assert.equal(byId.get('BS-309')?.rank, 2);
  assert.equal(byId.get('BS-309')?.eligible, true);
  assert.equal(byId.get('BS-114')?.eligible, false);
  assert.equal(byId.get('BS-114')?.primaryReason, 'Fault flag is active');
  assert.equal(byId.get('BS-420')?.eligible, false);
  assert.equal(byId.get('BS-420')?.primaryReason, 'Currently charging');
  assert.equal(byId.get('BS-221')?.eligible, false);
  assert.equal(byId.get('BS-221')?.primaryReason, 'Estimated range is below the trip requirement');
});

test('preset 2: heavy 75 km trip at KOL-01 finds no local match and suggests BS-502 at KOL-02', () => {
  const result = findBestBattery(
    {
      driverId: 'DRV-318',
      stationId: 'KOL-01',
      tripDistanceKm: 75,
      loadCategory: 'Heavy',
      vehicleCategory: 'Cargo E-Loader',
    },
    SEED_BATTERIES,
    SEED_STATIONS,
    DEFAULT_SETTINGS
  );

  assert.equal(result.outcome, 'no-match-nearby');
  assert.equal(result.recommended, null);
  assert.equal(result.nearbyAlternatives.length, 1);
  assert.equal(result.nearbyAlternatives[0].evaluation.battery.id, 'BS-502');
  assert.equal(result.nearbyAlternatives[0].station.id, 'KOL-02');
  assert.equal(result.nearbyAlternatives[0].distanceKm, 7);
});

test('preset 3: standard 38 km trip at KOL-01 picks BS-221 (smallest positive surplus)', () => {
  const result = findBestBattery(
    {
      driverId: 'DRV-412',
      stationId: 'KOL-01',
      tripDistanceKm: 38,
      loadCategory: 'Standard',
      vehicleCategory: 'Delivery Scooter',
    },
    SEED_BATTERIES,
    SEED_STATIONS,
    DEFAULT_SETTINGS
  );

  assert.equal(result.outcome, 'matched');
  assert.equal(result.recommended?.battery.id, 'BS-221');
  const eligibleCount = result.localEvaluations.filter((e) => e.eligible).length;
  assert.equal(eligibleCount, 3);
});

test('tie-breaker prefers higher health, then fewer charge cycles', () => {
  const tiedPacks: BatteryPack[] = [
    {
      id: 'T-1',
      stationId: 'KOL-01',
      ratedRangeKm: 100,
      stateOfChargePercent: 80,
      stateOfHealthPercent: 90,
      chargeCycles: 300,
      status: 'Available',
      faultFlag: false,
    },
    {
      id: 'T-2',
      stationId: 'KOL-01',
      ratedRangeKm: 100,
      stateOfChargePercent: 80,
      stateOfHealthPercent: 90,
      chargeCycles: 120,
      status: 'Available',
      faultFlag: false,
    },
    {
      id: 'T-3',
      stationId: 'KOL-01',
      ratedRangeKm: 100,
      stateOfChargePercent: 75,
      stateOfHealthPercent: 96,
      chargeCycles: 500,
      status: 'Available',
      faultFlag: false,
    },
  ];

  // T-1 and T-2 have identical usable range (72.0 Light); T-2 wins due to fewer cycles
  const resultCycles = findBestBattery(
    {
      driverId: 'DRV-1',
      stationId: 'KOL-01',
      tripDistanceKm: 50,
      loadCategory: 'Light',
      vehicleCategory: 'Delivery Scooter',
    },
    [tiedPacks[0], tiedPacks[1]],
    SEED_STATIONS,
    DEFAULT_SETTINGS
  );
  assert.equal(resultCycles.recommended?.battery.id, 'T-2');

  // T-3 has exact same usable range as T-1 & T-2 (100 * 0.75 * 0.96 = 72.0) and highest health (96%)
  const resultHealth = findBestBattery(
    {
      driverId: 'DRV-1',
      stationId: 'KOL-01',
      tripDistanceKm: 50,
      loadCategory: 'Light',
      vehicleCategory: 'Delivery Scooter',
    },
    [tiedPacks[0], tiedPacks[1], tiedPacks[2]],
    SEED_STATIONS,
    DEFAULT_SETTINGS
  );
  assert.equal(resultHealth.recommended?.battery.id, 'T-3');
});

test('falls back to soonest suitable charging battery when no station has an available match', () => {
  const onlyCharging = SEED_BATTERIES.map((b) =>
    b.id === 'BS-420' ? b : { ...b, status: 'In Use' as const }
  );

  const result = findBestBattery(
    {
      driverId: 'DRV-204',
      stationId: 'KOL-01',
      tripDistanceKm: 55,
      loadCategory: 'Heavy',
      vehicleCategory: 'Cargo E-Loader',
    },
    onlyCharging,
    SEED_STATIONS,
    DEFAULT_SETTINGS
  );

  assert.equal(result.outcome, 'no-match-charging');
  assert.equal(result.chargingAlternative?.evaluation.battery.id, 'BS-420');
  assert.equal(result.chargingAlternative?.etaMinutes, 8);
});

test('returns uncovered outcome when trip exceeds even fully charged packs', () => {
  const result = findBestBattery(
    {
      driverId: 'DRV-204',
      stationId: 'KOL-01',
      tripDistanceKm: 200,
      loadCategory: 'Heavy',
      vehicleCategory: 'Cargo E-Loader',
    },
    SEED_BATTERIES,
    SEED_STATIONS,
    DEFAULT_SETTINGS
  );

  assert.equal(result.outcome, 'no-match-uncovered');
  assert.equal(result.recommended, null);
  assert.equal(result.nearbyAlternatives.length, 0);
  assert.equal(result.chargingAlternative, null);
});

test('respects configurable minimum health threshold', () => {
  const result = findBestBattery(
    {
      driverId: 'DRV-204',
      stationId: 'KOL-01',
      tripDistanceKm: 45,
      loadCategory: 'Heavy',
      vehicleCategory: 'Cargo E-Loader',
    },
    SEED_BATTERIES,
    SEED_STATIONS,
    { minHealthPercent: 85, minChargePercent: 20 }
  );

  const bs309 = result.localEvaluations.find((e) => e.battery.id === 'BS-309');
  assert.equal(bs309?.eligible, false);
  assert.equal(bs309?.primaryReason, 'Below minimum health setting');
});

test('validates missing driver ID and invalid trip distances', () => {
  const empty = validateTripInput('', '', 'KOL-01', SEED_STATIONS);
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.driverId);
  assert.ok(empty.errors.tripDistanceKm);

  const zero = validateTripInput('DRV-204', '0', 'KOL-01', SEED_STATIONS);
  assert.equal(zero.valid, false);
  assert.ok(zero.errors.tripDistanceKm);

  const ok = validateTripInput('DRV-204', '45', 'KOL-01', SEED_STATIONS);
  assert.equal(ok.valid, true);
});
