import { render, screen } from '@testing-library/react';
import { Footer } from './Footer';

describe('Footer', () => {
  it('mostra a versão da aplicação', () => {
    render(<Footer />);
    expect(screen.getByText(/^v\d+\.\d+\.\d+$/)).toBeInTheDocument();
  });

  it('mostra o link do repositório e o aviso de valores estimados', () => {
    render(<Footer />);
    expect(screen.getByRole('link', { name: /repositório/i })).toHaveAttribute(
      'href',
      'https://github.com/LuizCenci/IC-SPA',
    );
    expect(screen.getByText('Valores estimados; confira os preços reais.')).toBeInTheDocument();
  });
});
