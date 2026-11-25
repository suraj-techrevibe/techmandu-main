import { ArrowRight, Check, Facebook, Instagram, Linkedin, Mail, MapPin, Phone, Twitter, Youtube } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useFetcher } from 'react-router';
import { PaymentMarks } from './payment-marks';
import { Spinner } from '~/components/ds';
import { COMPANY_ADDRESS, COMPANY_EMAIL, COMPANY_PHONE } from '~/constants';
import { cn } from '~/lib/utils';
import { useRootLoader } from '~/utils/use-root-loader';
import logo from '~/assets/images/navLogo.png';

function Newsletter() {
  const fetcher = useFetcher<{ success?: boolean; message?: string }>();
  const [email, setEmail] = useState('');
  const done = fetcher.data?.success;
  useEffect(() => {
    if (done) setEmail('');
  }, [done]);
  return (
    <fetcher.Form method="post" action="/api/newsletter" className="w-full max-w-md">
      <label htmlFor="footer-email" className="text-body font-semibold text-white">
        Deals worth opening
      </label>
      <p className="mt-1 text-small text-brand-200">New launches and real discounts, about once a week. No spam.</p>
      <div className="mt-4 flex h-12 items-center rounded-full bg-white/10 p-1 ring-1 ring-inset ring-white/15 transition-shadow focus-within:ring-2 focus-within:ring-flame-400">
        <input
          id="footer-email"
          name="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="h-full min-w-0 flex-1 border-0 bg-transparent px-4 text-body text-white placeholder:text-brand-300 focus:outline-none focus:ring-0"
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
      {fetcher.data && !done && fetcher.data.message && <p className="mt-2 text-small text-flame-300">{fetcher.data.message}</p>}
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
    <footer className="relative mt-24 overflow-hidden bg-brand-950 font-text text-brand-100">
      <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.05]" aria-hidden="true">
        <defs>
          <pattern id="footer-grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40 0H0v40" fill="none" stroke="white" strokeWidth="1" />
            <circle cx="0" cy="0" r="1.5" fill="white" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#footer-grid)" />
      </svg>
      <div className="container relative py-16">
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          <div className="max-w-sm">
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="rounded-[14px] bg-white p-1.5">
                <img src={logo} alt="" className="h-10 w-10 object-contain" />
              </span>
              <span className="font-display text-[26px] font-bold tracking-[-0.03em] text-white">
                Tech<span className="text-flame-500">Mandu</span>
              </span>
            </Link>
            <p className="mt-4 text-body text-brand-200">Genuine gadgets and IT services from Kathmandu, delivered across Nepal.</p>
          </div>
          <Newsletter />
        </div>

        <hr className="my-12 border-white/10" />

        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1.2fr]">
          {columns.map((col) => (
            <div key={col.title}>
              <h2 className="text-micro uppercase text-brand-300">{col.title}</h2>
              <ul className="mt-4 grid gap-2.5">
                {col.links.map((l) => (
                  <li key={l.to + l.label}>
                    <Link to={l.to} className="group/fl inline-flex items-center gap-1 text-body text-brand-100 transition-colors hover:text-white">
                      {l.label}
                      <ArrowRight className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-[opacity,transform] duration-base group-hover/fl:translate-x-0 group-hover/fl:opacity-100" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h2 className="text-micro uppercase text-brand-300">Talk to us</h2>
            <ul className="mt-4 grid gap-3 text-body">
              <li>
                <a href={`tel:${COMPANY_PHONE.replace(/\s/g, '')}`} className="flex items-center gap-3 hover:text-white">
                  <Phone className="h-4 w-4 text-flame-400" aria-hidden="true" />
                  {COMPANY_PHONE}
                </a>
              </li>
              <li>
                <a href={`mailto:${COMPANY_EMAIL}`} className="flex items-center gap-3 hover:text-white">
                  <Mail className="h-4 w-4 text-flame-400" aria-hidden="true" />
                  {COMPANY_EMAIL}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-flame-400" aria-hidden="true" />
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
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-[background-color,transform] duration-fast hover:-translate-y-0.5 hover:bg-flame-600"
                  >
                    <Icon className="h-[18px] w-[18px]" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className={cn('mt-14 flex flex-col justify-between gap-4 border-t border-white/10 pt-6 text-small text-brand-300 sm:flex-row')}>
          <p>© {new Date().getFullYear()} TechMandu. Made in Kathmandu.</p>
          <PaymentMarks size="sm" />
        </div>
      </div>
    </footer>
  );
}
