import { X, ShoppingCart, User, Calendar, Package, DollarSign, FileText, Clock, CheckCircle, AlertCircle, TrendingUp, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';

interface PurchaseOrderDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    order: {
        id: number;
        type?: 'client' | 'supplier';
        poNumber: string;
        supplier: string;
        clientName?: string;
        clients?: Array<{
            name: string;
            contactPerson: string;
            email: string;
            phone: string;
            orderItems: Array<{
                name: string;
                sku: string;
                quantity: number;
                received?: number;
                unitPrice: number;
                total: number;
            }>;
            subtotal: number;
        }>;
        suppliers?: Array<{
            name: string;
            contactPerson: string;
            email: string;
            phone: string;
            orderItems: Array<{
                name: string;
                sku: string;
                quantity: number;
                received?: number;
                unitPrice: number;
                total: number;
            }>;
            subtotal: number;
        }>;
        items: number;
        totalAmount: number;
        orderDate: string;
        expectedDelivery: string;
        status: string;
        createdBy?: string;
        approvedBy?: string;
        approvedDate?: string;
        notes?: string;
        totalQuantity?: number;
        totalReceived?: number;
        itemDetails?: Array<{
            name: string;
            sku?: string;
            quantity: number;
            received?: number;
            unitPrice: number;
            total: number;
        }>;
    } | null;
}

