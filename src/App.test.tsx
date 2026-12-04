import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import * as calculate from './domain/calculate';

const user = userEvent.setup();
const REGION = { name: 'Resultado da simulação' };
const ALERT_TEXT = 'Não foi possível calcular com esses valores. Revise os dados informados.';

async function replaceText(label: string, text: string): Promise<void> {
  const field = screen.getByLabelText(label);
  await user.clear(field);
  await user.type(field, text);
}

async function fillAndCalculate(): Promise<void> {
  await replaceText('Distância (km)', '500');
  await replaceText('Consumo (km/L)', '12,5');
  await replaceText('Preço do combustível (R$/L)', '6');
  await replaceText('Pedágios (R$)', '30');
  await replaceText('Passageiros', '2');
  await user.click(screen.getByRole('button', { name: 'Calcular custo' }));
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('App', () => {
  it('exibe o nome do produto como título principal', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'RotaCerta' })).toBeInTheDocument();
  });

  it('não exibe resultado antes de calcular', () => {
    render(<App />);
    expect(screen.queryByRole('region', REGION)).not.toBeInTheDocument();
  });

  it('exibe o resultado e move o foco para ele ao calcular', async () => {
    render(<App />);
    await fillAndCalculate();
    const region = screen.getByRole('region', REGION);
    expect(region).toHaveTextContent('R$ 270,00');
    expect(region).toHaveFocus();
  });

  it('atualiza o resultado em um novo cálculo', async () => {
    render(<App />);
    await fillAndCalculate();
    await replaceText('Pedágios (R$)', '0');
    await user.click(screen.getByRole('button', { name: 'Calcular custo' }));
    expect(screen.getByRole('region', REGION)).toHaveTextContent('R$ 240,00');
  });

  it('mostra alerta e nenhum resultado quando o cálculo não é utilizável', async () => {
    vi.spyOn(calculate, 'calculateTripCost').mockReturnValue({
      totalDistanceKm: 500,
      fuelLiters: Infinity,
      fuelCost: Infinity,
      tolls: 0,
      extraCosts: 0,
      total: Infinity,
      perPerson: Infinity,
      perKm: Infinity,
    });
    render(<App />);
    await fillAndCalculate();
    expect(screen.getByRole('alert')).toHaveTextContent(ALERT_TEXT);
    expect(screen.queryByRole('region', REGION)).not.toBeInTheDocument();
  });

  it('limpa o alerta e o resultado anterior em novo cálculo', async () => {
    render(<App />);
    await fillAndCalculate();
    vi.spyOn(calculate, 'calculateTripCost').mockReturnValueOnce({
      totalDistanceKm: 500,
      fuelLiters: NaN,
      fuelCost: NaN,
      tolls: 0,
      extraCosts: 0,
      total: NaN,
      perPerson: NaN,
      perKm: NaN,
    });
    await user.click(screen.getByRole('button', { name: 'Calcular custo' }));
    expect(screen.getByRole('alert')).toHaveTextContent(ALERT_TEXT);
    expect(screen.queryByRole('region', REGION)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Calcular custo' }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByRole('region', REGION)).toBeInTheDocument();
  });
});
