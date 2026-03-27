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
    Eye,
    CheckCircle,
    Clock,
    XCircle,
    Filter,
    ArrowUpCircle,
    ArrowDownCircle,
    Users,
    Building,
    Calendar,
    Navigation as NavigationIcon,
    MapPinned,
} from 'lucide-react';
import { Head, Link } from '@inertiajs/react';
import { logout } from '@/routes';
import { useState } from 'react';
import DeliveryDetailsModal from '@/components/modals/delivery-details-modal';
import { navigationItems } from '@/lib/navigation';

interface Delivery {
    id: number;
    delivery_type: 'incoming' | 'outgoing';
    deliveryNumber: string;
    po_number: string;
    party_name: string;
    clients?: Array<{
        name: string;
        contactPerson: string;
        email: string;
        phone: string;
        address: string;
        deliveryItems: Array<{
            name: string;
            sku: string;
            quantity: number;
            delivered: number;
        }>;
        totalItems: number;
    }>;
    suppliers?: Array<{
        name: string;
        contactPerson: string;
        email: string;
        phone: string;
        address: string;
        deliveryItems: Array<{
            name: string;
            sku: string;
            quantity: number;
            received: number;
        }>;
        totalItems: number;
    }>;
    totalItems: number;
    status: 'Pending' | 'In Transit' | 'Delivered' | 'Cancelled';
    delivery_date: string;
    actual_delivery_date?: string;
    driver_name: string;
    vehicle_number: string;
    notes?: string;
    created_at: string;
}

interface Props {
    deliveries: Delivery[];
    stats: {
        total: number;
        pending: number;
        inTransit: number;
        delivered: number;
        incoming: number;
        outgoing: number;
    };
    filters: {
        type: string;
        status?: string;
    };
}

