import { calculateTripCost } from './calculate';
import type { TripInput } from './types';

const base: TripInput = {
  distanceKm: 500,
  consumptionKmPerL: 12.5,
  fuelPricePerL: 6,
  roundTrip: false,
  tolls: 30,
  extraCosts: 0,
  passengers: 2,
};

describe('calculateTripCost', () => {
  it('calcula viagem só de ida', () => {
    expect(calculateTripCost(base)).toEqual({
      totalDistanceKm: 500,
      fuelLiters: 40,
      fuelCost: 240,
      tolls: 30,
      extraCosts: 0,
      total: 270,
      perPerson: 135,
      perKm: 0.54,
    });
  });

  it('ida e volta dobra distância e pedágios, mas não extras', () => {
    expect(calculateTripCost({ ...base, roundTrip: true, extraCosts: 100 })).toEqual({
      totalDistanceKm: 1000,
      fuelLiters: 80,
      fuelCost: 480,
      tolls: 60,
      extraCosts: 100,
      total: 640,
      perPerson: 320,
      perKm: 0.64,
    });
  });

  it('arredonda apenas o resultado final', () => {
    const r = calculateTripCost({
      ...base,
      distanceKm: 100,
      consumptionKmPerL: 3,
      fuelPricePerL: 5.99,
      tolls: 0,
      passengers: 3,
    });
    expect(r.fuelLiters).toBeCloseTo(33.33, 2);
    expect(r.fuelCost).toBeCloseTo(199.67, 2);
    expect(r.perPerson).toBeCloseTo(66.56, 2);
  });
});
