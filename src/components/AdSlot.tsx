import './AdSlot.css';

export type AdPosition = 'top' | 'sidebar' | 'inline';

export function AdSlot({ position }: Readonly<{ position: AdPosition }>) {
  return (
    <aside className="ad-slot" aria-label="Espaço publicitário" data-position={position}>
      <span className="ad-slot__tag">Publicidade</span>
      <span className="ad-slot__text">Anuncie aqui</span>
    </aside>
  );
}
