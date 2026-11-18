import { MinusIcon, PlusIcon } from '@heroicons/react/24/outline';
import { cn } from '~/lib/utils';

interface QuantityControlProps {
    quantity: number;
    onAdjust: (newQuantity: number) => void;
    min?: number;
    disableCurrent?: boolean; // If true, disables based on current min/max (optional enhancement)
    // Smaller control on mobile (below `sm`), regular size from `sm` up
    compact?: boolean;
}

export function QuantityControl({
    quantity,
    onAdjust,
    min = 0,
    compact = false,
}: QuantityControlProps) {
    const buttonSize = compact ? 'w-8 h-8 sm:w-10 sm:h-10' : 'w-10 h-10';
    const iconSize = compact ? 'w-3 h-3 sm:w-4 sm:h-4' : 'w-4 h-4';

    return (
        <div className="flex items-center bg-white rounded-md border border-gray-200 overflow-hidden">
            <button
                type="button"
                className={cn(
                    'flex items-center justify-center bg-gray-50 hover:bg-gray-100 text-gray-600 hover:text-gray-800 transition-colors border-r border-gray-200 disabled:opacity-50 disabled:cursor-not-allowed',
                    buttonSize,
                )}
                onClick={() => onAdjust(Math.max(min, quantity - 1))}
                disabled={quantity <= min}
            >
                <MinusIcon className={iconSize} />
            </button>

            <div
                className={cn(
                    'flex items-center justify-center bg-white text-gray-900 font-medium',
                    compact
                        ? 'min-w-[40px] h-8 px-2 text-xs sm:min-w-[60px] sm:h-10 sm:px-3 sm:text-sm'
                        : 'min-w-[60px] h-10 px-3 text-sm',
                )}
            >
                {quantity}
            </div>

            <button
                type="button"
                className={cn(
                    'flex items-center justify-center bg-gray-50 hover:bg-gray-100 text-gray-600 hover:text-gray-800 transition-colors border-l border-gray-200 disabled:opacity-50 disabled:cursor-not-allowed',
                    buttonSize,
                )}
                onClick={() => onAdjust(quantity + 1)}
            >
                <PlusIcon className={iconSize} />
            </button>
        </div>
    );
}
