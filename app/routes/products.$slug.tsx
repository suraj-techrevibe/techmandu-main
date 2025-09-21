import { DataFunctionArgs, json } from '@remix-run/server-runtime';
import { useState } from 'react';
import { Price } from '~/components/products/Price';
import { getHighestSellingProducts, getProductBySlug } from '~/providers/products/products';
import {
  FetcherWithComponents,
  ShouldRevalidateFunction,
  useLoaderData,
  useOutletContext,
  MetaFunction,
} from '@remix-run/react';
import { CheckIcon, HeartIcon, PhotoIcon } from '@heroicons/react/24/solid';
import { Breadcrumbs } from '~/components/Breadcrumbs';
import { APP_META_TITLE } from '~/constants';
import { CartLoaderData } from '~/routes/api.active-order';
import { getSessionStorage } from '~/sessions';
import { ErrorCode, ErrorResult } from '~/generated/graphql';
import Alert from '~/components/Alert';
import { StockLevelLabel } from '~/components/products/StockLevelLabel';
import TopReviews from '~/components/products/TopReviews';
import { ScrollableContainer } from '~/components/products/ScrollableContainer';
import { useTranslation } from 'react-i18next';
import ProductDetail from '~/components/products/ProductDetail';
import DetailsTabsComponent from '~/components/products/DetailsTabsComponent';
import RelatedProducts from '~/components/products/RelatedProducts';

export const meta: MetaFunction = ({ data }) => {
  return [
    {
      title: data?.product?.name
        ? `${data.product.name} - ${APP_META_TITLE}`
        : APP_META_TITLE,
    },
  ];
};

export async function loader({ params, request }: DataFunctionArgs) {
  // const { product } = await getProductBySlug(params.slug!, { request });
  const productPromise = getProductBySlug(params.slug!, { request });

  const relatedProductsPromise = getHighestSellingProducts({ take: 6 }, { request });

  const [product, relatedProducts] = await Promise.all([
    productPromise,
    relatedProductsPromise
  ])

  if (!product) {
    throw new Response('Not Found', {
      status: 404,
    });
  }

  const sessionStorage = await getSessionStorage();
  const session = await sessionStorage.getSession(
    request?.headers.get('Cookie'),
  );
  const error = session.get('activeOrderError');
  return json(
    {
      product: product.product!,
      error,
      relatedProducts: relatedProducts.products
    },
    {
      headers: {
        'Set-Cookie': await sessionStorage.commitSession(session),
      },
    },
  );
}

export const shouldRevalidate: ShouldRevalidateFunction = () => true;

