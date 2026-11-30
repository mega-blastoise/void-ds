'use client';
import { Label as RadixLabel } from 'radix-ui';
import { createContext, use, useCallback, useId, useLayoutEffect, useMemo, useState, type ComponentPropsWithRef } from 'react';
import { cx, flag } from '../../lib/cx';
import { XCircleIcon } from '../../icons';

type Part = 'description' | 'hint' | 'error';
interface FieldContextValue {
  id: string;
  ids: Record<Part, string>;
  invalid: boolean;
  required: boolean;
  disabled: boolean;
  present: Set<Part>;
  register: (part: Part) => () => void;
}
const FieldContext = createContext<FieldContextValue | null>(null);
const useIsoLayoutEffect = typeof window === 'undefined' ? () => {} : useLayoutEffect;

export interface LabelProps extends ComponentPropsWithRef<typeof RadixLabel.Root> {
  required?: boolean;
  disabled?: boolean;
}
/** Radix Label. Inside a Field it targets the field's control automatically. */
export function Label({ required, disabled, className, htmlFor, ...props }: LabelProps) {
  const field = use(FieldContext);
  return (
    <RadixLabel.Root
      className={cx('void-label', className)}
      htmlFor={htmlFor ?? field?.id}
      data-required={flag(required ?? field?.required)}
      data-disabled={flag(disabled ?? field?.disabled)}
      {...props}
    />
  );
}

export interface FieldProps extends ComponentPropsWithRef<'div'> {
  /** Control id; generated if omitted. */
  controlId?: string;
  invalid?: boolean;
  required?: boolean;
  disabled?: boolean;
}

/**
 * Field wiring (Catalyst anatomy): Label → FieldDescription → control → FieldHint | FieldError.
 * The control (Input, Textarea, SelectTrigger, Checkbox, Switch…) picks up id,
 * aria-describedby, aria-invalid, required and disabled from context.
 */
export function Field({ controlId, invalid = false, required = false, disabled = false, className, ...props }: FieldProps) {
  const auto = useId();
  const id = controlId ?? `void-field-${auto}`;
  const [present, setPresent] = useState<Set<Part>>(() => new Set());
  const register = useCallback((part: Part) => {
    setPresent((s) => new Set(s).add(part));
    return () => setPresent((s) => { const n = new Set(s); n.delete(part); return n; });
  }, []);
  const value = useMemo<FieldContextValue>(
    () => ({ id, ids: { description: `${id}-description`, hint: `${id}-hint`, error: `${id}-error` }, invalid, required, disabled, present, register }),
    [id, invalid, required, disabled, present, register],
  );
  return (
    <FieldContext value={value}>
      <div className={cx('void-field', className)} data-invalid={flag(invalid)} {...props} />
    </FieldContext>
  );
}

function usePart(part: Part) {
  const field = use(FieldContext);
  const register = field?.register;
  useIsoLayoutEffect(() => register?.(part), [register, part]);
  return field;
}

export function FieldDescription({ className, id, ...props }: ComponentPropsWithRef<'p'>) {
  const field = usePart('description');
  return <p id={id ?? field?.ids.description} className={cx('void-field__description', className)} {...props} />;
}
export function FieldHint({ className, id, ...props }: ComponentPropsWithRef<'p'>) {
  const field = usePart('hint');
  return <p id={id ?? field?.ids.hint} className={cx('void-field__hint', className)} {...props} />;
}
/** Shown when the field is invalid; announced politely. Renders nothing while valid inside a Field. */
export function FieldError({ className, id, children, ...props }: ComponentPropsWithRef<'p'>) {
  const field = usePart('error');
  if (field && !field.invalid) return null;
  return (
    <p id={id ?? field?.ids.error} aria-live="polite" className={cx('void-field__error', className)} {...props}>
      <XCircleIcon />
      <span>{children}</span>
    </p>
  );
}
/** Label row with an optional corner hint ("Optional", a counter). */
export function FieldRow({ className, ...props }: ComponentPropsWithRef<'div'>) {
  return <div className={cx('void-field__row', className)} {...props} />;
}
export function FieldCorner({ className, ...props }: ComponentPropsWithRef<'span'>) {
  return <span className={cx('void-field__corner', className)} {...props} />;
}

export function Fieldset({ className, ...props }: ComponentPropsWithRef<'fieldset'>) {
  return <fieldset className={cx('void-fieldset', className)} {...props} />;
}
export function FieldsetLegend({ className, ...props }: ComponentPropsWithRef<'legend'>) {
  return <legend className={cx('void-fieldset__legend', className)} {...props} />;
}

interface ControlProps {
  id?: string | undefined;
  'aria-describedby'?: string | undefined;
  'aria-invalid'?: boolean | 'true' | 'false' | 'grammar' | 'spelling' | undefined;
  required?: boolean | undefined;
  disabled?: boolean | undefined;
}
/** Merge Field context into a control's props (explicit props win). */
export function useFieldControl<P extends ControlProps>(props: P & { invalid?: boolean | undefined }): Omit<P, 'invalid'> {
  const field = use(FieldContext);
  const { invalid, ...rest } = props;
  const described = field ? (['description', 'hint', 'error'] as const).filter((p) => field.present.has(p) && (p !== 'error' || field.invalid)).map((p) => field.ids[p]) : [];
  const describedBy = [props['aria-describedby'], ...described].filter(Boolean).join(' ') || undefined;
  const isInvalid = invalid ?? (props['aria-invalid'] !== undefined ? undefined : field?.invalid);
  return {
    ...rest,
    id: props.id ?? field?.id,
    'aria-describedby': describedBy,
    ...(isInvalid ? { 'aria-invalid': true } : {}),
    required: props.required ?? (field?.required || undefined),
    disabled: props.disabled ?? (field?.disabled || undefined),
  } as Omit<P, 'invalid'>;
}
