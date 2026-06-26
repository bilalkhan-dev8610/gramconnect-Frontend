import { forwardRef } from 'react';
import { cn } from '@utils/index';

/**
 * Field — wraps label + control + error message.
 * Used by Input, Textarea, Select for consistent layout.
 */
export function Field({ label, error, hint, required, children, htmlFor }) {
  return (
    <div>
      {label && (
        <label htmlFor={htmlFor} className="label">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="error-msg">⚠ {error}</p>
      ) : hint ? (
        <p className="text-xs text-gray-400 mt-1">{hint}</p>
      ) : null}
    </div>
  );
}

export const Input = forwardRef(function Input({ error, className, ...props }, ref) {
  return (
    <input
      ref={ref}
      className={cn('input', error && 'input-error', className)}
      {...props}
    />
  );
});

export const Textarea = forwardRef(function Textarea({ error, className, rows = 4, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      className={cn('input resize-none', error && 'input-error', className)}
      {...props}
    />
  );
});

export const Select = forwardRef(function Select({ error, className, children, ...props }, ref) {
  return (
    <select
      ref={ref}
      className={cn('input cursor-pointer', error && 'input-error', className)}
      {...props}
    >
      {children}
    </select>
  );
});

/**
 * LabeledInput — Field + Input combined, the common case.
 */
export const LabeledInput = forwardRef(function LabeledInput(
  { label, error, hint, required, id, ...props }, ref
) {
  return (
    <Field label={label} error={error} hint={hint} required={required} htmlFor={id}>
      <Input id={id} ref={ref} error={!!error} {...props} />
    </Field>
  );
});

export const LabeledTextarea = forwardRef(function LabeledTextarea(
  { label, error, hint, required, id, ...props }, ref
) {
  return (
    <Field label={label} error={error} hint={hint} required={required} htmlFor={id}>
      <Textarea id={id} ref={ref} error={!!error} {...props} />
    </Field>
  );
});

export const LabeledSelect = forwardRef(function LabeledSelect(
  { label, error, hint, required, id, children, ...props }, ref
) {
  return (
    <Field label={label} error={error} hint={hint} required={required} htmlFor={id}>
      <Select id={id} ref={ref} error={!!error} {...props}>
        {children}
      </Select>
    </Field>
  );
});
