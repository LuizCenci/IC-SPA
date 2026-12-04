import { useState } from 'react';
import { ResultCard } from './components/ResultCard';
import { TripForm } from './components/TripForm';
import { calculateTripCost, isUsableCost } from './domain/calculate';
import type { TripCost, TripInput } from './domain/types';
import './App.css';

interface Calculation {
  input: TripInput;
  cost: TripCost;
}

const CALC_ERROR = 'Não foi possível calcular com esses valores. Revise os dados informados.';

function App() {
  const [result, setResult] = useState<Calculation | null>(null);
  const [failed, setFailed] = useState(false);

  const handleCalculate = (input: TripInput): void => {
    const cost = calculateTripCost(input);
    const usable = isUsableCost(cost);
    setResult(usable ? { input, cost } : null);
    setFailed(!usable);
  };

  return (
    <main>
      <h1>RotaCerta</h1>
      <p>Calcule quanto custa sua viagem de carro.</p>
      <TripForm onCalculate={handleCalculate} />
      {failed && (
        <p role="alert" className="result-card__error">
          {CALC_ERROR}
        </p>
      )}
      {result && <ResultCard result={result.cost} passengers={result.input.passengers} />}
    </main>
  );
}

export default App;
