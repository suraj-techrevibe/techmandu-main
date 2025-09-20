import { useLoaderData } from '@remix-run/react';
import { getCollections } from '~/providers/collections/collections';
import { CollectionCard } from '~/components/collections/CollectionCard';
import { BookOpenIcon } from '@heroicons/react/24/solid';
import { LoaderFunctionArgs } from '@remix-run/server-runtime';
import { useTranslation } from 'react-i18next';
import Hero from '~/components/HomePage/Hero/Hero';
import Solutions from '~/components/HomePage/OurSolutions/Solutions';
import { getHighestSellingProducts } from '~/providers/highestSelling/highestSellingProducts';
import HighestSellingProducts from '~/components/HomePage/HighestSellingProducts/HighestSellingProducts';
import OurBussinessComponent from '~/components/HomePage/OurBusiness/OurBussinessComponent';
import CustomizationComponent from '~/components/HomePage/Customization/CustomizationComponent';
import NewsLetter from '~/components/NewsLetter/NewsLetter';
import OurProducts from '~/components/HomePage/OurProduct/OurProducts';

export async function loader({ request }: LoaderFunctionArgs) {
  const collectionsPromise = getCollections(request, { take: 20 });
  const ourProductsPromise = getHighestSellingProducts({ take: 6 }, { request });
  const highestSellingProductsPromise = getHighestSellingProducts({ take: 16 }, { request });

  const [collections, highestSellingProducts, ourProducts] = await Promise.all([
    collectionsPromise,
    highestSellingProductsPromise,
    ourProductsPromise
  ])

  return {
    collections,
    highestSellingProducts: highestSellingProducts.products,
    ourProducts: ourProducts.products
  };
}

export default function Index() {
  const { collections, highestSellingProducts , ourProducts } = useLoaderData<typeof loader>();
  const { t } = useTranslation();
  const headerImage = collections[0]?.featuredAsset?.preview;

  return (
    <div>
      <section className='mx-10 my-10 rounded-md'>
        <Hero />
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
        <CustomizationComponent />
      </section>

      <section>
        <NewsLetter />
      </section>
    </div>
  );
}
