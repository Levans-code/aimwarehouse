import {
    Home,
    Package,
    Truck,
    MapPinned,
    ShoppingCart,
    MapPin,
    BarChart3,
    Settings,
    FileText,
} from 'lucide-react';

export const navigationItems = [
    { name: 'Dashboard', href: '/dashboard', icon: Home },
    { name: 'Inventory', href: '/inventory', icon: Package },
    { name: 'Deliveries', href: '/deliveries', icon: Truck },
    { name: 'Delivery Monitor', href: '/delivery-monitoring', icon: FileText },
    { name: 'Delivery Map', href: '/delivery-map', icon: MapPinned },
    { name: 'Purchase Orders', href: '/purchase-orders', icon: ShoppingCart },
    { name: 'Warehouse Locations', href: '/warehouse-locations', icon: MapPin },
    { name: 'Reports', href: '/reports', icon: BarChart3 },
    { name: 'Settings', href: '/settings', icon: Settings },
];
