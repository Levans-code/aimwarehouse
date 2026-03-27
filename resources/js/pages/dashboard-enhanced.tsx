import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import { 
    Package, 
    TrendingUp, 
    AlertTriangle, 
    Truck, 
    ArrowUpRight, 
    ArrowDownRight, 
    Activity,
    Box,
    Menu,
    Bell,
    Search,
    User,
    ChevronDown,
    Home,
    MapPin,
    Settings,
    ShoppingCart,
    BarChart3,
    LogOut
} from 'lucide-react';

interface DashboardProps {
    stats: Array<{
        icon: string;
        label: string;
        value: string | number;
        color: string;
        trend: string;
    }>;
    recentActivity: Array<{
        id: number;
        sku: string;
        name: string;
        type: string;
        quantity: number;
        date: string;
        reference: string;
    }>;
    totalValue: string;
    chartData: Array<{
        date: string;
        incoming: number;
        outgoing: number;
    }>;
}

const iconMap: Record<string, any> = {
    'Box': Package,
    'Package': Package,
    'AlertTriangle': AlertTriangle,
    'Truck': Truck,
};

const typeColors: Record<string, string> = {
    'incoming': 'text-green-600 bg-green-50',
    'outgoing': 'text-blue-600 bg-blue-50',
    'returned': 'text-orange-600 bg-orange-50',
    'warranty': 'text-purple-600 bg-purple-50',
};

const typeLabels: Record<string, string> = {
    'incoming': 'IN',
    'outgoing': 'OUT',
    'returned': 'RTN',
    'warranty': 'WTY',
};

