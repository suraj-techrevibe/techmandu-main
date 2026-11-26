import { Check, ChevronDown, Search } from 'lucide-react';
import { Popover } from 'radix-ui';
import {
  Children,
  forwardRef,
  isValidElement,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
  type SelectHTMLAttributes,
} from 'react';
import { cn } from '~/lib/utils';

type Item = { value: string; label: ReactNode; text: string; disabled?: boolean };

/** `<option>` children → items. The empty-value option becomes the placeholder. */
function readOptions(children: ReactNode) {
  const items: Item[] = [];
  let placeholder: ReactNode = undefined;
  const walk = (nodes: ReactNode) =>
    Children.forEach(nodes, (child) => {
      if (!isValidElement(child)) return;
      const el = child as ReactElement<{ value?: string | number; children?: ReactNode; disabled?: boolean }>;
      if (el.type === 'option') {
        const value = el.props.value == null ? '' : String(el.props.value);
        const label = el.props.children;
        if (value === '') placeholder = label;
        else items.push({ value, label, text: typeof label === 'string' ? label : String(label ?? value), disabled: el.props.disabled });
      } else if (el.props.children) {
        walk(el.props.children);
      }
    });
  walk(children);
  return { items, placeholder };
}

/** Writes to a (React-controlled) select and fires a real change event, so form libraries see it. */
function setNativeValue(el: HTMLSelectElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')?.set;
  setter?.call(el, value);
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  name: string;
  /** Show a search box; defaults to on for lists longer than 8. */
  searchable?: boolean;
}

