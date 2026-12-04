import type { TripCost, TripInput } from './types';

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function calculateTripCost(input: TripInput): TripCost {
  const factor = input.roundTrip ? 2 : 1;
  const totalDistanceKm = input.distanceKm * factor;
  const tolls = input.tolls * factor;
  const liters = totalDistanceKm / input.consumptionKmPerL;
  const fuelCost = liters * input.fuelPricePerL;
  const total = fuelCost + tolls + input.extraCosts;

  return {
    totalDistanceKm,
    fuelLiters: round2(liters),
    fuelCost: round2(fuelCost),
    tolls: round2(tolls),
    extraCosts: round2(input.extraCosts),
    total: round2(total),
    perPerson: round2(total / input.passengers),
    perKm: round2(total / totalDistanceKm),
  };
}

export function isUsableCost(cost: TripCost): boolean {
  return Object.values(cost).every(Number.isFinite);
}