export default function UnifiedDeliveries({ deliveries, stats, filters }: Props) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');
    const [filterType, setFilterType] = useState('All');
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
    const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(null);

    const statusOptions = ['All', 'Pending', 'In Transit', 'Delivered', 'Cancelled'];
    const typeOptions = ['All', 'Outgoing', 'Incoming'];

    const filteredDeliveries = deliveries.filter((delivery) => {
        const matchesSearch =
            (delivery.deliveryNumber || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            (delivery.party_name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            (delivery.po_number || '').toLowerCase().includes(searchQuery.toLowerCase());

        const matchesStatus = filterStatus === 'All' || delivery.status === filterStatus;
        const matchesType =
            filterType === 'All' ||
            (filterType === 'Outgoing' && delivery.delivery_type === 'outgoing') ||
            (filterType === 'Incoming' && delivery.delivery_type === 'incoming');

        return matchesSearch && matchesStatus && matchesType;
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
                return <CheckCircle size={18} className="text-green-500" />;
            case 'In Transit':
                return <NavigationIcon size={18} className="text-blue-500" />;
            case 'Pending':
                return <Clock size={18} className="text-yellow-500" />;
            case 'Cancelled':
                return <XCircle size={18} className="text-red-500" />;
            default:
                return <Clock size={18} className="text-gray-500" />;
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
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
                    {/* Logo */}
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

                    {/* Navigation */}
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

                        {/* Logout */}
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
                                Deliveries
                            </h1>
                        </div>

                        <div className="flex items-center gap-4">
                            {/* Search */}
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

                            {/* Notifications */}
                            <button className="relative rounded-lg p-2 text-[#2C323F] transition-colors hover:bg-[#EFF1F5]">
                                <Bell size={22} />
                                <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500"></span>
                            </button>

                            {/* User Dropdown */}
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
                                    <div className="absolute right-0 top-full mt-2 w-64 overflow-hidden rounded-xl border border-[#E2E4EB] bg-white shadow-xl">
                                        <div className="border-b border-[#E2E4EB] bg-gradient-to-r from-[#43D6F9] to-[#10B981] p-4 text-white">
                                            <p className="font-inter text-sm font-semibold">Admin User</p>
                                            <p className="font-inter text-xs opacity-90">
                                                admin@aimhouse.com
                                            </p>
                                        </div>
                                        <Link
                                            href="/settings/profile"
                                            className="flex items-center gap-3 px-4 py-3 font-inter text-sm text-[#2C323F] transition-colors hover:bg-[#EFF1F5]"
                                        >
                                            <User size={16} />
                                            <span>Profile Settings</span>
                                        </Link>
                                        <Link
                                            href={logout()}
                                            method="post"
                                            as="button"
                                            className="flex w-full items-center gap-3 px-4 py-3 font-inter text-sm text-red-600 transition-colors hover:bg-red-50"
                                        >
                                            <LogOut size={16} />
                                            <span>Logout</span>
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>
                    </header>

                    {/* Content */}
                    <div className="p-8">
                        {/* Stats Cards */}
                        <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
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
                                            Outgoing
                                        </p>
                                        <p className="font-manrope text-3xl font-bold text-[#10B981]">
                                            {stats.outgoing}
                                        </p>
                                    </div>
                                    <ArrowUpCircle size={32} className="text-[#10B981]" />
                                </div>
                            </div>

                            <div className="rounded-xl bg-white p-6 shadow-md">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-inter text-sm text-[#868C99]">
                                            Incoming
                                        </p>
                                        <p className="font-manrope text-3xl font-bold text-[#FF8C42]">
                                            {stats.incoming}
                                        </p>
                                    </div>
                                    <ArrowDownCircle size={32} className="text-[#FF8C42]" />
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

                        {/* Filters and Search */}
                        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                            <div className="flex flex-wrap gap-3">
                                <div className="relative">
                                    <Search
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#868C99]"
                                        size={18}
                                    />
                                    <input
                                        type="text"
                                        placeholder="Search delivery number, party..."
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
                                        value={filterType}
                                        onChange={(e) => setFilterType(e.target.value)}
                                        className="appearance-none rounded-lg border border-[#E2E4EB] bg-white py-2 pl-10 pr-10 font-inter text-sm text-[#2C323F] focus:border-[#43D6F9] focus:outline-none focus:ring-2 focus:ring-[#43D6F9]/20"
                                    >
                                        {typeOptions.map((type) => (
                                            <option key={type} value={type}>
                                                {type}
                                            </option>
                                        ))}
                                    </select>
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
                        </div>

                        {/* Deliveries Table */}
                        <div className="rounded-xl bg-white shadow-md">
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="border-b border-[#E2E4EB]">
                                        <tr>
                                            <th className="px-6 py-4 text-left font-inter text-sm font-semibold text-[#2C323F]">
                                                Delivery #
                                            </th>
                                            <th className="px-6 py-4 text-left font-inter text-sm font-semibold text-[#2C323F]">
                                                Type
                                            </th>
                                            <th className="px-6 py-4 text-left font-inter text-sm font-semibold text-[#2C323F]">
                                                Party
                                            </th>
                                            <th className="px-6 py-4 text-center font-inter text-sm font-semibold text-[#2C323F]">
                                                Items
                                            </th>
                                            <th className="px-6 py-4 text-left font-inter text-sm font-semibold text-[#2C323F]">
                                                Delivery Date
                                            </th>
                                            <th className="px-6 py-4 text-left font-inter text-sm font-semibold text-[#2C323F]">
                                                Status
                                            </th>
                                            <th className="px-6 py-4 text-center font-inter text-sm font-semibold text-[#2C323F]">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredDeliveries.map((delivery) => (
                                            <tr
                                                key={delivery.id}
                                                className="cursor-pointer border-b border-[#E2E4EB] transition-colors hover:bg-[#EFF1F5]"
                                                onClick={() => {
                                                    setSelectedDelivery(delivery);
                                                    setIsDetailsModalOpen(true);
                                                }}
                                            >
                                                <td className="px-6 py-4 font-inter text-sm font-medium text-[#2C323F]">
                                                    {delivery.deliveryNumber}
                                                </td>
                                                <td className="px-6 py-4">
                                                    {delivery.delivery_type === 'outgoing' ? (
                                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 font-inter text-xs font-medium text-green-700">
                                                            <ArrowUpCircle size={14} />
                                                            Outgoing
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1 font-inter text-xs font-medium text-orange-700">
                                                            <ArrowDownCircle size={14} />
                                                            Incoming
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2">
                                                        {delivery.delivery_type === 'outgoing' ? (
                                                            <Users size={16} className="text-[#868C99]" />
                                                        ) : (
                                                            <Building size={16} className="text-[#868C99]" />
                                                        )}
                                                        <div className="flex flex-col">
                                                            <span className="font-inter text-sm text-[#2C323F]">
                                                                {delivery.party_name}
                                                            </span>
                                                            {delivery.delivery_type === 'outgoing' && delivery.clients && delivery.clients.length > 1 && (
                                                                <span className="mt-0.5 inline-flex items-center gap-1 font-inter text-xs text-[#43D6F9]">
                                                                    <Users size={12} />
                                                                    +{delivery.clients.length - 1} more client{delivery.clients.length > 2 ? 's' : ''}
                                                                </span>
                                                            )}
                                                            {delivery.delivery_type === 'incoming' && delivery.suppliers && delivery.suppliers.length > 1 && (
                                                                <span className="mt-0.5 inline-flex items-center gap-1 font-inter text-xs text-[#43D6F9]">
                                                                    <Building size={12} />
                                                                    +{delivery.suppliers.length - 1} more supplier{delivery.suppliers.length > 2 ? 's' : ''}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-center font-inter text-sm text-[#868C99]">
                                                    {delivery.totalItems}
                                                </td>
                                                <td className="px-6 py-4 font-inter text-sm text-[#868C99]">
                                                    {formatDate(delivery.delivery_date)}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span
                                                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-inter text-xs font-medium ${getStatusColor(
                                                            delivery.status,
                                                        )}`}
                                                    >
                                                        {getStatusIcon(delivery.status)}
                                                        {delivery.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setSelectedDelivery(delivery);
                                                            setIsDetailsModalOpen(true);
                                                        }}
                                                        className="inline-flex items-center gap-2 rounded-lg bg-[#43D6F9] px-3 py-2 font-inter text-xs font-medium text-white transition-colors hover:bg-[#3BC4E8]"
                                                    >
                                                        <Eye size={14} />
                                                        View
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Delivery Details Modal */}
            <DeliveryDetailsModal
                isOpen={isDetailsModalOpen}
                onClose={() => setIsDetailsModalOpen(false)}
                delivery={selectedDelivery}
            />
        </>
    );
}
