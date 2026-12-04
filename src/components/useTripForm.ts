import { useState } from 'react';
import { getFuelPrice } from '../domain/fuel';
import { getConsumption, listVehicles } from '../domain/vehicles';
import { validateTripInput } from '../domain/validate';
import type { FuelType, TripField, TripInput, TripRawInput } from '../domain/types';

export const FUELS: FuelType[] = ['gasolina', 'etanol', 'diesel'];

type Errors = Partial<Record<TripField, string>>;

const toText = (n: number | undefined, digits?: number): string => {
  if (n === undefined) return '';
  return (digits === undefined ? String(n) : n.toFixed(digits)).replace('.', ',');
};

function resolveFuel(vehicleId: string, fuel: FuelType): FuelType {
  if (getConsumption(vehicleId, fuel) !== undefined) return fuel;
  return FUELS.find((f) => getConsumption(vehicleId, f) !== undefined) ?? fuel;
}

function profileValues(vehicleId: string, fuel: FuelType, uf: string) {
  return {
    consumptionKmPerL: toText(getConsumption(vehicleId, fuel)),
    fuelPricePerL: toText(getFuelPrice(uf, fuel), 2),
  };
}

interface Selection {
  vehicleId: string;
  fuel: FuelType;
  uf: string;
}

const DEFAULT_SELECTION: Selection = {
  vehicleId: listVehicles()[0]?.id ?? 'popular',
  fuel: 'gasolina',
  uf: 'SP',
};

function initialRaw(initialValue?: TripRawInput): TripRawInput {
  return (
    initialValue ?? {
      distanceKm: '',
      roundTrip: false,
      tolls: '',
      extraCosts: '',
      passengers: '1',
      ...profileValues(DEFAULT_SELECTION.vehicleId, DEFAULT_SELECTION.fuel, DEFAULT_SELECTION.uf),
    }
  );
}

export function useTripForm(onCalculate: (input: TripInput) => void, initialValue?: TripRawInput) {
  const [raw, setRaw] = useState<TripRawInput>(() => initialRaw(initialValue));
  const [selection, setSelection] = useState<Selection>(DEFAULT_SELECTION);
  const [errors, setErrors] = useState<Errors>({});

  const setField = <K extends keyof TripRawInput>(field: K, value: TripRawInput[K]): void => {
    setRaw((prev) => ({ ...prev, [field]: value }));
  };

  // Alterar veículo, combustível ou estado preenche de novo consumo e preço.
  const select = (patch: Partial<Selection>): void => {
    const next = { ...selection, ...patch };
    next.fuel = resolveFuel(next.vehicleId, next.fuel);
    setSelection(next);
    setRaw((prev) => ({ ...prev, ...profileValues(next.vehicleId, next.fuel, next.uf) }));
  };

  const submit = (): void => {
    const result = validateTripInput(raw);
    if (result.ok) {
      setErrors({});
      onCalculate(result.value);
    } else {
      setErrors(result.errors);
    }
  };

  return { raw, selection, errors, setField, select, submit };
}
