import { Link } from '@remix-run/react';
import { ChevronDown } from 'lucide-react';
import { useRootLoader } from '~/utils/use-root-loader';

const SecondNav = () => {
  const data = useRootLoader();
  // const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Show first 8 collections in navbar
  const visibleCollections = data.collections.slice(0, 8);

  return (
    <header className="hidden lg:block bg-white border-b border-gray-200">
<<<<<<< HEAD
      <div className="container">
=======
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
>>>>>>> master
        <div className="flex items-center justify-between h-14">
          {/* Desktop Navigation */}
          <nav className="w-full hidden lg:flex items-center justify-center">
            {/* <CollectionDropdown collections={data.collections} /> */}

            <div className="w-full flex items-center justify-evenly ml-4">
              {visibleCollections.map((collection) => (
                <div key={collection.id} className='flex items-center justify-center text-gray-700 hover:text-primary hover:bg-gray-50 '>
                  <Link
                    
                    to={`/collections/${collection.slug}`}
                    className="px-3 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap"
                  >
                    {collection.name}
                  </Link>
                  <ChevronDown className='w-4 h-4' />
                </div>
              ))}
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default SecondNav;
