import { useEffect, useRef } from 'react';
import { formatBRL, formatNumber } from '../domain/format';
import type { TripCost } from '../domain/types';
import './ResultCard.css';

export interface ResultCardProps {
  result: TripCost;
  passengers: number;
}

export function ResultCard({ result, passengers }: Readonly<ResultCardProps>) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    ref.current?.focus();
  }, [result]);

  return (
    <section ref={ref} className="result-card" aria-labelledby="result-title" tabIndex={-1}>
      <h2 id="result-title">Resultado da simulação</h2>
      <dl className="result-card__list">
        <dt>Custo total</dt>
        <dd className="result-card__total">{formatBRL(result.total)}</dd>
        {passengers > 1 && (
          <>
            <dt>Por pessoa</dt>
            <dd>{formatBRL(result.perPerson)}</dd>
          </>
        )}
        <dt>Combustível</dt>
        <dd>{formatBRL(result.fuelCost)}</dd>
        <dt>Litros</dt>
        <dd>{formatNumber(result.fuelLiters)} L</dd>
        <dt>Pedágios</dt>
        <dd>{formatBRL(result.tolls)}</dd>
        <dt>Outros custos</dt>
        <dd>{formatBRL(result.extraCosts)}</dd>
        <dt>Custo por km</dt>
        <dd>{formatBRL(result.perKm)}</dd>
        <dt>Distância total</dt>
        <dd>{formatNumber(result.totalDistanceKm, 0)} km</dd>
      </dl>
    </section>
  );
}
