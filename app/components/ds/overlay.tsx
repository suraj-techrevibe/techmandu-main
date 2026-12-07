import { Check, ChevronDown, X } from 'lucide-react';
import { Accordion as RAccordion, Dialog, DropdownMenu, Tabs as RTabs, Tooltip as RTooltip } from 'radix-ui';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '~/lib/utils';

/* ------------------------------------------------------------------- Tabs */

/** The active underline grows from the centre, so focus feels anchored. */
export function Tabs({
  tabs,
  className,
  ...props
}: ComponentProps<typeof RTabs.Root> & {
  tabs: { value: string; label: ReactNode; content: ReactNode; count?: number }[];
}) {
  return (
    <RTabs.Root className={className} {...props}>
      <RTabs.List className="flex gap-6 overflow-x-auto border-b border-ink-200 [scrollbar-width:none]">
        {tabs.map((t) => (
          <RTabs.Trigger
            key={t.value}
            value={t.value}
            className={cn(
              'group/tab relative flex h-12 shrink-0 items-center gap-2 text-body font-medium text-ink-500 transition-colors duration-base',
              'hover:text-ink-900 focus-visible:outline-none focus-visible:text-ink-950 data-[state=active]:text-ink-950',
            )}
          >
            {t.label}
            {t.count !== undefined && (
              <span className="ds-tabular rounded-full bg-ink-100 px-1.5 py-0.5 text-[11px] font-semibold text-ink-600 group-data-[state=active]/tab:bg-brand-50 group-data-[state=active]/tab:text-brand-700">
                {t.count}
              </span>
            )}
            <span className="absolute inset-x-0 -bottom-px h-0.5 origin-center scale-x-0 rounded-full bg-brand-700 transition-transform duration-slow ease-out-expo group-data-[state=active]/tab:scale-x-100" />
          </RTabs.Trigger>
        ))}
      </RTabs.List>
      {tabs.map((t) => (
        <RTabs.Content key={t.value} value={t.value} className="animate-rise pt-6 focus-visible:outline-none">
          {t.content}
        </RTabs.Content>
      ))}
    </RTabs.Root>
  );
}

/* -------------------------------------------------------------- Accordion */

export function Accordion({
  items,
  className,
}: {
  items: { value: string; title: ReactNode; content: ReactNode }[];
  className?: string;
}) {
  return (
    <RAccordion.Root type="single" collapsible className={cn('divide-y divide-ink-200 border-y border-ink-200', className)}>
      {items.map((i) => (
        <RAccordion.Item key={i.value} value={i.value}>
          <RAccordion.Header>
            <RAccordion.Trigger className="group/acc flex w-full items-center justify-between gap-4 py-4 text-left text-body font-semibold text-ink-900 transition-colors hover:text-brand-700 focus-visible:outline-none focus-visible:text-brand-700">
              {i.title}
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink-50 transition-[transform,background-color] duration-slow ease-out-expo group-hover/acc:bg-ink-100 group-data-[state=open]/acc:rotate-180">
                <ChevronDown className="h-4 w-4" />
              </span>
            </RAccordion.Trigger>
          </RAccordion.Header>
          <RAccordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
            <div className="pb-5 text-body text-ink-600">{i.content}</div>
          </RAccordion.Content>
        </RAccordion.Item>
      ))}
    </RAccordion.Root>
  );
}

/* ------------------------------------------------------------------ Sheet */

/**
 * Side sheet (cart, filters, menu). Slides with an expo ease, the page behind
 * dims and blurs slightly so the sheet reads as the only thing in focus.
 */
