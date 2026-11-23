import { Link, useLocation, useNavigation } from '@remix-run/react';
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { ComponentProps } from 'react';
import { Select } from '~/components/Select';
import { cn } from '~/lib/utils';

export type PaginationProps = {
  appliedPaginationLimit: number;
  allowedPaginationLimits: Set<number>;
  totalItems: number;
  appliedPaginationPage: number;
  /** Number of items rendered on the current page, for the "Showing x–y" summary. */
  itemsOnPage?: number;
};

type PageItem = number | 'start-ellipsis' | 'end-ellipsis';

/**
 * Page numbers to render, always including the first and last page and
 * `siblings` pages either side of the current one, with ellipses in the gaps.
 * The returned list always has the same length once there are enough pages,
 * so the control doesn't jump around while paging.
 */
export function getPageItems(
  currentPage: number,
  totalPages: number,
  siblings = 1,
): PageItem[] {
  const range = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, i) => from + i);

  // first + last + current + siblings + two ellipses
  const maxItems = siblings * 2 + 5;
  if (totalPages <= maxItems) {
    return range(1, totalPages);
  }

  const leftSibling = Math.max(currentPage - siblings, 1);
  const rightSibling = Math.min(currentPage + siblings, totalPages);
  const showStartEllipsis = leftSibling > 2;
  const showEndEllipsis = rightSibling < totalPages - 1;
  const edgeCount = siblings * 2 + 3;

  if (!showStartEllipsis) {
    return [...range(1, edgeCount), 'end-ellipsis', totalPages];
  }
  if (!showEndEllipsis) {
    return [
      1,
      'start-ellipsis',
      ...range(totalPages - edgeCount + 1, totalPages),
    ];
  }
  return [
    1,
    'start-ellipsis',
    ...range(leftSibling, rightSibling),
    'end-ellipsis',
    totalPages,
  ];
}

export function Pagination({
  appliedPaginationLimit,
  allowedPaginationLimits,
  totalItems,
  appliedPaginationPage,
  itemsOnPage,
  className,
  ...props
}: PaginationProps & ComponentProps<'div'>) {
  const navigation = useNavigation();
  const location = useLocation();
  const isLoading = navigation.state !== 'idle';

  const totalPages = Math.max(
    1,
    Math.ceil(totalItems / appliedPaginationLimit),
  );
  const currentPage = Math.min(appliedPaginationPage, totalPages);
  const hasPrev = currentPage > 1;
  const hasNext = currentPage < totalPages;

  const from =
    totalItems === 0 ? 0 : (currentPage - 1) * appliedPaginationLimit + 1;
  const to = Math.min(
    from + (itemsOnPage ?? appliedPaginationLimit) - 1,
    totalItems,
  );

  // Keep every current filter / sort / search param and only swap the page.
  const hrefForPage = (page: number) => {
    const params = new URLSearchParams(location.search);
    if (page <= 1) {
      params.delete('page');
    } else {
      params.set('page', String(page));
    }
    const query = params.toString();
    return `${location.pathname}${query ? `?${query}` : ''}`;
  };

  const baseButton =
    'inline-flex h-9 min-w-9 items-center justify-center rounded-lg text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40';
  const idleButton =
    'border border-gray-200 bg-white text-gray-700 hover:border-primary/40 hover:bg-primary/5 hover:text-primary';
  const disabledButton =
    'border border-gray-100 bg-gray-50 text-gray-300 cursor-not-allowed';

  const renderPrevNext = (direction: 'prev' | 'next') => {
    const enabled = direction === 'prev' ? hasPrev : hasNext;
    const target = direction === 'prev' ? currentPage - 1 : currentPage + 1;
    const label = direction === 'prev' ? 'Previous' : 'Next';
    const Icon = direction === 'prev' ? ChevronLeft : ChevronRight;
    const content = (
      <>
        {direction === 'prev' && <Icon className="h-4 w-4" />}
        <span className="hidden md:inline">{label}</span>
        {direction === 'next' && <Icon className="h-4 w-4" />}
      </>
    );
    const classes = cn(baseButton, 'gap-1 px-2.5 md:px-3');

    return enabled ? (
      <Link
        to={hrefForPage(target)}
        aria-label={`${label} page`}
        className={cn(classes, idleButton)}
      >
        {content}
      </Link>
    ) : (
      <span aria-disabled="true" className={cn(classes, disabledButton)}>
        {content}
      </span>
    );
  };

  return (
    <div
      {...props}
      className={cn(
        'flex flex-col-reverse gap-4 border-t border-gray-100 pt-6 sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      {/* Summary + page size */}
      <div className="flex items-center justify-between gap-4 sm:justify-start">
        <p className="text-sm text-gray-500">
          Showing{' '}
          <span className="font-medium text-gray-900">
            {from}–{to}
          </span>{' '}
          of <span className="font-medium text-gray-900">{totalItems}</span>
        </p>
        <div className="flex items-center gap-2">
          {isLoading && (
            <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
          )}
          <label htmlFor="limit" className="sr-only">
            Items per page
          </label>
          <Select
            id="limit"
            name="limit"
            required
            noPlaceholder
            defaultValue={appliedPaginationLimit}
            className="w-auto rounded-lg border-gray-200 py-1.5 pl-3 pr-8 text-sm text-gray-700 shadow-none focus:border-primary focus:ring-primary/30"
          >
            {Array.from(allowedPaginationLimits).map((x) => (
              <option key={x} value={x}>
                {x} / page
              </option>
            ))}
          </Select>
        </div>
      </div>

      {/* Page navigation */}
      {totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className={cn(
            'flex items-center justify-between gap-1.5 sm:justify-end',
            isLoading && 'pointer-events-none opacity-60',
          )}
        >
          {renderPrevNext('prev')}

          {/* Compact indicator on phones */}
          <span className="text-sm text-gray-600 sm:hidden">
            Page{' '}
            <span className="font-semibold text-gray-900">{currentPage}</span>{' '}
            of {totalPages}
          </span>

          {/* Numbered pages from small tablets up */}
          <ul className="hidden items-center gap-1.5 sm:flex">
            {getPageItems(currentPage, totalPages).map((item) =>
              typeof item === 'number' ? (
                <li key={item}>
                  {item === currentPage ? (
                    <span
                      aria-current="page"
                      className={cn(
                        baseButton,
                        'bg-primary px-3 text-white shadow-sm',
                      )}
                    >
                      {item}
                    </span>
                  ) : (
                    <Link
                      to={hrefForPage(item)}
                      aria-label={`Page ${item}`}
                      className={cn(baseButton, idleButton, 'px-3')}
                    >
                      {item}
                    </Link>
                  )}
                </li>
              ) : (
                <li
                  key={item}
                  aria-hidden="true"
                  className="inline-flex h-9 w-6 items-center justify-center text-gray-400"
                >
                  …
                </li>
              ),
            )}
          </ul>

          {renderPrevNext('next')}
        </nav>
      )}
    </div>
  );
}