export default function PurchaseOrderDetailsModal({
    isOpen,
    onClose,
    order,
}: PurchaseOrderDetailsModalProps) {
    if (!isOpen || !order) return null;

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Approved':
            case 'Ordered':
            case 'Received':
                return 'bg-green-100 text-green-700';
            case 'Pending Approval':
                return 'bg-yellow-100 text-yellow-700';
            case 'Draft':
                return 'bg-gray-100 text-gray-700';
            case 'Cancelled':
                return 'bg-red-100 text-red-700';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'Received':
                return <CheckCircle size={20} className="text-green-500" />;
            case 'Approved':
            case 'Ordered':
                return <CheckCircle size={20} className="text-blue-500" />;
            case 'Pending Approval':
                return <Clock size={20} className="text-yellow-500" />;
            case 'Cancelled':
                return <AlertCircle size={20} className="text-red-500" />;
            default:
                return <FileText size={20} className="text-gray-500" />;
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-xl bg-white shadow-2xl">
                {/* Header */}
                <div className="sticky top-0 flex items-center justify-between border-b border-[#E2E4EB] bg-white px-6 py-4">
                    <div>
                        <h2 className="font-manrope text-2xl font-bold text-[#030303]">
                            Purchase Order Details
                        </h2>
                        <p className="font-inter text-sm text-[#868C99]">
                            {order.poNumber}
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
                    {/* Type and Status */}
                    <div className="mb-6 flex items-center gap-3">
                        {order.type && (
                            <span className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-inter text-sm font-medium ${
                                order.type === 'client' 
                                    ? 'bg-green-100 text-green-700' 
                                    : 'bg-orange-100 text-orange-700'
                            }`}>
                                {order.type === 'client' ? <ArrowUpCircle size={16} /> : <ArrowDownCircle size={16} />}
                                {order.type === 'client' ? 'Client PO' : 'Supplier PO'}
                            </span>
                        )}
                        {getStatusIcon(order.status)}
                        <span
                            className={`rounded-full px-4 py-2 font-inter text-sm font-medium ${getStatusColor(order.status)}`}
                        >
                            {order.status}
                        </span>
                        {order.type === 'supplier' && order.totalQuantity && (
                            <span className="ml-auto font-inter text-sm text-[#868C99]">
                                <span className="font-semibold text-green-600">{order.totalReceived || 0}</span>
                                <span className="mx-1">/</span>
                                <span className="font-semibold">{order.totalQuantity}</span> items received
                            </span>
                        )}
                    </div>

                    {/* Key Information */}
                    <div className="mb-6 grid gap-4 md:grid-cols-4">
                        <div className="rounded-lg border border-[#E2E4EB] bg-white p-4 shadow-sm">
                            <div className="mb-2 flex items-center gap-2">
                                <DollarSign size={20} className="text-[#43D6F9]" />
                                <p className="font-inter text-xs text-[#868C99]">Total Amount</p>
                            </div>
                            <p className="font-manrope text-3xl font-bold text-[#030303]">
                                ₱{(order.totalAmount || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                            </p>
                        </div>
                        <div className="rounded-lg border border-[#E2E4EB] bg-white p-4 shadow-sm">
                            <div className="mb-2 flex items-center gap-2">
                                <Package size={20} className="text-[#43D6F9]" />
                                <p className="font-inter text-xs text-[#868C99]">Total Items</p>
                            </div>
                            <p className="font-manrope text-2xl font-bold text-[#030303]">
                                {order.items}
                            </p>
                        </div>
                        <div className="rounded-lg border border-[#E2E4EB] bg-white p-4 shadow-sm">
                            <div className="mb-2 flex items-center gap-2">
                                <Calendar size={20} className="text-[#43D6F9]" />
                                <p className="font-inter text-xs text-[#868C99]">Order Date</p>
                            </div>
                            <p className="font-manrope text-lg font-bold text-[#030303]">
                                {new Date(order.orderDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </p>
                        </div>
                        <div className="rounded-lg border border-[#E2E4EB] bg-white p-4 shadow-sm">
                            <div className="mb-2 flex items-center gap-2">
                                <Clock size={20} className="text-[#43D6F9]" />
                                <p className="font-inter text-xs text-[#868C99]">Expected</p>
                            </div>
                            <p className="font-manrope text-lg font-bold text-[#030303]">
                                {new Date(order.expectedDelivery).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </p>
                        </div>
                    </div>

                    {/* Supplier/Client Information */}
                    <div className="mb-6 rounded-lg bg-gradient-to-r from-[#EFF1F5] to-[#F9FAFB] p-4 shadow-sm">
                        <h3 className="mb-3 font-manrope text-lg font-bold text-[#030303]">
                            {order.type === 'client' ? 'Client' : 'Supplier'} Information
                        </h3>
                        
                        {/* Multiple Clients/Suppliers with Order Items */}
                        {order.type === 'client' && order.clients && order.clients.length > 0 ? (
                            <div className="space-y-4">
                                <div className="mb-3 flex items-center gap-2 text-[#43D6F9]">
                                    <User size={18} />
                                    <span className="font-inter text-sm font-semibold">Multiple Clients ({order.clients.length})</span>
                                </div>
                                {order.clients.map((client, index) => (
                                    <div key={index} className="rounded-lg border-2 border-[#43D6F9]/30 bg-white p-4 shadow-md transition-all hover:shadow-lg">
                                        {/* Client Header */}
                                        <div className="mb-3 flex items-start justify-between border-b border-[#E2E4EB] pb-3">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-[#43D6F9] to-[#3BC4E8] font-manrope text-lg font-bold text-white shadow-md">
                                                    {index + 1}
                                                </div>
                                                <div>
                                                    <p className="font-inter text-lg font-bold text-[#2C323F]">{client.name}</p>
                                                    <div className="mt-1 flex flex-wrap gap-3 text-xs text-[#868C99]">
                                                        <span className="flex items-center gap-1">
                                                            <User size={12} /> {client.contactPerson}
                                                        </span>
                                                        <span>✉ {client.email}</span>
                                                        <span>☎ {client.phone}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-inter text-xs text-[#868C99]">Subtotal</p>
                                                <p className="font-manrope text-xl font-bold text-[#43D6F9]">
                                                    ₱{(client.subtotal || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                                                </p>
                                            </div>
                                        </div>
                                        
                                        {/* Client Order Items */}
                                        <div className="mt-3">
                                            <p className="mb-2 font-inter text-sm font-semibold text-[#2C323F]">Order Items ({client.orderItems.length})</p>
                                            <div className="space-y-2">
                                                {client.orderItems.map((item, itemIndex) => (
                                                    <div key={itemIndex} className="flex items-center justify-between rounded-md bg-[#F9FAFB] p-3 hover:bg-[#EFF1F5]">
                                                        <div className="flex-1">
                                                            <p className="font-inter text-sm font-medium text-[#2C323F]">{item.name}</p>
                                                            <p className="font-inter text-xs text-[#868C99]">SKU: {item.sku}</p>
                                                        </div>
                                                        <div className="flex items-center gap-4 text-right">
                                                            <div>
                                                                <p className="font-inter text-xs text-[#868C99]">Qty</p>
                                                                <p className="font-inter text-sm font-semibold text-[#2C323F]">{item.quantity}</p>
                                                            </div>
                                                            <div>
                                                                <p className="font-inter text-xs text-[#868C99]">Unit Price</p>
                                                                <p className="font-inter text-sm text-[#2C323F]">₱{(item.unitPrice || 0).toLocaleString()}</p>
                                                            </div>
                                                            <div>
                                                                <p className="font-inter text-xs text-[#868C99]">Total</p>
                                                                <p className="font-inter text-sm font-bold text-[#030303]">₱{(item.total || 0).toLocaleString()}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : order.type === 'supplier' && order.suppliers && order.suppliers.length > 0 ? (
                            <div className="space-y-4">
                                <div className="mb-3 flex items-center gap-2 text-[#43D6F9]">
                                    <ShoppingCart size={18} />
                                    <span className="font-inter text-sm font-semibold">Multiple Suppliers ({order.suppliers.length})</span>
                                </div>
                                {order.suppliers.map((supplier, index) => (
                                    <div key={index} className="rounded-lg border-2 border-[#FF8C42]/30 bg-white p-4 shadow-md transition-all hover:shadow-lg">
                                        {/* Supplier Header */}
                                        <div className="mb-3 flex items-start justify-between border-b border-[#E2E4EB] pb-3">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-[#FF8C42] to-[#FF6B35] font-manrope text-lg font-bold text-white shadow-md">
                                                    {index + 1}
                                                </div>
                                                <div>
                                                    <p className="font-inter text-lg font-bold text-[#2C323F]">{supplier.name}</p>
                                                    <div className="mt-1 flex flex-wrap gap-3 text-xs text-[#868C99]">
                                                        <span className="flex items-center gap-1">
                                                            <User size={12} /> {supplier.contactPerson}
                                                        </span>
                                                        <span>✉ {supplier.email}</span>
                                                        <span>☎ {supplier.phone}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-inter text-xs text-[#868C99]">Subtotal</p>
                                                <p className="font-manrope text-xl font-bold text-[#FF8C42]">
                                                    ₱{(supplier.subtotal || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                                                </p>
                                            </div>
                                        </div>
                                        
                                        {/* Supplier Order Items */}
                                        <div className="mt-3">
                                            <p className="mb-2 font-inter text-sm font-semibold text-[#2C323F]">Order Items ({supplier.orderItems.length})</p>
                                            <div className="space-y-2">
                                                {supplier.orderItems.map((item, itemIndex) => (
                                                    <div key={itemIndex} className="flex items-center justify-between rounded-md bg-[#FFF5EE] p-3 hover:bg-[#FFE4D6]">
                                                        <div className="flex-1">
                                                            <p className="font-inter text-sm font-medium text-[#2C323F]">{item.name}</p>
                                                            <p className="font-inter text-xs text-[#868C99]">SKU: {item.sku}</p>
                                                        </div>
                                                        <div className="flex items-center gap-4 text-right">
                                                            <div>
                                                                <p className="font-inter text-xs text-[#868C99]">Qty</p>
                                                                <p className="font-inter text-sm font-semibold text-[#2C323F]">{item.quantity}</p>
                                                            </div>
                                                            {item.received !== undefined && (
                                                                <div>
                                                                    <p className="font-inter text-xs text-[#868C99]">Received</p>
                                                                    <p className={`font-inter text-sm font-bold ${
                                                                        item.received === item.quantity ? 'text-green-600' : 
                                                                        item.received > 0 ? 'text-orange-600' : 'text-gray-400'
                                                                    }`}>
                                                                        {item.received}/{item.quantity}
                                                                    </p>
                                                                </div>
                                                            )}
                                                            <div>
                                                                <p className="font-inter text-xs text-[#868C99]">Unit Price</p>
                                                                <p className="font-inter text-sm text-[#2C323F]">₱{(item.unitPrice || 0).toLocaleString()}</p>
                                                            </div>
                                                            <div>
                                                                <p className="font-inter text-xs text-[#868C99]">Total</p>
                                                                <p className="font-inter text-sm font-bold text-[#030303]">₱{(item.total || 0).toLocaleString()}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex items-center gap-3">
                                <ShoppingCart size={20} className="text-[#43D6F9]" />
                                <p className="font-inter text-lg font-semibold text-[#2C323F]">
                                    {order.supplier}
                                </p>
                            </div>
                        )}
                        
                        {order.createdBy && (
                            <div className="mt-3 flex items-center gap-3 border-t border-[#E2E4EB] pt-3">
                                <User size={18} className="text-[#868C99]" />
                                <div>
                                    <p className="font-inter text-xs text-[#868C99]">Created by</p>
                                    <p className="font-inter text-sm font-medium text-[#2C323F]">{order.createdBy}</p>
                                </div>
                                {order.approvedBy && (
                                    <>
                                        <div className="ml-6 flex items-center gap-3">
                                            <CheckCircle size={18} className="text-green-600" />
                                            <div>
                                                <p className="font-inter text-xs text-[#868C99]">Approved by</p>
                                                <p className="font-inter text-sm font-medium text-[#2C323F]">
                                                    {order.approvedBy}
                                                    {order.approvedDate && (
                                                        <span className="ml-2 text-xs text-[#868C99]">
                                                            ({new Date(order.approvedDate).toLocaleDateString()})
                                                        </span>
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Item Details */}
                    {order.itemDetails && order.itemDetails.length > 0 && (
                        <div className="mb-6">
                            <h3 className="mb-3 font-manrope text-lg font-bold text-[#030303]">
                                Order Items ({order.itemDetails.length})
                            </h3>
                            <div className="overflow-hidden rounded-lg border border-[#E2E4EB] shadow-sm">
                                <table className="w-full">
                                    <thead className="bg-gradient-to-r from-[#43D6F9] to-[#3BC4E8]">
                                        <tr>
                                            <th className="px-4 py-3 text-left font-inter text-sm font-semibold text-white">
                                                Item Details
                                            </th>
                                            {order.type === 'supplier' && (
                                                <th className="px-4 py-3 text-center font-inter text-sm font-semibold text-white">
                                                    Received
                                                </th>
                                            )}
                                            <th className="px-4 py-3 text-center font-inter text-sm font-semibold text-white">
                                                Quantity
                                            </th>
                                            <th className="px-4 py-3 text-right font-inter text-sm font-semibold text-white">
                                                Unit Price
                                            </th>
                                            <th className="px-4 py-3 text-right font-inter text-sm font-semibold text-white">
                                                Total
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white">
                                        {order.itemDetails.map((item, index) => (
                                            <tr
                                                key={index}
                                                className="border-t border-[#E2E4EB] transition-colors hover:bg-[#F9FAFB]"
                                            >
                                                <td className="px-4 py-3">
                                                    <div>
                                                        <p className="font-inter text-sm font-medium text-[#2C323F]">{item.name}</p>
                                                        {item.sku && (
                                                            <p className="font-inter text-xs text-[#868C99]">SKU: {item.sku}</p>
                                                        )}
                                                    </div>
                                                </td>
                                                {order.type === 'supplier' && (
                                                    <td className="px-4 py-3 text-center">
                                                        <span className={`font-inter text-sm font-semibold ${
                                                            item.received === item.quantity 
                                                                ? 'text-green-600' 
                                                                : item.received && item.received > 0 
                                                                    ? 'text-orange-600' 
                                                                    : 'text-gray-400'
                                                        }`}>
                                                            {item.received || 0}
                                                        </span>
                                                    </td>
                                                )}
                                                <td className="px-4 py-3 text-center font-inter text-sm font-semibold text-[#2C323F]">
                                                    {item.quantity}
                                                </td>
                                                <td className="px-4 py-3 text-right font-inter text-sm text-[#868C99]">
                                                    ₱{(item.unitPrice || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                                                </td>
                                                <td className="px-4 py-3 text-right font-inter text-sm font-bold text-[#030303]">
                                                    ₱{(item.total || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                                                </td>
                                            </tr>
                                        ))}
                                        <tr className="border-t-2 border-[#43D6F9] bg-gradient-to-r from-[#43D6F9]/10 to-[#3BC4E8]/10">
                                            <td
                                                colSpan={order.type === 'supplier' ? 4 : 3}
                                                className="px-4 py-4 text-right font-inter text-base font-bold text-[#2C323F]"
                                            >
                                                Grand Total:
                                            </td>
                                            <td className="px-4 py-4 text-right font-manrope text-xl font-bold text-[#43D6F9]">
                                                ₱{(order.totalAmount || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* Activity Information */}
                    <div className="mb-6 grid gap-4 md:grid-cols-2">
                        {order.createdBy && (
                            <div className="rounded-lg border border-[#E2E4EB] bg-white p-4">
                                <div className="mb-2 flex items-center gap-2">
                                    <User size={18} className="text-[#43D6F9]" />
                                    <p className="font-inter text-xs text-[#868C99]">Created By</p>
                                </div>
                                <p className="font-inter text-sm font-semibold text-[#2C323F]">
                                    {order.createdBy}
                                </p>
                            </div>
                        )}
                        {order.approvedBy && (
                            <div className="rounded-lg border border-[#E2E4EB] bg-white p-4">
                                <div className="mb-2 flex items-center gap-2">
                                    <CheckCircle size={18} className="text-green-500" />
                                    <p className="font-inter text-xs text-[#868C99]">Approved By</p>
                                </div>
                                <p className="font-inter text-sm font-semibold text-[#2C323F]">
                                    {order.approvedBy}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Notes */}
                    {order.notes && (
                        <div className="mb-6 rounded-lg border border-[#E2E4EB] bg-[#EFF1F5] p-4">
                            <h3 className="mb-2 font-manrope text-lg font-bold text-[#030303]">
                                Notes
                            </h3>
                            <p className="font-inter text-sm text-[#2C323F]">{order.notes}</p>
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
                        {order.status === 'Draft' && (
                            <button className="rounded-full bg-yellow-500 px-6 py-2.5 font-inter text-sm font-semibold text-white transition-all hover:bg-yellow-600 hover:shadow-lg">
                                Submit for Approval
                            </button>
                        )}
                        {order.status === 'Pending Approval' && (
                            <>
                                <button className="rounded-full bg-red-500 px-6 py-2.5 font-inter text-sm font-semibold text-white transition-all hover:bg-red-600 hover:shadow-lg">
                                    Reject
                                </button>
                                <button className="rounded-full bg-green-500 px-6 py-2.5 font-inter text-sm font-semibold text-white transition-all hover:bg-green-600 hover:shadow-lg">
                                    Approve
                                </button>
                            </>
                        )}
                        {order.status === 'Approved' && (
                            <button className="rounded-full bg-[#43D6F9] px-6 py-2.5 font-inter text-sm font-semibold text-white transition-all hover:bg-[#43D6F9]/90 hover:shadow-lg">
                                Place Order
                            </button>
                        )}
                        {order.status === 'Ordered' && (
                            <button className="rounded-full bg-green-500 px-6 py-2.5 font-inter text-sm font-semibold text-white transition-all hover:bg-green-600 hover:shadow-lg">
                                Mark as Received
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