/**
 * The custom select for forms. Takes `<option>` children like a native
 * select (so it's a drop-in replacement), and keeps a hidden native select as
 * the real form control: it posts the value, and every change fires a normal
 * `change` event, so RVF and `onChange` handlers keep working.
 */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, hint, error, id, name, children, className, searchable, disabled, value, defaultValue, onChange, onBlur, required, autoComplete, ...rest },
  ref,
) {
  const autoId = useId();
  const sid = id ?? `${name}-${autoId}`;
  const native = useRef<HTMLSelectElement>(null);
  useImperativeHandle(ref, () => native.current as HTMLSelectElement);
  const { items, placeholder } = useMemo(() => readOptions(children), [children]);

  // Mirror the native select's value (controlled or not) for the trigger.
  const [current, setCurrent] = useState<string>(String(value ?? defaultValue ?? ''));
  useEffect(() => {
    if (value !== undefined) setCurrent(String(value ?? ''));
  }, [value]);
  useEffect(() => {
    // Uncontrolled: pick up resets and browser autofill.
    const el = native.current;
    if (el && value === undefined && el.value !== current) setCurrent(el.value);
  });

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);
  const showSearch = searchable ?? items.length > 8;
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? items.filter((i) => i.text.toLowerCase().includes(q)) : items;
  }, [items, query]);
  const selected = items.find((i) => i.value === current);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const i = Math.max(0, items.findIndex((x) => x.value === current));
    setActive(i);
    requestAnimationFrame(() => listRef.current?.children[i]?.scrollIntoView({ block: 'nearest' }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  useEffect(() => {
    listRef.current?.children[active]?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const choose = (item?: Item) => {
    if (!item || item.disabled) return;
    setCurrent(item.value);
    if (native.current) setNativeValue(native.current, item.value);
    setOpen(false);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(shown.length - 1, a + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      choose(shown[active]);
    } else if (e.key === 'Home') {
      setActive(0);
    } else if (e.key === 'End') {
      setActive(shown.length - 1);
    } else if (!showSearch && e.key.length === 1) {
      // Typeahead without a search box: jump to the next match.
      const i = shown.findIndex((x, n) => n > active && x.text.toLowerCase().startsWith(e.key.toLowerCase()));
      const j = i >= 0 ? i : shown.findIndex((x) => x.text.toLowerCase().startsWith(e.key.toLowerCase()));
      if (j >= 0) setActive(j);
    }
  };

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={sid} className="text-small font-medium text-ink-800">
          {label}
        </label>
      )}
      <Popover.Root open={open} onOpenChange={(o) => !disabled && setOpen(o)}>
        <Popover.Trigger asChild>
          <button
            type="button"
            id={sid}
            disabled={disabled}
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-invalid={!!error || undefined}
            aria-describedby={error || hint ? `${sid}-msg` : undefined}
            onKeyDown={(e) => {
              if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
                e.preventDefault();
                setOpen(true);
              }
            }}
            className={cn(
              'group/sel flex h-11 w-full items-center gap-2 rounded-control border bg-white pl-3.5 pr-3 text-left font-text text-body',
              'transition-[border-color,box-shadow] duration-base ease-out-expo hover:border-ink-300',
              'focus-visible:border-brand-500 focus-visible:shadow-focus focus-visible:outline-none data-[state=open]:border-brand-500 data-[state=open]:shadow-focus',
              'disabled:cursor-not-allowed disabled:bg-ink-50 disabled:text-ink-400',
              error ? 'border-danger-500' : 'border-ink-200',
            )}
          >
            <span className={cn('min-w-0 flex-1 truncate', selected ? 'text-ink-950' : 'text-ink-400')}>{selected?.label ?? placeholder ?? 'Select…'}</span>
            <ChevronDown className="h-4 w-4 shrink-0 text-ink-500 transition-transform duration-base ease-out-expo group-data-[state=open]/sel:rotate-180" aria-hidden="true" />
          </button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            align="start"
            sideOffset={6}
            collisionPadding={12}
            onOpenAutoFocus={(e) => {
              // Focus the search box (or the list) rather than the first button.
              e.preventDefault();
              requestAnimationFrame(() => (document.getElementById(`${sid}-search`) ?? listRef.current)?.focus());
            }}
            onKeyDown={onKey}
            className={cn(
              'z-[95] w-[var(--radix-popover-trigger-width)] min-w-[220px] origin-[var(--radix-popover-content-transform-origin)] overflow-hidden rounded-card border border-ink-100 bg-white font-text shadow-e3',
              'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2',
              'data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
            )}
          >
            {showSearch && (
              <div className="border-b border-ink-100 p-1.5">
                <label className="flex h-10 items-center gap-2 rounded-control bg-ink-50 px-3 focus-within:shadow-focus">
                  <Search className="h-4 w-4 shrink-0 text-ink-400" aria-hidden="true" />
                  <input
                    id={`${sid}-search`}
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setActive(0);
                    }}
                    placeholder="Search"
                    autoComplete="off"
                    aria-label={`Search ${typeof label === 'string' ? label.toLowerCase() : 'options'}`}
                    className="h-full w-full min-w-0 border-0 bg-transparent p-0 text-body text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-0"
                  />
                </label>
              </div>
            )}
            <ul
              ref={listRef}
              role="listbox"
              tabIndex={-1}
              aria-labelledby={sid}
              aria-activedescendant={shown[active] ? `${sid}-opt-${shown[active].value}` : undefined}
              className="max-h-[min(320px,var(--radix-popover-content-available-height))] overflow-y-auto overscroll-contain p-1.5 focus:outline-none"
            >
              {shown.length === 0 && <li className="px-3 py-6 text-center text-small text-ink-500">No matches</li>}
              {shown.map((item, i) => {
                const isSel = item.value === current;
                return (
                  <li
                    key={item.value}
                    id={`${sid}-opt-${item.value}`}
                    role="option"
                    aria-selected={isSel}
                    aria-disabled={item.disabled || undefined}
                    onMouseMove={() => setActive(i)}
                    onClick={() => choose(item)}
                    className={cn(
                      'relative flex min-h-10 cursor-pointer select-none items-center rounded-control py-2 pl-3 pr-9 text-body transition-colors duration-fast',
                      i === active && 'bg-ink-50',
                      isSel ? 'font-semibold text-brand-800' : 'text-ink-800',
                      item.disabled && 'cursor-not-allowed opacity-40',
                    )}
                  >
                    {item.label}
                    {isSel && <Check className="absolute right-3 h-4 w-4 text-brand-700" strokeWidth={2.5} aria-hidden="true" />}
                  </li>
                );
              })}
            </ul>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>

      {/* The real form control. Visually hidden; posts the value. */}
      <select
        ref={native}
        name={name}
        value={value}
        defaultValue={value === undefined ? defaultValue : undefined}
        onChange={(e) => {
          setCurrent(e.target.value);
          onChange?.(e);
        }}
        onBlur={onBlur}
        required={required}
        disabled={disabled}
        autoComplete={autoComplete}
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
        {...rest}
      >
        <option value="" />
        {items.map((i) => (
          <option key={i.value} value={i.value} disabled={i.disabled}>
            {i.text}
          </option>
        ))}
      </select>

      {error ? (
        <p id={`${sid}-msg`} role="alert" className="animate-rise text-small text-danger-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${sid}-msg`} className="text-small text-ink-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
});
