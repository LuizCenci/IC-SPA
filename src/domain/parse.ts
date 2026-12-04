const NORMALIZED_NUMBER = /^-?\d+(\.\d+)?$/;

function normalize(text: string): string {
  if (text.includes('.') && text.includes(',')) {
    return text.replaceAll('.', '').replace(',', '.');
  }
  return text.replace(',', '.');
}

export function parseDecimal(value: string): number {
  const normalized = normalize(value.trim());
  return NORMALIZED_NUMBER.test(normalized) ? Number(normalized) : Number.NaN;
}
