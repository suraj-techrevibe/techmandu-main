import { Form, Link, useLocation } from '@remix-run/react';
import {
    Bell,
    GitCompare,
    Heart,
    LogOut,
    MapPin,
    Menu,
    Package,
    Settings,
    ShoppingBag,
    ShoppingCart,
    X,
} from 'lucide-react';
import { useState } from 'react';

interface SidebarMenuItem {
    icon: React.ElementType;
    text: string;
    to?: string;
    isLogout?: boolean;
}

interface AccountSidebarProps {
    userName: string;
    userEmail: string;
}

export function AccountSidebar({ userName, userEmail }: AccountSidebarProps) {
    const location = useLocation();
    const [isOpen, setIsOpen] = useState(false);

    const menuItems: SidebarMenuItem[] = [
        { icon: Settings, text: 'Profile Settings', to: '/account' },
        { icon: ShoppingBag, text: 'Order History', to: '/account/history' },
        { icon: Package, text: 'Track Order', to: '/account/track-order' },
        { icon: ShoppingCart, text: 'Shopping Cart', to: '/cart' },
        { icon: Heart, text: 'Wishlist', to: '/account/wishlist' },
        { icon: Bell, text: 'Notification Preferences', to: '/account/notifications' },
        { icon: GitCompare, text: 'Compare', to: '/account/compare' },
        { icon: MapPin, text: 'Address', to: '/account/addresses' },
        { icon: LogOut, text: 'Logout', isLogout: true },
    ];

    const isActive = (path: string) => {
        if (path === '/account') {
            return location.pathname === '/account';
        }
        return location.pathname.startsWith(path);
    };

    const SidebarContent = () => (
        <div className="bg-white rounded-lg border border-gray-200 p-4 h-full">
            <div className="lg:hidden flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Menu</h2>
                <button
                    onClick={() => setIsOpen(false)}
                    className="p-2 rounded-md hover:bg-gray-100"
                >
                    <X className="w-5 h-5 text-gray-600" />
                </button>
            </div>

            <div className="flex items-center gap-3 p-3 mb-4 border-b border-gray-100">
                <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center">
                    <span className="text-lg font-semibold text-gray-600">
                        {userName
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .toUpperCase()
                            .slice(0, 2)}
                    </span>
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">
                        {userName}
                    </p>
                    <p className="text-xs text-gray-500 truncate">{userEmail}</p>
                </div>
            </div>

            <nav className="space-y-1">
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const active = item.to ? isActive(item.to) : false;

                    if (item.isLogout) {
                        return (
                            <Form key="logout" method="post" action="/api/logout">
                                <button
                                    type="submit"
                                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-red-600 transition-colors group"
                                    onClick={() => setIsOpen(false)}
                                >
                                    <Icon className="w-5 h-5 text-gray-400 group-hover:text-red-600" />
                                    <span>{item.text}</span>
                                </button>
                            </Form>
                        );
                    }

                    return (
                        <Link
                            key={item.to}
                            to={item.to!}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${active
                                ? 'text-[#F15A27] bg-orange-50'
                                : 'text-gray-700 hover:bg-gray-50'
                                }`}
                            onClick={() => setIsOpen(false)}
                        >
                            <Icon
                                className={`w-5 h-5 ${active ? 'text-[#F15A27]' : 'text-gray-400'}`}
                            />
                            <span>{item.text}</span>
                        </Link>
                    );
                })}
            </nav>
        </div>
    );

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="lg:hidden fixed bottom-6 right-6 z-40 bg-primary text-white p-4 rounded-full shadow-lg hover:bg-primary-600 transition-colors"
            >
                <Menu className="w-6 h-6" />
            </button>

            {isOpen && (
                <div
                    onClick={() => setIsOpen(false)}
                    className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity"
                />
            )}

            <div
                className={`
                    fixed lg:static inset-y-0 left-0 z-50 w-80 lg:w-auto
                    transform transition-transform duration-300 ease-in-out
                    ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
                `}
            >
                <SidebarContent />
            </div>
        </>
    );
}
