import React from 'react'
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from '../ui/carousel'
import { ProductsQuery } from '~/generated/graphql';
import ProductCard from '../ProductCard';

interface Props {
    products: ProductsQuery['products']['items'];
}

const ProductsOnSale = ({ products }: Props) => {

    return (
        <div className='bg-primary flex gap-4 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 rounded-lg'>
            <div className='text-white'>
                <h2>Products On Sale</h2>
                <h3>Shop Now!</h3>
                <button className='bg-primary2 text-white'>View All</button>
            </div>
            <div className='w-full flex items-center justify-center relative'>
                <Carousel
                    opts={{
                        align: "start",
                    }}
                    className="w-full max-w-sm mb-8"
                >
                    <CarouselContent>
                        {products?.length > 0 ? (
                            products.map((product) => (
                                <CarouselItem key={product.id} className="md:basis-1/2 lg:basis-1/4">
                                    <div className="h-full p-1">
                                        <ProductCard
                                            name={product.name}
                                            slug={product.slug}
                                            img={product.featuredAsset?.preview}
                                            priceWithTax={product.variants[0]?.price}
                                            productId={product.id}
                                            productVariant={product.variants[0]}
                                            productVariantId={product.variants[0]?.id || ''}
                                            stock={product.variants[0]?.stockLevel || '0'}
                                        />
                                    </div>
                                </CarouselItem>
                            ))
                        ) : (
                            <div className="col-span-full text-center py-12">
                                <div className="text-gray-400 text-lg mb-2">No products found</div>
                                <p className="text-gray-500 text-sm">Check back later for new products!</p>
                            </div>
                        )}
                    </CarouselContent>
                    <div className='absolute bottom-0 right-16'>
                        <CarouselPrevious />
                    </div>
                    <div className='absolute bottom-0 right-12'>
                        <CarouselNext />
                    </div>
                </Carousel>
            </div>
        </div>
    )
}

export default ProductsOnSale