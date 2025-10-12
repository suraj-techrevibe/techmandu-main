import { useActiveOrder } from '~/utils/use-active-order';
import { MinusIcon, PlusIcon } from '@heroicons/react/24/outline';
import { CartLoaderData } from '~/routes/api.active-order';
import { FetcherWithComponents, useOutletContext } from '@remix-run/react';
import { OutletContext } from '~/types';

interface QuantityAdjusterProps {
  lineId: string;
  quantity: number;
}

export function QuantityAdjuster({ lineId, quantity }: QuantityAdjusterProps) {
  // const { activeOrderFetcher } = useActiveOrder();

  const { activeOrderFetcher } = useOutletContext<OutletContext>();

  const handleAdjustQuantity = (lineId: string, quantity: string) => {
    activeOrderFetcher.submit(
      {
        action: 'adjustItem',
        lineId,
        quantity,
      },
      {
        method: 'post',
        action: '/api/active-order',
      },
    );
  };

  return (
    <div className="flex items-center bg-white rounded-md border border-gray-200 overflow-hidden">
      <button
        type="button"
        className="flex items-center justify-center w-10 h-10 bg-gray-50 hover:bg-gray-100 text-gray-600 hover:text-gray-800 transition-colors border-r border-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
        onClick={() =>
          handleAdjustQuantity(lineId, String(Math.max(0, quantity - 1)))
        }
        disabled={quantity <= 0}
      >
        <MinusIcon className="w-4 h-4" />
      </button>

      <div className="flex items-center justify-center min-w-[60px] h-10 px-3 bg-white text-gray-900 font-medium text-sm">
        {quantity}
      </div>

      <button
        type="button"
        className="flex items-center justify-center w-10 h-10 bg-gray-50 hover:bg-gray-100 text-gray-600 hover:text-gray-800 transition-colors border-l border-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
        onClick={() =>
          handleAdjustQuantity(lineId, String(Math.min(10, quantity + 1)))
        }
        disabled={quantity >= 10}
      >
        <PlusIcon className="w-4 h-4" />
      </button>
    </div>
  );
}