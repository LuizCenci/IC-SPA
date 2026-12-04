import { getConsumption, listVehicles } from './vehicles';

describe('vehicles', () => {
  it('retorna consumo do SUV a diesel', () => {
    expect(getConsumption('suv', 'diesel')).toBe(11);
  });

  it('retorna undefined quando o veículo não usa o combustível', () => {
    expect(getConsumption('popular', 'diesel')).toBeUndefined();
  });

  it('retorna undefined para veículo inexistente', () => {
    expect(getConsumption('nave', 'gasolina')).toBeUndefined();
  });

  it('ids de veículo são únicos', () => {
    const ids = listVehicles().map((v) => v.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toHaveLength(5);
  });
});
