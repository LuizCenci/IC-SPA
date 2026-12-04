import { parseDecimal } from './parse';
import type { TripField, TripInput, TripRawInput, ValidationResult } from './types';

type NumericField = Exclude<TripField, 'roundTrip'>;
type Errors = Partial<Record<TripField, string>>;

interface FieldRule {
  required?: string;
  check: (n: number) => string | undefined;
}

const INVALID = 'Valor inválido.';
const NEGATIVE = 'O valor não pode ser negativo.';

const inRange = (n: number, max: number): boolean => n > 0 && n <= max;

const RULES: Record<NumericField, FieldRule> = {
  distanceKm: {
    required: 'Informe a distância.',
    check: (n) =>
      inRange(n, 20000) ? undefined : 'A distância deve ser maior que 0 e no máximo 20.000 km.',
  },
  consumptionKmPerL: {
    required: 'Informe o consumo.',
    check: (n) =>
      inRange(n, 100) ? undefined : 'O consumo deve ser maior que 0 e no máximo 100 km/L.',
  },
  fuelPricePerL: {
    required: 'Informe o preço do combustível.',
    check: (n) =>
      inRange(n, 50) ? undefined : 'O preço deve ser maior que 0 e no máximo R$ 50,00.',
  },
  tolls: { check: (n) => (n < 0 ? NEGATIVE : undefined) },
  extraCosts: { check: (n) => (n < 0 ? NEGATIVE : undefined) },
  passengers: {
    required: 'Informe o número de passageiros.',
    check: (n) =>
      Number.isInteger(n) && inRange(n, 50)
        ? undefined
        : 'Informe de 1 a 50 passageiros (número inteiro).',
  },
};

const FIELDS = Object.keys(RULES) as NumericField[];

function validateField(text: string, rule: FieldRule): { value: number; error?: string } {
  if (text.trim() === '') {
    return rule.required ? { value: 0, error: rule.required } : { value: 0 };
  }
  const value = parseDecimal(text);
  if (!Number.isFinite(value)) {
    return { value, error: INVALID };
  }
  // `|| 0` normaliza -0 para 0
  return { value: value || 0, error: rule.check(value) };
}

export function validateTripInput(raw: TripRawInput): ValidationResult {
  const errors: Errors = {};
  const values = {} as Record<NumericField, number>;

  for (const field of FIELDS) {
    const { value, error } = validateField(raw[field], RULES[field]);
    values[field] = value;
    if (error) {
      errors[field] = error;
    }
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }
  const input: TripInput = { ...values, roundTrip: raw.roundTrip };
  return { ok: true, value: input };
}
