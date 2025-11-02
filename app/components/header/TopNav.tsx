import { Link } from '@remix-run/react';
import { SearchBar } from './SearchBar'
import { MagnifyingGlassIcon, ShoppingBagIcon, ShoppingCartIcon, UserIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useTranslation } from 'react-i18next';
import { useContext, useState } from 'react';
import navLogo from '~/assets/images/navLogo.png';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { useCurrency } from '~/contexts/currencyContext';
import { ChevronDown } from 'lucide-react';
import { CurrencyCode } from '~/generated/graphql';

const TopNav = ({
  onCartIconClick,
  cartQuantity,
  isSignedIn,
}: {
  onCartIconClick: () => void;
  cartQuantity: number;
  isSignedIn: boolean;
}) => {
  const { t } = useTranslation();
  const { currency, updateCurrency } = useCurrency();
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  return (
    <div className="bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-evenly px-4 py-4 bg-white border-b border-gray-200 md:px-8">
        {/* Logo */}
        <Link to="/" className="flex-shrink-0 order-1 md:order-none md:mr-8">
          <img
            src={navLogo}
            width={90}
            height={58}
            alt={t('commmon.logoAlt')}
            className="object-contain"
          />
        </Link>

        {/* SearchBar - Hidden on mobile, visible from tablet up */}
        <div className="hidden w-full mt-4 order-last md:order-none md:flex-1 md:mx-8 md:mt-0 md:flex md:max-w-2xl">
          <div className="relative w-full">
            <div className="absolute inset-y-0 right-4 flex items-center pl-3 pointer-events-none">
              <MagnifyingGlassIcon className="w-5 h-5 text-gray-400" />
            </div>
            <SearchBar />
          </div>
        </div>

        {/* Mobile Search Button */}
        <button
          className="order-2 md:hidden w-10 h-10 bg-gray-100 rounded-full text-gray-600 hover:text-primary-600 p-2 flex items-center justify-center transition-colors"
          onClick={() => setShowMobileSearch(!showMobileSearch)}
          aria-label="Search"
          aria-expanded={showMobileSearch}
        >
          {showMobileSearch ? (
            <XMarkIcon className="w-5 h-5" />
          ) : (
            <MagnifyingGlassIcon className="w-5 h-5" />
          )}
        </button>


        {/* Cart and User */}
        <div className="flex items-center space-x-5 order-3 md:space-x-6">

          {/* currency Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger value={currency}><div className='flex'>{currency} <ChevronDown /></div></DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => updateCurrency(CurrencyCode.Usd)}>
                USD
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => updateCurrency(CurrencyCode.Aud)}>
                AUD
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => updateCurrency(CurrencyCode.Npr)}>
                Npr
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Cart */}
          <button
            className="relative w-10 h-10 bg-gray-100 rounded-full text-gray-600 hover:text-primary-600 p-2 flex items-center justify-center transition-colors"
            onClick={onCartIconClick}
            aria-label="Open cart tray"
          >
            <ShoppingCartIcon className="w-5 h-5" />
            {cartQuantity ? (
              <div className="absolute bg-primary2 rounded-full -top-1 -right-1 min-w-5 min-h-5 flex items-center justify-center text-xs text-white">
                {cartQuantity > 9 ? '9+' : cartQuantity}
              </div>
            ) : null}
          </button>

          {/* User/Profile */}
          <Link
            to={isSignedIn ? '/account' : '/sign-in'}
            className="hidden md:flex items-center space-x-2 border border-gray-200 rounded-full px-4 py-2 hover:border-primary-500 hover:bg-gray-50 transition-all"
          >
            <UserIcon className="w-5 h-5 text-gray-600" />
            <span className="text-gray-700 text-sm font-medium">
              {isSignedIn ? t('account.myAccount') : t('account.signIn')}
            </span>
          </Link>

          {/* Mobile User Icon */}
          <Link
            to={isSignedIn ? '/account' : '/sign-in'}
            className="md:hidden w-10 h-10 bg-gray-100 rounded-full text-gray-600 hover:text-primary-600 p-2 flex items-center justify-center transition-colors"
            aria-label={isSignedIn ? 'My Account' : 'Sign In'}
          >
            <UserIcon className="w-5 h-5" />
          </Link>
        </div>
      </div>

      {/* Mobile Search Bar - Collapsible */}
      <div
        className={`md:hidden bg-white border-b border-gray-200 px-4 transition-all duration-300 ease-in-out overflow-hidden ${showMobileSearch ? 'max-h-20 py-4 opacity-100' : 'max-h-0 py-0 opacity-0'
          }`}
      >
        <div className="relative w-full">
          <div className="absolute inset-y-0 right-4 flex items-center pl-3 pointer-events-none">
            <MagnifyingGlassIcon className="w-5 h-5 text-gray-400" />
          </div>
          <SearchBar />
        </div>
      </div>
    </div>
  );
}

export default TopNav