import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { getFuelPrice } from '../domain/fuel';
import { TripForm } from './TripForm';

const user = userEvent.setup();

async function replaceText(label: string, text: string): Promise<void> {
  const field = screen.getByLabelText(label);
  await user.clear(field);
  await user.type(field, text);
}

describe('TripForm', () => {
  it('envia os valores convertidos ao calcular', async () => {
    const onCalculate = vi.fn();
    render(<TripForm onCalculate={onCalculate} />);
    await user.type(screen.getByLabelText('Distância (km)'), '500');
    await replaceText('Consumo (km/L)', '12,5');
    await replaceText('Preço do combustível (R$/L)', '6');
    await user.type(screen.getByLabelText('Pedágios (R$)'), '30');
    await replaceText('Passageiros', '2');
    await user.click(screen.getByRole('button', { name: 'Calcular custo' }));
    expect(onCalculate).toHaveBeenCalledWith({
      distanceKm: 500,
      consumptionKmPerL: 12.5,
      fuelPricePerL: 6,
      roundTrip: false,
      tolls: 30,
      extraCosts: 0,
      passengers: 2,
    });
  });

  it('mostra erro no campo e não envia quando inválido', async () => {
    const onCalculate = vi.fn();
    render(<TripForm onCalculate={onCalculate} />);
    await user.click(screen.getByRole('button', { name: 'Calcular custo' }));
    expect(screen.getByText('Informe a distância.')).toBeVisible();
    const field = screen.getByLabelText('Distância (km)');
    expect(field).toHaveAttribute('aria-invalid', 'true');
    expect(field).toHaveAccessibleDescription(/Informe a distância./);
    expect(onCalculate).not.toHaveBeenCalled();
  });

  it('preenche o consumo ao escolher o veículo e o combustível', async () => {
    render(<TripForm onCalculate={vi.fn()} />);
    await user.selectOptions(screen.getByLabelText('Veículo'), 'suv');
    await user.selectOptions(screen.getByLabelText('Combustível'), 'diesel');
    expect(screen.getByLabelText('Consumo (km/L)')).toHaveValue('11');
  });

  it('preenche o preço ao escolher o estado e permite sobrescrever', async () => {
    const onCalculate = vi.fn();
    render(<TripForm onCalculate={onCalculate} />);
    await user.selectOptions(screen.getByLabelText('Estado'), 'SP');
    const price = getFuelPrice('SP', 'gasolina') ?? 0;
    expect(screen.getByLabelText('Preço do combustível (R$/L)')).toHaveValue(
      price.toFixed(2).replace('.', ','),
    );
    await replaceText('Preço do combustível (R$/L)', '5,50');
    await user.type(screen.getByLabelText('Distância (km)'), '100');
    await user.click(screen.getByRole('button', { name: 'Calcular custo' }));
    expect(onCalculate).toHaveBeenCalledWith(expect.objectContaining({ fuelPricePerL: 5.5 }));
  });

  it('desabilita no seletor os combustíveis que o veículo não usa', async () => {
    render(<TripForm onCalculate={vi.fn()} />);
    await user.selectOptions(screen.getByLabelText('Veículo'), 'pickup');
    expect(screen.getByRole('option', { name: /gasolina/i })).toBeDisabled();
    expect(screen.getByRole('option', { name: /etanol/i })).toBeDisabled();
    expect(screen.getByLabelText('Combustível')).toHaveValue('diesel');
  });
});
