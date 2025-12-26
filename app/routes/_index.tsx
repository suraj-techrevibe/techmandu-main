import { useLoaderData } from '@remix-run/react';
import {
  ActionFunctionArgs,
  json,
  LoaderFunctionArgs,
} from '@remix-run/server-runtime';
import Collections from '~/components/collections/collections';
import Banners from '~/components/HomePage/Banners';
import FeaturedProducts from '~/components/HomePage/FeaturedProducts';
import Hero from '~/components/HomePage/Hero/Hero';
import NewArrivals from '~/components/HomePage/NewArrivals';
import PopularProducts from '~/components/HomePage/PopularProducts';
import ProductsOnSale from '~/components/HomePage/ProductsOnSale';
import SubContainer from '~/components/HomePage/SubContainer';
import NewsLetter from '~/components/NewsLetter/NewsLetter';
import TrackOrder from '~/components/TrackOrder/TrackOrder';
import { SortOrder } from '~/generated/graphql';
import { getBanner, subscribeToNewsLetter } from '~/providers/channel/channel';
import {
  getCustomProducts,
  getHighestSellingProducts,
  getProducts,
} from '~/providers/products/products';

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const email = formData.get('email') as string;

  if (!email) {
    return json(
      { success: false, error: 'Email is required' },
      { status: 400 },
    );
  }

  try {
    const result = await subscribeToNewsLetter({ email }, { request });

    if (result.success) {
      return json({ success: true, message: 'Successfully subscribed!' });
    } else {
      return json(
        { success: false, error: 'Subscription failed' },
        { status: 400 },
      );
    }
  } catch (error) {
    return json({ success: false, error: 'Server error' }, { status: 500 });
  }
}

export async function loader({ request }: LoaderFunctionArgs) {
  const bannersPromise = getBanner({ request });
  const productOnSalePromise = getProducts({ take: 8 }, { request });
  const popularProductsPromise = getProducts(
    {
      sort: {
        popularityScore: SortOrder.Desc,
      },
      take: 8,
    },
    { request },
  );
  const newArrivalPromise = getProducts(
    {
      sort: {
        updatedAt: SortOrder.Desc,
      },
      take: 8,
    },
    { request },
  );
  const highestSellingProductsPromise = getHighestSellingProducts(8, {
    request,
  });
  const customProductsPromise = getCustomProducts({ take: 2 }, { request });

  const [
    banners,
    highestSellingProducts,
    popularProducts,
    newArrivalProducts,
    productsOnSale,
    customProducts,
  ] = await Promise.all([
    bannersPromise,
    highestSellingProductsPromise,
    popularProductsPromise,
    newArrivalPromise,
    productOnSalePromise,
    customProductsPromise,
  ]);

  return {
    banners,
    highestSellingProducts: highestSellingProducts.highestSellingProduct,
    popularProducts: popularProducts.products,
    newArrivalProducts: newArrivalProducts.products,
    productsOnSale: productsOnSale.products,
    customProducts: customProducts.products,
  };
}

export default function Index() {
  const {
    banners,
    highestSellingProducts,
    popularProducts,
    newArrivalProducts,
    productsOnSale,
    customProducts,
  } = useLoaderData<typeof loader>();

  return (
    <div>
      <section className="mx-4 lg:mx-10 my-5 lg:my-10 rounded-md">
        <Hero />
      </section>

      <section>
        <Collections />
      </section>

      <section>
        <FeaturedProducts products={highestSellingProducts?.items ?? []} />
      </section>

      {/* Banner Remaining */}
      <section>
        <Banners banners={banners} />
      </section>

      <section>
        <PopularProducts products={popularProducts.items} />
      </section>

      <section
        id="track-order"
        className="container my-5 md:my-10 scroll-mt-20 md:scroll-mt-60"
      >
        <TrackOrder />
      </section>

      <section>
        <NewArrivals products={newArrivalProducts.items} />
      </section>

      <section>
        <SubContainer />
      </section>

      <section className="container">
        <ProductsOnSale products={productsOnSale.items} />
      </section>

      <section className="container">
        <NewsLetter />
      </section>
    </div>
  );
}
