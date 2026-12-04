import { useState } from 'react';
import { HistoryList } from './components/HistoryList';
import { ResultCard } from './components/ResultCard';
import { TripForm } from './components/TripForm';
import { calculateTripCost, isUsableCost } from './domain/calculate';
import {
  addToHistory,
  clearHistory,
  createHistoryEntry,
  loadHistory,
  type HistoryEntry,
} from './domain/history';
import type { TripCost, TripInput, TripRawInput } from './domain/types';
import './App.css';

interface Calculation {
  input: TripInput;
  cost: TripCost;
}

const toText = (n: number): string => String(n).replace('.', ',');

function toRawInput(input: TripInput): TripRawInput {
  return {
    distanceKm: toText(input.distanceKm),
    consumptionKmPerL: toText(input.consumptionKmPerL),
    fuelPricePerL: toText(input.fuelPricePerL),
    roundTrip: input.roundTrip,
    tolls: toText(input.tolls),
    extraCosts: toText(input.extraCosts),
    passengers: toText(input.passengers),
  };
}

const CALC_ERROR = 'Não foi possível calcular com esses valores. Revise os dados informados.';

function App() {
  const [result, setResult] = useState<Calculation | null>(null);
  const [failed, setFailed] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());
  const [formKey, setFormKey] = useState(0);
  const [initialValue, setInitialValue] = useState<TripRawInput | undefined>(undefined);

  const handleCalculate = (input: TripInput): void => {
    const cost = calculateTripCost(input);
    const usable = isUsableCost(cost);
    setResult(usable ? { input, cost } : null);
    setFailed(!usable);
    if (usable) setHistory(addToHistory(createHistoryEntry(input, cost)));
  };

  const handleSelect = (entry: HistoryEntry): void => {
    setInitialValue(toRawInput(entry.input));
    setFormKey((k) => k + 1);
    setResult({ input: entry.input, cost: entry.result });
    setFailed(false);
  };

  const handleClear = (): void => {
    clearHistory();
    setHistory([]);
  };

  return (
    <main>
      <h1>RotaCerta</h1>
      <p>Calcule quanto custa sua viagem de carro.</p>
      <TripForm key={formKey} onCalculate={handleCalculate} initialValue={initialValue} />
      {failed && (
        <p role="alert" className="result-card__error">
          {CALC_ERROR}
        </p>
      )}
      {result && <ResultCard result={result.cost} passengers={result.input.passengers} />}
      <HistoryList entries={history} onSelect={handleSelect} onClear={handleClear} />
    </main>
  );
}

export default App;
