import { render, screen } from '@testing-library/react';
import { Header } from './Header';

describe('Header', () => {
  it('mostra o nome do produto e o slogan', () => {
    render(<Header />);
    expect(screen.getByRole('heading', { level: 1, name: 'RotaCerta' })).toBeInTheDocument();
    expect(screen.getByText('Calcule quanto custa sua viagem de carro.')).toBeInTheDocument();
  });
});
