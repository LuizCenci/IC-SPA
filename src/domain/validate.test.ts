import { validateTripInput } from './validate';
import type { TripRawInput } from './types';

const raw: TripRawInput = {
  distanceKm: '500',
  consumptionKmPerL: '12,5',
  fuelPricePerL: '6,00',
  roundTrip: false,
  tolls: '30',
  extraCosts: '',
  passengers: '2',
};

describe('validateTripInput', () => {
  it('aceita entrada válida e converte vírgula', () => {
    expect(validateTripInput(raw)).toEqual({
      ok: true,
      value: {
        distanceKm: 500,
        consumptionKmPerL: 12.5,
        fuelPricePerL: 6,
        roundTrip: false,
        tolls: 30,
        extraCosts: 0,
        passengers: 2,
      },
    });
  });

  it('trata pedágio e extras vazios como zero', () => {
    const result = validateTripInput({ ...raw, tolls: '', extraCosts: '' });
    expect(result).toMatchObject({ ok: true, value: { tolls: 0, extraCosts: 0 } });
  });

  it('preserva roundTrip', () => {
    const result = validateTripInput({ ...raw, roundTrip: true });
    expect(result).toMatchObject({ ok: true, value: { roundTrip: true } });
  });

  it.each([
    ['distanceKm', '', 'Informe a distância.'],
    ['distanceKm', '0', 'A distância deve ser maior que 0 e no máximo 20.000 km.'],
    ['distanceKm', '20001', 'A distância deve ser maior que 0 e no máximo 20.000 km.'],
    ['distanceKm', '1e9', 'Valor inválido.'],
    ['distanceKm', 'abc', 'Valor inválido.'],
    ['consumptionKmPerL', '', 'Informe o consumo.'],
    ['consumptionKmPerL', '0', 'O consumo deve ser maior que 0 e no máximo 100 km/L.'],
    ['fuelPricePerL', '', 'Informe o preço do combustível.'],
    ['fuelPricePerL', '51', 'O preço deve ser maior que 0 e no máximo R$ 50,00.'],
    ['tolls', '-1', 'O valor não pode ser negativo.'],
    ['tolls', 'x', 'Valor inválido.'],
    ['extraCosts', '-5', 'O valor não pode ser negativo.'],
    ['passengers', '', 'Informe o número de passageiros.'],
    ['passengers', '0', 'Informe de 1 a 50 passageiros (número inteiro).'],
    ['passengers', '2,5', 'Informe de 1 a 50 passageiros (número inteiro).'],
    ['passengers', '51', 'Informe de 1 a 50 passageiros (número inteiro).'],
  ])('rejeita %s = "%s"', (field, value, message) => {
    const result = validateTripInput({ ...raw, [field]: value });
    expect(result).toEqual({ ok: false, errors: { [field]: message } });
  });

  it('reporta vários campos inválidos ao mesmo tempo', () => {
    const result = validateTripInput({ ...raw, distanceKm: '', passengers: '0', tolls: '-1' });
    expect(result).toEqual({
      ok: false,
      errors: {
        distanceKm: 'Informe a distância.',
        passengers: 'Informe de 1 a 50 passageiros (número inteiro).',
        tolls: 'O valor não pode ser negativo.',
      },
    });
  });

  it.each(['tolls', 'extraCosts', 'distanceKm'])('rejeita número infinito em %s', (field) => {
    const result = validateTripInput({ ...raw, [field]: '9'.repeat(400) });
    expect(result).toEqual({ ok: false, errors: { [field]: 'Valor inválido.' } });
  });

  it('normaliza -0 para 0 em pedágio e extras', () => {
    const result = validateTripInput({ ...raw, tolls: '-0', extraCosts: '-0,00' });
    expect(result).toMatchObject({ ok: true, value: { tolls: 0, extraCosts: 0 } });
    if (result.ok) {
      expect(Object.is(result.value.tolls, 0)).toBe(true);
      expect(Object.is(result.value.extraCosts, 0)).toBe(true);
    }
  });

  it('trata entrada só com espaços como vazia', () => {
    expect(validateTripInput({ ...raw, tolls: '   ' })).toMatchObject({ ok: true });
    expect(validateTripInput({ ...raw, distanceKm: '   ' })).toEqual({
      ok: false,
      errors: { distanceKm: 'Informe a distância.' },
    });
  });

  it('aceita passageiros "2.0" como 2', () => {
    const result = validateTripInput({ ...raw, passengers: '2.0' });
    expect(result).toMatchObject({ ok: true, value: { passengers: 2 } });
  });
});
