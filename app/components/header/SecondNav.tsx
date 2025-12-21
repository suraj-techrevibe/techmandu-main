import { Link } from '@remix-run/react';
import { ChevronDown } from 'lucide-react';
import { useRootLoader } from '~/utils/use-root-loader';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuShortcut, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { Button } from '../ui/button';

const SecondNav = () => {
  const data = useRootLoader();
  // const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Show first 8 collections in navbar
  const visibleCollections = data.collections.slice(0, 8);

  return (
    <header className="hidden lg:block bg-white border-b border-gray-200">
      <div className="container">
        <div className="flex items-center justify-between h-14">
          {/* Desktop Navigation */}
          <nav className="w-full hidden lg:flex items-center justify-center">
            {/* <CollectionDropdown collections={data.collections} /> */}

            <div className="w-full flex items-center justify-evenly ml-4">
              {visibleCollections.map((collection) => (
                // <div
                //   key={collection.id}
                //   className="flex items-center justify-center text-gray-700 hover:text-primary hover:bg-gray-50 "
                // >
                //   <Link
                //     to={`/collections/${collection.slug}`}
                //     className="px-3 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap"
                //   >
                //     {collection.name}
                //   </Link>
                //   <ChevronDown className="w-4 h-4" />
                // </div>

                <DropdownMenu key={collection.id}>
                  <DropdownMenuTrigger asChild>
                    <div className=' text-gray-700 hover:text-primary hover:bg-gray-50'>
                      <Link
                        to={`/collections/${collection.slug}`}
                        className="flex items-center justify-center px-3 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap"
                      >
                        <span>
                          {collection.name}
                        </span>
                        <span>
                          <ChevronDown className="w-4 h-4" />
                        </span>
                      </Link>
                    </div>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    {
                      collection.children && collection.children?.length > 0 ? (
                        collection.children.map((child) => (
                          <DropdownMenuItem key={child.id}>
                            <Link to={`/collections/${child.slug}`}>
                              {child.name}
                            </Link>
                          </DropdownMenuItem>
                        ))
                      ) : (
                        <DropdownMenuItem>
                          No sub-collections
                        </DropdownMenuItem>
                      )
                    }
                  </DropdownMenuContent>

                </DropdownMenu>
              ))}
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default SecondNav;
