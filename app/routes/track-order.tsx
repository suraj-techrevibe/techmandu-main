import { useLoaderData } from '@remix-run/react';
import { DataFunctionArgs } from '@remix-run/server-runtime';
import { t } from 'i18next';
import { XCircleIcon } from 'lucide-react';
import React from 'react'
import { getTrackMyOrder } from '~/providers/orders/order';

export async function loader({ params, request }: DataFunctionArgs) {
    // const url = new URL(request.url);
    // const orderCode = url.searchParams.get('orderCode') || url.searchParams.get('order') || '';
    // const email = url.searchParams.get('email') || '';

    // if (!orderCode || !email) {
    //     return { order: null, error: true };
    // }

    try {
        // const order = await getTrackMyOrder(orderCode, email, { request });
        const order = await getTrackMyOrder("H547GV59LVAQGNM5", "lol@lol.com", { request });
        return { order, error: false };
    } catch (ex) {
        return { order: null, error: true };
    }
}


const TrackOrder = () => {
    const { order, error } = useLoaderData<typeof loader>();
    const orderNotFound = !order && !error;
    const orderErrored = !order && error;

    console.log(order);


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

    return (
        <div>
            track order page
        </div>
    )
}

export default TrackOrder