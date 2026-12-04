import { formatBRL, formatNumber } from './format';

describe('format', () => {
  it('formata moeda em reais', () => {
    expect(formatBRL(1234.5)).toBe('R$\u00a01.234,50');
    expect(formatBRL(0)).toBe('R$\u00a00,00');
  });

  it('formata números em pt-BR', () => {
    expect(formatNumber(0.5444)).toBe('0,54');
    expect(formatNumber(1000, 0)).toBe('1.000');
  });
});
