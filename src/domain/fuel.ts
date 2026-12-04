import rawData from '../data/fuel-prices.json';
import type { FuelType } from './types';

export interface StateInfo {
  uf: string;
  name: string;
}

interface FuelPriceEntry extends StateInfo, Record<FuelType, number> {}

interface FuelPricesData {
  updatedAt: string;
  note: string;
  prices: FuelPriceEntry[];
}

const data: FuelPricesData = rawData;

export const FUEL_PRICES_UPDATED_AT: string = data.updatedAt;

export function listStates(): StateInfo[] {
  return data.prices
    .map(({ uf, name }) => ({ uf, name }))
    .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
}

export function getFuelPrice(uf: string, fuel: FuelType): number | undefined {
  return data.prices.find((entry) => entry.uf === uf)?.[fuel];
}
