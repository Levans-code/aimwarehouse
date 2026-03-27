import { X, Package, MapPin, Tag, Layers, DollarSign, TrendingDown, TrendingUp, Clock, User } from 'lucide-react';

interface InventoryDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    item: {
        id: number;
        sku: string;
        name: string;
        category: string;
        quantity: number;
        location: string;
        status: 'In Stock' | 'Low Stock' | 'Out of Stock';
        minStockLevel?: number;
        maxStockLevel?: number;
        unitPrice?: number;
        supplier?: string;
        description?: string;
        lastRestocked?: string;
        restockedBy?: string;
    } | null;
}

export default function InventoryDetailsModal({
    isOpen,
    onClose,
    item,
}: InventoryDetailsModalProps) {
    if (!isOpen || !item) return null;

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'In Stock':
                return 'bg-green-100 text-green-700';
            case 'Low Stock':
                return 'bg-yellow-100 text-yellow-700';
            case 'Out of Stock':
                return 'bg-red-100 text-red-700';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    };

    const stockPercentage = item.maxStockLevel 
        ? (item.quantity / item.maxStockLevel) * 100 
        : 0;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-2xl">
                {/* Header */}
                <div className="sticky top-0 flex items-center justify-between border-b border-[#E2E4EB] bg-white px-6 py-4">
                    <div>
                        <h2 className="font-manrope text-2xl font-bold text-[#030303]">
                            Inventory Item Details
                        </h2>
                        <p className="font-inter text-sm text-[#868C99]">
                            {item.sku}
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
                        <span
                            className={`rounded-full px-4 py-2 font-inter text-sm font-medium ${getStatusColor(item.status)}`}
                        >
                            {item.status}
                        </span>
                        <span className="rounded-full bg-[#43D6F9]/10 px-4 py-2 font-inter text-sm font-semibold text-[#43D6F9]">
                            {item.category}
                        </span>
                    </div>

                    {/* Product Name */}
                    <div className="mb-6">
                        <h3 className="font-manrope text-2xl font-bold text-[#030303]">
                            {item.name}
                        </h3>
                        {item.description && (
                            <p className="mt-2 font-inter text-sm text-[#868C99]">
                                {item.description}
                            </p>
                        )}
                    </div>

                    {/* Key Metrics */}
                    <div className="mb-6 grid gap-4 md:grid-cols-4">
                        <div className="rounded-lg border border-[#E2E4EB] bg-white p-4">
                            <div className="mb-2 flex items-center gap-2">
                                <Package size={20} className="text-[#43D6F9]" />
                                <p className="font-inter text-xs text-[#868C99]">Current Stock</p>
                            </div>
                            <p className="font-manrope text-2xl font-bold text-[#030303]">
                                {item.quantity}
                            </p>
                        </div>
                        <div className="rounded-lg border border-[#E2E4EB] bg-white p-4">
                            <div className="mb-2 flex items-center gap-2">
                                <TrendingDown size={20} className="text-yellow-500" />
                                <p className="font-inter text-xs text-[#868C99]">Min Level</p>
                            </div>
                            <p className="font-manrope text-2xl font-bold text-[#030303]">
                                {item.minStockLevel || 'N/A'}
                            </p>
                        </div>
                        <div className="rounded-lg border border-[#E2E4EB] bg-white p-4">
                            <div className="mb-2 flex items-center gap-2">
                                <TrendingUp size={20} className="text-green-500" />
                                <p className="font-inter text-xs text-[#868C99]">Max Level</p>
                            </div>
                            <p className="font-manrope text-2xl font-bold text-[#030303]">
                                {item.maxStockLevel || 'N/A'}
                            </p>
                        </div>
                        <div className="rounded-lg border border-[#E2E4EB] bg-white p-4">
                            <div className="mb-2 flex items-center gap-2">
                                <DollarSign size={20} className="text-[#43D6F9]" />
                                <p className="font-inter text-xs text-[#868C99]">Unit Price</p>
                            </div>
                            <p className="font-manrope text-2xl font-bold text-[#030303]">
                                ₱{item.unitPrice ? Number(item.unitPrice).toFixed(2) : '0.00'}
                            </p>
                        </div>
                    </div>

                    {/* Stock Level Progress */}
                    {item.maxStockLevel && (
                        <div className="mb-6 rounded-lg bg-[#EFF1F5] p-4">
                            <div className="mb-2 flex items-center justify-between">
                                <p className="font-inter text-sm font-semibold text-[#2C323F]">
                                    Stock Level
                                </p>
                                <p className="font-inter text-sm font-bold text-[#43D6F9]">
                                    {stockPercentage.toFixed(1)}%
                                </p>
                            </div>
                            <div className="h-3 overflow-hidden rounded-full bg-white">
                                <div
                                    className={`h-full transition-all ${
                                        stockPercentage >= 75
                                            ? 'bg-green-500'
                                            : stockPercentage >= 25
                                              ? 'bg-yellow-500'
                                              : 'bg-red-500'
                                    }`}
                                    style={{ width: `${Math.min(stockPercentage, 100)}%` }}
                                ></div>
                            </div>
                        </div>
                    )}

                    {/* Location & Details */}
                    <div className="mb-6 grid gap-4 md:grid-cols-2">
                        <div className="rounded-lg border border-[#E2E4EB] bg-white p-4">
                            <div className="mb-3 flex items-center gap-2">
                                <MapPin size={18} className="text-[#43D6F9]" />
                                <p className="font-inter text-sm font-semibold text-[#2C323F]">
                                    Warehouse Location
                                </p>
                            </div>
                            <p className="font-inter text-lg font-bold text-[#030303]">
                                {item.location}
                            </p>
                        </div>
                        <div className="rounded-lg border border-[#E2E4EB] bg-white p-4">
                            <div className="mb-3 flex items-center gap-2">
                                <Tag size={18} className="text-[#43D6F9]" />
                                <p className="font-inter text-sm font-semibold text-[#2C323F]">
                                    Supplier
                                </p>
                            </div>
                            <p className="font-inter text-lg font-bold text-[#030303]">
                                {item.supplier || 'Not specified'}
                            </p>
                        </div>
                    </div>

                    {/* Last Activity */}
                    {item.lastRestocked && (
                        <div className="mb-6 rounded-lg border border-[#E2E4EB] bg-[#EFF1F5] p-4">
                            <h3 className="mb-3 font-manrope text-lg font-bold text-[#030303]">
                                Last Activity
                            </h3>
                            <div className="grid gap-3 md:grid-cols-2">
                                <div className="flex items-center gap-3">
                                    <Clock size={18} className="text-[#43D6F9]" />
                                    <div>
                                        <p className="font-inter text-xs text-[#868C99]">
                                            Last Restocked
                                        </p>
                                        <p className="font-inter text-sm font-semibold text-[#2C323F]">
                                            {item.lastRestocked}
                                        </p>
                                    </div>
                                </div>
                                {item.restockedBy && (
                                    <div className="flex items-center gap-3">
                                        <User size={18} className="text-[#43D6F9]" />
                                        <div>
                                            <p className="font-inter text-xs text-[#868C99]">
                                                Restocked By
                                            </p>
                                            <p className="font-inter text-sm font-semibold text-[#2C323F]">
                                                {item.restockedBy}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Total Value */}
                    {item.unitPrice && (
                        <div className="mb-6 rounded-lg bg-gradient-to-br from-[#43D6F9] to-[#2BB8E0] p-6 text-white">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="mb-1 text-sm opacity-90">Total Inventory Value</p>
                                    <p className="font-manrope text-3xl font-bold">
                                        ₱{(item.quantity * item.unitPrice).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                    </p>
                                </div>
                                <DollarSign size={48} className="opacity-20" />
                            </div>
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                        <button
                            onClick={onClose}
                            className="rounded-lg border border-[#E2E4EB] px-6 py-2.5 font-inter text-sm font-medium text-[#2C323F] transition-colors hover:bg-[#EFF1F5]"
                        >
                            Close
                        </button>
                        <a
                            href={`/inventory/${item.id}/transactions`}
                            className="rounded-full bg-gradient-to-r from-purple-500 to-purple-600 px-6 py-2.5 text-center font-inter text-sm font-semibold text-white transition-all hover:from-purple-600 hover:to-purple-700 hover:shadow-lg"
                        >
                            📊 View Transactions
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}
