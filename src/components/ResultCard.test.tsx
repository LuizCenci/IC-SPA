import { render, screen } from '@testing-library/react';
import type { TripCost } from '../domain/types';
import { ResultCard } from './ResultCard';

const cost: TripCost = {
  totalDistanceKm: 500,
  fuelLiters: 40,
  fuelCost: 240,
  tolls: 30,
  extraCosts: 0,
  total: 270,
  perPerson: 135,
  perKm: 0.54,
};

describe('ResultCard', () => {
  it('exibe os valores formatados', () => {
    render(<ResultCard result={cost} passengers={2} />);
    expect(screen.getByText('Custo total').nextElementSibling).toHaveTextContent('R$ 270,00');
    expect(screen.getByText('Por pessoa').nextElementSibling).toHaveTextContent('R$ 135,00');
    expect(screen.getByText('Combustível').nextElementSibling).toHaveTextContent('R$ 240,00');
    expect(screen.getByText('Litros').nextElementSibling).toHaveTextContent('40,00 L');
    expect(screen.getByText('Pedágios').nextElementSibling).toHaveTextContent('R$ 30,00');
    expect(screen.getByText('Outros custos').nextElementSibling).toHaveTextContent('R$ 0,00');
    expect(screen.getByText('Custo por km').nextElementSibling).toHaveTextContent('R$ 0,54');
    expect(screen.getByText('Distância total').nextElementSibling).toHaveTextContent('500 km');
  });

  it('é uma região nomeada', () => {
    render(<ResultCard result={cost} passengers={2} />);
    expect(screen.getByRole('region', { name: 'Resultado da simulação' })).toBeInTheDocument();
  });

  it('oculta "Por pessoa" com 1 passageiro', () => {
    render(<ResultCard result={cost} passengers={1} />);
    expect(screen.queryByText('Por pessoa')).not.toBeInTheDocument();
  });

  it('recebe o foco ao ser exibido', () => {
    render(<ResultCard result={cost} passengers={2} />);
    expect(screen.getByRole('region', { name: 'Resultado da simulação' })).toHaveFocus();
  });
});
