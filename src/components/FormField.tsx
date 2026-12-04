import type { ReactNode } from 'react';
import { errorId, hintId } from './fieldA11y';

export interface FormFieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}

export function FormField({ id, label, error, hint, children }: Readonly<FormFieldProps>) {
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      {children}
      {hint ? (
        <p id={hintId(id)} className="form-field__hint">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId(id)} className="form-field__error">
          {error}
        </p>
      ) : null}
    </div>
  );
}
