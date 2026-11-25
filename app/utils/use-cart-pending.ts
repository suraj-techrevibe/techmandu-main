import { useFetcher } from 'react-router';

/**
 * Which cart line the shared `active-order` fetcher is working on, and how,
 * so the control that was tapped can show the spinner (not the whole page).
 */
export function useCartPending() {
  const fetcher = useFetcher({ key: 'active-order' });
  const busy = fetcher.state !== 'idle';
  const action = busy ? fetcher.formData?.get('action') : null;
  const lineId = busy ? fetcher.formData?.get('lineId') : null;
  return {
    removing: (id: string) => action === 'removeItem' && lineId === id,
    adjusting: (id: string) => action === 'adjustItem' && lineId === id,
    busyLine: (id: string) => lineId === id,
  };
}
