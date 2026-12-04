import { formatBRL, formatNumber } from '../domain/format';
import type { HistoryEntry } from '../domain/history';
import './HistoryList.css';

export interface HistoryListProps {
  entries: HistoryEntry[];
  onSelect: (entry: HistoryEntry) => void;
  onClear: () => void;
}

export function HistoryList({ entries, onSelect, onClear }: Readonly<HistoryListProps>) {
  if (entries.length === 0) return null;
  return (
    <section className="history-list" aria-labelledby="history-title">
      <h2 id="history-title">Últimas simulações</h2>
      <ul>
        {entries.map((entry) => (
          <li key={entry.id}>
            <button
              type="button"
              onClick={() => {
                onSelect(entry);
              }}
            >
              {`${formatNumber(entry.input.distanceKm, 0)} km · ${formatBRL(entry.result.total)}`}
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="history-list__clear" onClick={onClear}>
        Limpar histórico
      </button>
    </section>
  );
}
