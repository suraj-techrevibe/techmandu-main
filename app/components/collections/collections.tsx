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
        <div className='w-full'>
            <div className="mx-auto px-4">

                <Carousel
                    opts={{
                        align: "start",
                    }}
                    className="w-full max-w-sm">
                    <CarouselContent className='flex gap-3'>
                        {
                            (data.collections && data.collections.length > 0) &&
                            data.collections.map(collection => (
                                <CarouselItem key={collection.id} className="md:basis-1/4 lg:basis-1/6">
                                    <div className="h-full p-1">
                                        <NewCollectionCard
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
        </div>
    )
}

export default Collections;
