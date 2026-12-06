import {
  Link,
  useLoaderData,
  useNavigate,
  useNavigation,
  useOutletContext,
  useSearchParams,
} from 'react-router';
import { LoaderFunctionArgs, redirect } from 'react-router';
import { ArrowRight, ShoppingBag, Store, Truck, UserCheck } from 'lucide-react';
import React, { useEffect } from 'react';
import { Badge, Button, EmptyState, formatMoney, RadioCards, Spinner } from '~/components/ds';
import {
  AddressStep,
  CheckoutSection,
  CustomerForm,
  formatAddress,
  useAreaNames,
} from '~/components/pagoda/checkout/forms';
import { GiftCheckout } from '~/components/pagoda/checkout/gift';
import { DateTimeSelector } from '~/components/DateTimeSelector';
import {
  EligibleShippingMethodsQuery,
  OrderDetailFragment,
} from '~/generated/graphql';
import {
  getAvailableCountries,
  getEligibleShippingMethods,
} from '~/providers/checkout/checkout';
import { getActiveCustomerAddresses } from '~/providers/customer/customer';
import {
  getActiveOrder,
  getDeliveryAreas,
  setPickUpDateTime,
} from '~/providers/orders/order';
import { CHECKOUT_STEPS, OutletContext, StepTypes } from '~/types';
import { hasGiftVoucher } from '~/utils/lucky-draw';
import { REQUIRED_SHIPPING_ADDRESS_FIELDS } from '~/utils/validation';

export async function loader({ request }: LoaderFunctionArgs) {
  const [activeOrder, { availableCountries }, { eligibleShippingMethods }, { activeCustomer }, deliveryAreas] = await Promise.all([
    getActiveOrder({ request }),
    getAvailableCountries({ request }),
    // A shipping error shows "no delivery options" rather than failing the page.
    getEligibleShippingMethods({ request }).catch(() => ({ eligibleShippingMethods: [] })),
    getActiveCustomerAddresses({ request }),
    getDeliveryAreas(),
  ]);

  if (!activeOrder) {
    return redirect('/');
  }

  return {
    availableCountries,
    eligibleShippingMethods,
    activeCustomer,
    activeOrder,
    deliveryAreas,
  };
}

