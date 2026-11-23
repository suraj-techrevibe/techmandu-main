import { Link } from '@remix-run/react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import LoginSignUp from '~/assets/svgs/Navbar/login_signup.svg';
import { useRootLoader } from '~/utils/use-root-loader';
import ProfileHover from './ProfileHover';

const Profile = () => {
  const data = useRootLoader();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation();

  // Close on outside tap / Escape. Handled here rather than in the menu so a
  // tap on the avatar itself toggles the menu instead of closing and
  // immediately reopening it.
  useEffect(() => {
    if (!isMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isMenuOpen]);

  const avatarUrl =
    data?.activeCustomer?.activeCustomer?.customFields?.avatarUrl;
  const user = data?.activeCustomer?.activeCustomer;
  const isSignedIn = Boolean(user);

  const toggleMenuOpen = () => {
    if (!isSignedIn) return;
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    // On phones the menu is anchored to the whole top nav (the nearest
    // positioned ancestor) so it drops below the navbar at full width instead
    // of being clipped at the left edge or covered by the search bar.
    <div ref={containerRef} className="sm:relative">
      {isSignedIn ? (
        <button
          type="button"
          onClick={toggleMenuOpen}
          aria-haspopup="menu"
          aria-expanded={isMenuOpen}
          aria-label="Account menu"
          className="flex flex-col items-center text-center p-2 rounded-md hover:bg-gray-50 transition-colors"
        >
          <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-xs font-medium text-gray-700 overflow-hidden">
            {avatarUrl ? (
              <img
                src={avatarUrl.preview as string}
                alt={user?.firstName || 'User'}
                className="w-full h-full object-cover rounded-full"
              />
            ) : user?.firstName ? (
              user.firstName.charAt(0).toUpperCase()
            ) : (
              'G'
            )}
          </div>
          <span className="hidden md:block text-xs mt-1 text-gray-700">
            {isSignedIn ? t('account.myAccount') : t('account.signIn')}
          </span>
        </button>
      ) : (
        <Link
          to="/sign-in"
          className="flex flex-col items-center text-center p-2 rounded-md hover:bg-gray-50 transition-colors"
        >
          <div className="bg-gray-100 w-10 h-10 rounded-full flex items-center justify-center">
            <img src={LoginSignUp} className="w-4 h-4 text-gray-700" alt="" />
          </div>
          <span className="hidden md:block text-xs mt-1 text-gray-700">
            {isSignedIn ? t('account.myAccount') : 'Login/Sign Up'}
          </span>
        </Link>
      )}

      {isMenuOpen && (
        <div className="absolute z-50 top-full right-2 left-2 mt-1 sm:left-auto sm:right-0 sm:mt-2 flex justify-end">
          <ProfileHover setIsMenuOpen={setIsMenuOpen} />
        </div>
      )}
    </div>
  );
};

export default Profile;
