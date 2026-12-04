import { getFuelPrice, listStates } from './fuel';
import type { FuelType } from './types';

describe('fuel', () => {
  it('lista as 27 unidades federativas, ordenadas por nome', () => {
    const states = listStates();
    expect(states).toHaveLength(27);
    expect(states[0]).toEqual({ uf: 'AC', name: 'Acre' });
    const names = states.map((s) => s.name);
    expect([...names].sort((a, b) => a.localeCompare(b, 'pt-BR'))).toEqual(names);
    expect(names.indexOf('Amapá')).toBeLessThan(names.indexOf('Amazonas'));
  });

  it('todos os preços estão entre 3 e 10 reais', () => {
    const fuels: FuelType[] = ['gasolina', 'etanol', 'diesel'];
    for (const { uf } of listStates()) {
      for (const fuel of fuels) {
        const price = getFuelPrice(uf, fuel);
        expect(price).toBeGreaterThanOrEqual(3);
        expect(price).toBeLessThanOrEqual(10);
      }
    }
  });

  it('retorna o preço de SP gasolina', () => {
    expect(getFuelPrice('SP', 'gasolina')).toBeGreaterThan(0);
  });

  it('retorna undefined para UF inexistente', () => {
    expect(getFuelPrice('XX', 'gasolina')).toBeUndefined();
  });
});
