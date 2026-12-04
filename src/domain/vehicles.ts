import rawVehicles from '../data/vehicles.json';
import type { FuelType } from './types';

export interface VehicleProfile {
  id: string;
  label: string;
  kmPerL: Partial<Record<FuelType, number>>;
}

const vehicles: VehicleProfile[] = rawVehicles;

export function listVehicles(): VehicleProfile[] {
  return vehicles;
}

export function getConsumption(vehicleId: string, fuel: FuelType): number | undefined {
  return vehicles.find((v) => v.id === vehicleId)?.kmPerL[fuel];
}
