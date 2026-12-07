import { Check, Minus, X } from 'lucide-react';
import { Checkbox as RCheckbox, RadioGroup as RRadioGroup, Slider as RSlider, Switch as RSwitch } from 'radix-ui';
import { useId, type ComponentProps, type ReactNode } from 'react';
import { cn } from '~/lib/utils';

/** The check is drawn (stroke animation) instead of popping in. */
export function Checkbox({
  label,
  description,
  className,
  id,
  ...props
}: ComponentProps<typeof RCheckbox.Root> & { label?: ReactNode; description?: ReactNode }) {
  const autoId = useId();
  const cid = id ?? autoId;
  return (
    <div className="group/check flex items-start gap-3">
      <RCheckbox.Root
        id={cid}
        className={cn(
          'peer mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border-[1.5px] border-ink-300 bg-white',
          'transition-[background-color,border-color,box-shadow,transform] duration-fast ease-out-expo',
          'hover:border-brand-500 active:scale-90 focus-visible:outline-none focus-visible:shadow-focus',
          'data-[state=checked]:border-brand-700 data-[state=checked]:bg-brand-700',
          'data-[state=indeterminate]:border-brand-700 data-[state=indeterminate]:bg-brand-700',
          'disabled:cursor-not-allowed disabled:opacity-50',
          className,
        )}
        {...props}
      >
        <RCheckbox.Indicator forceMount className="text-white data-[state=unchecked]:hidden">
          {props.checked === 'indeterminate' ? (
            <Minus className="h-3.5 w-3.5" strokeWidth={3} />
          ) : (
            <svg viewBox="0 0 14 14" className="h-3.5 w-3.5" aria-hidden="true">
              <path
                d="M2.5 7.5l3 3 6-7"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.25"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="24"
                className="animate-draw"
              />
            </svg>
          )}
        </RCheckbox.Indicator>
      </RCheckbox.Root>
      {(label || description) && (
        <label htmlFor={cid} className="cursor-pointer select-none">
          <span className="block text-body font-medium text-ink-900">{label}</span>
          {description && <span className="block text-small text-ink-500">{description}</span>}
        </label>
      )}
    </div>
  );
}

/** Spring thumb that stretches while pressed, like a physical toggle. */
export function Switch({
  label,
  className,
  id,
  ...props
}: ComponentProps<typeof RSwitch.Root> & { label?: ReactNode }) {
  const autoId = useId();
  const sid = id ?? autoId;
  return (
    <div className="flex items-center gap-3">
      <RSwitch.Root
        id={sid}
        className={cn(
          'group/switch relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full bg-ink-200 p-0.5',
          'transition-colors duration-base ease-out-expo hover:bg-ink-300',
          'data-[state=checked]:bg-brand-700 data-[state=checked]:hover:bg-brand-800',
          'focus-visible:outline-none focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-50',
          className,
        )}
        {...props}
      >
        <RSwitch.Thumb
          className={cn(
            'flex h-6 w-6 items-center justify-center rounded-full bg-white shadow-e2',
            'transition-[transform,width] duration-slow ease-spring',
            'group-active/switch:w-7 data-[state=checked]:translate-x-5 group-active/switch:data-[state=checked]:translate-x-4',
          )}
        >
          <Check className="h-3.5 w-3.5 text-brand-700 opacity-0 transition-opacity duration-base group-data-[state=checked]/switch:opacity-100" strokeWidth={3} />
          <X className="absolute h-3 w-3 text-ink-400 opacity-100 transition-opacity duration-base group-data-[state=checked]/switch:opacity-0" strokeWidth={3} />
        </RSwitch.Thumb>
      </RSwitch.Root>
      {label && (
        <label htmlFor={sid} className="cursor-pointer select-none text-body font-medium text-ink-900">
          {label}
        </label>
      )}
    </div>
  );
}

/** Radio cards: big hit areas for choices that matter (delivery, payment). */
export function RadioCards({
  options,
  className,
  ...props
}: ComponentProps<typeof RRadioGroup.Root> & {
  options: { value: string; label: ReactNode; description?: ReactNode; aside?: ReactNode; icon?: ReactNode }[];
}) {
  return (
    <RRadioGroup.Root className={cn('grid gap-3', className)} {...props}>
      {options.map((o) => (
        <RRadioGroup.Item
          key={o.value}
          value={o.value}
          className={cn(
            'group/radio flex w-full items-center gap-4 rounded-card border border-ink-200 bg-white p-4 text-left',
            'transition-[border-color,box-shadow,background-color,transform] duration-base ease-out-expo',
            'hover:border-ink-300 active:scale-[0.99] focus-visible:outline-none focus-visible:shadow-focus',
            'data-[state=checked]:border-brand-700 data-[state=checked]:bg-brand-50/50 data-[state=checked]:shadow-[0_0_0_1px_theme(colors.brand.700)]',
          )}
        >
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-[1.5px] border-ink-300 transition-colors duration-base group-data-[state=checked]/radio:border-brand-700">
            <span className="h-2.5 w-2.5 scale-0 rounded-full bg-brand-700 transition-transform duration-slow ease-spring group-data-[state=checked]/radio:scale-100" />
          </span>
          {o.icon && <span className="text-ink-600">{o.icon}</span>}
          <span className="min-w-0 flex-1">
            <span className="block text-body font-semibold text-ink-900">{o.label}</span>
            {o.description && <span className="block text-small text-ink-500">{o.description}</span>}
          </span>
          {o.aside && <span className="ds-tabular text-body font-semibold text-ink-900">{o.aside}</span>}
        </RRadioGroup.Item>
      ))}
    </RRadioGroup.Root>
  );
}

