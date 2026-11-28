import { useField } from '@rvf/react-router';
import { CheckCircle2, Coins, MapPin, Truck } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Breadcrumbs, Input, Select, Textarea, type InputProps, type SelectProps, type TextareaProps } from '~/components/ds';
import { cn } from '~/lib/utils';

/* ------------------------------------------------------------ Page header */

/**
 * The quiet header every inner page opens with: breadcrumbs, an optional
 * eyebrow, the title and a one-line lede. `tone="brand"` is the navy version
 * for marketing pages that want more presence.
 */
export function PageHeader({
  crumbs,
  eyebrow,
  title,
  lede,
  actions,
  tone = 'plain',
  children,
}: {
  crumbs?: { label: string; href?: string }[];
  eyebrow?: ReactNode;
  title: ReactNode;
  lede?: ReactNode;
  actions?: ReactNode;
  tone?: 'plain' | 'brand';
  children?: ReactNode;
}) {
  const brand = tone === 'brand';
  return (
    <section
      className={cn(
        'relative overflow-hidden border-b',
        brand ? 'border-brand-900 bg-brand-900 text-white' : 'border-ink-100 bg-sand-50',
      )}
    >
      <div className={cn('container relative', brand ? 'py-12 sm:py-16' : 'py-8 sm:py-10')}>
        {crumbs && (
          <div className={cn(brand && '[&_a]:text-brand-200 [&_a:hover]:text-white [&_li]:text-brand-100 [&_svg]:text-brand-400 [&_[aria-current=page]]:!text-white')}>
            <Breadcrumbs items={[{ label: 'Home', href: '/' }, ...crumbs]} />
          </div>
        )}
        <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
          <div className="min-w-0 max-w-3xl">
            <h1 className={cn('font-display', brand ? 'text-display-2xl' : 'text-display-xl', brand ? 'text-white' : 'text-ink-950')}>
              {title}
            </h1>
            {lede && <p className={cn('mt-3 text-body-lg', brand ? 'text-brand-100' : 'text-ink-600')}>{lede}</p>}
          </div>
          {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
        </div>
        {children}
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- Surfaces */

export function Surface({ className, children, as: As = 'div' }: { className?: string; children: ReactNode; as?: 'div' | 'section' | 'aside' | 'article' }) {
  return <As className={cn('rounded-card bg-white p-5 shadow-e1 ring-1 ring-ink-100 sm:p-7', className)}>{children}</As>;
}

export function SurfaceTitle({ children, aside, className }: { children: ReactNode; aside?: ReactNode; className?: string }) {
  return (
    <div className={cn('mb-5 flex items-center justify-between gap-4', className)}>
      <h2 className="font-display text-title-lg text-ink-950">{children}</h2>
      {aside}
    </div>
  );
}

/** Long-form CMS HTML (static pages, product copy, policies). */
export const proseClass =
  'text-body-lg leading-relaxed text-ink-700 [&_a]:text-brand-700 [&_a]:underline [&_a]:underline-offset-2 [&_blockquote]:border-l-2 [&_blockquote]:border-flame-500 [&_blockquote]:pl-4 [&_blockquote]:italic [&_h1]:mt-10 [&_h1]:font-display [&_h1]:text-display-lg [&_h1]:text-ink-950 [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-title-lg [&_h2]:text-ink-950 [&_h3]:mt-7 [&_h3]:font-display [&_h3]:text-title [&_h3]:text-ink-950 [&_hr]:my-8 [&_hr]:border-ink-100 [&_img]:my-6 [&_img]:rounded-card [&_li]:mt-1.5 [&_ol]:mt-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mt-4 [&_strong]:text-ink-950 [&_table]:mt-6 [&_table]:w-full [&_table]:text-body [&_td]:border-b [&_td]:border-ink-100 [&_td]:py-2 [&_td]:pr-4 [&_th]:border-b [&_th]:border-ink-200 [&_th]:py-2 [&_th]:pr-4 [&_th]:text-left [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-6 [&>*:first-child]:mt-0';

export function Prose({ html, className }: { html: string; className?: string }) {
  return <div className={cn(proseClass, className)} dangerouslySetInnerHTML={{ __html: html }} />;
}

/* ------------------------------------------------------------ Auth layout */

const authPerks = [
  { icon: Truck, text: 'Track your orders' },
  { icon: Coins, text: 'Earn Tech Coins on every order' },
  { icon: MapPin, text: 'Save addresses for faster checkout' },
];

/** Auth shell: one centred form card, with the account's benefits below it. */
export function AuthLayout({
  title,
  lede,
  children,
  footer,
  tabs,
}: {
  title: ReactNode;
  lede?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  tabs?: 'sign-in' | 'sign-up';
}) {
  return (
    <div className="bg-sand-50 font-text text-ink-900 antialiased">
      <div className="container py-8 sm:py-12 lg:py-16">
        <div className="mx-auto w-full max-w-[480px]">
          <div className="overflow-hidden rounded-card border border-ink-200 bg-white">
            {tabs && (
              <nav aria-label="Account" className="grid grid-cols-2 border-b border-ink-100 p-1.5">
                {(['sign-in', 'sign-up'] as const).map((t) => (
                  <Link
                    key={t}
                    to={`/${t}`}
                    aria-current={tabs === t ? 'page' : undefined}
                    className={cn(
                      'flex h-10 items-center justify-center rounded-control text-small font-semibold transition-colors duration-base',
                      tabs === t ? 'bg-ink-100 text-ink-950' : 'text-ink-500 hover:text-ink-900',
                    )}
                  >
                    {t === 'sign-in' ? 'Sign in' : 'Create account'}
                  </Link>
                ))}
              </nav>
            )}
            <div className="p-6 sm:p-8">
              <h1 className="font-display text-display-lg text-ink-950">{title}</h1>
              {lede && <p className="mt-2 text-body text-ink-600">{lede}</p>}
              <div className="mt-7">{children}</div>
            </div>
          </div>
          {footer && <div className="mt-6 text-center text-small text-ink-600">{footer}</div>}
          <ul className="mt-8 grid gap-3 border-t border-ink-200 pt-6 text-small text-ink-600 sm:grid-cols-3 sm:gap-4">
            {authPerks.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2 sm:flex-col sm:text-center">
                <Icon className="h-5 w-5 shrink-0 text-flame-600" aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/** "or" rule between a form and an alternative (Google sign-in). */
export function OrDivider({ label = 'or' }: { label?: string }) {
  return (
    <div className="my-6 flex items-center gap-3 text-micro uppercase text-ink-400">
      <span className="h-px flex-1 bg-ink-100" />
      {label}
      <span className="h-px flex-1 bg-ink-100" />
    </div>
  );
}

/* --------------------------------------------------------- Result screens */

/** Confirmation screens (sign-up success, email verified, reset sent). */
export function ResultPanel({
  icon = <CheckCircle2 />,
  tone = 'success',
  title,
  children,
  actions,
}: {
  icon?: ReactNode;
  tone?: 'success' | 'danger' | 'brand';
  title: ReactNode;
  children?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="bg-ink-25 font-text text-ink-900 antialiased">
      <div className="container flex justify-center py-12 sm:py-20">
        <div className="w-full max-w-[520px] animate-rise rounded-sheet bg-white p-8 text-center shadow-e2 ring-1 ring-ink-100 sm:p-10">
          <span
            className={cn(
              'mx-auto flex h-16 w-16 animate-pop items-center justify-center rounded-full [&_svg]:h-8 [&_svg]:w-8',
              tone === 'success' && 'bg-success-50 text-success-600',
              tone === 'danger' && 'bg-danger-50 text-danger-600',
              tone === 'brand' && 'bg-brand-50 text-brand-700',
            )}
          >
            {icon}
          </span>
          <h1 className="mt-6 font-display text-display-lg text-ink-950">{title}</h1>
          {children && <div className="mt-3 text-body-lg text-ink-600">{children}</div>}
          {actions && <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">{actions}</div>}
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------- RVF-bound DS fields */

/**
 * DS inputs wired to the surrounding RVF form: value, blur validation and
 * the field error all come from `useField(name)`.
 */
export function FormInput({ name, onChange, ...props }: InputProps & { name: string }) {
  const field = useField(name);
  const { onChange: rvfChange, ...rvf } = field.getInputProps();
  return (
    <Input
      {...props}
      {...rvf}
      name={name}
      onChange={(e) => {
        rvfChange?.(e);
        onChange?.(e);
      }}
      error={field.error() ?? props.error}
    />
  );
}

export function FormTextarea({ name, ...props }: TextareaProps & { name: string }) {
  const field = useField(name);
  return <Textarea {...props} {...field.getInputProps()} name={name} error={field.error() ?? props.error} />;
}

/**
 * The form select: the DS custom `Select` (searchable list, keyboard support)
 * over a hidden native select that posts the value. Same props as a native
 * select with `<option>` children.
 */
export const NativeSelect = Select;

export function FormSelect({ name, ...props }: Omit<SelectProps, 'name'> & { name: string }) {
  const field = useField(name);
  return <NativeSelect {...props} {...field.getInputProps()} name={name} error={field.error() ?? props.error} />;
}
