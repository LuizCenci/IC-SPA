import { fieldA11y } from './fieldA11y';
import { FormField } from './FormField';

interface TextFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  placeholder?: string;
}

export function TextField({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  placeholder,
}: Readonly<TextFieldProps>) {
  return (
    <FormField id={id} label={label} error={error} hint={hint}>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        placeholder={placeholder}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
        }}
        {...fieldA11y(id, error, hint)}
      />
    </FormField>
  );
}
