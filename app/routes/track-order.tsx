import { useLoaderData } from '@remix-run/react';
import { DataFunctionArgs } from '@remix-run/server-runtime';
import { t } from 'i18next';
import { XCircleIcon } from 'lucide-react';
import { DynamicPrice } from '~/components/products/DynamicPrice';
import { getTrackMyOrder } from '~/providers/orders/order';

export async function loader({ params, request }: DataFunctionArgs) {
    const url = new URL(request.url);

    let orderCode =
        (url.searchParams.get('ordercode') || '').trim();
    let email = (url.searchParams.get('email') || '').trim();

    // if missing required values, return error
    if (!orderCode || !email) {
        console.log('track-order loader: missing orderCode or email', { orderCode, email });
        return { order: null, error: true };
    }

    try {
        const order = await getTrackMyOrder(orderCode, email, { request });
        return { order, error: false };
    } catch (ex) {
        return { order: null, error: true };
    }
}

const TrackOrder = () => {
    const { order, error } = useLoaderData<typeof loader>();
    const orderNotFound = !order && !error;
    const orderErrored = !order && error;

    if (orderNotFound) {
        return (
            <div>
                <h2 className="text-3xl sm:text-5xl font-light tracking-tight text-gray-900 my-8">
                    {t('checkout.orderNotFound')}
                </h2>
            </div>
        );
    }

    if (orderErrored) {
        return (
            <div>
                <h2 className="text-3xl flex items-center space-x-2 sm:text-5xl font-light tracking-tight text-gray-900 my-8">
                    <XCircleIcon className="text-red-600 w-8 h-8 sm:w-12 sm:h-12"></XCircleIcon>
                    <span>{t('checkout.orderErrorTitle')}</span>
                </h2>
                <p className="text-lg text-gray-700">
                    {t('checkout.orderErrorMessage')}
                </p>
            </div>
        );
    }

    const selectedOrder = order?.trackOrder;

    if (!selectedOrder) {
        return null;
    }

    return (
        <div className="max-w-4xl mx-auto">
            <div className="border border-gray-200 rounded-lg p-6">
                {/* Order Summary */}
                <div className="flex justify-between items-start">
                    <div>
                        <h2 className="text-3xl font-bold text-gray-900 mb-2">#{selectedOrder?.code}</h2>
                        <p className="text-sm text-gray-600 mb-1">
                            {selectedOrder?.lines.reduce((sum, line) => sum + line.quantity, 0)} Products • Order Placed in{' '}
                            {new Date(selectedOrder?.orderPlacedAt).toLocaleDateString(undefined, {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                            })}{' '}
                            at{' '}
                            {new Date(selectedOrder.orderPlacedAt).toLocaleTimeString(undefined, {
                                hour: '2-digit',
                                minute: '2-digit',
                            })}
                        </p>
                        <p className="text-sm text-gray-600">
                            Order expected arrival{' '}
                            {new Date(new Date(selectedOrder.orderPlacedAt).getTime() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString(
                                undefined,
                                {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric',
                                }
                            )}
                        </p>
                    </div>
                    <div className="text-right">
                        <div className="text-3xl font-bold text-[#2D1B69]">
                            <DynamicPrice priceWithTax={selectedOrder.totalWithTax} />
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Product ({selectedOrder.lines.length.toString().padStart(2, '0')})</h3>

                {/* Products Table Header */}
                <div className="grid grid-cols-12 gap-4 pb-3 border-b border-gray-200 text-sm font-semibold text-gray-700">
                    <div className="col-span-5">Products</div>
                    <div className="col-span-2">Price</div>
                    <div className="col-span-2">Quantity</div>
                    <div className="col-span-3 text-right">Subtotal</div>
                </div>

                {/* Products List */}
                <div className="space-y-4 mt-4">
                    {selectedOrder.lines.map((line) => (
                        <div key={line.id} className="grid grid-cols-12 gap-4 items-center">
                            <div className="col-span-5 flex gap-4">
                                {line.featuredAsset && (
                                    <img
                                        src={line.featuredAsset.preview}
                                        alt={line.productVariant.name}
                                        className="w-16 h-16 object-cover rounded border border-gray-200"
                                    />
                                )}
                                <div>
                                    <p className="text-xs text-[#F15A27] font-medium uppercase mb-1">
                                        {line.productVariant.product.slug.split('-')[0]}
                                    </p>
                                    <p className="text-sm font-medium text-gray-900">
                                        {line.productVariant.name}
                                    </p>
                                </div>
                            </div>

                            <div className="col-span-2 text-sm text-gray-900">
                                <DynamicPrice priceWithTax={line.unitPriceWithTax} />
                            </div>

                            <div className="col-span-2 text-sm text-gray-900">
                                x{line.quantity}
                            </div>

                            <div className="col-span-3 text-right text-sm font-medium text-gray-900">
                                <DynamicPrice priceWithTax={line.linePriceWithTax} />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

        </div>

    )
}

export default TrackOrder