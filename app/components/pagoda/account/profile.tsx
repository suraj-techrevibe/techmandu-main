import { Link } from 'react-router';
import { ValidatedForm, useFormContext, type Validator } from '@rvf/react-router';
import { Camera, Check, ImageUp, KeyRound, Mail, Phone, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useRouteLoaderData, type FetcherWithComponents } from 'react-router';
import { Alert, Badge, Button, Input, Sheet } from '~/components/ds';
import { FormInput } from '~/components/pagoda/page';
import { cn } from '~/lib/utils';
import type { RootLoaderData } from '~/root';
import { CardHeading } from './order';

/* ------------------------------------------------------------- Sections */

export function Section({ icon, title, lede, children, className, aside }: { icon: ReactNode; title: ReactNode; lede?: ReactNode; children: ReactNode; className?: string; aside?: ReactNode }) {
  return (
    <section className={cn('rounded-card bg-white p-5 shadow-e1 ring-1 ring-ink-100 sm:p-7', className)}>
      <CardHeading icon={icon} aside={aside}>
        {title}
      </CardHeading>
      {lede && <p className="-mt-2 mb-5 text-body text-ink-600">{lede}</p>}
      {children}
    </section>
  );
}

/* --------------------------------------------------------- Details form */

export function DetailsForm({
  validator,
  firstName,
  lastName,
  phoneNumber,
  pending,
  saved,
}: {
  validator: Validator<any>;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  pending: boolean;
  saved: boolean;
}) {
  return (
    <ValidatedForm validator={validator} method="post" preventScrollReset defaultValues={{ firstName, lastName, phoneNumber }}>
      <input type="hidden" name="intent" value="updateDetails" />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormInput name="firstName" label="First name" autoComplete="given-name" />
        <FormInput name="lastName" label="Last name" autoComplete="family-name" />
        <div className="sm:col-span-2">
          <FormInput name="phoneNumber" label="Phone number" type="tel" inputMode="tel" autoComplete="tel" optional leadingIcon={<Phone />} />
        </div>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <Button type="submit" loading={pending}>
          Save changes
        </Button>
        {saved && !pending && (
          <span role="status" className="flex animate-rise items-center gap-1.5 text-small font-semibold text-success-700">
            <Check className="h-4 w-4" /> Saved
          </span>
        )}
      </div>
    </ValidatedForm>
  );
}

/* -------------------------------------------------------- Password form */

function strengthOf(pw: string) {
  if (!pw) return { score: 0, label: '' };
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  const score = Math.max(1, Math.min(4, s));
  return { score, label: ['', 'Weak', 'Fair', 'Good', 'Strong'][score] };
}

