import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '~/lib/utils';
import { Spinner } from './spinner';

/**
 * Buttons press in (scale 0.97) and spring back, so every tap feels
 * acknowledged before the network answers. Loading keeps the label's width so
 * layouts never jump.
 */
export const buttonVariants = cva(
  [
    'group/button relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap',
    'font-text font-semibold transition-[transform,background-color,box-shadow,color,border-color] duration-fast ease-out-expo',
    'active:scale-[0.97] active:duration-[60ms]',
    'focus-visible:outline-none focus-visible:shadow-focus',
    'disabled:pointer-events-none disabled:opacity-45 aria-busy:cursor-progress',
  ],
  {
    variants: {
      variant: {
        primary:
          'bg-brand-700 text-white shadow-e1 hover:bg-brand-800 hover:shadow-glow-brand',
        flame:
          'bg-flame-600 text-white shadow-e1 hover:bg-flame-700 hover:shadow-glow-flame',
        secondary:
          'bg-ink-100 text-ink-900 hover:bg-ink-200',
        outline:
          'border border-ink-200 bg-white text-ink-900 shadow-e1 hover:border-ink-300 hover:bg-ink-50',
        ghost: 'text-ink-700 hover:bg-ink-100 hover:text-ink-950',
        danger:
          'bg-danger-600 text-white shadow-e1 hover:bg-danger-700 focus-visible:shadow-focus-danger',
        link: 'h-auto rounded-none px-0 text-brand-700 underline-offset-4 hover:underline active:scale-100',
      },
      size: {
        sm: 'h-9 rounded-control px-3 text-small',
        md: 'h-11 rounded-control px-4 text-body',
        lg: 'h-[52px] rounded-[12px] px-6 text-body-lg',
        icon: 'h-11 w-11 rounded-control',
        'icon-sm': 'h-9 w-9 rounded-control',
      },
      block: { true: 'w-full' },
    },
    compoundVariants: [{ variant: 'link', className: 'h-auto px-0' }],
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
  leadingIcon?: ReactNode;
  /** Shown after the label; nudges right on hover, like a forward cue. */
  trailingIcon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      block,
      asChild,
      loading,
      leadingIcon,
      trailingIcon,
      children,
      disabled,
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot.Root : 'button';
    if (asChild) {
      return (
        <Comp ref={ref} className={cn(buttonVariants({ variant, size, block }), className)} {...props}>
          {children}
        </Comp>
      );
    }
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, block }), className)}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        {...props}
      >
        {/* The label stays in the flow (just invisible) so the width never changes. */}
        <span className={cn('inline-flex items-center gap-2', loading && 'invisible')}>
          {leadingIcon}
          {children}
          {trailingIcon && (
            <span className="transition-transform duration-base ease-out-expo group-hover/button:translate-x-0.5">
              {trailingIcon}
            </span>
          )}
        </span>
        {loading && (
          <span className="absolute inset-0 flex items-center justify-center">
            <Spinner className="h-4 w-4" />
          </span>
        )}
      </button>
    );
  },
);
Button.displayName = 'Button';
