import { ArrowRight, PackageSearch } from 'lucide-react';
import { Link } from 'react-router';
import { Button } from '~/components/ds';
import { AccountHeading } from '~/components/pagoda/account/shell';
import { Surface } from '~/components/pagoda/page';
import { TrackOrderForm } from '~/components/pagoda/track-order';

export default function Tracking() {
  return (
    <div>
      <AccountHeading title="Track an order" lede="Enter the order code from your confirmation email to see where it is." />
      <Surface>
        <div className="flex items-start gap-4">
          <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700 sm:flex">
            <PackageSearch className="h-6 w-6" />
          </span>
          <TrackOrderForm className="flex-1" />
        </div>
      </Surface>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-card bg-white px-5 py-4 ring-1 ring-ink-100">
        <p className="text-body text-ink-700">Ordered while signed in? Your orders are all in one place.</p>
        <Button asChild variant="outline" size="sm" className="h-10">
          <Link to="/account/history">
            View my orders
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
