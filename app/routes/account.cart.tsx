import { redirect } from 'react-router';

// The account no longer has its own cart; old links go to the main cart.
export function loader() {
  return redirect('/cart', 301);
}
