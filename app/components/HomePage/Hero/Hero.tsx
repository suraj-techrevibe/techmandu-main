import React from 'react'
import Autoplay from "embla-carousel-autoplay"
import CarouselComponent1 from './CarouselComponent1'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "~/components/ui/carousel"
import { GetBannerQuery } from '~/generated/graphql'
import { useRootLoader } from '~/utils/use-root-loader'
import CarouselComponent2 from './CarouselComponent2'

const Hero = () => {
  const { activeChannel } = useRootLoader();
  const banners = activeChannel.customFields?.heroSection || [];

  return (
    <div className='mx-4 sm:mx-6 lg:mx-10'>
      <div className="relative">
        {
          banners.length > 0 &&
          <Carousel
            plugins={[
              Autoplay({
                delay: 2000,
              }),
            ]}>
            <CarouselContent>
              {
                banners.map((banner, index) => (
                  <CarouselItem key={index}>
                    {index % 2 === 0 ?
                     <CarouselComponent2 banner={banner} /> :
                      <CarouselComponent1 banner={banner} />
                    }
                  </CarouselItem>
                ))
              }
            </CarouselContent>
            <CarouselPrevious className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-10" />
            <CarouselNext className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-10" />
          </Carousel>
        }
      </div>
    </div>
  )
}

export default Hero