import {
    Box,
    Menu,
    Package,
    Truck,
    Bell,
    Search,
    User,
    ChevronDown,
    Home,
    MapPin,
    Settings,
    ShoppingCart,
    BarChart3,
    LogOut,
    Plus,
    Eye,
    CheckCircle,
    Clock,
    XCircle,
    Filter,
    MapPinned,
    Navigation,
} from 'lucide-react';
import { Head, Link } from '@inertiajs/react';
import { logout } from '@/routes';
import { useState } from 'react';
import DeliveryDetailsModal from '@/components/modals/delivery-details-modal';

interface DeliveryItem {
    id: number;
    deliveryId: string;
    supplier: string;
    items: number;
    expectedDate: string;
    actualDate?: string;
    status: 'Pending' | 'In Transit' | 'Delivered' | 'Cancelled';
    trackingNumber: string;
    warehouse: string;
    customerName?: string;
    address?: string;
    phone?: string;
    priority?: 'High' | 'Medium' | 'Low';
    estimatedTime?: string;
    coordinates?: { lat: number; lng: number };
    stopNumber?: number;
    itemDetails?: string[];
    driverNotes?: string;
    contactPerson?: string;
    orderNumber?: string;
}

interface DeliveryBackend {
    id: number;
    order_number: string;
    status: string;
    delivery_date: string;
    customer_name: string;
    customer_address: string;
    latitude?: number;
    longitude?: number;
    items?: any[];
}

interface Props {
    deliveries: DeliveryBackend[];
}

