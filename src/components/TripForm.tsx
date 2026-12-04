import type { SyntheticEvent } from 'react';
import { FUEL_PRICES_UPDATED_AT, listStates } from '../domain/fuel';
import { getConsumption, listVehicles } from '../domain/vehicles';
import type { FuelType, TripInput, TripRawInput } from '../domain/types';
import { FormField } from './FormField';
import { TextField } from './TextField';
import { FUELS, useTripForm } from './useTripForm';
import './TripForm.css';

export { FormField } from './FormField';

export interface TripFormProps {
  onCalculate: (input: TripInput) => void;
  initialValue?: TripRawInput;
}

const FUEL_LABELS: Record<FuelType, string> = {
  gasolina: 'Gasolina',
  etanol: 'Etanol',
  diesel: 'Diesel',
};

const COMMA_PLACEHOLDER = 'ex.: 12,5';

export function TripForm({ onCalculate, initialValue }: Readonly<TripFormProps>) {
  const { raw, selection, errors, setField, select, submit } = useTripForm(
    onCalculate,
    initialValue,
  );

  const handleSubmit = (event: SyntheticEvent): void => {
    event.preventDefault();
    submit();
  };

  return (
    <form className="trip-form" onSubmit={handleSubmit} noValidate>
      <TextField
        id="distanceKm"
        label="Distância (km)"
        value={raw.distanceKm}
        onChange={(v) => {
          setField('distanceKm', v);
        }}
        error={errors.distanceKm}
        hint="Use a vírgula como separador decimal (ex.: 12,5)."
        placeholder="ex.: 500"
      />

      <div className="form-field form-field--check">
        <input
          id="roundTrip"
          type="checkbox"
          checked={raw.roundTrip}
          onChange={(e) => {
            setField('roundTrip', e.target.checked);
          }}
        />
        <label htmlFor="roundTrip">Ida e volta</label>
      </div>

      <FormField id="vehicleId" label="Veículo">
        <select
          id="vehicleId"
          value={selection.vehicleId}
          onChange={(e) => {
            select({ vehicleId: e.target.value });
          }}
        >
          {listVehicles().map((v) => (
            <option key={v.id} value={v.id}>
              {v.label}
            </option>
          ))}
        </select>
      </FormField>

      <FormField id="fuel" label="Combustível">
        <select
          id="fuel"
          value={selection.fuel}
          onChange={(e) => {
            select({ fuel: e.target.value as FuelType });
          }}
        >
          {FUELS.map((f) => (
            <option
              key={f}
              value={f}
              disabled={getConsumption(selection.vehicleId, f) === undefined}
            >
              {FUEL_LABELS[f]}
            </option>
          ))}
        </select>
      </FormField>

      <TextField
        id="consumptionKmPerL"
        label="Consumo (km/L)"
        value={raw.consumptionKmPerL}
        onChange={(v) => {
          setField('consumptionKmPerL', v);
        }}
        error={errors.consumptionKmPerL}
        placeholder={COMMA_PLACEHOLDER}
      />

      <FormField
        id="uf"
        label="Estado"
        hint={`Preços ilustrativos, atualizados em ${FUEL_PRICES_UPDATED_AT}.`}
      >
        <select
          id="uf"
          value={selection.uf}
          aria-describedby="uf-hint"
          onChange={(e) => {
            select({ uf: e.target.value });
          }}
        >
          {listStates().map((s) => (
            <option key={s.uf} value={s.uf}>
              {s.name}
            </option>
          ))}
        </select>
      </FormField>

      <TextField
        id="fuelPricePerL"
        label="Preço do combustível (R$/L)"
        value={raw.fuelPricePerL}
        onChange={(v) => {
          setField('fuelPricePerL', v);
        }}
        error={errors.fuelPricePerL}
        placeholder="ex.: 6,19"
      />

      <TextField
        id="tolls"
        label="Pedágios (R$)"
        value={raw.tolls}
        onChange={(v) => {
          setField('tolls', v);
        }}
        error={errors.tolls}
        placeholder="ex.: 30,00"
      />

      <TextField
        id="extraCosts"
        label="Outros custos (R$)"
        value={raw.extraCosts}
        onChange={(v) => {
          setField('extraCosts', v);
        }}
        error={errors.extraCosts}
        placeholder="ex.: 15,00"
      />

      <TextField
        id="passengers"
        label="Passageiros"
        value={raw.passengers}
        onChange={(v) => {
          setField('passengers', v);
        }}
        error={errors.passengers}
        placeholder="ex.: 2"
      />

      <button type="submit" className="trip-form__submit">
        Calcular custo
      </button>
    </form>
  );
}
