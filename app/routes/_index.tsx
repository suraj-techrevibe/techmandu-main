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
import { getCustomProducts, getHighestSellingProducts } from '~/providers/products/products';

export async function loader({ request }: LoaderFunctionArgs) {
  const bannersPromise = getBanner({ request });
  const collectionsPromise = getCollections(request, { take: 20 });
  const ourProductsPromise = getHighestSellingProducts({ take: 6 }, { request });
  const highestSellingProductsPromise = getHighestSellingProducts({ take: 16 }, { request });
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
    highestSellingProducts: highestSellingProducts.products,
    ourProducts: ourProducts.products,
    customProducts: customProducts.products
  };
}

export default function Index() {
  const { banners, collections, highestSellingProducts, ourProducts, customProducts } = useLoaderData<typeof loader>();
  console.log(banners);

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
        {highestSellingProducts.items.length > 0 && <HighestSellingProducts products={highestSellingProducts} />}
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
