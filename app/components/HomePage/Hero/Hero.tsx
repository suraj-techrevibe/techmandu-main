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

const Hero = () => {
  return (
    <div className='mx-4 sm:mx-6 lg:mx-10'>
      <div className="relative">
        <Carousel
          plugins={[
            Autoplay({
              delay: 2000,
            }),
          ]}>
          <CarouselContent>
            <CarouselItem><CarouselComponent1 /></CarouselItem>
            <CarouselItem><CarouselComponent1 /></CarouselItem>
            <CarouselItem><CarouselComponent1 /></CarouselItem>
          </CarouselContent>
          <CarouselPrevious className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-10" />
          <CarouselNext className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-10" />
        </Carousel>
      </div>
    </div>
  )
}

export default Hero