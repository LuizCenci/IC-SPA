const NORMALIZED_NUMBER = /^-?\d+(\.\d+)?$/;

const GROUPED_WITH_COMMA = /^-?\d{1,3}(\.\d{3})+,\d+$/;

function normalize(text: string): string {
  if (text.includes('.') && text.includes(',')) {
    return GROUPED_WITH_COMMA.test(text) ? text.replaceAll('.', '').replace(',', '.') : text;
  }
  return text.replace(',', '.');
}

// Um único "." sem "," é separador decimal ("1.234" vira 1,234). Pontos como
// milhar só valem junto de vírgula decimal, no formato 1.234,56. Outras
// combinações de "." e "," são inválidas (NaN).
export function parseDecimal(value: string): number {
  const normalized = normalize(value.trim());
  return NORMALIZED_NUMBER.test(normalized) ? Number(normalized) : Number.NaN;
}
