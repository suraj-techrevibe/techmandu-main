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
            <div className="max-w-6xl mx-auto px-4">
                <Carousel className="w-full">
                    <CarouselContent className="flex items-center gap-6 py-6 px-2 overflow-x-auto">
                        {
                            (data.collections && data.collections.length > 0) &&
                            data.collections.map(collection => (
                                <div key={collection.id} className="flex-shrink-0">
                                    <NewCollectionCard
                                        title={collection.name}
                                        imageURL={collection.featuredAsset?.preview as string}
                                    />
                                </div>
                            ))
                        }
                    </CarouselContent>
                    <CarouselPrevious />
                    <CarouselNext />
                </Carousel>
            </div>
        </div>
    )
}

export default Collections;
