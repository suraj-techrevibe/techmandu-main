import React from 'react'
import banner1 from '~/assets/images/bannerImage/banner1.png'
import banner2 from '~/assets/images/bannerImage/banner2.png'
import { GetBannerQuery } from '~/generated/graphql';

interface BannersProps {
    banners: GetBannerQuery['heroSectionBanners'];
}

const Banners = ({ banners }: BannersProps) => {

    return (
        <div className='container mx-auto px-4 py-8'>
            <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
                {banners.map((banner) => (
                    <div
                        key={banner.id}
                        className='relative overflow-hidden rounded-2xl shadow-lg h-64 md:h-80 lg:h-96'
                    >
                        {/* Background Image */}
                        <img
                            src={banner.image.preview}
                            alt={banner.title || 'Banner Image'}
                            className='absolute inset-0 w-full h-full object-cover'
                        />

                        {/* Content Overlay */}
                        <div className={`relative h-full flex items-center p-6 md:p-8 lg:p-12`}>
                            <div className={`max-w-md`}>

                                {/* Main Header */}
                                <h2 className='text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-bold leading-tight mb-4'>
                                    {banner.title}
                                </h2>

                                {/* Description for banner 2 */}
                                {
                                    <p className='text-sm md:text-base mb-4 max-w-sm'>
                                        {banner.description}
                                    </p>
                                }

                                {/* CTA Button */}
                                <a
                                    href={banner.ctaLink}
                                    className='inline-block bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-3 rounded-lg transition-colors duration-300 shadow-md'
                                >
                                    {banner.ctaText || 'Shop Now'}
                                </a>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default Banners