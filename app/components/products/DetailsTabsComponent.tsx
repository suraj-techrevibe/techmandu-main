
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

interface Props {
    additionalDescription?: string;
    additionalInformation?: string;
    youtubeVideoLink?: string;
}

const DetailsTabsComponent = ({
    additionalDescription,
    additionalInformation,
    youtubeVideoLink
}: Props) => {
    const [activeTab, setActiveTab] = useState<'description' | 'additional'>('description');

    const tabs = [
        { id: 'description', label: 'Description' },
        { id: 'additional', label: 'Additional Information' },
    ];

    function extractYouTubeId(url: string): string | null {
        // Remove any leading/trailing whitespace
        const cleanUrl = url.trim();

        // Match patterns for both YouTube URL formats
        const patterns = [
            /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]+)/, // https://www.youtube.com/watch?v=VIDEO_ID
            /(?:youtu\.be\/)([a-zA-Z0-9_-]+)/, // https://youtu.be/VIDEO_ID
        ];

        for (const pattern of patterns) {
            const match = cleanUrl.match(pattern);
            if (match) {
                return match[1];
            }
        }

        return null;
    }
    const youtubeVideoId = extractYouTubeId(youtubeVideoLink || '');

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
                        additionalDescription && (
                            <div
                                dangerouslySetInnerHTML={{ __html: additionalDescription }}
                            />)
                    )}

                    {activeTab === 'additional' && (
                        additionalInformation && (<div
                            dangerouslySetInnerHTML={{ __html: additionalInformation }}
                        />)
                    )}
                </div>

                {/* Right Side - Video and Offers */}
                <div className="space-y-6">
                    {/* Video */}
                    <div className="bg-gray-100 rounded-lg overflow-hidden">
                        <iframe
                            src={`https://www.youtube.com/embed/${youtubeVideoId}`}
                            title="Product Demo Video"
                            className="w-full aspect-video"
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                        ></iframe>
                    </div>

                </div>
            </div>
        </div>
    )
}

export default DetailsTabsComponent