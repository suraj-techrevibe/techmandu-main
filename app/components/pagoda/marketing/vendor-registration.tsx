import { ArrowLeft, ArrowRight, Building2, Check, FileCheck2, HandCoins, Mail, Pencil, Settings, TrendingUp, UserRound } from 'lucide-react';
import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useFetcher } from 'react-router';
import { Alert, Button, Input, Stepper } from '~/components/ds';
import { COMPANY_EMAIL } from '~/constants';
import { cn } from '~/lib/utils';
import { TEN_DIGIT_PHONE_ERROR, TEN_DIGIT_PHONE_REGEX } from '~/utils/registration-helper';
import { PageHeader } from '../page';
import { FileDrop } from './file-drop';
import { CtaBand, FaqSection, FeatureGrid, Section } from './kit';

/* ----------------------------------------------------------------- Model */

type Values = {
  businessName: string;
  address: string;
  businessRegistrationNo: string;
  panNo: string;
  ownerName: string;
  phone: string;
  email: string;
};
type Key = keyof Values;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const STEPS = [
  { title: 'Business', long: 'Business information', icon: Building2, fields: ['businessName', 'address', 'businessRegistrationNo', 'panNo'] as Key[] },
  { title: 'Contact', long: 'Contact information', icon: UserRound, fields: ['ownerName', 'phone', 'email'] as Key[] },
  { title: 'Documents', long: 'Documents upload', icon: FileCheck2, fields: [] as Key[] },
];

function validate(key: Key, v: string): string | undefined {
  const value = v.trim();
  switch (key) {
    case 'businessName':
      return value ? undefined : 'Enter your business name.';
    case 'address':
      return value ? undefined : 'Enter your business address.';
    case 'businessRegistrationNo':
      return value ? undefined : 'Enter your business registration number.';
    case 'panNo':
      return value ? undefined : 'Enter your PAN number.';
    case 'ownerName':
      return value ? undefined : "Enter the owner's name.";
    case 'phone':
      return TEN_DIGIT_PHONE_REGEX.test(v) ? undefined : TEN_DIGIT_PHONE_ERROR;
    case 'email':
      return !value ? 'Enter an email address.' : EMAIL_RE.test(v) ? undefined : 'Enter a valid email address.';
  }
}

const DOCS_ERROR = 'Please upload at least 2 documents (PAN card and shop registration certificate).';

/* ------------------------------------------------------------------ Form */

