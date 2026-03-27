import StatsCard from './dashboard/stats-card';
import {
    AlertTriangle,
    Box,
    Menu,
    Package,
    Truck,
    TrendingUp,
    Bell,
    Search,
    User,
    ChevronDown,
    LogOut,
} from 'lucide-react';
import { Head, Link } from '@inertiajs/react';
import { logout } from '@/routes';
import { useState } from 'react';
import { navigationItems } from '@/lib/navigation';

export default function Dashboard() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    // Placeholder data
    const stats = [
        { icon: Box, label: 'Total SKUs', value: '2,847', color: '#43D6F9' },
        {
            icon: Package,
            label: 'Items In Stock',
            value: '18,392',
            color: '#10B981',
        },
        {
            icon: AlertTriangle,
            label: 'Items Low Stock',
            value: '47',
            color: '#F59E0B',
        },
        {
            icon: Truck,
            label: 'Pending Deliveries',
            value: '12',
            color: '#8B5CF6',
        },
    ];

    const recentActivity = [
        {
            sku: 'SKU-2847',
            action: 'Added',
            quantity: 150,
            user: 'John Doe',
            date: '2025-11-05 09:24 AM',
        },
        {
            sku: 'SKU-1032',
            action: 'Removed',
            quantity: 25,
            user: 'Jane Smith',
            date: '2025-11-05 08:45 AM',
        },
        {
            sku: 'SKU-5491',
            action: 'Updated',
            quantity: 300,
            user: 'Mike Johnson',
            date: '2025-11-04 04:12 PM',
        },
        {
            sku: 'SKU-8273',
            action: 'Transferred',
            quantity: 75,
            user: 'Sarah Williams',
            date: '2025-11-04 02:30 PM',
        },
        {
            sku: 'SKU-6184',
            action: 'Added',
            quantity: 200,
            user: 'Robert Brown',
            date: '2025-11-04 11:15 AM',
        },
    ];

    return (
        <>
            <Head title="Dashboard">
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
                                const isActive = item.href === '/dashboard';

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
                                Dashboard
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
                        {/* Statistics Cards */}
                        <section className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                            {stats.map((stat, index) => (
                                <StatsCard
                                    key={index}
                                    icon={stat.icon}
                                    label={stat.label}
                                    value={stat.value}
                                    iconColor={stat.color}
                                />
                            ))}
                        </section>

                        {/* Chart Section */}
                        <section className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
                            {/* Stock Trend */}
                            <div className="rounded-xl bg-white p-6 shadow-md">
                                <div className="mb-4 flex items-center justify-between">
                                    <h3 className="font-manrope text-lg font-bold text-[#030303]">
                                        Stock Trend (Last 7 Days)
                                    </h3>
                                    <TrendingUp size={20} className="text-[#43D6F9]" />
                                </div>
                                <div className="flex h-48 items-center justify-center rounded-lg bg-[#EFF1F5]">
                                    <p className="font-inter text-sm text-[#868C99]">
                                        Chart placeholder - integrate charting library
                                    </p>
                                </div>
                            </div>

                            {/* Top Moving Items */}
                            <div className="rounded-xl bg-white p-6 shadow-md">
                                <h3 className="mb-4 font-manrope text-lg font-bold text-[#030303]">
                                    Top Moving Items
                                </h3>
                                <div className="space-y-3">
                                    {['SKU-2847', 'SKU-1032', 'SKU-5491'].map((sku, index) => (
                                        <div
                                            key={index}
                                            className="flex items-center justify-between rounded-lg bg-[#EFF1F5] p-3"
                                        >
                                            <span className="font-inter text-sm font-medium text-[#2C323F]">
                                                {sku}
                                            </span>
                                            <span className="font-inter text-sm font-semibold text-[#43D6F9]">
                                                {(Math.random() * 500 + 100).toFixed(0)} units
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </section>

                        {/* Recent Activity Table */}
                        <section className="rounded-xl bg-white p-6 shadow-md">
                            <h3 className="mb-6 font-manrope text-lg font-bold text-[#030303]">
                                Recent Warehouse Activity
                            </h3>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-[#E2E4EB] text-left">
                                            <th className="pb-3 font-inter text-sm font-semibold text-[#2C323F]">
                                                SKU
                                            </th>
                                            <th className="pb-3 font-inter text-sm font-semibold text-[#2C323F]">
                                                Action
                                            </th>
                                            <th className="pb-3 font-inter text-sm font-semibold text-[#2C323F]">
                                                Quantity
                                            </th>
                                            <th className="pb-3 font-inter text-sm font-semibold text-[#2C323F]">
                                                User
                                            </th>
                                            <th className="pb-3 font-inter text-sm font-semibold text-[#2C323F]">
                                                Date
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recentActivity.map((activity, index) => (
                                            <tr
                                                key={index}
                                                className="border-b border-[#E2E4EB] transition-colors hover:bg-[#EFF1F5]"
                                            >
                                                <td className="py-4 font-inter text-sm text-[#2C323F]">
                                                    {activity.sku}
                                                </td>
                                                <td className="py-4">
                                                    <span
                                                        className={`inline-block rounded-full px-3 py-1 font-inter text-xs font-medium ${
                                                            activity.action === 'Added'
                                                                ? 'bg-green-100 text-green-700'
                                                                : activity.action === 'Removed'
                                                                  ? 'bg-red-100 text-red-700'
                                                                  : activity.action === 'Updated'
                                                                    ? 'bg-blue-100 text-blue-700'
                                                                    : 'bg-purple-100 text-purple-700'
                                                        }`}
                                                    >
                                                        {activity.action}
                                                    </span>
                                                </td>
                                                <td className="py-4 font-inter text-sm text-[#2C323F]">
                                                    {activity.quantity}
                                                </td>
                                                <td className="py-4 font-inter text-sm text-[#868C99]">
                                                    {activity.user}
                                                </td>
                                                <td className="py-4 font-inter text-sm text-[#868C99]">
                                                    {activity.date}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    </main>
                </div>
            </div>
        </>
    );
}
