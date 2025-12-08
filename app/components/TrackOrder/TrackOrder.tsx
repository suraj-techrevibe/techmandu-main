import { CircleAlert, Package } from 'lucide-react';
import React, { useState } from 'react';

export default function TrackOrder() {
    const [orderId, setOrderId] = useState('');
    const [email, setEmail] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // intentionally no-op per requirements
    };

    return (
        <section className="max-w-6xl mx-auto px-4">
            <div className="bg-indigo-50 rounded-2xl p-6 sm:p-8 md:p-10">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
                    <div className="flex items-start gap-4">
                        <div className="flex-shrink-0 bg-white rounded-lg p-3 shadow-sm">
                            <Package />
                        </div>
                        <div>
                            <h2 className="text-lg md:text-xl font-semibold text-gray-900">Track your order</h2>
                            <p className="mt-2 text-sm text-gray-600 max-w-2xl">
                                To track your order please enter your order ID in the input field below and press the "Track Order" button. This was given to you on your receipt and in the confirmation email you should have received.
                            </p>
                        </div>
                    </div>

                    <div className="hidden md:flex items-center">
                        {/* empty spacer to match layout */}
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="mt-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Order ID</label>
                            <input
                                value={orderId}
                                onChange={(e) => setOrderId(e.target.value)}
                                placeholder="Enter your order number"
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 bg-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/30"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Billing Email</label>
                            <input
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your address"
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 bg-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/30"
                            />
                        </div>
                    </div>

                    <div className="mt-3 flex items-start gap-3">
                        <div className="mt-1">
                            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-white border border-gray-200 text-gray-500">
                                <CircleAlert />
                            </span>
                        </div>
                        <p className="text-sm text-gray-600">
                            Order ID that we sent to you in your email address.
                        </p>
                    </div>

                    <div className="mt-6">
                        <button
                            type="submit"
                            className="inline-flex items-center justify-center px-6 py-3 rounded-md bg-primary2 text-white font-medium shadow-sm hover:opacity-95 transition"
                        >
                            Track Order
                        </button>
                    </div>
                </form>
            </div>
        </section>
    );
}