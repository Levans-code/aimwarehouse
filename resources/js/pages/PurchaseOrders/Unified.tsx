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
    FileText,
    AlertCircle,
    DollarSign,
    ArrowUpCircle,
    ArrowDownCircle,
    Users,
    Building,
} from 'lucide-react';
import { Head, Link, router } from '@inertiajs/react';
import { logout } from '@/routes';
import { useState } from 'react';
import PurchaseOrderDetailsModal from '@/components/modals/purchase-order-details-modal';
import { navigationItems } from '@/lib/navigation';

interface PurchaseOrder {
    id: number;
    type: 'client' | 'supplier';
    poNumber: string;
    clientName?: string;
    supplier?: string;
    status: string;
    orderDate: string;
    expectedDelivery: string;
    items: number;
    totalAmount: number;
    totalQuantity?: number;
    totalReceived?: number;
    clients?: any[];
    suppliers?: any[];
}

interface Props {
    purchaseOrders: PurchaseOrder[];
    filters: {
        type: string;
        status?: string;
    };
}

export default function UnifiedPurchaseOrders({ purchaseOrders, filters }: Props) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState('All');
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<any>(null);
    const [activeTab, setActiveTab] = useState<'all' | 'client' | 'supplier'>(filters.type as any || 'all');

    const statusOptions = [
        'All',
        'Draft',
        'Pending',
        'Ordered',
        'Partial',
        'Received',
        'Cancelled',
    ];

    const handleTabChange = (tab: 'all' | 'client' | 'supplier') => {
        setActiveTab(tab);
        router.get(`/purchase-orders?type=${tab}`, {}, { preserveState: true });
    };

    const filteredOrders = purchaseOrders.filter((order) => {
        const partyName = order.clientName || order.supplier || '';
        const matchesSearch =
            (order.poNumber || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            partyName.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = filterStatus === 'All' || (order.status || '').toLowerCase() === filterStatus.toLowerCase();
        return matchesSearch && matchesStatus;
    });

    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'received':
                return 'bg-green-100 text-green-700';
            case 'ordered':
                return 'bg-blue-100 text-blue-700';
            case 'pending':
                return 'bg-yellow-100 text-yellow-700';
            case 'draft':
                return 'bg-gray-100 text-gray-700';
            case 'partial':
                return 'bg-orange-100 text-orange-700';
            case 'cancelled':
                return 'bg-red-100 text-red-700';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status.toLowerCase()) {
            case 'received':
                return <CheckCircle size={16} />;
            case 'ordered':
                return <ShoppingCart size={16} />;
            case 'pending':
                return <AlertCircle size={16} />;
            case 'draft':
                return <FileText size={16} />;
            case 'partial':
                return <Clock size={16} />;
            case 'cancelled':
                return <XCircle size={16} />;
            default:
                return <Clock size={16} />;
        }
    };

    const clientOrders = purchaseOrders.filter(po => po.type === 'client');
    const supplierOrders = purchaseOrders.filter(po => po.type === 'supplier');
    const pendingOrders = purchaseOrders.filter(po => po.status.toLowerCase() === 'pending');
    const totalValue = purchaseOrders.reduce((sum, po) => sum + (po.totalAmount || 0), 0);

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(amount);
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    return (
        <>
            <Head title="Purchase Orders">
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
                                const isActive = item.href === '/purchase-orders';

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
                                Purchase Orders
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
                                            Total Orders
                                        </p>
                                        <p className="font-manrope text-3xl font-bold text-[#030303]">
                                            {purchaseOrders.length}
                                        </p>
                                    </div>
                                    <ShoppingCart size={32} className="text-[#43D6F9]" />
                                </div>
                            </div>

                            <div className="rounded-xl bg-white p-6 shadow-md">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-inter text-sm text-[#868C99]">
                                            Pending Approval
                                        </p>
                                        <p className="font-manrope text-3xl font-bold text-[#F59E0B]">
                                            {pendingOrders.length}
                                        </p>
                                    </div>
                                    <AlertCircle size={32} className="text-[#F59E0B]" />
                                </div>
                            </div>

                            <div className="rounded-xl bg-white p-6 shadow-md">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-inter text-sm text-[#868C99]">
                                            Client / Supplier
                                        </p>
                                        <p className="font-manrope text-3xl font-bold text-[#10B981]">
                                            {clientOrders.length} / {supplierOrders.length}
                                        </p>
                                    </div>
                                    <CheckCircle size={32} className="text-[#10B981]" />
                                </div>
                            </div>

                            <div className="rounded-xl bg-white p-6 shadow-md">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-inter text-sm text-[#868C99]">
                                            Total Value
                                        </p>
                                        <p className="font-manrope text-2xl font-bold text-[#030303]">
                                            {formatCurrency(totalValue)}
                                        </p>
                                    </div>
                                    <DollarSign size={32} className="text-[#10B981]" />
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
                                        placeholder="Search PO number, client/supplier..."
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

                            <div className="flex gap-2">
                                <Link
                                    href="/purchase-orders/create"
                                    className="flex items-center justify-center gap-2 rounded-full bg-[#10B981] px-6 py-2.5 font-inter text-sm font-semibold text-white transition-all hover:bg-[#10B981]/90 hover:shadow-lg"
                                >
                                    <Plus size={18} strokeWidth={2.5} />
                                    Client PO
                                </Link>
                                <Link
                                    href="/supplier-purchase-orders/create"
                                    className="flex items-center justify-center gap-2 rounded-full bg-[#43D6F9] px-6 py-2.5 font-inter text-sm font-semibold text-white transition-all hover:bg-[#43D6F9]/90 hover:shadow-lg"
                                >
                                    <Plus size={18} strokeWidth={2.5} />
                                    Supplier PO
                                </Link>
                            </div>
                        </div>

                        {/* Purchase Orders Table */}
                        <div className="rounded-xl bg-white p-6 shadow-md">
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-[#E2E4EB] text-left">
                                            <th className="pb-4 font-inter text-sm font-semibold text-[#2C323F]">
                                                Type
                                            </th>
                                            <th className="pb-4 font-inter text-sm font-semibold text-[#2C323F]">
                                                PO Number
                                            </th>
                                            <th className="pb-4 font-inter text-sm font-semibold text-[#2C323F]">
                                                Client/Supplier
                                            </th>
                                            <th className="pb-4 font-inter text-sm font-semibold text-[#2C323F]">
                                                Items
                                            </th>
                                            <th className="pb-4 font-inter text-sm font-semibold text-[#2C323F]">
                                                Total Amount
                                            </th>
                                            <th className="pb-4 font-inter text-sm font-semibold text-[#2C323F]">
                                                Order Date
                                            </th>
                                            <th className="pb-4 font-inter text-sm font-semibold text-[#2C323F]">
                                                Expected Delivery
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
                                        {filteredOrders.length === 0 ? (
                                            <tr>
                                                <td colSpan={9} className="py-12 text-center">
                                                    <ShoppingCart
                                                        size={48}
                                                        className="mx-auto mb-3 text-[#868C99]"
                                                    />
                                                    <p className="font-inter text-sm text-[#868C99]">
                                                        No purchase orders found
                                                    </p>
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredOrders.map((order) => (
                                                <tr
                                                    key={`${order.type}-${order.id}`}
                                                    className="border-b border-[#E2E4EB] transition-colors hover:bg-[#EFF1F5] cursor-pointer"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setSelectedOrder(order);
                                                        setIsDetailsModalOpen(true);
                                                    }}
                                                >
                                                    <td className="py-4">
                                                        {order.type === 'client' ? (
                                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 font-inter text-xs font-medium text-green-700">
                                                                <ArrowUpCircle size={14} />
                                                                Client
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-100 px-3 py-1 font-inter text-xs font-medium text-orange-700">
                                                                <ArrowDownCircle size={14} />
                                                                Supplier
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="py-4 font-inter text-sm font-medium text-[#2C323F]">
                                                        {order.poNumber}
                                                    </td>
                                                    <td className="py-4 font-inter text-sm text-[#2C323F]">
                                                        <div className="flex items-center gap-2">
                                                            {order.type === 'client' ? (
                                                                <Users size={16} className="text-[#868C99]" />
                                                            ) : (
                                                                <Building size={16} className="text-[#868C99]" />
                                                            )}
                                                            {order.clientName || order.supplier}
                                                        </div>
                                                    </td>
                                                    <td className="py-4 font-inter text-sm text-[#868C99]">
                                                        {order.items}
                                                        {order.type === 'supplier' && order.totalReceived !== undefined && (
                                                            <span className="ml-1 text-xs text-[#10B981]">
                                                                ({order.totalReceived}/{order.totalQuantity})
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="py-4 font-inter text-sm font-semibold text-[#030303]">
                                                        {formatCurrency(order.totalAmount)}
                                                    </td>
                                                    <td className="py-4 font-inter text-sm text-[#868C99]">
                                                        {formatDate(order.orderDate)}
                                                    </td>
                                                    <td className="py-4 font-inter text-sm text-[#868C99]">
                                                        {formatDate(order.expectedDelivery)}
                                                    </td>
                                                    <td className="py-4">
                                                        <span
                                                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-inter text-xs font-medium ${getStatusColor(order.status)}`}
                                                        >
                                                            {getStatusIcon(order.status)}
                                                            <span className="capitalize">{order.status}</span>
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
                                            ))
                                        )}
                                    </tbody>
                                </table>

                                {filteredOrders.length === 0 && (
                                    <div className="py-12 text-center">
                                        <ShoppingCart
                                            size={48}
                                            className="mx-auto mb-3 text-[#868C99]"
                                        />
                                        <p className="font-inter text-sm text-[#868C99]">
                                            No purchase orders found
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </main>
                </div>
            </div>

            <PurchaseOrderDetailsModal
                isOpen={isDetailsModalOpen}
                onClose={() => setIsDetailsModalOpen(false)}
                order={selectedOrder}
            />
        </>
    );
}
