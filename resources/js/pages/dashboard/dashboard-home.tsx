import DashboardLayout from './dashboard-layout';
import StatsCard from './stats-card';
import {
    AlertTriangle,
    Box,
    Package,
    Truck,
    TrendingUp,
} from 'lucide-react';

export default function DashboardHome() {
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
        <DashboardLayout title="Dashboard">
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

            {/* Chart Placeholder Section */}
            <section className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Stock Trend Chart */}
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
                        {['SKU-2847', 'SKU-1032', 'SKU-5491'].map(
                            (sku, index) => (
                                <div
                                    key={index}
                                    className="flex items-center justify-between rounded-lg bg-[#EFF1F5] p-3"
                                >
                                    <span className="font-inter text-sm font-medium text-[#2C323F]">
                                        {sku}
                                    </span>
                                    <span className="font-inter text-sm font-semibold text-[#43D6F9]">
                                        {(Math.random() * 500 + 100).toFixed(0)}{' '}
                                        units
                                    </span>
                                </div>
                            ),
                        )}
                    </div>
                </div>
            </section>

            {/* Recent Warehouse Activity Table */}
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
                                                    : activity.action ===
                                                        'Removed'
                                                      ? 'bg-red-100 text-red-700'
                                                      : activity.action ===
                                                          'Updated'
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
        </DashboardLayout>
    );
}
