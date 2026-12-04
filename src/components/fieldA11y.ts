export interface FieldA11y {
  'aria-invalid': true | undefined;
  'aria-describedby': string | undefined;
}

export const errorId = (id: string): string => `${id}-error`;
export const hintId = (id: string): string => `${id}-hint`;

export function fieldA11y(id: string, error?: string, hint?: string): FieldA11y {
  const ids = [error ? errorId(id) : '', hint ? hintId(id) : ''].filter(Boolean);
  return {
    'aria-invalid': error ? true : undefined,
    'aria-describedby': ids.length > 0 ? ids.join(' ') : undefined,
  };
}