function VendorForm() {
  const fetcher = useFetcher<{ error?: string }>();
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<Values>({
    businessName: '',
    address: '',
    businessRegistrationNo: '',
    panNo: '',
    ownerName: '',
    phone: '',
    email: '',
  });
  const [touched, setTouched] = useState<Partial<Record<Key, boolean>>>({});
  const [files, setFiles] = useState<File[]>([]);
  const [docsTouched, setDocsTouched] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const submitting = fetcher.state !== 'idle';
  const serverError = fetcher.state === 'idle' ? fetcher.data?.error : undefined;

  const errorFor = (k: Key) => (touched[k] ? validate(k, values[k]) : undefined);
  const stepValid = (i: number) => (i === 2 ? files.length >= 2 : STEPS[i].fields.every((k) => !validate(k, values[k])));

  const set = (k: Key, v: string) => setValues((prev) => ({ ...prev, [k]: v }));
  const blur = (k: Key) => setTouched((t) => ({ ...t, [k]: true }));

  const focusFirstInvalid = (i: number) => {
    const bad = STEPS[i].fields.find((k) => validate(k, values[k]));
    if (bad) formRef.current?.querySelector<HTMLInputElement>(`[name="${bad}"]`)?.focus();
  };

  const goTo = (i: number) => {
    setStep(i);
    // Bring the form top into view on phones, where the step header scrolls away.
    requestAnimationFrame(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  const next = () => {
    if (!stepValid(step)) {
      setTouched((t) => ({ ...t, ...Object.fromEntries(STEPS[step].fields.map((k) => [k, true])) }));
      focusFirstInvalid(step);
      return;
    }
    goTo(step + 1);
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (step < 2) return next();
    // Earlier steps can be revisited and edited, so check them all again.
    const firstBad = [0, 1].find((i) => !stepValid(i));
    if (firstBad !== undefined) {
      setTouched(Object.fromEntries(STEPS.flatMap((s) => s.fields).map((k) => [k, true])));
      goTo(firstBad);
      return;
    }
    if (files.length < 2) {
      setDocsTouched(true);
      return;
    }
    // Same fields the old form posted; the action forwards them unchanged.
    const fd = new FormData();
    (Object.keys(values) as Key[]).forEach((k) => fd.append(k, values[k]));
    files.forEach((f) => fd.append('documents', f));
    fetcher.submit(fd, { method: 'post', encType: 'multipart/form-data' });
  };

  const field = (k: Key, props: Omit<Parameters<typeof Input>[0], 'name'>) => (
    <Input
      {...props}
      id={`vendor-${k}`}
      name={k}
      value={values[k]}
      onChange={(e) => set(k, e.target.value)}
      onBlur={() => blur(k)}
      error={errorFor(k)}
      required
    />
  );

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10">
      <form
        ref={formRef}
        method="post"
        encType="multipart/form-data"
        onSubmit={onSubmit}
        noValidate
        className="scroll-mt-36 overflow-hidden rounded-sheet bg-white shadow-e2 ring-1 ring-ink-100"
      >
        <div className="border-b border-ink-100 px-5 py-5 sm:px-8">
          <Stepper steps={STEPS.map((s) => s.title)} current={step} />
        </div>

        <div className="p-5 sm:p-8">
          <p className="ds-tabular text-micro uppercase text-flame-600">
            Step {step + 1} of {STEPS.length}
          </p>

          {/* All steps stay mounted so typed values survive Back/Continue. */}
          <fieldset className={cn(step === 0 ? 'block animate-rise' : 'hidden')} disabled={step !== 0}>
            <legend className="mt-1 font-display text-title-lg text-ink-950">Business information</legend>
            <p className="mt-1 text-body text-ink-600">Tell us about the business you'll sell as.</p>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {field('businessName', { label: 'Business name', autoComplete: 'organization' })}
              {field('address', { label: 'Business address', autoComplete: 'street-address' })}
              {field('businessRegistrationNo', { label: 'Business registration number', autoComplete: 'off' })}
              {field('panNo', { label: 'PAN number', autoComplete: 'off' })}
            </div>
          </fieldset>

          <fieldset className={cn(step === 1 ? 'block animate-rise' : 'hidden')} disabled={step !== 1}>
            <legend className="mt-1 font-display text-title-lg text-ink-950">Contact information</legend>
            <p className="mt-1 text-body text-ink-600">Who should we reach about this application?</p>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {field('ownerName', { label: 'Owner name', autoComplete: 'name' })}
              <Input
                id="vendor-phone"
                name="phone"
                label="Phone number"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                placeholder="ex: 9876543210"
                autoComplete="tel-national"
                value={values.phone}
                // Digits only, at most 10
                onChange={(e) => set('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                onBlur={() => blur('phone')}
                error={errorFor('phone')}
                required
              />
              {field('email', { label: 'Email address', type: 'email', autoComplete: 'email', fieldClassName: 'sm:col-span-2' })}
            </div>
          </fieldset>

          <fieldset className={cn(step === 2 ? 'block animate-rise' : 'hidden')} disabled={step !== 2}>
            <legend className="mt-1 font-display text-title-lg text-ink-950">Documents upload</legend>
            <p className="mt-1 text-body text-ink-600">
              Upload PAN Card (image or PDF) &amp; Shop Registration Certificate (image or PDF).
            </p>
            <div className="mt-6">
              <FileDrop
                name="documents"
                label="Your documents"
                files={files}
                onChange={(f) => {
                  setFiles(f);
                  setDocsTouched(true);
                }}
                error={docsTouched && files.length < 2 ? DOCS_ERROR : undefined}
              />
            </div>
          </fieldset>

          {serverError && (
            <div className="mt-6">
              <Alert tone="danger" title="We couldn't submit your registration">
                {serverError}
              </Alert>
            </div>
          )}
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-ink-100 bg-ink-25 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          {step > 0 ? (
            <Button type="button" variant="ghost" size="lg" leadingIcon={<ArrowLeft className="h-4 w-4" />} onClick={() => goTo(step - 1)} disabled={submitting}>
              Back
            </Button>
          ) : (
            <span className="hidden text-small text-ink-500 sm:block">All fields are required.</span>
          )}
          {step < 2 ? (
            <Button type="button" size="lg" onClick={next} trailingIcon={<ArrowRight className="h-4 w-4" />} className="sm:min-w-[180px]">
              Continue
            </Button>
          ) : (
            <Button type="submit" size="lg" variant="flame" loading={submitting} trailingIcon={<ArrowRight className="h-4 w-4" />} className="sm:min-w-[220px]">
              Continue as Vendor
            </Button>
          )}
        </div>
      </form>

      <Summary step={step} values={values} files={files} stepValid={stepValid} onEdit={goTo} />
    </div>
  );
}

/* --------------------------------------------------------------- Summary */

function Summary({
  step,
  values,
  files,
  stepValid,
  onEdit,
}: {
  step: number;
  values: Values;
  files: File[];
  stepValid: (i: number) => boolean;
  onEdit: (i: number) => void;
}) {
  const done = [0, 1, 2].filter((i) => stepValid(i)).length;
  const lines: ReactNode[][] = [
    [values.businessName, values.address, values.panNo && `PAN ${values.panNo}`],
    [values.ownerName, values.phone, values.email],
    [files.length ? `${files.length} file${files.length > 1 ? 's' : ''} attached` : ''],
  ];
  return (
    <aside className="hidden lg:sticky lg:top-36 lg:block">
      <div className="rounded-sheet bg-white p-6 shadow-e1 ring-1 ring-ink-100">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-title text-ink-950">Your application</h2>
          <span className="ds-tabular text-small font-semibold text-ink-500">{done}/3</span>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink-100">
          <span className="block h-full rounded-full bg-brand-700 transition-[width] duration-slower ease-out-expo" style={{ width: `${(done / 3) * 100}%` }} />
        </div>
        <ol className="mt-6 space-y-5">
          {STEPS.map((s, i) => {
            const complete = stepValid(i);
            const current = i === step;
            const filled = lines[i].filter(Boolean);
            return (
              <li key={s.title} className="flex gap-3">
                <span
                  className={cn(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors duration-base',
                    complete ? 'bg-brand-700 text-white' : current ? 'bg-brand-50 text-brand-700 ring-2 ring-brand-700' : 'bg-ink-100 text-ink-500',
                  )}
                >
                  {complete ? <Check className="h-4 w-4" strokeWidth={3} /> : <s.icon className="h-4 w-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className={cn('text-body font-semibold', current || complete ? 'text-ink-950' : 'text-ink-500')}>{s.long}</p>
                    {!current && i < step && (
                      <button
                        type="button"
                        onClick={() => onEdit(i)}
                        className="inline-flex h-8 items-center gap-1 rounded-control px-2 text-small font-medium text-brand-700 hover:bg-brand-50 focus-visible:outline-none focus-visible:shadow-focus"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit
                      </button>
                    )}
                  </div>
                  {filled.length > 0 ? (
                    <ul className="mt-1 space-y-0.5">
                      {filled.map((l, j) => (
                        <li key={j} className="truncate text-small text-ink-600">
                          {l}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-0.5 text-small text-ink-400">{i === 2 ? 'At least 2 documents' : 'Not started'}</p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="mt-4 rounded-card bg-ink-25 p-5 ring-1 ring-ink-100">
        <p className="text-body font-semibold text-ink-950">Need a hand?</p>
        <p className="mt-1 text-small text-ink-600">Email us and we'll help you get set up.</p>
        <a href={`mailto:${COMPANY_EMAIL}`} className="mt-3 inline-flex items-center gap-2 break-all text-small font-semibold text-brand-700 hover:underline">
          <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
          {COMPANY_EMAIL}
        </a>
      </div>
    </aside>
  );
}

/* ------------------------------------------------------------------ Page */

const FAQ = [
  {
    q: 'How can I sell on Techmandu?',
    a: "To start selling on Techmandu, create a new account using your phone number. Complete the sign-up process by verifying your email, adding your pickup address, and uploading the required documents for verification. Once your store is approved, add your first product, and you're ready to sell.",
  },
  {
    q: 'What categories can I sell on Techmandu?',
    a: "With multiple categories on Techmandu, you'll find the perfect fit for your products. However, it's essential to avoid listing counterfeit, dangerous, or prohibited items and those restricted by law or cultural norms.",
  },
  {
    q: 'How much commission does Techmandu charge?',
    a: "Opening a shop on Techmandu is free! However, a small commission is deducted from each order's payment, with rates varying based on the product category.",
  },
];

export function VendorRegistrationPage() {
  return (
    <div className="bg-ink-25 font-text text-ink-900 antialiased">
      {/* The current crumb is ink-900 in the kit; lift it on the navy header. */}
      <div className="[&_[aria-current=page]]:!text-white">
      <PageHeader
        tone="brand"
        crumbs={[{ label: 'Vendor Registration' }]}
        eyebrow="Sell on TechMandu"
        title="Become a vendor"
        lede="Register your business in three short steps. Our team will verify your details and send further information."
        actions={
          <Button asChild size="lg" variant="flame">
            <a href="#register">
              Start registration
              <ArrowRight className="h-4 w-4" />
            </a>
          </Button>
        }
      />
      </div>

      <section id="register" className="container scroll-mt-24 py-10 sm:py-14">
        <VendorForm />
      </section>

      <Section eyebrow="Benefits" title="Why sell with us" lede="You will get many features that help you grow.">
        <FeatureGrid
          items={[
            { icon: HandCoins, title: 'Save costs', text: 'Save the cost of handling calls and providing free service to your customers.' },
            { icon: Settings, title: 'Self-integration', text: 'Integrates with your systems in minutes.' },
            {
              icon: TrendingUp,
              title: 'Improve the customer experience',
              text: 'Simplify the process for your customers by removing the need to switch between devices and applications.',
            },
          ]}
        />
      </Section>

      <FaqSection
        tone="tint"
        items={FAQ}
        lede="Feel free to contact us if you have more questions."
        aside={
          <div className="flex flex-col items-start gap-3">
            <Button asChild size="lg" variant="primary">
              <a href={`mailto:${COMPANY_EMAIL}?subject=${encodeURIComponent('Vendor registration enquiry')}`}>
                <Mail className="h-4 w-4" />
                Contact us
              </a>
            </Button>
            <p className="text-small text-ink-500">
              or email us at{' '}
              <a href={`mailto:${COMPANY_EMAIL}`} className="break-all font-medium text-brand-700 hover:underline">
                {COMPANY_EMAIL}
              </a>
            </p>
          </div>
        }
      />

      <CtaBand
        eyebrow="Ready to sell?"
        title="Opening a shop on Techmandu is free."
        lede="Register your business in three short steps."
        actions={
          <>
            <Button asChild size="lg" variant="flame">
              <a href="#register">
                Start registration
                <ArrowRight className="h-4 w-4" />
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white/20 bg-white/5 text-white shadow-none hover:border-white/40 hover:bg-white/10">
              <Link to="/contact">Talk to us</Link>
            </Button>
          </>
        }
      />
    </div>
  );
}
