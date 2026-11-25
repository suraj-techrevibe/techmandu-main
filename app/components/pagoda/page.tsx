import { useField } from '@rvf/react-router';
import { CheckCircle2, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Breadcrumbs, Input, Textarea, type InputProps, type TextareaProps } from '~/components/ds';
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
        brand ? 'border-brand-900 bg-brand-950 text-white' : 'border-ink-100 bg-ink-25',
      )}
    >
      {brand && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_85%_0%,theme(colors.flame.500/0.25),transparent_60%),radial-gradient(50%_70%_at_0%_100%,theme(colors.brand.500/0.35),transparent_60%)]"
        />
      )}
      <div className={cn('container relative', brand ? 'py-12 sm:py-16' : 'py-8 sm:py-10')}>
        {crumbs && (
          <div className={cn(brand && '[&_a]:text-brand-200 [&_a:hover]:text-white [&_li]:text-brand-100 [&_svg]:text-brand-400 [&_[aria-current=page]]:!text-white')}>
            <Breadcrumbs items={[{ label: 'Home', href: '/' }, ...crumbs]} />
          </div>
        )}
        <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
          <div className="min-w-0 max-w-3xl">
            {eyebrow && <p className={cn('text-micro uppercase', brand ? 'text-flame-300' : 'text-flame-600')}>{eyebrow}</p>}
            <h1 className={cn('mt-1 font-display', brand ? 'text-display-2xl' : 'text-display-xl', brand ? 'text-white' : 'text-ink-950')}>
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
  { icon: Truck, text: 'Track every order from checkout to doorstep' },
  { icon: Sparkles, text: 'Earn Tech Coins on every purchase' },
  { icon: ShieldCheck, text: 'Saved addresses for one-tap checkout' },
];

/**
 * Two-column auth shell: a navy story panel (desktop only) beside the form
 * card. On phones the form is the whole page, no scrolling past marketing.
 */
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
    <div className="bg-ink-25 font-text text-ink-900 antialiased">
      <div className="container grid items-stretch gap-8 py-8 sm:py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,480px)] lg:gap-12 lg:py-16">
        <aside className="relative hidden overflow-hidden rounded-sheet bg-brand-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_60%_at_100%_0%,theme(colors.flame.500/0.3),transparent_60%),radial-gradient(60%_60%_at_0%_100%,theme(colors.brand.500/0.4),transparent_60%)]"
          />
          <div className="relative">
            <p className="text-micro uppercase text-flame-300">TechMandu account</p>
            <p className="mt-3 max-w-md font-display text-display-lg">Nepal&rsquo;s tech store, with you in the loop.</p>
          </div>
          <ul className="relative mt-10 space-y-4">
            {authPerks.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-body-lg text-brand-100">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-flame-300">
                  <Icon className="h-5 w-5" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </aside>

        <div className="mx-auto w-full max-w-[480px]">
          <div className="overflow-hidden rounded-sheet bg-white shadow-e2 ring-1 ring-ink-100">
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

/** A native select styled as a DS control, for forms that must post a value. */
export function NativeSelect({
  label,
  error,
  hint,
  id,
  name,
  children,
  className,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label?: ReactNode; error?: string; hint?: ReactNode; name: string }) {
  const sid = id ?? name;
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={sid} className="text-small font-medium text-ink-800">
          {label}
        </label>
      )}
      <select
        id={sid}
        name={name}
        aria-invalid={!!error || undefined}
        className={cn(
          'h-11 w-full appearance-none rounded-control border bg-white bg-[length:16px] bg-[right_12px_center] bg-no-repeat pl-3.5 pr-10 font-text text-body text-ink-950',
          "bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")]",
          'transition-[border-color,box-shadow] duration-base ease-out-expo hover:border-ink-300 focus:border-brand-500 focus:shadow-focus focus:outline-none focus:ring-0',
          error ? 'border-danger-500' : 'border-ink-200',
          className,
        )}
        {...props}
      >
        {children}
      </select>
      {error ? <p className="text-small text-danger-600">{error}</p> : hint ? <p className="text-small text-ink-500">{hint}</p> : null}
    </div>
  );
}

export function FormSelect({ name, ...props }: Omit<Parameters<typeof NativeSelect>[0], 'name'> & { name: string }) {
  const field = useField(name);
  return <NativeSelect {...props} {...field.getInputProps()} name={name} error={field.error() ?? props.error} />;
}
