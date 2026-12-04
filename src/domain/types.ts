export type FuelType = 'gasolina' | 'etanol' | 'diesel';

export interface TripInput {
  distanceKm: number;
  consumptionKmPerL: number;
  fuelPricePerL: number;
  roundTrip: boolean;
  tolls: number;
  extraCosts: number;
  passengers: number;
}

export interface TripCost {
  totalDistanceKm: number;
  fuelLiters: number;
  fuelCost: number;
  tolls: number;
  extraCosts: number;
  total: number;
  perPerson: number;
  perKm: number;
}

export type TripField = keyof TripInput;

export type TripRawInput = Record<Exclude<TripField, 'roundTrip'>, string> & {
  roundTrip: boolean;
};

export type ValidationResult =
  { ok: true; value: TripInput } | { ok: false; errors: Partial<Record<TripField, string>> };
