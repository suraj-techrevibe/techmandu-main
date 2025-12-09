import { useLoaderData } from '@remix-run/react';
import {
  ActionFunctionArgs,
  json,
  LoaderFunctionArgs,
} from '@remix-run/server-runtime';
import BecomeSeller from '~/components/HomePage/BecomeSeller/BecomeSeller';
import CustomizationComponent from '~/components/HomePage/Customization/CustomizationComponent';
import FeaturedProducts from '~/components/HomePage/FeaturedProducts';
import Hero from '~/components/HomePage/Hero/Hero';
import HighestSellingProducts from '~/components/HomePage/HighestSellingProducts/HighestSellingProducts';
import NewArrivals from '~/components/HomePage/NewArrivals';
import OurBussinessComponent from '~/components/HomePage/OurBusiness/OurBussinessComponent';
import OurProducts from '~/components/HomePage/OurProduct/OurProducts';
import Solutions from '~/components/HomePage/OurSolutions/Solutions';
import PopularProducts from '~/components/HomePage/PopularProducts';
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
  const popularProductsPromise = getProducts({
    sort: {
      popularityScore: SortOrder.Desc,
    },
    take: 8
  }, { request });
  const newArrivalPromise = getProducts({
    sort: {
      updatedAt: SortOrder.Desc,
    },
    take: 8
  }, { request });
  const highestSellingProductsPromise = getHighestSellingProducts(8, {
    request,
  });
  const customProductsPromise = getCustomProducts({ take: 2 }, { request });

  const [banners, highestSellingProducts, popularProducts, newArrivalProducts, productsOnSale, customProducts] =
    await Promise.all([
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
  const { banners, highestSellingProducts, popularProducts, newArrivalProducts, productsOnSale, customProducts } =
    useLoaderData<typeof loader>();

  return (
    <div>
      <section className="mx-4 lg:mx-10 my-5 lg:my-10 rounded-md">
        <Hero banners={banners} />
      </section>

      {/* <section>
        <Collections />
      </section> */}

      <section>
        <FeaturedProducts products={highestSellingProducts?.items ?? []} />
      </section>

      {/* Banner Remaining */}

      <section>
        <PopularProducts products={popularProducts.items} />
      </section>

      <section>
        <TrackOrder />
      </section>

      <section>
        <NewArrivals products={newArrivalProducts.items} />
      </section>

      <section>
        <SubContainer />
      </section>


      {/* <section>
        {ourProducts.totalItems > 0 && (
          <OurProducts products={ourProducts.items} />
        )}
      </section> */}

      {/* <section>
        <OurBussinessComponent />
      </section> */}

      {/* <section>
        {highestSellingProducts &&
          highestSellingProducts?.totalItems > 0 &&
          highestSellingProducts?.items.length > 0 && (
            <HighestSellingProducts
              products={highestSellingProducts?.items ?? []}
            />
          )}
      </section> */}

      {/* {customProducts?.items?.length > 0 && (
        <section>
          <CustomizationComponent products={customProducts} />
        </section>
      )} */}

      {/* <section>
        <BecomeSeller />
      </section> */}

      <section>
        <NewsLetter />
      </section>
    </div>
  );
}
