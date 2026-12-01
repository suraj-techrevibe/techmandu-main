import { ArrowRight, Check, Facebook, Instagram, Linkedin, Mail, MapPin, Phone, Twitter, Youtube } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useFetcher } from 'react-router';
import { PaymentMarks } from './payment-marks';
import { Spinner } from '~/components/ds';
import { COMPANY_ADDRESS, COMPANY_EMAIL, COMPANY_PHONE } from '~/constants';
import { cn } from '~/lib/utils';
import { useRootLoader } from '~/utils/use-root-loader';
import logoMark from '~/assets/images/logo-mark.png';

function Newsletter() {
  const fetcher = useFetcher<{ success?: boolean; message?: string }>();
  const [email, setEmail] = useState('');
  const done = fetcher.data?.success;
  useEffect(() => {
    if (done) setEmail('');
  }, [done]);
  return (
    <fetcher.Form method="post" action="/api/newsletter" className="w-full max-w-md">
      <label htmlFor="footer-email" className="text-body font-semibold text-ink-950">
        Newsletter
      </label>
      <p className="mt-1 text-small text-ink-600">New products and offers, by email.</p>
      <div className="mt-4 flex h-12 items-center rounded-full bg-ink-50 p-1 ring-1 ring-inset ring-ink-200 transition-shadow focus-within:bg-white focus-within:ring-2 focus-within:ring-brand-500">
        <input
          id="footer-email"
          name="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="h-full min-w-0 flex-1 border-0 bg-transparent px-4 text-body text-ink-950 placeholder:text-ink-400 focus:outline-none focus:ring-0"
        />
        <button
          type="submit"
          disabled={fetcher.state !== 'idle'}
          className="group/sub flex h-10 items-center gap-1.5 rounded-full bg-flame-600 px-4 text-small font-semibold text-white transition-[background-color,transform] duration-fast hover:bg-flame-700 active:scale-95 disabled:opacity-60"
        >
          {done ? 'Subscribed' : 'Subscribe'}
          {fetcher.state !== 'idle' ? (
            <Spinner className="h-4 w-4" />
          ) : done ? (
            <Check className="h-4 w-4 animate-pop" />
          ) : (
            <ArrowRight className="h-4 w-4 transition-transform duration-base group-hover/sub:translate-x-0.5" />
          )}
        </button>
      </div>
      {fetcher.data && !done && fetcher.data.message && <p className="mt-2 text-small text-danger-600">{fetcher.data.message}</p>}
    </fetcher.Form>
  );
}

export function PagodaFooter() {
  const { staticPages, socialLinks, topLevelCollections } = useRootLoader();
  const pages = (group: string) =>
    (staticPages.items ?? []).filter((p) => p?.group?.slug?.includes(group)).map((p) => ({ label: p.title, to: `/static/${p.slug}` }));
  const shop = topLevelCollections
    .flatMap((t) => t.children ?? [])
    .slice(0, 6)
    .map((c) => ({ label: c.name, to: `/collections/${c.slug}` }));
  const columns = [
    { title: 'Shop', links: shop },
    { title: 'Company', links: [...pages('company'), { label: 'TechMandu for Business', to: '/techmandu-for-business' }, { label: 'IT Solutions', to: '/itsolutions' }] },
    { title: 'Help', links: [{ label: 'Track your order', to: '/track-order' }, ...pages('useful'), ...pages('contact'), { label: 'Contact us', to: '/contact' }] },
  ];
  const social = [
    ['facebook', socialLinks?.facebook, Facebook],
    ['instagram', socialLinks?.instagram, Instagram],
    ['twitter', socialLinks?.twitter, Twitter],
    ['linkedin', socialLinks?.linkedin, Linkedin],
    ['youtube', socialLinks?.youtube, Youtube],
  ].filter(([, href]) => href) as [string, string, typeof Facebook][];

  return (
    <footer className="relative mt-24 overflow-hidden border-t border-ink-200 bg-white font-text text-ink-700">
      <div className="container relative py-16">
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          <div className="max-w-sm">
            {/* Same logo + name lockup as the header. */}
            <Link
              to="/"
              aria-label="TechMandu home"
              className="inline-flex items-center gap-3 rounded-control focus-visible:outline-none focus-visible:shadow-focus"
            >
              <img src={logoMark} alt="" width={306} height={288} className="h-12 w-auto" loading="lazy" />
              <span className="font-display text-[26px] font-bold tracking-[-0.03em] text-brand-700">
                Tech<span className="text-flame-600">Mandu</span>
              </span>
            </Link>
            <p className="mt-4 text-body text-ink-600">Genuine gadgets and IT services from Kathmandu, delivered across Nepal.</p>
          </div>
          <Newsletter />
        </div>

        <hr className="my-12 border-ink-200" />

        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1.2fr]">
          {columns.map((col) => (
            <div key={col.title}>
              <h2 className="text-micro uppercase text-ink-500">{col.title}</h2>
              <ul className="mt-4 grid gap-2.5">
                {col.links.map((l) => (
                  <li key={l.to + l.label}>
                    <Link to={l.to} className="group/fl inline-flex items-center gap-1 text-body text-ink-700 transition-colors hover:text-brand-700">
                      {l.label}
                      <ArrowRight className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-[opacity,transform] duration-base group-hover/fl:translate-x-0 group-hover/fl:opacity-100" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h2 className="text-micro uppercase text-ink-500">Talk to us</h2>
            <ul className="mt-4 grid gap-3 text-body">
              <li>
                <a href={`tel:${COMPANY_PHONE.replace(/\s/g, '')}`} className="flex items-center gap-3 transition-colors hover:text-brand-700">
                  <Phone className="h-4 w-4 text-flame-600" aria-hidden="true" />
                  {COMPANY_PHONE}
                </a>
              </li>
              <li>
                <a href={`mailto:${COMPANY_EMAIL}`} className="flex items-center gap-3 transition-colors hover:text-brand-700">
                  <Mail className="h-4 w-4 text-flame-600" aria-hidden="true" />
                  {COMPANY_EMAIL}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-flame-600" aria-hidden="true" />
                {COMPANY_ADDRESS}
              </li>
            </ul>
            {social.length > 0 && (
              <div className="mt-6 flex gap-2">
                {social.map(([name, href, Icon]) => (
                  <a
                    key={name}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={name}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-ink-100 text-ink-700 transition-[background-color,color,transform] duration-fast hover:-translate-y-0.5 hover:bg-brand-700 hover:text-white"
                  >
                    <Icon className="h-[18px] w-[18px]" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className={cn('mt-14 flex flex-col justify-between gap-4 border-t border-ink-200 pt-6 text-small text-ink-500 sm:flex-row')}>
          <p>© {new Date().getFullYear()} TechMandu. Made in Kathmandu.</p>
          <PaymentMarks size="sm" />
        </div>
      </div>
    </footer>
  );
}
