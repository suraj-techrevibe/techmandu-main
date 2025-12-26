import React from 'react'
import banner1 from '~/assets/images/bannerImage/banner1.png'
import banner2 from '~/assets/images/bannerImage/banner2.png'

const Banners = () => {
    const banners = [
        {
            id: 1,
            imageUrl: banner1,
            link: '/sale',
            buttonText: 'Buy Now',
            headerText: 'Best Collection of Years',
            subText: 'COLLECT YOUR',
            discount: '10% OFF',
            textSide: 'left'
        },
        {
            id: 2,
            imageUrl: banner2,
            link: '/sale',
            buttonText: 'Buy Now',
            headerText: 'Introducing our new collections',
            subText: 'We have taken a big leap by changing our main processes and products.',
            textSide: 'left'
        }
    ]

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
                            src={banner.imageUrl} 
                            alt={banner.headerText}
                            className='absolute inset-0 w-full h-full object-cover'
                        />
                        
                        {/* Content Overlay */}
                        <div className={`relative h-full flex items-center ${
                            banner.textSide === 'left' ? 'justify-start' : 'justify-end'
                        } p-6 md:p-8 lg:p-12`}>
                            <div className={`max-w-md ${
                                banner.textSide === 'left' ? 'text-left' : 'text-right'
                            }`}>
                                {/* Sub Text / Small Header */}
                                {banner.subText && banner.id === 1 && (
                                    <p className='text-xs md:text-sm font-semibold tracking-wide uppercase mb-2'>
                                        {banner.subText}
                                    </p>
                                )}
                                
                                {/* Main Header */}
                                <h2 className='text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-bold leading-tight mb-4'>
                                    {banner.headerText}
                                </h2>
                                
                                {/* Description for banner 2 */}
                                {banner.id === 2 && (
                                    <p className='text-sm md:text-base mb-4 max-w-sm'>
                                        {banner.subText}
                                    </p>
                                )}
                                
                                {/* Discount Text for banner 1 */}
                                {banner.discount && (
                                    <p className='text-3xl md:text-4xl lg:text-5xl font-bold mb-6'>
                                        {banner.discount}
                                    </p>
                                )}
                                
                                {/* CTA Button */}
                                <a 
                                    href={banner.link}
                                    className='inline-block bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-3 rounded-lg transition-colors duration-300 shadow-md'
                                >
                                    {banner.buttonText}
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