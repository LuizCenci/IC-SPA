import { render, screen } from '@testing-library/react';
import { AdSlot, type AdPosition } from './AdSlot';

describe('AdSlot', () => {
  it.each<AdPosition>(['top', 'sidebar', 'inline'])(
    'renderiza o espaço publicitário na posição %s',
    (position) => {
      render(<AdSlot position={position} />);
      const slot = screen.getByRole('complementary', { name: 'Espaço publicitário' });
      expect(slot).toHaveAttribute('data-position', position);
      expect(slot).toHaveTextContent('Publicidade');
      expect(slot).toHaveTextContent('Anuncie aqui');
    },
  );
});
