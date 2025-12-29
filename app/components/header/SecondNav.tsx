import { Link, useLocation } from '@remix-run/react';
import { ChevronDown } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useRootLoader } from '~/utils/use-root-loader';

const SecondNav = () => {
  const data = useRootLoader();
  const location = useLocation();
  const [openCollectionId, setOpenCollectionId] = useState<string | null>(null);
  const navRef = useRef<HTMLDivElement>(null);

  // Show first 8 collections in navbar
  const visibleCollections = data.topLevelCollections.slice(0, 8);

  // Close dropdown when clicking outside or navigating
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenCollectionId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setOpenCollectionId(null);
  }, [location.pathname]);

  const toggleDropdown = (id: string) => {
    setOpenCollectionId(openCollectionId === id ? null : id);
  };

  const activeCollection = data.topLevelCollections.find(
    (c) => c.id === openCollectionId,
  );

  return (
    <div
      ref={navRef}
      className="relative hidden lg:block bg-white border-b border-gray-200 z-30"
    >
      <div className="container">
        <div className="flex items-center justify-between h-14">
          <nav className="w-full flex items-center justify-evenly">
            {visibleCollections.map((collection) => {
              const hasChildren =
                collection.children && collection.children.length > 0;
              const isOpen = openCollectionId === collection.id;

              return (
                <div
                  key={collection.id}
                  className="flex items-center text-gray-700 group h-full"
                >
                  <Link
                    to={`/collections/${collection.slug}`}
                    className={`px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap hover:bg-gray-50 rounded-md ${
                      isOpen ? 'text-primary bg-gray-50' : 'hover:text-primary'
                    }`}
                  >
                    {collection.name}
                  </Link>

                  {hasChildren && (
                    <button
                      onClick={() => toggleDropdown(collection.id)}
                      className={`p-2 hover:bg-gray-50 rounded-md transition-colors focus:outline-none ml-0.5 ${
                        isOpen
                          ? 'text-primary bg-gray-50'
                          : 'text-gray-400 hover:text-primary'
                      }`}
                      aria-label={`Toggle ${collection.name} dropdown`}
                      aria-expanded={isOpen}
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  )}
                </div>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Full Width Mega Menu Dropdown */}
      {activeCollection &&
        activeCollection.children &&
        activeCollection.children.length > 0 && (
          <div className="absolute top-[110%] left-6 w-[calc(100%-3rem)] bg-white border border-gray-200 z-50 animate-in fade-in slide-in-from-top-2 duration-300 rounded-xl shadow-lg">
            <div className="container py-6">
              <div className="flex flex-wrap gap-y-8">
                {(() => {
                  const itemsPerColumn = 8;
                  const columns = [];
                  const children = activeCollection?.children || [];

                  for (let i = 0; i < children.length; i += itemsPerColumn) {
                    columns.push(children.slice(i, i + itemsPerColumn));
                  }

                  return columns.map((column, colIdx) => (
                    <div
                      key={colIdx}
                      className={`flex flex-col min-w-[200px] flex-1 px-6 ${
                        colIdx > 0 ? 'border-l border-gray-100' : ''
                      }`}
                    >
                      <div className="flex flex-col space-y-1">
                        {column.map((child) => (
                          <Link
                            key={child.id}
                            to={`/collections/${child.slug}`}
                            className="px-3 py-2 text-[14px] font-medium text-gray-600 hover:bg-gray-50 hover:text-primary rounded-lg transition-all"
                          >
                            {child.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ));
                })()}
              </div>
            </div>
          </div>
        )}
    </div>
  );
};

export default SecondNav;
