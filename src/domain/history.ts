import type { TripCost, TripInput } from './types';

export const HISTORY_KEY = 'rotacerta:history:v1';
export const HISTORY_LIMIT = 5;

export interface HistoryEntry {
  id: string;
  createdAt: string;
  input: TripInput;
  result: TripCost;
}

const INPUT_NUMBERS = [
  'distanceKm',
  'consumptionKmPerL',
  'fuelPricePerL',
  'tolls',
  'extraCosts',
  'passengers',
];
const RESULT_NUMBERS = [
  'totalDistanceKm',
  'fuelLiters',
  'fuelCost',
  'tolls',
  'extraCosts',
  'total',
  'perPerson',
  'perKm',
];

type Obj = Record<string, unknown>;

const isObject = (v: unknown): v is Obj => typeof v === 'object' && v !== null;

const hasFiniteNumbers = (o: Obj, keys: string[]): boolean =>
  keys.every((k) => typeof o[k] === 'number' && Number.isFinite(o[k]));

function isEntry(v: unknown): v is HistoryEntry {
  if (!isObject(v) || typeof v.id !== 'string' || typeof v.createdAt !== 'string') return false;
  const { input, result } = v;
  if (!isObject(input) || !isObject(result)) return false;
  return (
    typeof input.roundTrip === 'boolean' &&
    hasFiniteNumbers(input, INPUT_NUMBERS) &&
    hasFiniteNumbers(result, RESULT_NUMBERS)
  );
}

function getStorage(storage?: Storage): Storage | undefined {
  try {
    return storage ?? window.localStorage;
  } catch {
    return undefined;
  }
}

export function loadHistory(storage?: Storage): HistoryEntry[] {
  try {
    const raw = getStorage(storage)?.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isEntry).slice(0, HISTORY_LIMIT) : [];
  } catch {
    return [];
  }
}

export function addToHistory(entry: HistoryEntry, storage?: Storage): HistoryEntry[] {
  const next = [entry, ...loadHistory(storage)].slice(0, HISTORY_LIMIT);
  try {
    getStorage(storage)?.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Sem persistência (cota cheia ou modo privado): o histórico segue só em memória.
  }
  return next;
}

export function clearHistory(storage?: Storage): void {
  try {
    getStorage(storage)?.removeItem(HISTORY_KEY);
  } catch {
    // Nada a limpar se o armazenamento está indisponível.
  }
}

let fallbackCounter = 0;

function newId(): string {
  const c = globalThis.crypto as Crypto | undefined;
  if (typeof c?.randomUUID === 'function') return c.randomUUID();
  fallbackCounter += 1;
  return `${String(Date.now())}-${String(fallbackCounter)}`;
}

export function createHistoryEntry(
  input: TripInput,
  result: TripCost,
  now: Date = new Date(),
): HistoryEntry {
  return { id: newId(), createdAt: now.toISOString(), input, result };
}