export function Sheet({
  open,
  onOpenChange,
  title,
  description,
  side = 'right',
  footer,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  side?: 'right' | 'left' | 'bottom';
  footer?: ReactNode;
  children: ReactNode;
}) {
  const position = {
    right: 'inset-y-0 right-0 h-full w-full max-w-md data-[state=open]:animate-sheet-in-right_420ms data-[state=closed]:animate-sheet-out-right_420ms sm:rounded-l-sheet',
    left: 'inset-y-0 left-0 h-full w-full max-w-sm data-[state=open]:animate-sheet-in-left_420ms data-[state=closed]:animate-sheet-out-left_420ms sm:rounded-r-sheet',
    bottom: 'inset-x-0 bottom-0 max-h-[88vh] w-full rounded-t-sheet data-[state=open]:animate-sheet-in-bottom_420ms data-[state=closed]:animate-sheet-out-bottom_420ms',
  }[side];
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[80] bg-ink-950/40 backdrop-blur-[2px] data-[state=closed]:animate-overlay-out data-[state=open]:animate-overlay-in" />
        <Dialog.Content
          className={cn('fixed z-[81] flex flex-col bg-white font-text text-ink-900 shadow-e4 will-change-transform focus-visible:outline-none', position)}
          // Keep focus on the sheet itself, so phones don't pop the keyboard for a first input.
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          {side === 'bottom' && <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-ink-200" aria-hidden="true" />}
          <div className="flex items-start justify-between gap-4 border-b border-ink-100 px-6 py-5">
            <div>
              <Dialog.Title className="font-display text-title-lg text-ink-950">{title}</Dialog.Title>
              {description ? (
                <Dialog.Description className="mt-0.5 text-small text-ink-500">{description}</Dialog.Description>
              ) : (
                <Dialog.Description className="sr-only">{title}</Dialog.Description>
              )}
            </div>
            <Dialog.Close
              aria-label="Close"
              className="-mr-2 flex h-10 w-10 items-center justify-center rounded-full text-ink-500 transition-[background-color,transform,color] duration-fast hover:rotate-90 hover:bg-ink-100 hover:text-ink-950 focus-visible:outline-none focus-visible:shadow-focus"
            >
              <X className="h-5 w-5" />
            </Dialog.Close>
          </div>
          <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-5">{children}</div>
          {footer && <div className="border-t border-ink-100 bg-ink-25 px-6 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">{footer}</div>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/* ---------------------------------------------------------------- Tooltip */

export function Tooltip({ content, children }: { content: ReactNode; children: ReactNode }) {
  return (
    <RTooltip.Provider delayDuration={300}>
      <RTooltip.Root>
        <RTooltip.Trigger asChild>{children}</RTooltip.Trigger>
        <RTooltip.Portal>
          <RTooltip.Content
            sideOffset={8}
            className="z-[90] max-w-[240px] rounded-[8px] bg-ink-950 px-2.5 py-1.5 font-text text-small font-medium text-white shadow-e3 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-1 data-[side=top]:slide-in-from-bottom-1"
          >
            {content}
            <RTooltip.Arrow className="fill-ink-950" width={10} height={5} />
          </RTooltip.Content>
        </RTooltip.Portal>
      </RTooltip.Root>
    </RTooltip.Provider>
  );
}

/* ------------------------------------------------------------ SelectMenu */

export type SelectMenuOption<T extends string> = {
  value: T;
  label: ReactNode;
  description?: ReactNode;
  /** Leading visual: a symbol, flag or icon. */
  leading?: ReactNode;
  /** Render `leading` as is, without the tinted tile (e.g. a flag). */
  bareLeading?: boolean;
};

/**
 * A custom single-select dropdown (replaces native <select> in chrome). The
 * panel grows from the trigger, the current choice carries a drawn check, and
 * arrow keys / typeahead / Esc work as expected (Radix).
 */
export function SelectMenu<T extends string>({
  value,
  onChange,
  options,
  label,
  trigger,
  align = 'end',
  className,
}: {
  value: T;
  onChange: (value: T) => void;
  options: SelectMenuOption<T>[];
  /** Accessible name, also shown as the panel heading. */
  label: string;
  /** The button contents; defaults to the selected option's label. */
  trigger?: ReactNode;
  align?: 'start' | 'center' | 'end';
  className?: string;
}) {
  const selected = options.find((o) => o.value === value);
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger
        aria-label={label}
        className={cn(
          'group/sm inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-small font-semibold transition-[background-color,color] duration-fast',
          'focus-visible:outline-none focus-visible:shadow-focus data-[state=open]:bg-white/15',
          className,
        )}
      >
        {trigger ?? selected?.label}
        <ChevronDown className="h-3.5 w-3.5 opacity-70 transition-transform duration-base ease-out-expo group-data-[state=open]/sm:rotate-180" aria-hidden="true" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align={align}
          sideOffset={8}
          className={cn(
            'z-[90] min-w-[240px] origin-[var(--radix-dropdown-menu-content-transform-origin)] rounded-card border border-ink-100 bg-white p-1.5 font-text shadow-e3',
            'data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2',
            'data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
          )}
        >
          <DropdownMenu.Label className="px-2.5 pb-1.5 pt-1 text-micro uppercase text-ink-500">{label}</DropdownMenu.Label>
          <DropdownMenu.RadioGroup value={value} onValueChange={(v) => onChange(v as T)}>
            {options.map((o) => (
              <DropdownMenu.RadioItem
                key={o.value}
                value={o.value}
                className={cn(
                  'group/opt relative flex cursor-pointer select-none items-center gap-3 rounded-control py-2 pl-2 pr-9 text-ink-800 outline-none',
                  'transition-colors duration-fast data-[highlighted]:bg-ink-50 data-[state=checked]:text-ink-950',
                )}
              >
                {o.leading && o.bareLeading && <span className="flex shrink-0">{o.leading}</span>}
                {o.leading && !o.bareLeading && (
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-ink-100 text-small font-bold text-ink-700 transition-colors duration-fast group-data-[state=checked]/opt:bg-brand-700 group-data-[state=checked]/opt:text-white">
                    {o.leading}
                  </span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="block text-body font-semibold">{o.label}</span>
                  {o.description && <span className="block text-small text-ink-500">{o.description}</span>}
                </span>
                <DropdownMenu.ItemIndicator className="absolute right-3 text-brand-700">
                  <svg viewBox="0 0 14 14" className="h-4 w-4" aria-hidden="true">
                    <path d="M2.5 7.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="24" className="animate-draw" />
                  </svg>
                </DropdownMenu.ItemIndicator>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
