import { useEffect, useRef, useState } from 'react';
import { useNavigation } from 'react-router';
import { useCurrency } from '~/contexts/currencyContext';

/**
 * A slim bar across the top while the next page loads. In-place actions
 * (cart lines, wishlist, coupons, currency) are not here: each shows its own
 * spinner on the control that was tapped. It waits 120ms before appearing
 * (fast work never flashes), creeps towards 90% while busy, then fills and
 * fades out.
 */
export function RouteProgress() {
  const navigation = useNavigation();
  // Only page changes. A fetcher that redirects (e.g. Buy now) becomes a
  // navigation and shows up here too.
  const busy = navigation.state !== 'idle';

  const [phase, setPhase] = useState<'idle' | 'start' | 'creep' | 'done'>('idle');
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    if (busy) {
      timers.current.push(
        setTimeout(() => {
          setPhase('start');
          // Next frame: start the long creep from the initial jump.
          timers.current.push(setTimeout(() => setPhase('creep'), 30));
        }, 120),
      );
    } else {
      setPhase((p) => (p === 'idle' ? 'idle' : 'done'));
      timers.current.push(setTimeout(() => setPhase('idle'), 450));
    }
    return () => timers.current.forEach(clearTimeout);
  }, [busy]);

  // Prices are stale while a currency switch is applied: let them pulse.
  const { isChanging } = useCurrency();
  useEffect(() => {
    document.documentElement.toggleAttribute('data-repricing', isChanging);
  }, [isChanging]);

  const scale = { idle: 0, start: 0.25, creep: 0.9, done: 1 }[phase];
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px] overflow-hidden"
      style={{
        opacity: phase === 'start' || phase === 'creep' ? 1 : 0,
        // Fade only once the bar has filled; appear instantly.
        transition: phase === 'done' ? 'opacity 250ms ease 200ms' : 'none',
      }}
    >
      <div
        className="h-full origin-left bg-gradient-to-r from-flame-500 via-flame-400 to-brand-500 shadow-[0_0_10px_theme(colors.flame.400)]"
        style={{
          transform: `scaleX(${scale})`,
          transition:
            phase === 'creep'
              ? 'transform 8s cubic-bezier(0.1, 0.6, 0.2, 1)'
              : phase === 'done'
                ? 'transform 250ms ease-out'
                : phase === 'start'
                  ? 'transform 200ms ease-out'
                  : 'none',
        }}
      />
    </div>
  );
}
