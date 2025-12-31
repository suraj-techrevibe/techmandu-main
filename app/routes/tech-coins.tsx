import { Link } from '@remix-run/react';
import { CustomBreadCrumb } from '~/components/CustomBreadCrumb';

export default function TechCoinsPage() {
    return (
        <div className="container mx-auto px-4 py-8">
            <CustomBreadCrumb items={[{ name: 'Tech Coins', href: '/tech-coins' }]} />
            <div className="min-h-[70vh] flex flex-col items-center justify-center bg-white">
                <div className="max-w-4xl w-full text-center space-y-8">
                    {/* Pixel Perfect Hero Icon Section */}
                    <div className="relative inline-block mb-8">
                        {/* Main White Circle with very soft shadow/glow */}
                        <div className="relative bg-white w-48 h-48 md:w-56 md:h-56 rounded-full shadow-[0_0_60px_rgba(0,0,0,0.05)] flex items-center justify-center border border-gray-50">
                            {/* Custom Double Coin Icon */}
                            <div className="relative scale-90 md:scale-100">
                                {/* Back Coin */}
                                <div className="absolute top-2 left-2 w-20 h-20 md:w-24 md:h-24 rounded-full border-[6px] md:border-[8px] border-primary flex items-center justify-center bg-white transform rotate-[15deg]">
                                    <div className="w-2 md:w-2.5 h-10 md:h-12 bg-primary rounded-full" />
                                </div>
                                {/* Front Coin */}
                                <div className="relative w-20 h-20 md:w-24 md:h-24 rounded-full border-[6px] md:border-[8px] border-primary flex items-center justify-center bg-white -translate-x-6 -translate-y-6">
                                    <div className="w-2 md:w-2.5 h-10 md:h-12 bg-primary rounded-full" />
                                </div>
                            </div>

                            {/* Orange Rocket Badge */}
                            <div className="absolute top-2 right-2 md:top-4 md:right-4 z-10">
                                <div className="bg-primary2 w-14 h-14 md:w-16 md:h-16 rounded-[20px] shadow-lg flex items-center justify-center rotate-[10deg] transform hover:scale-110 transition-transform cursor-pointer">
                                    <svg
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        className="w-8 h-8 md:w-10 md:h-10 text-white"
                                        stroke="currentColor"
                                        strokeWidth="2.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
                                        <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
                                        <path d="M9 12H4s.5-1 1-4c1.5 0 3 .5 3 .5L12 3c.5 3 2.5 4.5 2.5 4.5" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Text Content */}
                    <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
                        <h1 className="text-4xl md:text-6xl font-bold text-primary tracking-tight">
                            Tech <span className="text-primary2">Coins</span> Are Coming!
                        </h1>
                        <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
                            We're building a revolutionary reward system for the Techmandu community.
                            Soon, you'll be able to earn and spend Tech Coins on your favorite tech gadgets and services.
                        </p>
                    </div>

                    {/* Feature Preview Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12">
                        {[
                            { title: 'Earn Everywhere', desc: 'Get coins for every purchase and review.' },
                            { title: 'Exclusive Perks', desc: 'Unlock special discounts available only for coin holders.' },
                            // { title: 'Easy Transfers', desc: 'Secure and instant coin transfers within the network.' }
                        ].map((feature, idx) => (
                            <div
                                key={idx}
                                className="p-6 rounded-2xl bg-gray-50 border border-gray-100 hover:border-primary/20 hover:shadow-xl transition-all duration-300 group"
                            >
                                <h3 className="font-bold text-primary mb-2 group-hover:text-primary2 transition-colors">
                                    {feature.title}
                                </h3>
                                <p className="text-sm text-gray-500">
                                    {feature.desc}
                                </p>
                            </div>
                        ))}
                    </div>

                    {/* Action Button */}
                    <div className="pt-8">
                        <Link
                            to="/"
                            className="inline-flex items-center px-8 py-4 bg-primary text-white rounded-full font-bold hover:bg-primary/90 hover:scale-105 transition-all shadow-lg hover:shadow-primary/25"
                        >
                            Back to Home
                        </Link>
                    </div>

                    {/* Subtle Footer */}
                    <div className="pt-16 pb-8">
                        <p className="text-sm text-gray-400 uppercase tracking-widest font-semibold flex items-center justify-center gap-2">
                            <span className="w-8 h-[1px] bg-gray-200" />
                            Launching Soon
                            <span className="w-8 h-[1px] bg-gray-200" />
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}