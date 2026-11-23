import { Link, useLocation } from '@remix-run/react';
import { ArrowRight, ChevronDown, ChevronRight } from 'lucide-react';
import { MouseEvent, useEffect, useMemo, useRef, useState } from 'react';
import { useRootLoader } from '~/utils/use-root-loader';

type NavCollection = ReturnType<
  typeof useRootLoader
>['topLevelCollections'][number];
type NavChild = NonNullable<NavCollection['children']>[number];
type NavGrandChild = NonNullable<NavChild['children']>[number];

/** Children flagged to show in the nav bar. */
function visibleChildren<
  T extends { customFields?: { showInNavBar?: boolean | null } | null },
>(items: T[] | null | undefined): T[] {
  return (items ?? []).filter((item) => item.customFields?.showInNavBar);
}

// Mega menu sizing (px). Kept in JS so the panel can be positioned under the
// hovered item without overflowing the viewport.
const COLUMN_WIDTH = 208;
const COLUMN_GAP = 32;
const PANEL_PADDING_X = 24;
const VIEWPORT_MARGIN = 16;

function panelWidth(columns: number) {
  return (
    columns * COLUMN_WIDTH + (columns - 1) * COLUMN_GAP + PANEL_PADDING_X * 2
  );
}

const SecondNav = () => {
  const data = useRootLoader();
  const location = useLocation();
  const [openCollectionId, setOpenCollectionId] = useState<string | null>(null);
  // Horizontal position of the hovered item and the nav's width, used to
  // place the mega menu under the item without running off-screen.
  const [anchor, setAnchor] = useState({ left: 0, navWidth: 0 });
  const navRef = useRef<HTMLDivElement>(null);

  // Show first 8 collections in navbar
  const visibleCollections = data.topLevelCollections.slice(0, 8);

  // Close dropdown when clicking outside or navigating
  useEffect(() => {
    const handleClickOutside = (event: globalThis.MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenCollectionId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setOpenCollectionId(null);
  }, [location.pathname, location.search]);

  const openFor = (id: string, event: MouseEvent<HTMLElement>) => {
    const navRect = navRef.current?.getBoundingClientRect();
    const itemRect = event.currentTarget.getBoundingClientRect();
    setAnchor({
      left: navRect ? itemRect.left - navRect.left : 0,
      navWidth: navRect?.width ?? 0,
    });
    setOpenCollectionId(id);
  };

  const activeCollection = data.topLevelCollections.find(
    (c) => c.id === openCollectionId,
  );

  // Split the sub-collections into groups (that have their own children) and
  // plain links, so the menu reads as a consistent set of titled lists.
  const menu = useMemo(() => {
    if (!activeCollection) return null;
    const children = visibleChildren(activeCollection.children);
    if (children.length === 0) return null;

    const groups: { parent: NavChild; items: NavGrandChild[] }[] = [];
    const links: NavChild[] = [];
    for (const child of children) {
      const items = visibleChildren(child.children);
      if (items.length > 0) {
        groups.push({ parent: child, items });
      } else {
        links.push(child);
      }
    }

    // Leaf links get their own block; when there are no groups at all they are
    // spread across columns instead.
    const blocks = groups.length + (links.length > 0 ? 1 : 0);
    const columns =
      groups.length === 0
        ? Math.min(4, Math.max(1, Math.ceil(links.length / 8)))
        : Math.min(4, blocks);

    return { groups, links, columns };
  }, [activeCollection]);

  const width = menu ? panelWidth(menu.columns) : 0;
  const panelLeft = Math.max(
    VIEWPORT_MARGIN,
    Math.min(anchor.left, anchor.navWidth - width - VIEWPORT_MARGIN),
  );

  return (
    <div
      ref={navRef}
      onMouseLeave={() => setOpenCollectionId(null)} // close when leaving whole nav area (including dropdown)
      className="relative hidden lg:block bg-white border-b border-gray-200 z-30"
    >
      <div className="container">
        {/* Scrolls horizontally (scrollbar hidden) only if the items can't fit */}
        <div className="h-14 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <nav className="flex h-full min-w-max items-center gap-x-4 xl:gap-x-8">
            {visibleCollections.map((collection) => {
              const hasChildren =
                visibleChildren(collection.children).length > 0;
              const isOpen = openCollectionId === collection.id;

              return (
                <div
                  key={collection.id}
                  onMouseEnter={(e) => openFor(collection.id, e)} // open on hover
                  className="flex items-center text-gray-700 group h-full"
                >
                  <Link
                    to={`/collections/${collection.slug}`}
                    className={`px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap hover:bg-gray-50 rounded-md ${
                      isOpen ? 'text-black bg-gray-50' : 'hover:text-black'
                    }`}
                  >
                    {collection.name}
                  </Link>

                  {hasChildren && (
                    <button
                      type="button"
                      onClick={(e) =>
                        isOpen
                          ? setOpenCollectionId(null)
                          : openFor(collection.id, e)
                      }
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

            {/* IT Solutions Link — part of the same row as the collections */}
            <div
              onMouseEnter={() => setOpenCollectionId(null)}
              className="flex items-center text-gray-700 h-full"
            >
              <Link
                to="/itsolutions"
                className="px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap hover:bg-gray-50 hover:text-black rounded-md"
              >
                IT Solutions
              </Link>
            </div>
          </nav>
        </div>
      </div>

      {/* Mega menu, anchored under the hovered item. The transparent top
          padding bridges the gap so moving the pointer down keeps it open. */}
      {activeCollection && menu && (
        <div
          className="absolute top-full z-50 pt-1.5"
          style={{
            left: panelLeft,
            width: `min(${width}px, calc(100vw - ${VIEWPORT_MARGIN * 2}px))`,
          }}
        >
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl ring-1 ring-black/5 animate-in fade-in slide-in-from-top-1 duration-150">
            {/* Header */}
            <div className="flex items-center justify-between gap-4 border-b border-gray-100 bg-gray-50/70 px-6 py-3">
              <span className="text-sm font-semibold text-gray-900">
                {activeCollection.name}
              </span>
              <Link
                to={`/collections/${activeCollection.slug}`}
                className="group/all inline-flex items-center gap-1 text-xs font-medium text-primary hover:text-primary2"
              >
                Shop all
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/all:translate-x-0.5" />
              </Link>
            </div>

            <div className="max-h-[min(60vh,520px)] overflow-y-auto px-6 py-5 small-scrollbar">
              {menu.groups.length > 0 ? (
                <div className="gap-8" style={{ columnCount: menu.columns }}>
                  {menu.groups.map(({ parent, items }) => (
                    <div key={parent.id} className="mb-5 break-inside-avoid">
                      <Link
                        to={`/collections/${parent.slug}`}
                        className="group/heading mb-2 flex items-center gap-1 text-sm font-semibold text-gray-900 hover:text-primary"
                      >
                        <span className="truncate">{parent.name}</span>
                        <ChevronRight className="h-3.5 w-3.5 flex-shrink-0 text-gray-300 transition-colors group-hover/heading:text-primary" />
                      </Link>
                      <ul className="space-y-0.5 border-l border-gray-100 pl-3">
                        {items.map((item) => (
                          <li key={item.id}>
                            <Link
                              to={`/collections/${item.slug}`}
                              className="block truncate rounded py-1 text-[13px] text-gray-500 transition-colors hover:text-primary"
                            >
                              {item.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}

                  {menu.links.length > 0 && (
                    <div className="mb-5 break-inside-avoid">
                      <p className="mb-2 text-sm font-semibold text-gray-900">
                        More in {activeCollection.name}
                      </p>
                      <ul className="space-y-0.5 border-l border-gray-100 pl-3">
                        {menu.links.map((link) => (
                          <li key={link.id}>
                            <Link
                              to={`/collections/${link.slug}`}
                              className="block truncate rounded py-1 text-[13px] text-gray-500 transition-colors hover:text-primary"
                            >
                              {link.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <ul className="gap-8" style={{ columnCount: menu.columns }}>
                  {menu.links.map((link) => (
                    <li key={link.id} className="break-inside-avoid">
                      <Link
                        to={`/collections/${link.slug}`}
                        className="flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-sm text-gray-700 transition-colors hover:bg-gray-50 hover:text-primary"
                      >
                        <span className="truncate">{link.name}</span>
                        <ChevronRight className="h-3.5 w-3.5 flex-shrink-0 text-gray-300" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SecondNav;
