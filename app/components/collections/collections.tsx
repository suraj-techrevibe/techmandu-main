import React from 'react'
import { useRootLoader } from '~/utils/use-root-loader';
import NewCollectionCard from './NewCollectionCard';
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from '../ui/carousel';

const Collections = () => {
    const data = useRootLoader();
    
    return (
        <div className='max-w-7xl flex justify-center mx-auto'>

            <Carousel
                opts={{
                    align: "start",
                }}
                className="w-full">
                <CarouselContent className='flex gap-3'>
                    {
                        (data.collections && data.collections.length > 0) &&
                        data.collections.map(collection => (
                            <CarouselItem key={collection.id} className="basis-1/3 md:basis-1/4 lg:basis-1/6">
                                <div className="h-full p-1">
                                    <NewCollectionCard
                                        slug={collection.slug}
                                        title={collection.name}
                                        imageURL={collection.featuredAsset?.preview as string}
                                    />
                                </div>
                            </CarouselItem>
                        ))
                    }
                </CarouselContent>
            </Carousel>
        </div>
    )
}

export default Collections;
