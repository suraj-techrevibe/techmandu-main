import { useLoaderData } from '@remix-run/react';
import { LoaderFunctionArgs } from '@remix-run/server-runtime';
import CustomizationComponent from '~/components/HomePage/Customization/CustomizationComponent';
import Hero from '~/components/HomePage/Hero/Hero';
import HighestSellingProducts from '~/components/HomePage/HighestSellingProducts/HighestSellingProducts';
import OurBussinessComponent from '~/components/HomePage/OurBusiness/OurBussinessComponent';
import OurProducts from '~/components/HomePage/OurProduct/OurProducts';
import Solutions from '~/components/HomePage/OurSolutions/Solutions';
import NewsLetter from '~/components/NewsLetter/NewsLetter';
import { getBanner } from '~/providers/channel/channel';
import { getCollections } from '~/providers/collections/collections';
import { getCustomProducts, getHighestSellingProducts, getOurProducts } from '~/providers/products/products';

export async function loader({ request }: LoaderFunctionArgs) {
  const bannersPromise = getBanner({ request });
  const collectionsPromise = getCollections(request, { take: 20 });
  const ourProductsPromise = getOurProducts({ take: 6 }, { request });
  const highestSellingProductsPromise = getHighestSellingProducts(16, { request });
  const customProductsPromise = getCustomProducts({ take: 2 }, { request });

  const [banners, collections, highestSellingProducts, ourProducts, customProducts] = await Promise.all([
    bannersPromise,
    collectionsPromise,
    highestSellingProductsPromise,
    ourProductsPromise,
    customProductsPromise
  ])

  return {
    banners,
    collections,
    highestSellingProducts: highestSellingProducts.highestSellingProduct,
    ourProducts: ourProducts.products,
    customProducts: customProducts.products
  };
}

export default function Index() {
  const { banners, collections, highestSellingProducts, ourProducts, customProducts } = useLoaderData<typeof loader>();
  console.log(highestSellingProducts);

  return (
    <div>
      <section className='mx-10 my-10 rounded-md'>
        <Hero banners={banners} />
      </section>

      <section>
        <Solutions />
      </section>

      <section>
        {ourProducts.items.length > 0 && <OurProducts products={ourProducts} />}
      </section>

      <section>
        <OurBussinessComponent />
      </section>

      <section>
        {
          (highestSellingProducts?.length > 0 && highestSellingProducts[0]?.items.length > 0)
           && 
          <HighestSellingProducts products={highestSellingProducts}
          />}
      </section>

      <section>
        <CustomizationComponent products={customProducts} />
      </section>

      <section>
        <NewsLetter />
      </section>
    </div>
  );
}
