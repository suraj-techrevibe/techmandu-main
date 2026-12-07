import { GitCompareArrows } from 'lucide-react';
import { Link, useLocation } from 'react-router';
import { useCompare } from '~/utils/use-compare';

/** Appears once two products are picked for comparison. */
export function CompareFloatingButton() {
  const { items } = useCompare();
  const { pathname } = useLocation();
  const valid = items.filter((item) => item && item.productSlug && item.productVariantId);

  // Hidden where it would cover a primary action (checkout, the compare page
  // itself, product pages with their own sticky buy bar on phones).
  if (valid.length < 2 || pathname.startsWith('/compare') || pathname.startsWith('/checkout')) return null;

  const href =
    '/compare?' + valid.map((item, i) => `slug${i + 1}=${item.productSlug}&vid${i + 1}=${item.productVariantId}`).join('&');

  return (
    <div className={`fixed right-4 z-40 animate-rise sm:bottom-6 sm:right-6 ${pathname.startsWith('/products/') ? 'bottom-24 md:bottom-6' : 'bottom-4'}`}>
      <Link
        to={href}
        aria-label={`Compare ${valid.length} products`}
        className="flex h-12 items-center gap-2.5 rounded-full bg-brand-700 pl-4 pr-2 font-text text-small font-semibold text-white shadow-e4 transition-[transform,background-color] duration-base ease-out-expo hover:-translate-y-0.5 hover:bg-brand-800 active:scale-[0.97]"
      >
        <GitCompareArrows className="h-[18px] w-[18px]" />
        Compare
        <span className="ds-tabular flex h-8 min-w-8 items-center justify-center rounded-full bg-flame-600 px-2 text-small">{valid.length}</span>
      </Link>
    </div>
  );
}
