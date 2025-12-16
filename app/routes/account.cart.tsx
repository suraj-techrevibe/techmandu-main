import { MinusIcon, PlusIcon } from '@heroicons/react/24/outline';
import { Link, useFetcher, useLoaderData } from '@remix-run/react';
import { DataFunctionArgs, json, redirect } from '@remix-run/server-runtime';
import { ChevronLeft, ShieldCheck, Trash2, Truck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DynamicPrice } from '~/components/products/DynamicPrice';
import { getActiveCustomerDetails } from '~/providers/customer/customer';
import { getActiveOrder } from '~/providers/orders/order';

// Local Quantity Control Component (matches QuantityAdjuster styling)
interface QuantityControlProps {
    lineId: string;
    quantity: number;
    onAdjust: (lineId: string, quantity: number) => void;
}

function QuantityControl({ lineId, quantity, onAdjust }: QuantityControlProps) {
    return (
        <div className="flex items-center bg-white rounded-md border border-gray-200 overflow-hidden">
            <button
                type="button"
                className="flex items-center justify-center w-10 h-10 bg-gray-50 hover:bg-gray-100 text-gray-600 hover:text-gray-800 transition-colors border-r border-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => onAdjust(lineId, Math.max(0, quantity - 1))}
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
                onClick={() => onAdjust(lineId, Math.min(10, quantity + 1))}
                disabled={quantity >= 10}
            >
                <PlusIcon className="w-4 h-4" />
            </button>
        </div>
    );
}

export async function loader({ request }: DataFunctionArgs) {
    const { activeCustomer } = await getActiveCustomerDetails({ request });
    if (!activeCustomer) {
        return redirect('/sign-in');
    }

    const activeOrder = await getActiveOrder({ request });

    return json({
        activeCustomer,
        activeOrder,
    });
}

