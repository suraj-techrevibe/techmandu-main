import { Link } from '@remix-run/react';
import { ChevronRight } from 'lucide-react';
import { OurProductsQuery } from '~/generated/graphql';
import ProductCard from '../ProductCard';

interface Props {
    products: OurProductsQuery['products']['items'];
}

const FeaturedProducts = ({ products }: Props) => {
   return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold  text-black">Featured Products</h2>
                <Link to="/search" className="inline-flex p-3 rounded-lg border-2 items-center gap-2 text-black hover:text-primary-dark font-medium">
                    <span>View All</span> <ChevronRight />
                </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 items-stretch">
                {products?.length > 0 ? (
                    products.map((product) => (
                        <div key={product.id} className="h-full">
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
                    ))
                ) : (
                    <div className="col-span-full text-center py-12">
                        <div className="text-gray-400 text-lg mb-2">No products found</div>
                        <p className="text-gray-500 text-sm">Check back later for new products!</p>
                    </div>
                )}
            </div>
        </div>
    )
}

export default FeaturedProducts