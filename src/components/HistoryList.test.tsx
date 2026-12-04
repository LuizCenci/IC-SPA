import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HistoryList } from './HistoryList';
import { calculateTripCost } from '../domain/calculate';
import type { HistoryEntry } from '../domain/history';

const input = {
  distanceKm: 500,
  consumptionKmPerL: 12.5,
  fuelPricePerL: 6,
  roundTrip: false,
  tolls: 30,
  extraCosts: 0,
  passengers: 2,
};
const entry: HistoryEntry = {
  id: 'a',
  createdAt: '2026-12-04T10:00:00.000Z',
  input,
  result: calculateTripCost(input),
};

describe('HistoryList', () => {
  it('não renderiza nada sem entradas', () => {
    const { container } = render(<HistoryList entries={[]} onSelect={vi.fn()} onClear={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('lista as simulações com distância e total e chama onSelect', async () => {
    const onSelect = vi.fn();
    render(<HistoryList entries={[entry]} onSelect={onSelect} onClear={vi.fn()} />);
    expect(screen.getByRole('region', { name: 'Últimas simulações' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    await userEvent.click(screen.getByRole('button', { name: /^500 km · R[$]\s270,00$/ }));
    expect(onSelect).toHaveBeenCalledWith(entry);
  });

  it('chama onClear ao limpar o histórico', async () => {
    const onClear = vi.fn();
    render(<HistoryList entries={[entry]} onSelect={vi.fn()} onClear={onClear} />);
    await userEvent.click(screen.getByRole('button', { name: 'Limpar histórico' }));
    expect(onClear).toHaveBeenCalledOnce();
  });
});
