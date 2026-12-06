import { calculateTripCost, isUsableCost } from './calculate';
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
      total: 999,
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
    expect(r).toMatchObject({ fuelLiters: 33.33, fuelCost: 199.67, perPerson: 66.56 });
  });

  it('deriva perKm do total sem arredondar', () => {
    const r = calculateTripCost({
      ...base,
      distanceKm: 2,
      consumptionKmPerL: 3,
      fuelPricePerL: 1,
      tolls: 0,
      passengers: 1,
    });
    expect(r).toMatchObject({ fuelCost: 0.67, total: 0.67, perPerson: 0.67, perKm: 0.33 });
  });

  it('com 1 passageiro o valor por pessoa é o total', () => {
    const r = calculateTripCost({ ...base, passengers: 1 });
    expect(r.perPerson).toBe(r.total);
  });

  it('mantém resultado finito com consumo mínimo e distância máxima', () => {
    const r = calculateTripCost({
      ...base,
      distanceKm: 20000,
      consumptionKmPerL: 0.0000001,
      fuelPricePerL: 50,
      roundTrip: true,
    });
    expect(Number.isFinite(r.total)).toBe(true);
  });
});

describe('isUsableCost', () => {
  const ok = calculateTripCost(base);

  it('aceita resultado finito', () => {
    expect(isUsableCost(ok)).toBe(true);
  });

  it.each(['total', 'fuelLiters', 'fuelCost', 'perPerson', 'perKm'] as const)(
    'rejeita %s não finito',
    (field) => {
      expect(isUsableCost({ ...ok, [field]: Infinity })).toBe(false);
      expect(isUsableCost({ ...ok, [field]: NaN })).toBe(false);
    },
  );
});