export default function ProductSlug() {
  const { product, error, relatedProducts } = useLoaderData<typeof loader>();

  const { activeOrderFetcher } = useOutletContext<{
    activeOrderFetcher: FetcherWithComponents<CartLoaderData>;
  }>();
  const { activeOrder } = activeOrderFetcher.data ?? {};
  const addItemToOrderError = getAddItemToOrderError(error);
  const { t } = useTranslation();

  if (!product) {
    return <div>{t('product.notFound')}</div>;
  }

  const findVariantById = (id: string) =>
    product.variants.find((v) => v.id === id);

  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0].id,
  );
  const selectedVariant = findVariantById(selectedVariantId);
  if (!selectedVariant) {
    setSelectedVariantId(product.variants[0].id);
  }

  const qtyInCart =
    activeOrder?.lines.find((l) => l.productVariant.id === selectedVariantId)
      ?.quantity ?? 0;

  const asset = product.assets[0];
  const brandName = product.facetValues.find(
    (fv) => fv.facet.code === 'brand',
  )?.name;

  const [featuredAsset, setFeaturedAsset] = useState(
    selectedVariant?.featuredAsset,
  );

  // TODO : Remove this mock data once backend is integrated properly
  const mockProductData = {
    name: "Matrix H61 NVME motherboard",
    discountPercent: 30,
    description: "Matrix H61 NVME motherboard is an entry-level option designed for 2nd and 3rd-generation Intel Core processors. It offers essential features like USB ports, basic expansion slots, and connectivity options for straightforward computing tasks. This no-frills motherboard is a budget-friendly choice for users seeking a reliable platform for basic computing needs without the need for advanced features or gaming capabilities.",
    images: [
      "https://readonlydemo.vendure.io/assets/preview/71/derick-david-409858-unsplash__preview.jpg?w=800",
      "https://readonlydemo.vendure.io/assets/preview/a1/oscar-ivan-esquivel-arteaga-687447-unsplash__preview.jpg",
      "https://readonlydemo.vendure.io/assets/preview/71/derick-david-409858-unsplash__preview.jpg?w=800",
      "https://readonlydemo.vendure.io/assets/preview/a1/oscar-ivan-esquivel-arteaga-687447-unsplash__preview.jpg",
    ],
    variants: [
      {
        id: "variant-1",
        name: "Standard Edition",
        priceWithTax: 58.46,
        stockLevel: "IN_STOCK"
      },
      {
        id: "variant-2",
        name: "Premium Edition",
        priceWithTax: 75.99,
        stockLevel: "LOW_STOCK"
      }
    ],
    collections: ["SSD", "Storage", "Computer Components"],
    facetValues: ["Mouse", "Keyboard", "Desktop", "512GB", "NVME", "Matrix", "Motherboard"]
  };

  return (
    <div>
      <div className="max-w-6xl mx-auto px-4">
        <h2 className="text-3xl sm:text-5xl font-light tracking-tight text-gray-900 my-8">
          {product.name}
        </h2>
        <Breadcrumbs
          items={
            product.collections[product.collections.length - 1]?.breadcrumbs ??
            []
          }
        ></Breadcrumbs>

        <section>
          <ProductDetail
            name={mockProductData.name}
            discountPercent={mockProductData.discountPercent}
            description={mockProductData.description}
            images={mockProductData.images}
            variants={mockProductData.variants}
            collections={mockProductData.collections}
            facetValues={mockProductData.facetValues}
          />
        </section>

        <section>
          <DetailsTabsComponent />
        </section>

        <section>
          {relatedProducts.items.length > 0 && <RelatedProducts products={relatedProducts} />}
        </section>

      </div>
    </div>
  );
}

export function CatchBoundary() {
  const { t } = useTranslation();

  return (
    <div className="max-w-6xl mx-auto px-4">
      <h2 className="text-3xl sm:text-5xl font-light tracking-tight text-gray-900 my-8">
        {t('product.notFound')}
      </h2>
      <div className="lg:grid lg:grid-cols-2 lg:gap-x-8 lg:items-start mt-4 md:mt-12">
        {/* Image gallery */}
        <div className="w-full max-w-2xl mx-auto sm:block lg:max-w-none">
          <span className="rounded-md overflow-hidden">
            <div className="w-full h-96 bg-slate-200 rounded-lg flex content-center justify-center">
              <PhotoIcon className="w-48 text-white"></PhotoIcon>
            </div>
          </span>
        </div>

        {/* Product info */}
        <div className="mt-10 px-4 sm:px-0 sm:mt-16 lg:mt-0">
          <div className="">{t('product.notFoundInfo')}</div>
          <div className="flex-1 space-y-3 py-1">
            <div className="h-2 bg-slate-200 rounded"></div>
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-4">
                <div className="h-2 bg-slate-200 rounded col-span-2"></div>
                <div className="h-2 bg-slate-200 rounded col-span-1"></div>
              </div>
              <div className="h-2 bg-slate-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function getAddItemToOrderError(error?: ErrorResult): string | undefined {
  if (!error || !error.errorCode) {
    return undefined;
  }
  switch (error.errorCode) {
    case ErrorCode.OrderModificationError:
    case ErrorCode.OrderLimitError:
    case ErrorCode.NegativeQuantityError:
    case ErrorCode.InsufficientStockError:
      return error.message;
  }
}
