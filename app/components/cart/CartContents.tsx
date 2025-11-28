import { Link } from '@remix-run/react';
import { Price } from '~/components/products/Price';
import { ActiveOrderQuery, CurrencyCode } from '~/generated/graphql';
import { useTranslation } from 'react-i18next';
import { DynamicPrice } from '../products/DynamicPrice';

export function CartContents({
  orderLines,
  currencyCode,
  editable = true,
  adjustOrderLine,
  removeItem,
}: {
  orderLines: NonNullable<ActiveOrderQuery['activeOrder']>['lines'];
  currencyCode: CurrencyCode;
  editable: boolean;
  adjustOrderLine?: (lineId: string, quantity: number) => void;
  removeItem?: (lineId: string) => void;
}) {  
  const { t } = useTranslation();
  const isEditable = editable !== false;

  return (
    <div className="flow-root">
      <ul role="list" className="-my-6 divide-y divide-gray-200">
        {(orderLines ?? []).map((line) => (
          <li key={line.id} className="py-6 flex">
            <div className="flex-shrink-0 w-24 h-24 border border-gray-200 rounded-md overflow-hidden">
              <img
                src={line.featuredAsset?.preview + '?preset=thumb'}
                alt={line.productVariant.name}
                className="w-full h-full object-center object-cover"
              />
            </div>

            <div className="ml-4 flex-1 flex flex-col">
              <div>
                <div className="flex justify-between text-base font-medium text-gray-900">
                  <h3>
                    <Link to={`/products/${line.productVariant.product.slug}`}>
                      {line.productVariant.name}
                    </Link>
                  </h3>
                  <p className="ml-4">
                    <DynamicPrice priceWithTax={line.productVariant.price} />
                  </p>
                </div>
              </div>
              <div className="flex-1 flex items-center text-sm">
                {isEditable ? (
                  <div className="flex items-center space-x-3">
                    <label htmlFor={`quantity-${line.id}`} className="sr-only">
                      {t('common.quantity')}
                    </label>

                    <button
                      type="button"
                      aria-label={`Decrease quantity for ${line.productVariant.name}`}
                      onClick={() =>
                        adjustOrderLine &&
                        adjustOrderLine(line.id, Math.max(1, line.quantity - 1))
                      }
                      disabled={!isEditable || line.quantity <= 1}
                      className="w-8 h-8 inline-flex items-center justify-center rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      -
                    </button>

                    <div
                      id={`quantity-${line.id}`}
                      className="min-w-[2rem] text-center font-medium"
                    >
                      {line.quantity}
                    </div>

                    <button
                      type="button"
                      aria-label={`Increase quantity for ${line.productVariant.name}`}
                      onClick={() =>
                        adjustOrderLine &&
                        adjustOrderLine(line.id, Math.min(8, line.quantity + 1))
                      }
                      disabled={!isEditable || line.quantity >= 8}
                      className="w-8 h-8 inline-flex items-center justify-center rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      +
                    </button>
                  </div>
                ) : (
                  <div className="text-gray-800">
                    <span className="mr-1">{t('common.quantity')}</span>
                    <span className="font-medium">{line.quantity}</span>
                  </div>
                )}
                <div className="flex-1"></div>
                <div className="flex">
                  {isEditable && (
                    <button
                      type="button"
                      name="removeItem"
                      value={line.id}
                      className="font-medium text-primary-600 hover:text-primary-500"
                      onClick={() => removeItem && removeItem(line.id)}
                    >
                      {t('common.remove')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}