import { useOutletContext } from '@remix-run/react';
import { OutletContext } from '~/types';
import { QuantityControl } from './QuantityControl';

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
    <QuantityControl
      quantity={quantity}
      onAdjust={(newQty) => handleAdjustQuantity(lineId, String(newQty))}
    />
  );
}