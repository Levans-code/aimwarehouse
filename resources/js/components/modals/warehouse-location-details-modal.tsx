import { X, MapPin, Package, Layers, TrendingUp, Warehouse, AlertTriangle, CheckCircle } from 'lucide-react';

interface WarehouseLocationDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    location: {
        id: number;
        code: string;
        name: string;
        type: string;
        capacity: number;
        occupied: number;
        available: number;
        utilization: number;
        status: 'Active' | 'Inactive' | 'Maintenance';
        zone?: string;
        temperature?: string;
        storedItems?: Array<{
            sku: string;
            name: string;
            quantity: number;
        }>;
    } | null;
}

export default function WarehouseLocationDetailsModal({
    isOpen,
    onClose,
    location,
}: WarehouseLocationDetailsModalProps) {
    if (!isOpen || !location) return null;

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Active':
                return 'bg-green-100 text-green-700';
            case 'Inactive':
                return 'bg-gray-100 text-gray-700';
            case 'Maintenance':
                return 'bg-yellow-100 text-yellow-700';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    };

    const getUtilizationColor = (utilization: number) => {
        if (utilization >= 90) return 'bg-red-500';
        if (utilization >= 75) return 'bg-yellow-500';
        return 'bg-green-500';
    };

    const getUtilizationTextColor = (utilization: number) => {
        if (utilization >= 90) return 'text-red-600';
        if (utilization >= 75) return 'text-yellow-600';
        return 'text-green-600';
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-2xl">
                {/* Header */}
                <div className="sticky top-0 flex items-center justify-between border-b border-[#E2E4EB] bg-white px-6 py-4">
                    <div>
                        <h2 className="font-manrope text-2xl font-bold text-[#030303]">
                            Warehouse Location Details
                        </h2>
                        <p className="font-inter text-sm text-[#868C99]">
                            {location.code}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="rounded-lg p-2 text-[#868C99] transition-colors hover:bg-[#EFF1F5]"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6">
                    {/* Status Badge */}
                    <div className="mb-6 flex items-center gap-3">
                        {location.status === 'Active' ? (
                            <CheckCircle size={20} className="text-green-500" />
                        ) : location.status === 'Maintenance' ? (
                            <AlertTriangle size={20} className="text-yellow-500" />
                        ) : (
                            <X size={20} className="text-gray-500" />
                        )}
                        <span
                            className={`rounded-full px-4 py-2 font-inter text-sm font-medium ${getStatusColor(location.status)}`}
                        >
                            {location.status}
                        </span>
                        <span className="rounded-full bg-[#43D6F9]/10 px-4 py-2 font-inter text-sm font-semibold text-[#43D6F9]">
                            {location.type}
                        </span>
                    </div>

                    {/* Location Name */}
                    <div className="mb-6">
                        <h3 className="font-manrope text-2xl font-bold text-[#030303]">
                            {location.name}
                        </h3>
                        {location.zone && (
                            <p className="mt-1 font-inter text-sm text-[#868C99]">
                                Zone: {location.zone}
                            </p>
                        )}
                    </div>

                    {/* Capacity Metrics */}
                    <div className="mb-6 grid gap-4 md:grid-cols-4">
                        <div className="rounded-lg border border-[#E2E4EB] bg-white p-4">
                            <div className="mb-2 flex items-center gap-2">
                                <Layers size={20} className="text-[#43D6F9]" />
                                <p className="font-inter text-xs text-[#868C99]">Total Capacity</p>
                            </div>
                            <p className="font-manrope text-2xl font-bold text-[#030303]">
                                {location.capacity}
                            </p>
                        </div>
                        <div className="rounded-lg border border-[#E2E4EB] bg-white p-4">
                            <div className="mb-2 flex items-center gap-2">
                                <Package size={20} className="text-yellow-500" />
                                <p className="font-inter text-xs text-[#868C99]">Occupied</p>
                            </div>
                            <p className="font-manrope text-2xl font-bold text-[#030303]">
                                {location.occupied}
                            </p>
                        </div>
                        <div className="rounded-lg border border-[#E2E4EB] bg-white p-4">
                            <div className="mb-2 flex items-center gap-2">
                                <CheckCircle size={20} className="text-green-500" />
                                <p className="font-inter text-xs text-[#868C99]">Available</p>
                            </div>
                            <p className="font-manrope text-2xl font-bold text-[#030303]">
                                {location.available}
                            </p>
                        </div>
                        <div className="rounded-lg border border-[#E2E4EB] bg-white p-4">
                            <div className="mb-2 flex items-center gap-2">
                                <TrendingUp size={20} className="text-[#43D6F9]" />
                                <p className="font-inter text-xs text-[#868C99]">Utilization</p>
                            </div>
                            <p className={`font-manrope text-2xl font-bold ${getUtilizationTextColor(location.utilization)}`}>
                                {location.utilization}%
                            </p>
                        </div>
                    </div>

                    {/* Utilization Bar */}
                    <div className="mb-6 rounded-lg bg-[#EFF1F5] p-4">
                        <div className="mb-3 flex items-center justify-between">
                            <p className="font-inter text-sm font-semibold text-[#2C323F]">
                                Space Utilization
                            </p>
                            <p className={`font-inter text-sm font-bold ${getUtilizationTextColor(location.utilization)}`}>
                                {location.occupied} / {location.capacity} units
                            </p>
                        </div>
                        <div className="h-4 overflow-hidden rounded-full bg-white">
                            <div
                                className={`h-full transition-all ${getUtilizationColor(location.utilization)}`}
                                style={{ width: `${location.utilization}%` }}
                            ></div>
                        </div>
                        {location.utilization >= 90 && (
                            <div className="mt-2 flex items-center gap-2 rounded-lg bg-red-50 p-2">
                                <AlertTriangle size={16} className="text-red-500" />
                                <p className="font-inter text-xs text-red-700">
                                    Warning: Location is near full capacity
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Additional Information */}
                    {location.temperature && (
                        <div className="mb-6 rounded-lg border border-[#E2E4EB] bg-white p-4">
                            <div className="flex items-center gap-3">
                                <Warehouse size={20} className="text-[#43D6F9]" />
                                <div>
                                    <p className="font-inter text-xs text-[#868C99]">
                                        Temperature Control
                                    </p>
                                    <p className="font-inter text-sm font-semibold text-[#2C323F]">
                                        {location.temperature}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Stored Items */}
                    {location.storedItems && location.storedItems.length > 0 && (
                        <div className="mb-6">
                            <h3 className="mb-3 font-manrope text-lg font-bold text-[#030303]">
                                Currently Stored Items ({location.storedItems.length})
                            </h3>
                            <div className="max-h-64 overflow-y-auto rounded-lg border border-[#E2E4EB]">
                                <table className="w-full">
                                    <thead className="sticky top-0 bg-[#EFF1F5]">
                                        <tr>
                                            <th className="px-4 py-3 text-left font-inter text-sm font-semibold text-[#2C323F]">
                                                SKU
                                            </th>
                                            <th className="px-4 py-3 text-left font-inter text-sm font-semibold text-[#2C323F]">
                                                Item Name
                                            </th>
                                            <th className="px-4 py-3 text-right font-inter text-sm font-semibold text-[#2C323F]">
                                                Quantity
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white">
                                        {location.storedItems.map((item, index) => (
                                            <tr
                                                key={index}
                                                className="border-t border-[#E2E4EB] transition-colors hover:bg-[#EFF1F5]"
                                            >
                                                <td className="px-4 py-3 font-inter text-sm font-medium text-[#43D6F9]">
                                                    {item.sku}
                                                </td>
                                                <td className="px-4 py-3 font-inter text-sm text-[#2C323F]">
                                                    {item.name}
                                                </td>
                                                <td className="px-4 py-3 text-right font-inter text-sm font-bold text-[#030303]">
                                                    {item.quantity}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex justify-end gap-3">
                        <button
                            onClick={onClose}
                            className="rounded-lg border border-[#E2E4EB] px-6 py-2.5 font-inter text-sm font-medium text-[#2C323F] transition-colors hover:bg-[#EFF1F5]"
                        >
                            Close
                        </button>
                        {location.status === 'Active' && location.utilization < 100 && (
                            <button className="rounded-full bg-[#43D6F9] px-6 py-2.5 font-inter text-sm font-semibold text-white transition-all hover:bg-[#43D6F9]/90 hover:shadow-lg">
                                Assign Items
                            </button>
                        )}
                        {location.status === 'Maintenance' && (
                            <button className="rounded-full bg-green-500 px-6 py-2.5 font-inter text-sm font-semibold text-white transition-all hover:bg-green-600 hover:shadow-lg">
                                Mark as Active
                            </button>
                        )}
                        {location.status === 'Active' && (
                            <button className="rounded-full bg-yellow-500 px-6 py-2.5 font-inter text-sm font-semibold text-white transition-all hover:bg-yellow-600 hover:shadow-lg">
                                Set Maintenance
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
