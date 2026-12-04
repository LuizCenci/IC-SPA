import { memoryStorage } from '../test/memoryStorage';
import {
  HISTORY_KEY,
  HISTORY_LIMIT,
  addToHistory,
  clearHistory,
  createHistoryEntry,
  loadHistory,
  type HistoryEntry,
} from './history';
import { calculateTripCost } from './calculate';
import type { TripInput } from './types';

const input: TripInput = {
  distanceKm: 500,
  consumptionKmPerL: 12.5,
  fuelPricePerL: 6,
  roundTrip: false,
  tolls: 30,
  extraCosts: 0,
  passengers: 2,
};

function makeEntry(id: string): HistoryEntry {
  return { id, createdAt: '2026-12-04T10:00:00.000Z', input, result: calculateTripCost(input) };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('history', () => {
  it('retorna vazio quando não há nada salvo', () => {
    expect(loadHistory(memoryStorage())).toEqual([]);
  });

  it('salva com a mais recente primeiro e limita a 5', () => {
    const s = memoryStorage();
    for (let i = 1; i <= HISTORY_LIMIT + 1; i += 1) addToHistory(makeEntry(`e${String(i)}`), s);
    const list = loadHistory(s);
    expect(list).toHaveLength(HISTORY_LIMIT);
    expect(list[0]?.id).toBe('e6');
  });

  it('retorna vazio com JSON corrompido', () => {
    const s = memoryStorage();
    s.setItem(HISTORY_KEY, '{oops');
    expect(loadHistory(s)).toEqual([]);
  });

  it('retorna vazio quando o valor salvo não é uma lista', () => {
    const s = memoryStorage();
    s.setItem(HISTORY_KEY, '{"a":1}');
    expect(loadHistory(s)).toEqual([]);
  });

  it('descarta entradas com formato inválido e mantém as válidas', () => {
    const s = memoryStorage();
    const bad = [
      null,
      42,
      'x',
      { id: 1, createdAt: 'a', input, result: makeEntry('z').result },
      {
        id: 'a',
        createdAt: 'a',
        input: { ...input, distanceKm: '5' },
        result: makeEntry('z').result,
      },
      {
        id: 'a',
        createdAt: 'a',
        input: { ...input, roundTrip: 'sim' },
        result: makeEntry('z').result,
      },
      { id: 'a', createdAt: 'a', input: null, result: makeEntry('z').result },
      { id: 'a', createdAt: 'a', input, result: { ...makeEntry('z').result, total: null } },
      { id: 'a', createdAt: 'a', input, result: { ...makeEntry('z').result, total: 'x' } },
      { id: 'a', createdAt: 'a', input, result: null },
      { id: 'a', createdAt: 'a', input },
    ];
    s.setItem(HISTORY_KEY, JSON.stringify([...bad, makeEntry('ok')]));
    expect(loadHistory(s)).toEqual([makeEntry('ok')]);
  });

  it('não lança quando setItem falha (cota/modo privado)', () => {
    const s = memoryStorage();
    s.setItem = () => {
      throw new DOMException('QuotaExceededError');
    };
    expect(() => addToHistory(makeEntry('a'), s)).not.toThrow();
  });

  it('clearHistory remove a chave', () => {
    const s = memoryStorage();
    addToHistory(makeEntry('a'), s);
    clearHistory(s);
    expect(s.getItem(HISTORY_KEY)).toBeNull();
  });

  it('usa localStorage por padrão', () => {
    localStorage.clear();
    addToHistory(makeEntry('a'));
    expect(loadHistory()).toHaveLength(1);
    clearHistory();
    expect(loadHistory()).toEqual([]);
  });

  it('não lança quando o storage padrão lança ao ser acessado', () => {
    vi.stubGlobal('localStorage', undefined);
    expect(loadHistory()).toEqual([]);
    expect(() => addToHistory(makeEntry('a'))).not.toThrow();
    expect(() => {
      clearHistory();
    }).not.toThrow();
  });

  it('createHistoryEntry usa crypto.randomUUID quando disponível', () => {
    vi.stubGlobal('crypto', { randomUUID: () => 'uuid-fixo' });
    const e = createHistoryEntry(input, calculateTripCost(input), new Date('2026-12-04T10:00:00Z'));
    expect(e.id).toBe('uuid-fixo');
    expect(e.createdAt).toBe('2026-12-04T10:00:00.000Z');
    expect(e.input).toEqual(input);
  });

  it('createHistoryEntry usa id alternativo sem crypto.randomUUID', () => {
    vi.stubGlobal('crypto', {});
    const a = createHistoryEntry(input, calculateTripCost(input));
    const b = createHistoryEntry(input, calculateTripCost(input));
    expect(a.id).toMatch(/^\d+-0\.\d+$|^\d+-\d/);
    expect(a.id).not.toBe(b.id);
  });
});
