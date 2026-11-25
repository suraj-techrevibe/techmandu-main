import { ArrowLeft, Home, Search } from 'lucide-react';
import { Form, Link } from 'react-router';
import { Button } from '~/components/ds';

/** 404 body, rendered inside the normal header and footer. */
export default function NotFoundPage({
  title = 'We couldn’t find that page',
  message = 'The link may be old, or the page may have moved. Try a search, or head back to the shop.',
  code = '404',
}: {
  title?: string;
  message?: string;
  code?: string;
}) {
  return (
    <div className="relative overflow-hidden bg-ink-25 font-text text-ink-900 antialiased">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_60%_at_50%_0%,theme(colors.brand.100),transparent_70%)]" />
      <div className="container relative flex flex-col items-center py-16 text-center sm:py-24">
        <p className="ds-tabular animate-rise bg-gradient-to-b from-brand-700 to-brand-400 bg-clip-text font-display text-[clamp(5rem,18vw,10rem)] font-bold leading-none text-transparent">
          {code}
        </p>
        <h1 className="mt-4 animate-rise font-display text-display-lg text-ink-950 [animation-delay:60ms]">{title}</h1>
        <p className="mt-3 max-w-md animate-rise text-body-lg text-ink-600 [animation-delay:120ms]">{message}</p>

        <Form action="/search" method="get" role="search" className="mt-8 flex w-full max-w-md animate-rise gap-2 [animation-delay:180ms]">
          <label className="relative flex-1">
            <span className="sr-only">Search products</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink-400" />
            <input
              name="q"
              type="search"
              placeholder="Search products"
              className="h-12 w-full rounded-control border border-ink-200 bg-white pl-10 pr-3 text-body shadow-e1 transition-[border-color,box-shadow] duration-base placeholder:text-ink-400 focus:border-brand-500 focus:shadow-focus focus:outline-none focus:ring-0"
            />
          </label>
          <Button type="submit" size="lg" className="h-12">
            Search
          </Button>
        </Form>

        <div className="mt-6 flex animate-rise flex-wrap justify-center gap-2 [animation-delay:240ms]">
          <Button asChild variant="outline">
            <Link to="/">
              <Home className="h-4 w-4" />
              Home
            </Link>
          </Button>
          <Button variant="ghost" onClick={() => window.history.back()} leadingIcon={<ArrowLeft className="h-4 w-4" />}>
            Go back
          </Button>
        </div>
      </div>
    </div>
  );
}
