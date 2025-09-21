
import React, { useState } from 'react'
import { CheckCircleIcon } from '@heroicons/react/24/solid'

interface DetailsTabsComponentProps {
    description?: string;
    specifications?: string[];
    additionalInfo?: {
        speed?: string;
        durability?: string;
        energyEfficient?: string;
        silentOperation?: string;
        compactSize?: string;
    };
    videoUrl?: string;
    discountPercentage?: number;
    freeServicesWeeks?: number;
}

const DetailsTabsComponent = ({
    description = "A Solid State Drive (SSD) is a type of storage device used in computers and laptops. Unlike a traditional HDD (Hard Disk Drive), which uses spinning disks and a moving read/write head, an SSD stores data on flash memory chips. This makes it much faster, quieter, and more durable.",
    specifications = [
        "CPU: Support 2ND/3RD GEN i3/i5/i7 series CPU (LGA1155)",
        "Chipset: H61 Express Chipset",
        "Memory: 2*240-pin DDR3 SDRAM Slots, Memory up to 16GB, Supports dual channel DDR3 1066/1333/1600MHZ",
        "I/O interface: 1 x PS/2 keyboard port, 1 x PS/2 mouse port, 4 x USB, compatible with USB 2.0 for H61-303-P, 6 x USB, compatible with USB 2.0 for H61-303-U, 1 x VGA port, 1 x HDMI port, 1 x RJ45 port, 1 x 3-in-1 Audio port",
        "Onboard Interface: 1 x 24-pin ATX Connector, 1 x 4-pin ATX 12V power connector, 2 x USB Connector, can support 4 x USB 2.0, 1 x F_AUDIO Connector, 1 x F_PANEL Connector, 1 x SPEAKER Connector, 1 x FAN Connector, 4 x Serial SATA Connector port, 1 x LPC_DEBUG connector.",
        "Integrated Sound: With 6-channel HD Audio Codec onboard, Provides front audio interface; provides front stereo mic interface.",
        "Integrated LAN: With 10/100 Mbps LAN onboard",
        "Expansion Slot: 1 x PCI Express x 16 slot, 1x NVME Slot",
        "WARRANTY: 3 YEARS"
    ],
    additionalInfo = {
        speed: "Much faster than HDDs in booting, file transfer, and loading applications.",
        durability: "No moving parts, so it's less likely to get damaged from drops or shocks.",
        energyEfficient: "Uses less power, which helps improve laptop battery life.",
        silentOperation: "Works quietly without the noise of spinning disks.",
        compactSize: "Available in slim and lightweight designs, ideal for modern devices."
    },
    videoUrl = "https://www.youtube.com/embed/dQw4w9WgXcQ",
    discountPercentage = 64,
    freeServicesWeeks = 1
}: DetailsTabsComponentProps) => {
    const [activeTab, setActiveTab] = useState<'description' | 'additional'>('description');

    const tabs = [
        { id: 'description', label: 'Description' },
        { id: 'additional', label: 'Additional Information' },
    ];

    const benefitsList = [
        "Faster boot and load times",
        "Better system responsiveness",
        "Improved reliability and lifespan",
        "Lower heat and noise"
    ];

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Tab Navigation */}
            <div className="border-b border-gray-200 mb-8">
                <nav className="flex space-x-8">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as 'description' | 'additional')}
                            className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === tab.id
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Tab Content */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
                {/* Left Side - Content */}
                <div className="space-y-6">
                    {activeTab === 'description' && (
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Descriptions</h3>
                            <p className="text-gray-600 mb-6 leading-relaxed">{description}</p>

                            {/* Benefits List */}
                            <div className="space-y-3">
                                {benefitsList.map((benefit, index) => (
                                    <div key={index} className="flex items-center gap-3">
                                        <CheckCircleIcon className="w-5 h-5 text-blue-600 flex-shrink-0" />
                                        <span className="text-gray-700">{benefit}</span>
                                    </div>
                                ))}
                            </div>

                            {/* Additional Info List */}
                            <div className="mt-8 space-y-4">
                                <div>
                                    <span className="font-semibold text-gray-900">Speed: </span>
                                    <span className="text-gray-600">{additionalInfo.speed}</span>
                                </div>
                                <div>
                                    <span className="font-semibold text-gray-900">Durability: </span>
                                    <span className="text-gray-600">{additionalInfo.durability}</span>
                                </div>
                                <div>
                                    <span className="font-semibold text-gray-900">Energy Efficient: </span>
                                    <span className="text-gray-600">{additionalInfo.energyEfficient}</span>
                                </div>
                                <div>
                                    <span className="font-semibold text-gray-900">Silent Operation: </span>
                                    <span className="text-gray-600">{additionalInfo.silentOperation}</span>
                                </div>
                                <div>
                                    <span className="font-semibold text-gray-900">Compact Size: </span>
                                    <span className="text-gray-600">{additionalInfo.compactSize}</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'additional' && (
                        <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">Specification</h3>
                            <div className="space-y-3">
                                {specifications.map((spec, index) => (
                                    <div key={index} className="flex items-start gap-2">
                                        <span className="w-2 h-2 bg-gray-400 rounded-full mt-2 flex-shrink-0"></span>
                                        <span className="text-gray-600 text-sm leading-relaxed">{spec}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Side - Video and Offers */}
                <div className="space-y-6">
                    {/* Video */}
                    <div className="bg-gray-100 rounded-lg overflow-hidden">
                        <iframe
                            src={videoUrl}
                            title="Product Demo Video"
                            className="w-full aspect-video"
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                        ></iframe>
                    </div>

                    {/* Offers */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Discount Offer */}
                        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                                    <span className="text-orange-600 text-xl">🏷️</span>
                                </div>
                                <div>
                                    <h4 className="font-semibold text-gray-900">{discountPercentage}% Discount</h4>
                                    <p className="text-sm text-gray-600">Save your {discountPercentage}% money with us</p>
                                </div>
                            </div>
                        </div>

                        {/* Free Service Offer */}
                        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                                    <span className="text-green-600 text-xl">⚡</span>
                                </div>
                                <div>
                                    <h4 className="font-semibold text-gray-900">{freeServicesWeeks} week Free of Services</h4>
                                    <p className="text-sm text-gray-600">Limited offer Service</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default DetailsTabsComponent