export default function Deliveries({ deliveries }: Props) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
    const [selectedDelivery, setSelectedDelivery] = useState<any>(null);

    // Sample deliveries data
    const deliveriesData: DeliveryItem[] = deliveries.map(item => ({
        id: item.id,
        deliveryId: item.order_number,
        supplier: 'N/A',
        items: item.items ? item.items.length : 0,
        expectedDate: item.delivery_date,
        status: item.status as 'Pending' | 'In Transit' | 'Delivered' | 'Cancelled',
        trackingNumber: item.order_number,
        warehouse: 'Main Warehouse',
        customerName: item.customer_name,
        address: item.customer_address,
        coordinates: item.latitude && item.longitude ? { lat: item.latitude, lng: item.longitude } : undefined,
        orderNumber: item.order_number,
    }));

    const navigationItems = [
        { name: 'Dashboard', href: '/dashboard', icon: Home },
        { name: 'Inventory', href: '/inventory', icon: Package },
        { name: 'Deliveries', href: '/deliveries', icon: Truck },
        { name: 'Delivery Map', href: '/delivery-map', icon: MapPinned },
        { name: 'Purchase Orders', href: '/purchase-orders', icon: ShoppingCart },
        { name: 'Warehouse Locations', href: '/warehouse-locations', icon: MapPin },
        { name: 'Reports', href: '/reports', icon: BarChart3 },
        { name: 'Settings', href: '/settings', icon: Settings },
    ];

    const statusOptions = ['All', 'Pending', 'In Transit', 'Delivered', 'Cancelled'];

    const filteredDeliveries = deliveriesData.filter((delivery) => {
        const matchesSearch =
            delivery.deliveryId.toLowerCase().includes(searchQuery.toLowerCase()) ||
            delivery.supplier.toLowerCase().includes(searchQuery.toLowerCase()) ||
            delivery.trackingNumber.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus =
            filterStatus === 'All' || delivery.status === filterStatus;
        return matchesSearch && matchesStatus;
    });

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Delivered':
                return 'bg-green-100 text-green-700';
            case 'In Transit':
                return 'bg-blue-100 text-blue-700';
            case 'Pending':
                return 'bg-yellow-100 text-yellow-700';
            case 'Cancelled':
                return 'bg-red-100 text-red-700';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'Delivered':
                return <CheckCircle size={16} />;
            case 'In Transit':
                return <Truck size={16} />;
            case 'Pending':
                return <Clock size={16} />;
            case 'Cancelled':
                return <XCircle size={16} />;
            default:
                return null;
        }
    };

    const stats = {
        pending: deliveriesData.filter((d) => d.status === 'Pending').length,
        inTransit: deliveriesData.filter((d) => d.status === 'In Transit').length,
        delivered: deliveriesData.filter((d) => d.status === 'Delivered').length,
        total: deliveriesData.length,
    };

    return (
        <>
            <Head title="Deliveries">
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link
                    rel="preconnect"
                    href="https://fonts.gstatic.com"
                    crossOrigin="anonymous"
                />
                <link
                    href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Inter:wght@400;500;600&display=swap"
                    rel="stylesheet"
                />
            </Head>

            <div className="min-h-screen bg-[#EFF1F5] font-inter">
                {/* Sidebar */}
                <aside
                    className={`fixed left-0 top-0 z-40 h-screen bg-white shadow-lg transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-20'}`}
                >
                    <div className="flex h-20 items-center justify-center border-b border-[#E2E4EB] px-4">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#43D6F9]">
                                <Box className="text-white" size={24} strokeWidth={2.5} />
                            </div>
                            {isSidebarOpen && (
                                <span className="font-manrope text-xl font-bold text-[#030303]">
                                    AIMHouse
                                </span>
                            )}
                        </div>
                    </div>

                    <nav className="flex h-[calc(100vh-5rem)] flex-col justify-between p-4">
                        <ul className="space-y-2">
                            {navigationItems.map((item) => {
                                const Icon = item.icon;
                                const isActive = item.href === '/deliveries';

                                return (
                                    <li key={item.name}>
                                        <Link
                                            href={item.href}
                                            className={`flex items-center gap-3 rounded-lg px-4 py-3 font-inter text-sm font-medium transition-all duration-200 ${
                                                isActive
                                                    ? 'bg-[#43D6F9] text-white shadow-md'
                                                    : 'text-[#2C323F] hover:bg-[#EFF1F5]'
                                            }`}
                                        >
                                            <Icon size={20} strokeWidth={2} className="flex-shrink-0" />
                                            {isSidebarOpen && <span>{item.name}</span>}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>

                        <Link
                            href={logout()}
                            method="post"
                            as="button"
                            className="flex items-center gap-3 rounded-lg px-4 py-3 font-inter text-sm font-medium text-[#2C323F] transition-all duration-200 hover:bg-red-50 hover:text-red-600"
                        >
                            <LogOut size={20} strokeWidth={2} className="flex-shrink-0" />
                            {isSidebarOpen && <span>Logout</span>}
                        </Link>
                    </nav>
                </aside>

                {/* Main Content */}
                <div className={`transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-20'}`}>
                    {/* Header */}
                    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-[#E2E4EB] bg-white px-6 shadow-sm">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                                className="rounded-lg p-2 text-[#2C323F] transition-colors hover:bg-[#EFF1F5]"
                            >
                                <Menu size={24} />
                            </button>
                            <h1 className="font-manrope text-2xl font-bold text-[#030303]">
                                Delivery Tracking
                            </h1>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="relative hidden md:block">
                                <Search
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#868C99]"
                                    size={18}
                                />
                                <input
                                    type="text"
                                    placeholder="Search..."
                                    className="w-64 rounded-lg border border-[#E2E4EB] bg-[#EFF1F5] py-2 pl-10 pr-4 font-inter text-sm text-[#2C323F] placeholder-[#868C99] focus:border-[#43D6F9] focus:outline-none focus:ring-2 focus:ring-[#43D6F9]/20"
                                />
                            </div>

                            <button className="relative rounded-lg p-2 text-[#2C323F] transition-colors hover:bg-[#EFF1F5]">
                                <Bell size={22} />
                                <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500"></span>
                            </button>

                            <div className="relative">
                                <button
                                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                    className="flex items-center gap-2 rounded-lg p-2 transition-colors hover:bg-[#EFF1F5]"
                                >
                                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#43D6F9] text-white">
                                        <User size={18} />
                                    </div>
                                    <div className="hidden text-left lg:block">
                                        <p className="font-inter text-sm font-semibold text-[#2C323F]">
                                            Admin User
                                        </p>
                                        <p className="font-inter text-xs text-[#868C99]">
                                            admin@aimhouse.com
                                        </p>
                                    </div>
                                    <ChevronDown
                                        size={16}
                                        className={`text-[#868C99] transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`}
                                    />
                                </button>

                                {isDropdownOpen && (
                                    <div className="absolute right-0 mt-2 w-48 rounded-lg bg-white py-2 shadow-xl">
                                        <Link
                                            href="/profile"
                                            className="block px-4 py-2 font-inter text-sm text-[#2C323F] hover:bg-[#EFF1F5]"
                                        >
                                            Profile
                                        </Link>
                                        <Link
                                            href="/settings"
                                            className="block px-4 py-2 font-inter text-sm text-[#2C323F] hover:bg-[#EFF1F5]"
                                        >
                                            Settings
                                        </Link>
                                        <hr className="my-2 border-[#E2E4EB]" />
                                        <Link
                                            href={logout()}
                                            method="post"
                                            as="button"
                                            className="block w-full px-4 py-2 text-left font-inter text-sm text-red-600 hover:bg-red-50"
                                        >
                                            Logout
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>
                    </header>

                    {/* Page Content */}
                    <main className="p-6">
                        {/* Summary Cards */}
                        <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-4">
                            <div className="rounded-xl bg-white p-6 shadow-md">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-inter text-sm text-[#868C99]">
                                            Total Deliveries
                                        </p>
                                        <p className="font-manrope text-3xl font-bold text-[#030303]">
                                            {stats.total}
                                        </p>
                                    </div>
                                    <Truck size={32} className="text-[#43D6F9]" />
                                </div>
                            </div>

                            <div className="rounded-xl bg-white p-6 shadow-md">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-inter text-sm text-[#868C99]">
                                            Pending
                                        </p>
                                        <p className="font-manrope text-3xl font-bold text-[#F59E0B]">
                                            {stats.pending}
                                        </p>
                                    </div>
                                    <Clock size={32} className="text-[#F59E0B]" />
                                </div>
                            </div>

                            <div className="rounded-xl bg-white p-6 shadow-md">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-inter text-sm text-[#868C99]">
                                            In Transit
                                        </p>
                                        <p className="font-manrope text-3xl font-bold text-[#3B82F6]">
                                            {stats.inTransit}
                                        </p>
                                    </div>
                                    <Truck size={32} className="text-[#3B82F6]" />
                                </div>
                            </div>

                            <div className="rounded-xl bg-white p-6 shadow-md">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-inter text-sm text-[#868C99]">
                                            Delivered
                                        </p>
                                        <p className="font-manrope text-3xl font-bold text-[#10B981]">
                                            {stats.delivered}
                                        </p>
                                    </div>
                                    <CheckCircle size={32} className="text-[#10B981]" />
                                </div>
                            </div>
                        </div>

                        {/* Filters and Add Button */}
                        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                            <div className="flex flex-wrap gap-3">
                                <div className="relative">
                                    <Search
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#868C99]"
                                        size={18}
                                    />
                                    <input
                                        type="text"
                                        placeholder="Search delivery ID, supplier, or tracking..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-80 rounded-lg border border-[#E2E4EB] bg-white py-2 pl-10 pr-4 font-inter text-sm text-[#2C323F] placeholder-[#868C99] focus:border-[#43D6F9] focus:outline-none focus:ring-2 focus:ring-[#43D6F9]/20"
                                    />
                                </div>

                                <div className="relative">
                                    <Filter
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#868C99]"
                                        size={18}
                                    />
                                    <select
                                        value={filterStatus}
                                        onChange={(e) => setFilterStatus(e.target.value)}
                                        className="appearance-none rounded-lg border border-[#E2E4EB] bg-white py-2 pl-10 pr-10 font-inter text-sm text-[#2C323F] focus:border-[#43D6F9] focus:outline-none focus:ring-2 focus:ring-[#43D6F9]/20"
                                    >
                                        {statusOptions.map((status) => (
                                            <option key={status} value={status}>
                                                {status}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <Link
                                    href="/delivery-map"
                                    className="flex items-center gap-2 rounded-full border-2 border-[#43D6F9] bg-white px-6 py-2.5 font-inter text-sm font-semibold text-[#43D6F9] transition-all hover:bg-[#43D6F9] hover:text-white hover:shadow-lg"
                                >
                                    <Navigation size={18} strokeWidth={2.5} />
                                    View Route Map
                                </Link>
                                <button className="flex items-center gap-2 rounded-full bg-[#43D6F9] px-6 py-2.5 font-inter text-sm font-semibold text-white transition-all hover:bg-[#43D6F9]/90 hover:shadow-lg">
                                    <Plus size={18} strokeWidth={2.5} />
                                    New Delivery
                                </button>
                            </div>
                        </div>

                        {/* Deliveries Table */}
                        <div className="rounded-xl bg-white p-6 shadow-md">
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-[#E2E4EB] text-left">
                                            <th className="pb-4 font-inter text-sm font-semibold text-[#2C323F]">
                                                Delivery ID
                                            </th>
                                            <th className="pb-4 font-inter text-sm font-semibold text-[#2C323F]">
                                                Supplier
                                            </th>
                                            <th className="pb-4 font-inter text-sm font-semibold text-[#2C323F]">
                                                Items
                                            </th>
                                            <th className="pb-4 font-inter text-sm font-semibold text-[#2C323F]">
                                                Tracking Number
                                            </th>
                                            <th className="pb-4 font-inter text-sm font-semibold text-[#2C323F]">
                                                Expected Date
                                            </th>
                                            <th className="pb-4 font-inter text-sm font-semibold text-[#2C323F]">
                                                Warehouse
                                            </th>
                                            <th className="pb-4 font-inter text-sm font-semibold text-[#2C323F]">
                                                Status
                                            </th>
                                            <th className="pb-4 font-inter text-sm font-semibold text-[#2C323F]">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredDeliveries.map((delivery) => (
                                            <tr
                                                key={delivery.id}
                                                className="border-b border-[#E2E4EB] transition-colors hover:bg-[#EFF1F5] cursor-pointer"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setSelectedDelivery(delivery);
                                                    setIsDetailsModalOpen(true);
                                                }}
                                            >
                                                <td className="py-4 font-inter text-sm font-medium text-[#2C323F]">
                                                    {delivery.deliveryId}
                                                </td>
                                                <td className="py-4 font-inter text-sm text-[#2C323F]">
                                                    {delivery.supplier}
                                                </td>
                                                <td className="py-4 font-inter text-sm font-semibold text-[#2C323F]">
                                                    {delivery.items}
                                                </td>
                                                <td className="py-4 font-inter text-sm text-[#868C99]">
                                                    {delivery.trackingNumber}
                                                </td>
                                                <td className="py-4 font-inter text-sm text-[#868C99]">
                                                    {new Date(
                                                        delivery.expectedDate,
                                                    ).toLocaleDateString('en-US', {
                                                        month: 'short',
                                                        day: 'numeric',
                                                        year: 'numeric',
                                                    })}
                                                </td>
                                                <td className="py-4 font-inter text-sm text-[#868C99]">
                                                    {delivery.warehouse}
                                                </td>
                                                <td className="py-4">
                                                    <span
                                                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-inter text-xs font-medium ${getStatusColor(delivery.status)}`}
                                                    >
                                                        {getStatusIcon(delivery.status)}
                                                        {delivery.status}
                                                    </span>
                                                </td>
                                                <td className="py-4">
                                                    <button
                                                        className="rounded-lg p-2 text-[#43D6F9] transition-colors hover:bg-[#43D6F9]/10"
                                                        title="View Details"
                                                    >
                                                        <Eye size={16} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                                {filteredDeliveries.length === 0 && (
                                    <div className="py-12 text-center">
                                        <Truck
                                            size={48}
                                            className="mx-auto mb-3 text-[#868C99]"
                                        />
                                        <p className="font-inter text-sm text-[#868C99]">
                                            No deliveries found
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </main>
                </div>
            </div>

            <DeliveryDetailsModal
                isOpen={isDetailsModalOpen}
                onClose={() => setIsDetailsModalOpen(false)}
                delivery={selectedDelivery}
            />
        </>
    );
}