export default function AccountCart() {
    const { activeOrder } = useLoaderData<typeof loader>();
    const { t } = useTranslation();
    const activeOrderFetcher = useFetcher<{ activeOrder: typeof activeOrder }>();
    const [couponCode, setCouponCode] = useState('');

    // TRULY OPTIMISTIC: Calculate what the order SHOULD look like immediately
    const displayOrder = useMemo(() => {
        // Start with the most recent data
        const baseOrder = activeOrderFetcher.data?.activeOrder ?? activeOrder;

        if (!baseOrder) return baseOrder;

        // If there's a pending submission, optimistically update the UI
        if (activeOrderFetcher.formData) {
            const action = activeOrderFetcher.formData.get('action');
            const lineId = activeOrderFetcher.formData.get('lineId')?.toString();
            const newQuantity = Number(activeOrderFetcher.formData.get('quantity'));

            // Handle quantity adjustment optimistically
            if (action === 'adjustItem' && lineId && newQuantity >= 0) {
                const updatedLines = baseOrder.lines.map(line => {
                    if (line.id === lineId) {
                        // Calculate new line price based on unit price
                        const newLinePriceWithTax = line.productVariant.price * newQuantity;
                        return {
                            ...line,
                            quantity: newQuantity,
                            linePriceWithTax: newLinePriceWithTax,
                        };
                    }
                    return line;
                }).filter(line => line.quantity > 0); // Remove items with 0 quantity

                // Recalculate totals
                const newSubTotal = updatedLines.reduce((sum, line) => sum + line.linePriceWithTax, 0);

                return {
                    ...baseOrder,
                    lines: updatedLines,
                    subTotalWithTax: newSubTotal,
                    totalWithTax: newSubTotal + (baseOrder.shippingWithTax || 0),
                    totalQuantity: updatedLines.reduce((sum, line) => sum + line.quantity, 0),
                };
            }

            // Handle item removal optimistically
            if (action === 'removeItem' && lineId) {
                const updatedLines = baseOrder.lines.filter(line => line.id !== lineId);

                // Recalculate totals
                const newSubTotal = updatedLines.reduce((sum, line) => sum + line.linePriceWithTax, 0);

                return {
                    ...baseOrder,
                    lines: updatedLines,
                    subTotalWithTax: newSubTotal,
                    totalWithTax: newSubTotal + (baseOrder.shippingWithTax || 0),
                    totalQuantity: updatedLines.reduce((sum, line) => sum + line.quantity, 0),
                };
            }
        }

        return baseOrder;
    }, [activeOrderFetcher.data, activeOrderFetcher.formData, activeOrder]);

    const adjustOrderLine = (lineId: string, quantity: number) => {
        activeOrderFetcher.submit(
            {
                action: 'adjustItem',
                lineId,
                quantity: quantity.toString(),
            },
            {
                method: 'post',
                action: '/api/active-order',
            },
        );
    };

    const removeItem = (lineId: string) => {
        activeOrderFetcher.submit(
            {
                action: 'removeItem',
                lineId,
            },
            {
                method: 'post',
                action: '/api/active-order',
            },
        );
    };

    const applyCoupon = () => {
        if (couponCode.trim()) {
            activeOrderFetcher.submit(
                {
                    action: 'applyCouponCode',
                    couponCode: couponCode.trim(),
                },
                {
                    method: 'post',
                    action: '/api/active-order',
                },
            );
        }
    };

    const isEmpty = !displayOrder || displayOrder.lines.length === 0;
    const isLoading = activeOrderFetcher.state !== 'idle';

    return (
        <div className="space-y-6">
            {/* Header */}
            <h1 className="text-xl font-semibold text-gray-900">
                Shopping Cart {!isEmpty && `(${displayOrder?.totalQuantity} Items)`}
            </h1>

            {isEmpty ? (
                <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
                    <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                        <svg
                            className="w-12 h-12 text-gray-400"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                            />
                        </svg>
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                        Your cart is empty
                    </h3>
                    <p className="text-gray-600 mb-6">
                        Add items to your cart to see them here
                    </p>
                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 px-6 py-3 bg-[#2E1065] text-white font-medium rounded-xl hover:bg-[#1a093b] transition-colors"
                    >
                        <ChevronLeft className="w-5 h-5" />
                        Return to Shop
                    </Link>
                </div>
            ) : (
                <div className="space-y-6">
                    {/* Cart Items - Full Width */}
                    <div className="space-y-4">
                        {displayOrder?.lines.map((line) => (
                            <div
                                key={line.id}
                                className="bg-[#E8E8E8] rounded-lg p-4"
                                style={{
                                    opacity: isLoading ? 0.7 : 1,
                                    transition: 'opacity 0.2s ease-in-out',
                                }}
                            >
                                <div className="flex gap-4 items-center">
                                    {/* Product Image */}
                                    <div className="flex-shrink-0 bg-white rounded-lg p-2">
                                        <img
                                            src={line.featuredAsset?.preview + '?preset=thumb'}
                                            alt={line.productVariant.name}
                                            className="w-[104px] h-[104px] object-cover rounded-lg"
                                        />
                                    </div>

                                    {/* Product Details */}
                                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                                        <div>
                                            <Link
                                                to={`/products/${line.productVariant.product.slug}`}
                                                className="text-base font-medium text-gray-900 hover:text-[#F15A27] mb-2 block"
                                            >
                                                {line.productVariant.name}
                                            </Link>

                                            <div className="space-y-0.5 mb-2">
                                                <div className="text-sm text-gray-600">Black</div>
                                                <div className="text-sm text-gray-600">×{line.quantity}</div>
                                            </div>

                                            {/* Badges */}
                                            <div className="flex flex-col gap-1">
                                                <div className="flex items-center gap-1.5 text-sm text-orange-600">
                                                    <Truck className="w-4 h-4" />
                                                    <span>Free Delivery</span>
                                                </div>
                                                <div className="flex items-center gap-1.5 text-sm text-orange-600">
                                                    <ShieldCheck className="w-4 h-4" />
                                                    <span>Guaranteed</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Price */}
                                        <div className="text-base font-semibold text-gray-900 mt-2">
                                            <DynamicPrice priceWithTax={line.linePriceWithTax} />
                                        </div>
                                    </div>

                                    {/* Quantity Controls & Delete */}
                                    <div className="flex flex-col items-end justify-between self-stretch">
                                        <button
                                            onClick={() => removeItem(line.id)}
                                            className="text-red-500 hover:text-red-700 p-1"
                                            aria-label="Remove item"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>

                                        <QuantityControl
                                            lineId={line.id}
                                            quantity={line.quantity}
                                            onAdjust={adjustOrderLine}
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Action Buttons - Full Width */}
                    <div className="grid grid-cols-2 gap-4">
                        <Link
                            to="/"
                            className="flex items-center justify-center gap-2 py-3 px-4 bg-white border-2 border-[#2E1065] text-[#2E1065] font-medium rounded-xl hover:bg-gray-50 transition-colors"
                        >
                            <ChevronLeft className="w-5 h-5" />
                            Return to Shop
                        </Link>
                        <button
                            type="button"
                            className="py-3 px-4 bg-[#2E1065] text-white font-medium rounded-xl hover:bg-[#1a093b] transition-colors"
                        >
                            Update Cart
                        </button>
                    </div>

                    {/* Bottom Section - Cart Totals & Coupon Code Side by Side */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Cart Totals */}
                        <div className="bg-white rounded-lg border border-gray-200 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">
                                Card Totals
                            </h3>

                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Sub-total</span>
                                    <span className="font-medium text-gray-900">
                                        <DynamicPrice priceWithTax={displayOrder?.subTotalWithTax} />
                                    </span>
                                </div>

                                <div className="flex justify-between">
                                    <span className="text-gray-600">Shipping</span>
                                    <span className="font-medium text-gray-900">
                                        {displayOrder?.shippingWithTax ? (
                                            <DynamicPrice priceWithTax={displayOrder.shippingWithTax} />
                                        ) : (
                                            'Free'
                                        )}
                                    </span>
                                </div>

                                {displayOrder?.discounts && displayOrder.discounts.length > 0 && (
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Discount</span>
                                        <span className="font-medium text-green-600">
                                            <DynamicPrice priceWithTax={Math.abs(displayOrder.discounts[0].amountWithTax)} />
                                        </span>
                                    </div>
                                )}

                                <div className="flex justify-between">
                                    <span className="text-gray-600">Tax</span>
                                    <span className="font-medium text-gray-900">
                                        <DynamicPrice priceWithTax={displayOrder?.totalWithTax! - displayOrder?.subTotalWithTax!} />
                                    </span>
                                </div>

                                <div className="border-t border-gray-200 pt-3 mt-3">
                                    <div className="flex justify-between items-center">
                                        <span className="text-base font-semibold text-gray-900">Total</span>
                                        <span className="text-lg font-bold text-gray-900">
                                            <DynamicPrice priceWithTax={displayOrder?.totalWithTax} />
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <Link
                                to="/checkout"
                                className="mt-6 block w-full py-3 px-4 bg-[#2E1065] text-white text-center font-semibold rounded-xl hover:bg-[#1a093b] transition-colors"
                            >
                                Proceed to Check Out
                            </Link>
                        </div>

                        {/* Coupon Code */}
                        <div className="bg-white rounded-lg border border-gray-200 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">
                                Coupon Code
                            </h3>

                            <input
                                type="text"
                                value={couponCode}
                                onChange={(e) => setCouponCode(e.target.value)}
                                placeholder="Enter a Coupon Code"
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2E1065] focus:border-transparent text-sm"
                            />

                            <button
                                type="button"
                                onClick={applyCoupon}
                                className="mt-3 w-full py-3 px-4 bg-[#2E1065] text-white font-semibold rounded-xl hover:bg-[#1a093b] transition-colors"
                            >
                                Apply Coupon
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
