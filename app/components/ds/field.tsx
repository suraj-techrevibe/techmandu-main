import { AlertCircle, CheckCircle2, Eye, EyeOff, X } from 'lucide-react';
import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react';
import { cn } from '~/lib/utils';

/**
 * Labels sit above fields (never placeholder-only), hints explain before
 * errors scold, and an error shakes once when it first appears.
 */
export function Field({
  label,
  hint,
  error,
  success,
  optional,
  id,
  children,
  className,
}: {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  success?: string;
  optional?: boolean;
  id: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={id} className="flex items-baseline justify-between text-small font-medium text-ink-800">
          {label}
          {optional && <span className="text-micro font-normal normal-case tracking-normal text-ink-500">Optional</span>}
        </label>
      )}
      {children}
      {error ? (
        <p id={`${id}-message`} role="alert" key={error} className="flex animate-rise items-center gap-1.5 text-small text-danger-600">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : success ? (
        <p id={`${id}-message`} className="flex animate-rise items-center gap-1.5 text-small text-success-700">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {success}
        </p>
      ) : hint ? (
        <p id={`${id}-message`} className="text-small text-ink-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

const controlBase = [
  'w-full rounded-control border bg-white font-text text-body text-ink-950 placeholder:text-ink-400',
  'transition-[border-color,box-shadow,background-color] duration-base ease-out-expo',
  'hover:border-ink-300 focus:outline-none focus:border-brand-500 focus:shadow-focus',
  'disabled:cursor-not-allowed disabled:bg-ink-50 disabled:text-ink-400',
];

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  success?: string;
  optional?: boolean;
  leadingIcon?: ReactNode;
  /** Shows a clear (×) button when the field has a value. */
  onClear?: () => void;
  fieldClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    { label, hint, error, success, optional, leadingIcon, onClear, className, fieldClassName, id, type = 'text', ...props },
    ref,
  ) => {
    const autoId = useId();
    const inputId = id ?? autoId;
    const [reveal, setReveal] = useState(false);
    const isPassword = type === 'password';
    const hasValue = props.value !== undefined && props.value !== '';
    // Shake once per new error without remounting the input (a `key` remount
    // would wipe whatever the user typed into an uncontrolled field).
    const shakeRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
      if (!error || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      shakeRef.current?.animate(
        [0, -6, 5, -3, 2, 0].map((x) => ({ transform: `translateX(${x}px)` })),
        { duration: 360, easing: 'ease-out' },
      );
    }, [error]);
    return (
      <Field id={inputId} label={label} hint={hint} error={error} success={success} optional={optional} className={fieldClassName}>
        <div ref={shakeRef} className="relative">
          {leadingIcon && (
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-ink-400 [&_svg]:h-[18px] [&_svg]:w-[18px]">
              {leadingIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            type={isPassword && reveal ? 'text' : type}
            aria-invalid={!!error || undefined}
            aria-describedby={error || success || hint ? `${inputId}-message` : undefined}
            className={cn(
              controlBase,
              'h-11 px-3.5',
              leadingIcon && 'pl-10',
              (onClear || isPassword) && 'pr-10',
              error ? 'border-danger-500 focus:border-danger-500 focus:shadow-focus-danger' : success ? 'border-success-500' : 'border-ink-200',
              className,
            )}
            {...props}
          />
          {isPassword ? (
            <button
              type="button"
              onClick={() => setReveal((r) => !r)}
              aria-label={reveal ? 'Hide password' : 'Show password'}
              className="absolute inset-y-0 right-1 my-auto flex h-9 w-9 items-center justify-center rounded-control text-ink-500 transition-colors hover:bg-ink-100 hover:text-ink-900 focus-visible:outline-none focus-visible:shadow-focus"
            >
              {reveal ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
            </button>
          ) : onClear && hasValue ? (
            <button
              type="button"
              onClick={onClear}
              aria-label="Clear"
              className="absolute inset-y-0 right-1 my-auto flex h-9 w-9 animate-rise items-center justify-center rounded-control text-ink-400 transition-colors hover:bg-ink-100 hover:text-ink-900 focus-visible:outline-none focus-visible:shadow-focus"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      </Field>
    );
  },
);
Input.displayName = 'Input';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  /** Shows a live character count against `maxLength`. */
  showCount?: boolean;
  fieldClassName?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, hint, error, optional, showCount, className, fieldClassName, id, ...props }, ref) => {
    const autoId = useId();
    const inputId = id ?? autoId;
    const length = typeof props.value === 'string' ? props.value.length : 0;
    return (
      <Field id={inputId} label={label} hint={hint} error={error} optional={optional} className={fieldClassName}>
        <div className="relative">
          <textarea
            ref={ref}
            id={inputId}
            aria-invalid={!!error || undefined}
            className={cn(
              controlBase,
              'min-h-[112px] resize-y px-3.5 py-3',
              error ? 'border-danger-500 focus:shadow-focus-danger' : 'border-ink-200',
              className,
            )}
            {...props}
          />
          {showCount && props.maxLength && (
            <span
              className={cn(
                'ds-tabular pointer-events-none absolute bottom-2 right-3 text-micro font-medium tracking-normal transition-colors',
                length >= props.maxLength ? 'text-danger-600' : length > props.maxLength * 0.9 ? 'text-warning-600' : 'text-ink-400',
              )}
            >
              {length}/{props.maxLength}
            </span>
          )}
        </div>
      </Field>
    );
  },
);
Textarea.displayName = 'Textarea';
