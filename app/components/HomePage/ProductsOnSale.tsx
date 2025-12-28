import React from 'react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '../ui/carousel';
import { ProductsQuery } from '~/generated/graphql';
import ProductCard from '../ProductCard';
import { Link } from '@remix-run/react';

interface Props {
  products: ProductsQuery['products']['items'];
}

const ProductsOnSale = ({ products }: Props) => {
  return (
    <div className="bg-primary flex flex-col md:flex-row items-center justify-center gap-4 py-8 rounded-lg px-4 md:px-6 lg:px-8">
      <div className="text-white basis-1/4 flex flex-col justify-center gap-4">
        <h2 className="text-2xl font-semibold">Products On Sale</h2>
        <h3 className="text-lg opacity-90">Shop Now!</h3>
        <Link
          to="/search"
          className="bg-primary2 text-white px-6 py-2 rounded-md w-fit"
        >
          View All
        </Link>
      </div>
      <div className="w-full overflow-hidden relative pb-8 items-center justify-center">
        <Carousel
          opts={{
            align: 'start',
          }}
          className="w-full"
        >
          <CarouselContent className="pl-2">
            {products?.length > 0 ? (
              products.map((product) => (
                <CarouselItem
                  key={product.id}
                  className="sm:basis-1/2 lg:basis-1/3 2xl:basis-1/4 pl-1"
                >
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
                <div className="text-gray-400 text-lg mb-2">
                  No products found
                </div>
                <p className="text-gray-500 text-sm">
                  Check back later for new products!
                </p>
              </div>
            )}
          </CarouselContent>
          <div className="absolute z-20 right-14 -bottom-4">
            <CarouselPrevious />
          </div>
          <div className="absolute z-20 right-14 -bottom-4">
            <CarouselNext />
          </div>
        </Carousel>
      </div>
    </div>
  );
};

export default ProductsOnSale;
