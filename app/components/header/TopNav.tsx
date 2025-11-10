import {
  Bars3Icon,
  MagnifyingGlassIcon,
  ShoppingCartIcon,
  UserIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { Link } from '@remix-run/react';
import { ChevronDown } from 'lucide-react';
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
    <div className="bg-white shadow-sm sticky top-0 z-40">
      {/* Main Navigation Bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-200 md:px-6 lg:px-8">
        {/* Left: Logo */}
        <Link to="/" className="flex-shrink-0">
          <img
            src={navLogo}
            width={90}
            height={58}
            alt={t('commmon.logoAlt')}
            className="object-contain h-10 md:h-12 w-auto"
          />
        </Link>

        {/* Center: Desktop Search Bar */}
        <div className="hidden md:flex flex-1 max-w-2xl mx-6 lg:mx-8">
          <div className="relative w-full">
            <SearchBar />
            <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="w-5 h-5 text-gray-400" />
            </div>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center space-x-2 md:space-x-3">
          {/* Mobile Search Toggle */}
          <button
            className="md:hidden p-2 rounded-lg text-gray-600 hover:text-primary hover:bg-gray-100 transition-colors"
            onClick={() => setShowMobileSearch(!showMobileSearch)}
            aria-label="Toggle search"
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
              <DropdownMenuTrigger value={currency}>
                <div className="flex">
                  {currency} <ChevronDown />
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem
                  onClick={() => updateCurrency(CurrencyCode.Usd)}
                >
                  USD
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => updateCurrency(CurrencyCode.Aud)}
                >
                  AUD
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => updateCurrency(CurrencyCode.Npr)}
                >
                  Npr
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Cart */}
            <button
              className="relative p-2 rounded-lg text-gray-600 hover:text-primary hover:bg-gray-100 transition-colors"
              onClick={onCartIconClick}
              aria-label="Open cart"
            >
              <ShoppingCartIcon className="w-5 h-5" />
              {cartQuantity > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary2 text-white text-xs font-medium min-w-[18px] h-[18px] rounded-full flex items-center justify-center leading-none">
                  {cartQuantity > 99 ? '99+' : cartQuantity}
                </span>
              )}
            </button>

            {/* Desktop User/Profile */}
            <Link
              to={isSignedIn ? '/account' : '/sign-in'}
              className="hidden md:flex items-center space-x-2 px-3 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:text-primary hover:border-primary hover:bg-gray-50 transition-all"
            >
              <UserIcon className="w-4 h-4" />
              <span>
                {isSignedIn ? t('account.myAccount') : t('account.signIn')}
              </span>
            </Link>

            {/* Mobile User Icon */}
            <Link
              to={isSignedIn ? '/account' : '/sign-in'}
              className="md:hidden p-2 rounded-lg text-gray-600 hover:text-primary hover:bg-gray-100 transition-colors"
              aria-label={isSignedIn ? 'My Account' : 'Sign In'}
            >
              <UserIcon className="w-5 h-5" />
            </Link>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? (
                <XMarkIcon className="w-5 h-5" />
              ) : (
                <Bars3Icon className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>
      </div>
      {/* Mobile Search Bar */}
      <div
        style={{
          display: showMobileSearch ? 'block' : 'none',
        }}
        className={`md:hidden bg-white border-b border-gray-200 transition-all duration-200 ease-in-out overflow-hidden ${
          showMobileSearch ? 'max-h-16 py-3' : 'max-h-0 py-0'
        }`}
      >
        <div className="px-4">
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
        style={{
          display: isMobileMenuOpen ? 'block' : 'none',
        }}
        className={`md:hidden bg-white border-b border-gray-200 transition-all duration-200 ease-in-out overflow-hidden ${
          isMobileMenuOpen ? 'max-h-96 py-3' : 'max-h-0 py-0'
        }`}
      >
        <nav className="px-4">
          <div className="space-y-1">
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
