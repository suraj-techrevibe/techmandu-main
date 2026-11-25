import { ActionFunctionArgs, data, redirect } from 'react-router';
import { getOrderByCode } from '~/providers/orders/order';

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const orderId = formData.get('orderId') as string;

  if (!orderId) {
    return data({ error: 'Please provide both Order ID and Billing Email.' });
  }

  try {
    return redirect(`/track-order?ordercode=${orderId}`);
  } catch (e) {
    console.error(e);
    return data({ error: 'An error occurred while tracking the order.' });
  }
}
