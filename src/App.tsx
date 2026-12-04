import { useState } from 'react';
import { AdSlot } from './components/AdSlot';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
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
    <div className="app">
      <Header />
      <div className="app__top">
        <AdSlot position="top" />
      </div>
      <main className="app__main">
        <div className="app__form">
          <TripForm key={formKey} onCalculate={handleCalculate} initialValue={initialValue} />
        </div>
        <div className="app__results">
          {failed && (
            <p role="alert" className="app__error">
              {CALC_ERROR}
            </p>
          )}
          {result && <ResultCard result={result.cost} passengers={result.input.passengers} />}
          {history.length > 0 && <AdSlot position="inline" />}
          <HistoryList entries={history} onSelect={handleSelect} onClear={handleClear} />
        </div>
        <div className="app__side">
          <AdSlot position="sidebar" />
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default App;
