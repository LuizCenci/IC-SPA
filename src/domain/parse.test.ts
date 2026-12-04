import { parseDecimal } from './parse';

describe('parseDecimal', () => {
  it.each([
    ['12,5', 12.5],
    ['12.5', 12.5],
    [' 6,19 ', 6.19],
    ['1.234,56', 1234.56],
    ['0', 0],
    ['500', 500],
  ])('converte "%s" em %d', (input, expected) => {
    expect(parseDecimal(input)).toBe(expected);
  });

  it.each(['', '   ', 'abc', '1,2,3', '12a'])('retorna NaN para "%s"', (input) => {
    expect(parseDecimal(input)).toBeNaN();
  });
});
