import { PhotoIcon } from '@heroicons/react/24/solid';
import {
  MetaFunction,
  ShouldRevalidateFunction,
  useLoaderData,
} from '@remix-run/react';
import { DataFunctionArgs, json } from '@remix-run/server-runtime';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Breadcrumbs } from '~/components/Breadcrumbs';
import NewsLetter from '~/components/NewsLetter/NewsLetter';
import DetailsTabsComponent from '~/components/products/DetailsTabsComponent';
import ProductDetail from '~/components/products/ProductDetail';
import RelatedProducts from '~/components/products/RelatedProducts';
import { APP_META_TITLE } from '~/constants';
import { ErrorCode, ErrorResult } from '~/generated/graphql';
import {
  getHighestSellingProducts,
  getProductBySlug,
  getRelatedProducts,
} from '~/providers/products/products';
import { getSessionStorage } from '~/sessions';

export const meta: MetaFunction<typeof loader> = ({ data }) => {
  return [
    {
      title: data?.product?.name
        ? `${data.product.name} - ${APP_META_TITLE}`
        : APP_META_TITLE,
    },
  ];
};

export async function loader({ params, request }: DataFunctionArgs) {
  const productPromise = getProductBySlug(params.slug!, { request });
  const relatedProductsPromise = getRelatedProducts(params.slug!, { request });
  // const relatedProductsPromise = getHighestSellingProducts({ take: 6 }, { request });

  const [{ product }, relatedProducts] = await Promise.all([
    productPromise,
    relatedProductsPromise
  ]);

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
      product: product!,
      error,
      relatedProducts: relatedProducts.relatedProducts,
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
  const { product, relatedProducts: relatedProducts2, error } = useLoaderData<typeof loader>();
  const assets = product.assets.map((a) => a.preview);
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id || '',
  );

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];

  const relatedProducts = [];
  if (product.collections.length) {
    for (const collection of product.collections) {
      for (const item of collection.productVariants.items) {
        if (item.product.id !== product.id) relatedProducts.push(item.product);
      }
    }
  }

  // TODO : use relatedProducts2 from loader data instead of computing relatedProducts here
  console.log(relatedProducts2);
  console.log(relatedProducts);

  return (
    <div className="container mt-2">
      <Breadcrumbs
        items={
          product.collections[product.collections.length - 1]?.breadcrumbs ?? []
        }
      ></Breadcrumbs>

      <section className="mt-[58px]">
        <ProductDetail
          name={product.name}
          description={product.description}
          images={assets}
          variants={product.variants}
          collections={product.collections.map((c) => c.name)}
          facetValues={product.facetValues.map((fv) => fv.name)}
          selectedVariantId={selectedVariantId}
          setSelectedVariantId={setSelectedVariantId}
          selectedVariant={selectedVariant}
        />
      </section>

      <section>
        <DetailsTabsComponent description={product.description} specifications={selectedVariant.customFields?.specification} return={selectedVariant.customFields?.return} />
      </section>

      <section>
        {relatedProducts.length > 0 && (
          <RelatedProducts products={relatedProducts} />
        )}
      </section>
      <NewsLetter />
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