export default function DashboardEnhanced({ stats, recentActivity, totalValue, chartData }: DashboardProps) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const navigationItems = [
        { name: 'Dashboard', href: '/dashboard', icon: Home },
        { name: 'Inventory', href: '/inventory', icon: Package },
        { name: 'Deliveries', href: '/deliveries', icon: Truck },
        { name: 'Purchase Orders', href: '/purchase-orders', icon: ShoppingCart },
        { name: 'Warehouse Locations', href: '/warehouse-locations', icon: MapPin },
        { name: 'Reports', href: '/reports', icon: BarChart3 },
        { name: 'Settings', href: '/settings', icon: Settings },
    ];

    // Calculate max value for chart scaling
    const maxValue = Math.max(
        ...chartData.map(d => Math.max(d.incoming, d.outgoing)),
        1
    );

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

                        <Link
                            href="/logout"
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
                            <div className="relative hidden md:block">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8F95A3]" size={18} />
                                <input
                                    type="text"
                                    placeholder="Search..."
                                    className="w-64 rounded-lg border border-[#E2E4EB] bg-[#EFF1F5] py-2 pl-10 pr-4 font-inter text-sm text-[#2C323F] placeholder-[#8F95A3] outline-none transition-all focus:border-[#43D6F9] focus:bg-white"
                                />
                            </div>

                            <button className="relative rounded-lg p-2 text-[#2C323F] transition-colors hover:bg-[#EFF1F5]">
                                <Bell size={20} strokeWidth={2} />
                                <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#43D6F9]"></span>
                            </button>

                            <div className="relative">
                                <button
                                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-[#2C323F] transition-colors hover:bg-[#EFF1F5]"
                                >
                                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#43D6F9] text-white">
                                        <User size={18} />
                                    </div>
                                    <div className="hidden flex-col items-start md:flex">
                                        <span className="font-manrope text-sm font-semibold">Admin User</span>
                                        <span className="font-inter text-xs text-[#8F95A3]">admin@aimhouse.com</span>
                                    </div>
                                    <ChevronDown size={16} className="text-[#8F95A3]" />
                                </button>
                            </div>
                        </div>
                    </header>

                    {/* Page Content */}
                    <main className="p-6 space-y-6">
                        {/* Welcome Message & Total Value */}
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="text-2xl font-bold text-[#030303] font-manrope">Welcome back!</h2>
                                <p className="mt-1 text-sm text-[#8F95A3]">Here's your warehouse overview.</p>
                            </div>
                            <div className="rounded-xl bg-white px-6 py-3 shadow-sm border border-[#E2E4EB]">
                                <div className="text-xs text-[#8F95A3]">Total Inventory Value</div>
                                <div className="text-2xl font-bold text-[#030303] font-manrope">{totalValue}</div>
                            </div>
                        </div>

                        {/* Stats Grid */}
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                            {stats.map((stat, index) => {
                                const Icon = iconMap[stat.icon];
                                const isNegative = stat.trend?.includes('-');
                                
                                return (
                                    <div
                                        key={index}
                                        className="group relative overflow-hidden rounded-2xl bg-white p-6 shadow-sm border border-[#E2E4EB] transition-all hover:shadow-lg hover:-translate-y-1"
                                        style={{
                                            animationDelay: `${index * 100}ms`,
                                        }}
                                    >
                                        {/* Gradient background */}
                                        <div 
                                            className="absolute right-0 top-0 h-32 w-32 opacity-10 transition-all group-hover:opacity-20"
                                            style={{
                                                background: `radial-gradient(circle, ${stat.color} 0%, transparent 70%)`,
                                            }}
                                        />
                                        
                                        <div className="relative">
                                            <div className="flex items-start justify-between">
                                                <div>
                                                    <p className="text-sm font-medium text-[#8F95A3]">{stat.label}</p>
                                                    <p className="mt-2 text-3xl font-bold text-[#030303] font-manrope">{stat.value}</p>
                                                </div>
                                                {Icon && (
                                                    <div 
                                                        className="rounded-lg p-3"
                                                        style={{ backgroundColor: `${stat.color}15` }}
                                                    >
                                                        <Icon 
                                                            size={24} 
                                                            style={{ color: stat.color }}
                                                            strokeWidth={2}
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                            
                                            {stat.trend && (
                                                <div className="mt-4 flex items-center gap-1">
                                                    {isNegative ? (
                                                        <ArrowDownRight size={16} className="text-red-500" />
                                                    ) : (
                                                        <ArrowUpRight size={16} className="text-green-500" />
                                                    )}
                                                    <span className={`text-sm font-medium ${isNegative ? 'text-red-500' : 'text-green-500'}`}>
                                                        {stat.trend}
                                                    </span>
                                                    <span className="text-sm text-[#8F95A3]">vs last week</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Chart and Activity Grid */}
                        <div className="grid gap-6 lg:grid-cols-3">
                            {/* Inventory Flow Chart */}
                            <div className="lg:col-span-2 rounded-2xl bg-white p-6 shadow-sm border border-[#E2E4EB]">
                                <div className="mb-6 flex items-center justify-between">
                                    <div>
                                        <h3 className="text-lg font-bold text-[#030303] font-manrope">Inventory Flow</h3>
                                        <p className="text-sm text-[#8F95A3]">Last 7 days activity</p>
                                    </div>
                                    <div className="flex gap-4">
                                        <div className="flex items-center gap-2">
                                            <div className="h-3 w-3 rounded-full bg-[#10B981]"></div>
                                            <span className="text-sm text-[#8F95A3]">Incoming</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="h-3 w-3 rounded-full bg-[#3B82F6]"></div>
                                            <span className="text-sm text-[#8F95A3]">Outgoing</span>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="relative h-64">
                                    <div className="absolute inset-0 flex items-end justify-between gap-2">
                                        {chartData.map((data, index) => (
                                            <div key={index} className="flex flex-1 flex-col items-center gap-2">
                                                <div className="relative w-full flex gap-1 items-end justify-center" style={{ height: '200px' }}>
                                                    {/* Incoming bar */}
                                                    <div
                                                        className="w-1/2 rounded-t-lg bg-[#10B981] transition-all hover:opacity-80"
                                                        style={{
                                                            height: `${(data.incoming / maxValue) * 100}%`,
                                                            minHeight: data.incoming > 0 ? '8px' : '0',
                                                        }}
                                                        title={`Incoming: ${data.incoming}`}
                                                    />
                                                    {/* Outgoing bar */}
                                                    <div
                                                        className="w-1/2 rounded-t-lg bg-[#3B82F6] transition-all hover:opacity-80"
                                                        style={{
                                                            height: `${(data.outgoing / maxValue) * 100}%`,
                                                            minHeight: data.outgoing > 0 ? '8px' : '0',
                                                        }}
                                                        title={`Outgoing: ${data.outgoing}`}
                                                    />
                                                </div>
                                                <span className="text-xs text-[#8F95A3]">{data.date}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Recent Activity */}
                            <div className="rounded-2xl bg-white p-6 shadow-sm border border-[#E2E4EB]">
                                <div className="mb-4 flex items-center gap-2">
                                    <Activity size={20} className="text-[#43D6F9]" strokeWidth={2} />
                                    <h3 className="text-lg font-bold text-[#030303] font-manrope">Recent Activity</h3>
                                </div>
                                
                                <div className="space-y-4 max-h-[280px] overflow-y-auto">
                                    {recentActivity.map((activity) => (
                                        <div
                                            key={activity.id}
                                            className="group flex items-start gap-3 rounded-lg p-3 transition-all hover:bg-[#EFF1F5]"
                                        >
                                            <div className={`rounded-lg px-2 py-1 text-xs font-semibold ${typeColors[activity.type]}`}>
                                                {typeLabels[activity.type]}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="truncate text-sm font-medium text-[#030303]">
                                                    {activity.name}
                                                </p>
                                                <p className="text-xs text-[#8F95A3]">
                                                    {activity.sku} • {activity.quantity} units
                                                </p>
                                                <p className="text-xs text-[#8F95A3]">{activity.date}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="rounded-2xl bg-gradient-to-br from-[#43D6F9] to-[#3B82F6] p-8 shadow-lg">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-2xl font-bold text-white font-manrope">Ready to manage your inventory?</h3>
                                    <p className="mt-1 text-sm text-white/80">Access all features from the sidebar</p>
                                </div>
                                <div className="flex gap-3">
                                    <Link
                                        href="/inventory"
                                        className="rounded-lg bg-white px-6 py-3 font-medium text-[#43D6F9] shadow-md transition-all hover:shadow-xl hover:-translate-y-0.5"
                                    >
                                        View Inventory
                                    </Link>
                                    <Link
                                        href="/purchase-orders/create"
                                        className="rounded-lg border-2 border-white px-6 py-3 font-medium text-white transition-all hover:bg-white hover:text-[#43D6F9]"
                                    >
                                        Create PO
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </main>
                </div>
            </div>
        </>
    );
}