export default function CheckoutShipping() {
  const {
    availableCountries,
    eligibleShippingMethods,
    activeOrder,
    activeCustomer,
    deliveryAreas,
  } = useLoaderData<typeof loader>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [date, setDate] = React.useState<Date | undefined>(undefined);
  const shippingAddress = activeOrder?.shippingAddress;
  const billingAddress = activeOrder?.billingAddress;
  const isSignedIn = Boolean(activeCustomer?.id);
  const areaNames = useAreaNames(deliveryAreas);

  useEffect(() => {
    if (activeOrder.customFields?.pickupTime) {
      setDate(new Date(activeOrder.customFields?.pickupTime));
    }
  }, [activeOrder.customFields?.pickupTime]);


  const { activeOrderFetcher } = useOutletContext<OutletContext>();

  const navigate = useNavigate();
  const navigation = useNavigation();
  const isNavigating = navigation.state !== 'idle';

  const isCustomerFormComplete = Boolean(activeOrder?.customer);

  const isAddressComplete = (address: typeof shippingAddress) => {
    if (!address) {
      return false;
    }
    for (const field of REQUIRED_SHIPPING_ADDRESS_FIELDS) {
      if (!address[field]) {
        return false;
      }
    }
    return true;
  };
  const isShippingAddressFormComplete = isAddressComplete(shippingAddress);
  // Billing has the same fields as shipping, so the same check applies.
  const isBillingAddressFormComplete = isAddressComplete(billingAddress);

  // Every step is walked through; saved addresses are preselected in them.
  // The URL's ?step= is only a request: it never opens a step past the first
  // one still to fill in (a fresh order, a stale link, browser history),
  // otherwise the earlier steps stay shut with no way to open them.
  function getCurrentStep(): StepTypes {
    const order: StepTypes[] = [CHECKOUT_STEPS.CUSTOMER, CHECKOUT_STEPS.BILLING, CHECKOUT_STEPS.ADDRESS, CHECKOUT_STEPS.SHIPPING];
    const firstToFill: StepTypes =
      !isSignedIn && !isCustomerFormComplete
        ? CHECKOUT_STEPS.CUSTOMER
        : !isBillingAddressFormComplete
          ? CHECKOUT_STEPS.BILLING
          : !isShippingAddressFormComplete
            ? CHECKOUT_STEPS.ADDRESS
            : CHECKOUT_STEPS.SHIPPING;
    const requested = searchParams.get('step') as StepTypes | null;
    const fallback = isSignedIn ? CHECKOUT_STEPS.BILLING : CHECKOUT_STEPS.CUSTOMER;
    const step = requested && order.includes(requested) ? requested : fallback;
    // Signed-in shoppers have no contact step to open.
    if (isSignedIn && step === CHECKOUT_STEPS.CUSTOMER) return CHECKOUT_STEPS.BILLING;
    return order.indexOf(step) > order.indexOf(firstToFill) ? firstToFill : step;
  }
  const currentStep = getCurrentStep();

  const selectedShippingMethod = activeOrder?.shippingLines[0]?.shippingMethod;

  const isPickupSelected = selectedShippingMethod?.name
    ?.toLocaleLowerCase()
    .includes('pickup');

  const customerInfoSummary = activeOrder?.customer ? (
    <>
      <span className="block">
        {`${activeOrder.customer.firstName} ${activeOrder.customer.lastName}`.trim()}
      </span>
      <span className="block truncate">{activeOrder.customer.emailAddress}</span>
    </>
  ) : null;

  const goBackToSpecificStep = (step: StepTypes) => {
    window.location.href = `/checkout?step=${step}`;
  };

  const submitSelectedShippingMethod = (
    shippingMethod: EligibleShippingMethodsQuery['eligibleShippingMethods'][0],
    action?: string,
  ) => {
    activeOrderFetcher.submit(
      {
        action: action || 'setShippingMethod',
        shippingMethodId: shippingMethod?.id,
        pickUpDateTime: date?.toString() ?? '',
      },
      {
        method: 'post',
        action: '/api/active-order',
      },
    );
  };

  const fetcherAction =
    activeOrderFetcher.state !== 'idle'
      ? activeOrderFetcher.formData?.get('action')
      : null;
  const pendingMethodId =
    fetcherAction === 'setShippingMethod'
      ? String(activeOrderFetcher.formData?.get('shippingMethodId') ?? '')
      : null;
  const isCheckingOutPickup = fetcherAction === 'setShippingMethodAndCheckout';
  const currency = activeOrder?.currencyCode ?? 'NPR';

  if (activeOrder?.lines.length === 0) {
    return (
      <div className="rounded-card bg-white shadow-e1 ring-1 ring-ink-100">
        <EmptyState
          icon={<ShoppingBag />}
          title="Your cart is empty"
          action={
            <Button asChild size="lg">
              <Link to="/">Start shopping</Link>
            </Button>
          }
        >
          Add items to your cart to check out.
        </EmptyState>
      </div>
    );
  }

  // Lucky-draw gift (voucher TEKYSYD): its own steps, and no payment.
  if (hasGiftVoucher(activeOrder)) {
    return (
      <GiftCheckout
        order={activeOrder as OrderDetailFragment}
        signedIn={isSignedIn}
        deliveryAreas={deliveryAreas}
        shippingMethods={eligibleShippingMethods}
        activeOrderFetcher={activeOrderFetcher}
      />
    );
  }

  return (
    <div className="space-y-4">
      <CheckoutSection
        index={1}
        title="Contact"
        summary={customerInfoSummary}
        complete={isCustomerFormComplete}
        open={currentStep === CHECKOUT_STEPS.CUSTOMER && !isSignedIn}
        locked={isSignedIn}
        onEdit={() => goBackToSpecificStep(CHECKOUT_STEPS.CUSTOMER)}
        badge={
          isSignedIn ? (
            <Badge tone="brand" icon={<UserCheck className="h-3.5 w-3.5" />}>
              Signed in
            </Badge>
          ) : undefined
        }
      >
        <CustomerForm activeOrder={activeOrder as OrderDetailFragment} />
        <p className="mt-4 text-center text-small text-ink-500">
          Have an account?{' '}
          <Link to="/sign-in" className="font-semibold text-brand-700 hover:underline">
            Sign in
          </Link>{' '}
          for saved addresses and Tech Coins.
        </p>
      </CheckoutSection>

      <CheckoutSection
        index={2}
        title="Billing address"
        summary={formatAddress(billingAddress, areaNames)}
        complete={isBillingAddressFormComplete}
        open={currentStep === CHECKOUT_STEPS.BILLING}
        locked={!isCustomerFormComplete}
        onEdit={() => setSearchParams({ step: CHECKOUT_STEPS.BILLING })}
      >
        <AddressStep
          key="billing"
          formAction="setOrderBillingAddress"
          nextStep={CHECKOUT_STEPS.ADDRESS}
          address={billingAddress}
          activeOrder={activeOrder as OrderDetailFragment}
          availableCountries={availableCountries}
          addresses={activeCustomer?.addresses}
          deliveryAreas={deliveryAreas}
          submitLabel="Continue to shipping address"
          canSave={isSignedIn}
        />
      </CheckoutSection>

      {/* Address comes before the delivery method: shipping rates (e.g. NCM)
          are calculated from the shipping address. */}
      <CheckoutSection
        index={3}
        title="Shipping address"
        summary={formatAddress(shippingAddress, areaNames)}
        complete={isShippingAddressFormComplete}
        open={currentStep === CHECKOUT_STEPS.ADDRESS}
        locked={!isBillingAddressFormComplete}
        onEdit={() => setSearchParams({ step: CHECKOUT_STEPS.ADDRESS })}
      >
        <AddressStep
          key="shipping"
          formAction="setCheckoutShipping"
          nextStep={CHECKOUT_STEPS.SHIPPING}
          address={shippingAddress}
          fallbackAddress={billingAddress}
          activeOrder={activeOrder as OrderDetailFragment}
          availableCountries={availableCountries}
          addresses={activeCustomer?.addresses}
          deliveryAreas={deliveryAreas}
          submitLabel="Continue to delivery"
          canSave={isSignedIn}
        />
      </CheckoutSection>

      <CheckoutSection
        index={4}
        title="Delivery method"
        summary={selectedShippingMethod?.name}
        complete={Boolean(selectedShippingMethod)}
        open={currentStep === CHECKOUT_STEPS.SHIPPING}
        locked={!isShippingAddressFormComplete}
        onEdit={() => setSearchParams({ step: CHECKOUT_STEPS.SHIPPING })}
      >
        <div className="space-y-4">
          {eligibleShippingMethods.length === 0 ? (
            <EmptyState icon={<Truck />} title="No delivery options yet">
              We couldn&rsquo;t find a delivery method for this address. Check the address, or contact us to complete your order.
            </EmptyState>
          ) : (
            <RadioCards
              aria-label="Delivery method"
              value={selectedShippingMethod?.id ?? ''}
              onValueChange={(id) => {
                const method = eligibleShippingMethods.find((m) => m.id === id);
                if (method) submitSelectedShippingMethod(method);
              }}
              options={eligibleShippingMethods.map((m) => {
                const pickup = m.name.toLowerCase().includes('pickup');
                return {
                  value: m.id,
                  label: m.name,
                  description: pickup ? 'Collect it from our store at a time that suits you' : undefined,
                  icon: pickup ? <Store className="h-5 w-5" /> : <Truck className="h-5 w-5" />,
                  aside:
                    pendingMethodId === m.id ? (
                      <Spinner className="h-4 w-4 text-brand-700" />
                    ) : m.priceWithTax === 0 ? (
                      <span className="text-success-700">Free</span>
                    ) : (
                      formatMoney(m.priceWithTax, currency)
                    ),
                };
              })}
            />
          )}

          {isPickupSelected && (
            <div className="rounded-control bg-ink-50 p-4 ring-1 ring-ink-100">
              <p className="mb-3 text-small font-medium text-ink-800">When would you like to pick it up?</p>
              <DateTimeSelector date={date} setDate={setDate} />
            </div>
          )}

          <Button
            type="button"
            size="lg"
            block
            disabled={!selectedShippingMethod || pendingMethodId !== null}
            loading={isNavigating || isCheckingOutPickup}
            trailingIcon={<ArrowRight className="h-4 w-4" />}
            onClick={() => {
              if (!Boolean(selectedShippingMethod)) {
                return;
              }
              if (isPickupSelected && selectedShippingMethod) {
                submitSelectedShippingMethod(
                  selectedShippingMethod as EligibleShippingMethodsQuery['eligibleShippingMethods'][0],
                  'setShippingMethodAndCheckout',
                );
              } else {
                navigate('/checkout/payment');
              }
            }}
          >
            Continue to payment
          </Button>
        </div>
      </CheckoutSection>
    </div>
  );
}
