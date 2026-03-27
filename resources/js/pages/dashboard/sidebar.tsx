import { logout } from '@/routes';
import {
    BarChart3,
    Box,
    Home,
    LogOut,
    MapPin,
    Package,
    Settings,
    ShoppingCart,
    Truck,
} from 'lucide-react';
import { Link } from '@inertiajs/react';
import { cn } from '@/lib/utils';

interface SidebarProps {
    isOpen: boolean;
    currentPath?: string;
}

const navigationItems = [
    { name: 'Dashboard', href: '/dashboard', icon: Home },
    { name: 'Inventory', href: '/inventory', icon: Package },
    { name: 'Deliveries', href: '/deliveries', icon: Truck },
    { name: 'Purchase Orders', href: '/purchase-orders', icon: ShoppingCart },
    { name: 'Warehouse Locations', href: '/warehouse-locations', icon: MapPin },
    { name: 'Reports', href: '/reports', icon: BarChart3 },
    { name: 'Settings', href: '/settings', icon: Settings },
];

export default function Sidebar({ isOpen, currentPath }: SidebarProps) {
    return (
        <aside
            className={cn(
                'fixed left-0 top-0 z-40 h-screen bg-white shadow-lg transition-all duration-300',
                isOpen ? 'w-64' : 'w-20',
            )}
        >
            {/* Logo Section */}
            <div className="flex h-20 items-center justify-center border-b border-[#E2E4EB] px-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#43D6F9]">
                        <Box className="text-white" size={24} strokeWidth={2.5} />
                    </div>
                    {isOpen && (
                        <span className="font-manrope text-xl font-bold text-[#030303]">
                            AIMHouse
                        </span>
                    )}
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex h-[calc(100vh-5rem)] flex-col justify-between p-4">
                <ul className="space-y-2">
                    {navigationItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = currentPath === item.href;

                        return (
                            <li key={item.name}>
                                <Link
                                    href={item.href}
                                    className={cn(
                                        'flex items-center gap-3 rounded-lg px-4 py-3 font-inter text-sm font-medium transition-all duration-200',
                                        isActive
                                            ? 'bg-[#43D6F9] text-white shadow-md'
                                            : 'text-[#2C323F] hover:bg-[#EFF1F5]',
                                    )}
                                >
                                    <Icon
                                        size={20}
                                        strokeWidth={2}
                                        className="flex-shrink-0"
                                    />
                                    {isOpen && <span>{item.name}</span>}
                                </Link>
                            </li>
                        );
                    })}
                </ul>

                {/* Logout Button */}
                <Link
                    href={logout()}
                    method="post"
                    as="button"
                    className={cn(
                        'flex items-center gap-3 rounded-lg px-4 py-3 font-inter text-sm font-medium text-[#2C323F] transition-all duration-200 hover:bg-red-50 hover:text-red-600',
                    )}
                >
                    <LogOut size={20} strokeWidth={2} className="flex-shrink-0" />
                    {isOpen && <span>Logout</span>}
                </Link>
            </nav>
        </aside>
    );
}