function PasswordFields({ withConfirm, showRules, success }: { withConfirm?: boolean; showRules?: boolean; success?: boolean }) {
  const form = useFormContext<Record<string, string>>();
  const pw = (form.value('newPassword') as string | undefined) ?? '';
  const { score, label } = strengthOf(pw);

  useEffect(() => {
    if (success) form.resetForm();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [success]);

  const rules = [
    { text: 'At least 8 characters', met: pw.length >= 8 },
    { text: 'One lowercase letter', met: /[a-z]/.test(pw) },
    { text: 'One special character', met: /[^A-Za-z0-9]/.test(pw) },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2 sm:max-w-[calc(50%-0.5rem)]">
        <FormInput name="currentPassword" label="Current password" type="password" autoComplete="current-password" />
      </div>
      <div>
        <FormInput name="newPassword" label="New password" type="password" autoComplete="new-password" />
        {pw && (
          <div className="mt-2.5 animate-rise" aria-live="polite">
            <div className="flex gap-1" aria-hidden="true">
              {[1, 2, 3, 4].map((i) => (
                <span
                  key={i}
                  className={cn(
                    'h-1 flex-1 rounded-full transition-colors duration-slow',
                    i <= score
                      ? score === 1
                        ? 'bg-danger-500'
                        : score === 2
                          ? 'bg-warning-500'
                          : score === 3
                            ? 'bg-brand-500'
                            : 'bg-success-500'
                      : 'bg-ink-100',
                  )}
                />
              ))}
            </div>
            <p className="mt-1.5 text-small text-ink-500">
              Strength: <span className="font-semibold text-ink-800">{label}</span>
            </p>
          </div>
        )}
      </div>
      {withConfirm && <FormInput name="confirmPassword" label="Confirm new password" type="password" autoComplete="new-password" />}
      {showRules && (
        <ul className="grid gap-1.5 sm:col-span-2">
          {rules.map((r) => (
            <li key={r.text} className={cn('flex items-center gap-2 text-small transition-colors', r.met ? 'text-success-700' : 'text-ink-500')}>
              <span
                className={cn(
                  'flex h-4 w-4 items-center justify-center rounded-full transition-colors',
                  r.met ? 'bg-success-500 text-white' : 'bg-ink-100',
                )}
              >
                {r.met && <Check className="h-3 w-3 animate-pop" strokeWidth={3} />}
              </span>
              {r.text}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function PasswordForm({
  validator,
  intent,
  withConfirm,
  showRules,
  pending,
  error,
  errorTitle = "Couldn't change your password",
  success,
}: {
  validator: Validator<any>;
  intent?: string;
  withConfirm?: boolean;
  showRules?: boolean;
  pending: boolean;
  error?: string;
  errorTitle?: string;
  success?: boolean;
}) {
  return (
    <ValidatedForm validator={validator} method="post" preventScrollReset>
      {intent && <input type="hidden" name="intent" value={intent} />}
      <div className="space-y-5">
        {error && (
          <Alert tone="danger" title={errorTitle}>
            {error}
          </Alert>
        )}
        {success && <Alert tone="success" title="Password updated">Use your new password next time you sign in.</Alert>}
        <PasswordFields withConfirm={withConfirm} showRules={showRules} success={success} />
        <Button type="submit" loading={pending} leadingIcon={<KeyRound className="h-4 w-4" />}>
          Update password
        </Button>
      </div>
    </ValidatedForm>
  );
}

/* ---------------------------------------------------------- Email sheet */

export function EmailSheet({
  open,
  onOpenChange,
  currentEmail,
  validator,
  fetcher,
  error,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  currentEmail: string;
  validator: Validator<any>;
  fetcher: FetcherWithComponents<unknown>;
  error?: string;
}) {
  const pending = fetcher.state !== 'idle';
  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title="Change email"
      description="We'll send a confirmation link to the new address."
      footer={
        <div className="grid grid-cols-2 gap-3">
          <Button type="button" variant="outline" size="lg" onClick={() => onOpenChange(false)} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" form="account-email-form" size="lg" loading={pending}>
            Send link
          </Button>
        </div>
      }
    >
      <ValidatedForm id="account-email-form" validator={validator} method="post" fetcher={fetcher as any} preventScrollReset>
        <input type="hidden" name="intent" value="requestUpdateEmail" />
        <div className="space-y-4">
          {error && (
            <Alert tone="danger" title="Couldn't change your email">
              {error}
            </Alert>
          )}
          <Input label="Current email" value={currentEmail} disabled readOnly leadingIcon={<Mail />} />
          <FormInput name="newEmail" label="New email" type="email" inputMode="email" autoComplete="email" />
          <FormInput name="password" label="Your password" type="password" autoComplete="current-password" hint="To confirm it's you." />
        </div>
      </ValidatedForm>
    </Sheet>
  );
}

/* --------------------------------------------------------- Avatar sheet */

export function AvatarSheet({ open, onOpenChange, userId, onSuccess }: { open: boolean; onOpenChange: (o: boolean) => void; userId: string; onSuccess: (url: string) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const { backendUrl } = useRouteLoaderData('root') as RootLoaderData;

  const reset = () => {
    setFile(null);
    setPreview(null);
    setError(null);
  };

  const pick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) return setError('File size must be less than 5MB');
    if (!f.type.startsWith('image/')) return setError('Please upload an image file');
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setError(null);
  };

  const upload = async () => {
    if (!file) return;
    setBusy(true);
    setError(null);
    const formData = new FormData();
    formData.append('files', file);
    try {
      const response = await fetch(`${backendUrl}/dp/upload/${userId}`, { method: 'POST', body: formData });
      if (!response.ok) throw new Error('Failed to upload image');
      const data = (await response.json()) as any;
      onSuccess(data.url || data.imageUrl || preview || '');
      reset();
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(o) => {
        if (!o) reset();
        onOpenChange(o);
      }}
      title="Profile photo"
      description="PNG, JPG or WEBP, up to 5MB."
      footer={
        <div className="grid grid-cols-2 gap-3">
          <Button type="button" variant="outline" size="lg" onClick={() => onOpenChange(false)} disabled={busy}>
            Cancel
          </Button>
          <Button type="button" size="lg" onClick={upload} loading={busy} disabled={!file}>
            Save photo
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <input ref={input} type="file" accept="image/*" onChange={pick} className="sr-only" id="avatar-file" />
        <label
          htmlFor="avatar-file"
          className={cn(
            'group/drop flex cursor-pointer flex-col items-center justify-center gap-3 rounded-card border-2 border-dashed p-8 text-center transition-colors',
            preview ? 'border-brand-200 bg-brand-50/40' : 'border-ink-200 hover:border-brand-300 hover:bg-ink-25',
          )}
        >
          {preview ? (
            <img src={preview} alt="New profile photo preview" className="h-32 w-32 animate-pop rounded-full object-cover ring-4 ring-white shadow-e2" />
          ) : (
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-50 text-brand-700 transition-transform duration-base ease-spring group-hover/drop:scale-110">
              <ImageUp className="h-7 w-7" />
            </span>
          )}
          <span className="text-body font-semibold text-ink-900">{preview ? 'Choose a different photo' : 'Choose a photo'}</span>
        </label>
        {error && <Alert tone="danger" title={error} />}
      </div>
    </Sheet>
  );
}

/* --------------------------------------------------------- Profile card */

export function ProfileCard({
  name,
  email,
  phone,
  avatar,
  pendingEmail,
  onChangePhoto,
  onChangeEmail,
}: {
  name: string;
  email: string;
  phone?: string | null;
  avatar: ReactNode;
  pendingEmail?: string;
  onChangePhoto: () => void;
  onChangeEmail: () => void;
}) {
  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
      <button
        type="button"
        onClick={onChangePhoto}
        aria-label="Change profile photo"
        className="group/avatar relative w-fit shrink-0 rounded-full focus-visible:outline-none focus-visible:shadow-focus"
      >
        {avatar}
        <span className="absolute -bottom-0.5 -right-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-white text-ink-700 shadow-e2 ring-1 ring-ink-100 transition-transform duration-base ease-spring group-hover/avatar:scale-110">
          <Camera className="h-4 w-4" />
        </span>
      </button>
      <div className="min-w-0 flex-1">
        <p className="truncate font-display text-title-lg text-ink-950">{name}</p>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-body text-ink-600">
          <span className="flex min-w-0 items-center gap-1.5">
            <Mail className="h-4 w-4 shrink-0 text-ink-400" aria-hidden="true" />
            <span className="truncate">{email}</span>
          </span>
          <Button variant="link" size="sm" onClick={onChangeEmail} className="h-10">
            Change
          </Button>
        </div>
        {phone && (
          <p className="flex items-center gap-1.5 text-body text-ink-600">
            <Phone className="h-4 w-4 shrink-0 text-ink-400" aria-hidden="true" />
            <span className="ds-tabular">{phone}</span>
          </p>
        )}
        {pendingEmail && (
          <p className="mt-2 flex flex-wrap items-center gap-2 text-small text-ink-600">
            <Badge tone="warning" size="sm">
              Awaiting confirmation
            </Badge>
            <span className="break-all">{pendingEmail}</span>
          </p>
        )}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------- Danger zone */

/**
 * Self-service deletion isn't built yet, so this asks the team to do it
 * rather than offering a button that does nothing.
 */
export function DeleteAccountCard(_: { onConfirm?: () => void; pending?: boolean }) {
  return (
    <section className="rounded-card bg-white p-5 ring-1 ring-ink-100 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0 max-w-xl">
          <h2 className="font-display text-title text-ink-950">Delete account</h2>
          <p className="mt-1 text-body text-ink-600">Want your account and details removed? Send us a request and our team will take care of it.</p>
        </div>
        <Button asChild variant="outline" className="text-danger-700 hover:border-danger-200 hover:bg-danger-50">
          <Link to="/contact">
            <Trash2 className="h-4 w-4" />
            Request deletion
          </Link>
        </Button>
      </div>
    </section>
  );
}

