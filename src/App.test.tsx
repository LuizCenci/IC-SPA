import { render, screen } from '@testing-library/react';
import App from './App';

describe('App', () => {
  it('exibe o nome do produto como título principal', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'RotaCerta' })).toBeInTheDocument();
  });
});
