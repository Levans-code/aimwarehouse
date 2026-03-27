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
    Download,
    FileText,
    TrendingUp,
    TrendingDown,
    Calendar,
    Filter,
    ArrowUp,
    ArrowDown,
    DollarSign,
} from 'lucide-react';
import { Head, Link } from '@inertiajs/react';
import { logout } from '@/routes';
import { useState } from 'react';

export default function Reports() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [selectedReport, setSelectedReport] = useState('Inventory Summary');
    const [dateRange, setDateRange] = useState('Last 30 Days');

    const navigationItems = [
        { name: 'Dashboard', href: '/dashboard', icon: Home },
        { name: 'Inventory', href: '/inventory', icon: Package },
        { name: 'Deliveries', href: '/deliveries', icon: Truck },
        { name: 'Purchase Orders', href: '/purchase-orders', icon: ShoppingCart },
        { name: 'Warehouse Locations', href: '/warehouse-locations', icon: MapPin },
        { name: 'Reports', href: '/reports', icon: BarChart3 },
        { name: 'Settings', href: '/settings', icon: Settings },
    ];

    const reportTypes = [
        'Inventory Summary',
        'Stock Movement',
        'Delivery Performance',
        'Purchase Order Analytics',
        'Warehouse Utilization',
        'Financial Summary',
    ];

    const dateRanges = [
        'Today',
        'Last 7 Days',
        'Last 30 Days',
        'Last 90 Days',
        'This Year',
        'Custom Range',
    ];

    // Sample report data
    const inventoryStats = [
        { label: 'Total SKUs', value: '2,847', change: '+12%', trend: 'up' },
        { label: 'Total Items', value: '18,392', change: '+8%', trend: 'up' },
        { label: 'Low Stock Items', value: '47', change: '-15%', trend: 'down' },
        { label: 'Out of Stock', value: '12', change: '-25%', trend: 'down' },
    ];

    const topMovingItems = [
        { sku: 'SKU-2847', name: 'Wireless Mouse', movement: 245, trend: 'up' },
        { sku: 'SKU-5491', name: 'USB-C Cable', movement: 432, trend: 'up' },
        { sku: 'SKU-1032', name: 'Office Chair', movement: 189, trend: 'up' },
        { sku: 'SKU-6184', name: 'Notebook A4', movement: 876, trend: 'up' },
        { sku: 'SKU-9421', name: 'Mechanical Keyboard', movement: 156, trend: 'down' },
    ];

    const warehousePerformance = [
        { warehouse: 'Main Warehouse', utilization: 78, capacity: 3500, current: 2730 },
        { warehouse: 'Distribution Center', utilization: 64, capacity: 2800, current: 1792 },
        { warehouse: 'Cold Storage', utilization: 92, capacity: 500, current: 460 },
    ];

    const deliveryMetrics = [
        { metric: 'On-Time Delivery', value: '94%', status: 'excellent' },
        { metric: 'Average Delivery Time', value: '3.2 days', status: 'good' },
        { metric: 'Pending Deliveries', value: '12', status: 'normal' },
        { metric: 'Cancelled Deliveries', value: '2', status: 'good' },
    ];

    const financialSummary = [
        { category: 'Total PO Value', amount: 64350.25, change: '+18%' },
        { category: 'Approved Orders', amount: 45200.0, change: '+22%' },
        { category: 'Pending Approval', amount: 8900.5, change: '-5%' },
        { category: 'Average PO Value', amount: 10725.04, change: '+8%' },
    ];

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'excellent':
                return 'text-green-600';
            case 'good':
                return 'text-blue-600';
            case 'normal':
                return 'text-yellow-600';
            default:
                return 'text-gray-600';
        }
    };

    const getUtilizationColor = (percentage: number) => {
        if (percentage >= 90) return 'bg-red-500';
        if (percentage >= 75) return 'bg-yellow-500';
        return 'bg-green-500';
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(amount);
    };

    return (
        <>
            <Head title="Reports & Analytics">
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
                                const isActive = item.href === '/reports';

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
                                Reports & Analytics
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
                        {/* Report Filters */}
                        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                            <div className="flex flex-wrap gap-3">
                                <div className="relative">
                                    <FileText
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#868C99]"
                                        size={18}
                                    />
                                    <select
                                        value={selectedReport}
                                        onChange={(e) => setSelectedReport(e.target.value)}
                                        className="appearance-none rounded-lg border border-[#E2E4EB] bg-white py-2 pl-10 pr-10 font-inter text-sm text-[#2C323F] focus:border-[#43D6F9] focus:outline-none focus:ring-2 focus:ring-[#43D6F9]/20"
                                    >
                                        {reportTypes.map((type) => (
                                            <option key={type} value={type}>
                                                {type}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="relative">
                                    <Calendar
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#868C99]"
                                        size={18}
                                    />
                                    <select
                                        value={dateRange}
                                        onChange={(e) => setDateRange(e.target.value)}
                                        className="appearance-none rounded-lg border border-[#E2E4EB] bg-white py-2 pl-10 pr-10 font-inter text-sm text-[#2C323F] focus:border-[#43D6F9] focus:outline-none focus:ring-2 focus:ring-[#43D6F9]/20"
                                    >
                                        {dateRanges.map((range) => (
                                            <option key={range} value={range}>
                                                {range}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="flex gap-2">
                                <button className="flex items-center gap-2 rounded-lg border border-[#E2E4EB] bg-white px-4 py-2 font-inter text-sm font-medium text-[#2C323F] transition-all hover:bg-[#EFF1F5]">
                                    <Download size={16} />
                                    Export PDF
                                </button>
                                <button className="flex items-center gap-2 rounded-lg border border-[#E2E4EB] bg-white px-4 py-2 font-inter text-sm font-medium text-[#2C323F] transition-all hover:bg-[#EFF1F5]">
                                    <Download size={16} />
                                    Export Excel
                                </button>
                                <button className="flex items-center gap-2 rounded-full bg-[#43D6F9] px-6 py-2 font-inter text-sm font-semibold text-white transition-all hover:bg-[#43D6F9]/90 hover:shadow-lg">
                                    Generate Report
                                </button>
                            </div>
                        </div>

                        {/* Inventory Statistics */}
                        <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-4">
                            {inventoryStats.map((stat, index) => (
                                <div key={index} className="rounded-xl bg-white p-6 shadow-md">
                                    <p className="mb-2 font-inter text-sm text-[#868C99]">
                                        {stat.label}
                                    </p>
                                    <div className="flex items-end justify-between">
                                        <p className="font-manrope text-3xl font-bold text-[#030303]">
                                            {stat.value}
                                        </p>
                                        <div
                                            className={`flex items-center gap-1 font-inter text-sm font-semibold ${stat.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}
                                        >
                                            {stat.trend === 'up' ? (
                                                <ArrowUp size={16} />
                                            ) : (
                                                <ArrowDown size={16} />
                                            )}
                                            {stat.change}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
                            {/* Top Moving Items */}
                            <div className="rounded-xl bg-white p-6 shadow-md">
                                <div className="mb-4 flex items-center justify-between">
                                    <h3 className="font-manrope text-lg font-bold text-[#030303]">
                                        Top Moving Items
                                    </h3>
                                    <TrendingUp size={20} className="text-[#43D6F9]" />
                                </div>
                                <div className="space-y-3">
                                    {topMovingItems.map((item, index) => (
                                        <div
                                            key={index}
                                            className="flex items-center justify-between rounded-lg bg-[#EFF1F5] p-3"
                                        >
                                            <div>
                                                <p className="font-inter text-sm font-medium text-[#2C323F]">
                                                    {item.name}
                                                </p>
                                                <p className="font-inter text-xs text-[#868C99]">
                                                    {item.sku}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-inter text-sm font-semibold text-[#43D6F9]">
                                                    {item.movement} units
                                                </span>
                                                {item.trend === 'up' ? (
                                                    <TrendingUp
                                                        size={16}
                                                        className="text-green-600"
                                                    />
                                                ) : (
                                                    <TrendingDown
                                                        size={16}
                                                        className="text-red-600"
                                                    />
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Delivery Metrics */}
                            <div className="rounded-xl bg-white p-6 shadow-md">
                                <div className="mb-4 flex items-center justify-between">
                                    <h3 className="font-manrope text-lg font-bold text-[#030303]">
                                        Delivery Performance
                                    </h3>
                                    <Truck size={20} className="text-[#43D6F9]" />
                                </div>
                                <div className="space-y-4">
                                    {deliveryMetrics.map((metric, index) => (
                                        <div
                                            key={index}
                                            className="flex items-center justify-between border-b border-[#E2E4EB] pb-3 last:border-0"
                                        >
                                            <span className="font-inter text-sm text-[#868C99]">
                                                {metric.metric}
                                            </span>
                                            <span
                                                className={`font-inter text-sm font-semibold ${getStatusColor(metric.status)}`}
                                            >
                                                {metric.value}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Warehouse Performance */}
                        <div className="mb-6 rounded-xl bg-white p-6 shadow-md">
                            <div className="mb-6 flex items-center justify-between">
                                <h3 className="font-manrope text-lg font-bold text-[#030303]">
                                    Warehouse Utilization
                                </h3>
                                <BarChart3 size={20} className="text-[#43D6F9]" />
                            </div>
                            <div className="space-y-6">
                                {warehousePerformance.map((warehouse, index) => (
                                    <div key={index}>
                                        <div className="mb-2 flex items-center justify-between">
                                            <span className="font-inter text-sm font-medium text-[#2C323F]">
                                                {warehouse.warehouse}
                                            </span>
                                            <div className="flex items-center gap-4">
                                                <span className="font-inter text-xs text-[#868C99]">
                                                    {warehouse.current.toLocaleString()} /{' '}
                                                    {warehouse.capacity.toLocaleString()}
                                                </span>
                                                <span className="font-inter text-sm font-semibold text-[#2C323F]">
                                                    {warehouse.utilization}%
                                                </span>
                                            </div>
                                        </div>
                                        <div className="h-3 w-full rounded-full bg-[#E2E4EB]">
                                            <div
                                                className={`h-3 rounded-full ${getUtilizationColor(warehouse.utilization)}`}
                                                style={{
                                                    width: `${warehouse.utilization}%`,
                                                }}
                                            ></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Financial Summary */}
                        <div className="rounded-xl bg-white p-6 shadow-md">
                            <div className="mb-6 flex items-center justify-between">
                                <h3 className="font-manrope text-lg font-bold text-[#030303]">
                                    Financial Summary
                                </h3>
                                <DollarSign size={20} className="text-[#43D6F9]" />
                            </div>
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                                {financialSummary.map((item, index) => (
                                    <div
                                        key={index}
                                        className="rounded-lg border border-[#E2E4EB] p-4"
                                    >
                                        <p className="mb-2 font-inter text-xs text-[#868C99]">
                                            {item.category}
                                        </p>
                                        <p className="mb-1 font-manrope text-2xl font-bold text-[#030303]">
                                            {formatCurrency(item.amount)}
                                        </p>
                                        <p
                                            className={`font-inter text-xs font-semibold ${item.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}
                                        >
                                            {item.change} from last period
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </main>
                </div>
            </div>
        </>
    );
}
