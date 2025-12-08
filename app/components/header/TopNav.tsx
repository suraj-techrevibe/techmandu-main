import {
  Bars3Icon,
  MagnifyingGlassIcon,
  ShoppingCartIcon,
  UserIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { Link } from '@remix-run/react';
import { ChevronDown, GitCompare, LocationEdit, Mail, Phone, TruckElectric, User2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import navLogo from '~/assets/images/navLogo.png';
import { useCurrency } from '~/contexts/currencyContext';
import { CurrencyCode } from '~/generated/graphql';
import { useRootLoader } from '~/utils/use-root-loader';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { SearchBar } from './SearchBar';

const TopNav = ({
  onCartIconClick,
  cartQuantity,
  isSignedIn,
}: {
  onCartIconClick: () => void;
  cartQuantity: number;
  isSignedIn: boolean;
}) => {
  const data = useRootLoader();
  const { t } = useTranslation();
  const { currency, updateCurrency } = useCurrency();
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

 
  return (
    <div className="sticky top-0 z-40">
      {/* Top Orange info bar */}
      <div className="bg-primary2 text-white">
        <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8 h-10 flex items-center justify-between">
          <div className="flex items-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4" />
              <span className="leading-none">+977 9812345678</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4" />
              <span className="leading-none">support@techmandu.com.np</span>
            </div>
          </div>

          <div className="flex items-center">
            {/* currency Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger value={currency}>
                <div className="flex items-center gap-1 text-sm px-3 py-1 rounded-md bg-transparent hover:bg-primary/5">
                  <span className="hidden sm:inline">{currency}</span>
                  <ChevronDown className="w-4 h-4" />
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="min-w-[120px]">
                <DropdownMenuItem onClick={() => updateCurrency(CurrencyCode.Usd)}>
                  USD
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => updateCurrency(CurrencyCode.Aud)}>
                  AUD
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => updateCurrency(CurrencyCode.Npr)}>
                  NPR
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 md:px-6 lg:px-8 py-3 flex items-center justify-between">
          {/* Left: Logo */}
          <Link to="/" className="flex items-center flex-shrink-0">
            <img
              src={navLogo}
              width={90}
              height={58}
              alt={t('commmon.logoAlt')}
              className="h-10 md:h-12 w-auto object-contain"
            />
          </Link>

          {/* Center: Desktop Search Bar */}
          <div className="hidden md:flex flex-1 mx-6 lg:mx-8 items-center">
            <div className="w-full max-w-2xl">
              <div className="relative">
                <div className="rounded-full border border-gray-200 bg-white shadow-sm overflow-hidden">
                  <div className="px-4 py-2">
                    <SearchBar />
                  </div>
                </div>
                <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                  <MagnifyingGlassIcon className="w-5 h-5 text-gray-400" />
                </div>
              </div>
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-3 md:gap-5">
            {/* Mobile Search Toggle */}
            <button
              className="md:hidden p-2 rounded-lg text-gray-600 hover:text-primary hover:bg-gray-100 transition-colors"
              onClick={() => setShowMobileSearch(!showMobileSearch)}
              aria-label="Toggle search"
            >
              {showMobileSearch ? <XMarkIcon className="w-5 h-5" /> : <MagnifyingGlassIcon className="w-5 h-5" />}
            </button>

            {/* Icons group */}
            <div className="flex items-center gap-3 md:gap-5">
              {/* Cart */}
              <button
                className="relative flex flex-col items-center text-center p-2 rounded-full hover:bg-gray-50 transition-colors"
                onClick={onCartIconClick}
                aria-label="Open cart"
              >
                <div className="bg-gray-100 w-10 h-10 rounded-full flex items-center justify-center">
                  <ShoppingCartIcon className="w-5 h-5 text-gray-700" />
                </div>
                <span className="hidden md:block text-xs mt-1 text-gray-700">Cart</span>
                {cartQuantity > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary2 text-white text-xs font-medium min-w-[18px] h-[18px] rounded-full flex items-center justify-center leading-none">
                    {cartQuantity > 99 ? '99+' : cartQuantity}
                  </span>
                )}
              </button>

              {/* Store Location */}
              <Link
                to="/"
                className="hidden sm:flex flex-col items-center text-center p-2 rounded-md hover:bg-gray-50 transition-colors"
              >
                <div className="bg-gray-100 w-10 h-10 rounded-full flex items-center justify-center">
                  <LocationEdit className="w-4 h-4 text-gray-700" />
                </div>
                <span className="hidden md:block text-xs mt-1 text-gray-700">Store Location</span>
              </Link>

              {/* Track Package */}
              <Link
                to="/"
                className="hidden sm:flex flex-col items-center text-center p-2 rounded-md hover:bg-gray-50 transition-colors"
              >
                <div className="bg-gray-100 w-10 h-10 rounded-full flex items-center justify-center">
                  <TruckElectric className="w-4 h-4 text-gray-700" />
                </div>
                <span className="hidden md:block text-xs mt-1 text-gray-700">Track Package</span>
              </Link>

              {/* Compare */}
              <Link
                to="/"
                className="hidden sm:flex flex-col items-center text-center p-2 rounded-md hover:bg-gray-50 transition-colors"
              >
                <div className="bg-gray-100 w-10 h-10 rounded-full flex items-center justify-center">
                  <GitCompare className="w-4 h-4 text-gray-700" />
                </div>
                <span className="hidden md:block text-xs mt-1 text-gray-700">Compare</span>
              </Link>

              {/* Become Seller */}
              <Link
                to="/seller-registration"
                className="hidden sm:flex flex-col items-center text-center p-2 rounded-md hover:bg-gray-50 transition-colors"
              >
                <div className="bg-gray-100 w-10 h-10 rounded-full flex items-center justify-center">
                  <User2 className="w-4 h-4 text-gray-700" />
                </div>
                <span className="hidden md:block text-xs mt-1 text-gray-700">Become Seller</span>
              </Link>

              {/* User / Account */}
              <Link
                to={isSignedIn ? '/account' : '/sign-in'}
                className="flex flex-col items-center text-center p-2 rounded-md hover:bg-gray-50 transition-colors"
              >
                <div className="bg-gray-100 w-10 h-10 rounded-full flex items-center justify-center">
                  <UserIcon className="w-4 h-4 text-gray-700" />
                </div>
                <span className="hidden md:block text-xs mt-1 text-gray-700">{isSignedIn ? t('account.myAccount') : t('account.signIn')}</span>
              </Link>

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
                aria-label="Toggle menu"
              >
                {isMobileMenuOpen ? <XMarkIcon className="w-5 h-5" /> : <Bars3Icon className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div
        style={{ display: showMobileSearch ? 'block' : 'none' }}
        className={`md:hidden bg-white border-b border-gray-200 transition-all duration-200 ease-in-out overflow-hidden ${showMobileSearch ? 'max-h-20 py-3' : 'max-h-0 py-0'}`}
      >
        <div className="max-w-6xl mx-auto px-4">
          <div className="relative">
            <SearchBar />
            <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="w-4 h-4 text-gray-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        style={{ display: isMobileMenuOpen ? 'block' : 'none' }}
        className={`md:hidden bg-white border-b border-gray-200 transition-all duration-200 ease-in-out overflow-hidden ${isMobileMenuOpen ? 'max-h-96 py-3' : 'max-h-0 py-0'}`}
      >
        <nav className="max-w-6xl mx-auto px-4">
          <div className="flex flex-col space-y-1">
            {data.collections.map((collection) => (
              <Link
                key={collection.id}
                to={`/collections/${collection.slug}`}
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 text-sm font-medium text-gray-700 hover:text-primary hover:bg-gray-50 rounded-lg transition-colors"
              >
                {collection.name}
              </Link>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );

};

export default TopNav;