/**
 * Segmented control with a sliding thumb. Equal-width segments let the thumb
 * move with a plain transform (no measuring, no layout thrash).
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: { value: T; label: ReactNode }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  className?: string;
}) {
  const index = Math.max(0, options.findIndex((o) => o.value === value));
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn('relative grid rounded-[12px] bg-ink-100 p-1', className)}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-1 left-1 rounded-[9px] bg-white shadow-e2 transition-transform duration-slow ease-out-expo"
        style={{ width: `calc((100% - 0.5rem) / ${options.length})`, transform: `translateX(${index * 100}%)` }}
      />
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            'relative z-10 h-9 rounded-[9px] px-3 text-small font-semibold transition-colors duration-base focus-visible:outline-none focus-visible:shadow-focus',
            o.value === value ? 'text-ink-950' : 'text-ink-500 hover:text-ink-800',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Filter chips: the check slides in on select so the chip grows, not jumps. */
export function Chip({
  selected,
  onToggle,
  onRemove,
  children,
  count,
}: {
  selected?: boolean;
  onToggle?: () => void;
  onRemove?: () => void;
  children: ReactNode;
  count?: number;
}) {
  return (
    <span
      className={cn(
        'inline-flex h-9 items-center rounded-full border text-small font-medium transition-[background-color,border-color,color,transform] duration-base ease-out-expo',
        selected ? 'border-brand-700 bg-brand-700 text-white' : 'border-ink-200 bg-white text-ink-800 hover:border-ink-300 hover:bg-ink-50',
      )}
    >
      <button
        type="button"
        aria-pressed={selected}
        onClick={onToggle}
        className={cn('inline-flex h-full items-center gap-1.5 rounded-full pl-3.5 focus-visible:outline-none focus-visible:shadow-focus active:scale-95', onRemove ? 'pr-1' : 'pr-3.5')}
      >
        <span className={cn('grid transition-[grid-template-columns] duration-base ease-out-expo', selected ? 'grid-cols-[1fr]' : 'grid-cols-[0fr]')}>
          <span className="overflow-hidden">
            <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
          </span>
        </span>
        {children}
        {count !== undefined && (
          <span className={cn('ds-tabular text-micro tracking-normal', selected ? 'text-brand-200' : 'text-ink-400')}>{count}</span>
        )}
      </button>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${typeof children === 'string' ? children : 'filter'}`}
          className="mr-1 flex h-7 w-7 items-center justify-center rounded-full transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:shadow-focus"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </span>
  );
}

/**
 * Two-thumb range slider. The track fill and thumbs follow the pointer
 * live; `onValueCommit` fires once on release, which is when a listing
 * should refetch.
 */
export function RangeSlider({
  label,
  className,
  formatValue = String,
  ...props
}: ComponentProps<typeof RSlider.Root> & { label: string; formatValue?: (n: number) => string }) {
  return (
    <RSlider.Root
      className={cn('relative flex h-6 w-full touch-none select-none items-center', className)}
      minStepsBetweenThumbs={1}
      {...props}
    >
      <RSlider.Track className="relative h-1.5 grow overflow-hidden rounded-full bg-ink-100">
        <RSlider.Range className="absolute h-full rounded-full bg-brand-700" />
      </RSlider.Track>
      {(props.value ?? props.defaultValue ?? []).map((v, i) => (
        <RSlider.Thumb
          key={i}
          aria-label={`${label} ${i === 0 ? 'minimum' : 'maximum'}`}
          aria-valuetext={formatValue(v)}
          className={cn(
            'block h-6 w-6 cursor-grab rounded-full border-2 border-brand-700 bg-white shadow-e2',
            'transition-[transform,box-shadow] duration-fast ease-out-expo',
            'hover:scale-110 active:scale-110 active:cursor-grabbing focus-visible:outline-none focus-visible:shadow-focus',
            // A bigger invisible hit area for fingers.
            'relative before:absolute before:-inset-2.5 before:content-[""]',
          )}
        />
      ))}
    </RSlider.Root>
  );
}
