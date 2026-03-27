import { X, Package, Phone, MapPin, Clock, User, Truck, Calendar, Building, Users as UsersIcon, Mail } from 'lucide-react';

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

interface DeliveryDetailsModalProps {
    isOpen: boolean;
    onClose: () => void;
    delivery: Delivery | null;
}

export default function DeliveryDetailsModal({
    isOpen,
    onClose,
    delivery,
}: DeliveryDetailsModalProps) {
    if (!isOpen || !delivery) return null;

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Delivered':
                return 'bg-green-100 text-green-700';
            case 'In Transit':
                return 'bg-blue-100 text-blue-700';
            case 'Pending':
                return 'bg-gray-100 text-gray-700';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    };

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'High':
                return 'bg-red-100 text-red-700 border-red-300';
            case 'Medium':
                return 'bg-yellow-100 text-yellow-700 border-yellow-300';
            case 'Low':
                return 'bg-green-100 text-green-700 border-green-300';
            default:
                return 'bg-gray-100 text-gray-700 border-gray-300';
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    const parties = delivery.delivery_type === 'outgoing' ? delivery.clients : delivery.suppliers;
    const isMultiParty = parties && parties.length > 1;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-2xl">
                {/* Header */}
                <div className="sticky top-0 flex items-center justify-between border-b border-[#E2E4EB] bg-white px-6 py-4">
                    <div>
                        <h2 className="font-manrope text-2xl font-bold text-[#030303]">
                            Delivery Details
                        </h2>
                        <p className="font-inter text-sm text-[#868C99]">
                            {delivery.deliveryNumber}
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-inter text-xs font-medium ${getStatusColor(delivery.status)}`}>
                            {delivery.status}
                        </span>
                        <button
                            onClick={onClose}
                            className="rounded-lg p-2 text-[#868C99] transition-colors hover:bg-[#EFF1F5]"
                        >
                            <X size={24} />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="space-y-6 p-6">
                    {/* Type Badge */}
                    <div className="flex items-center gap-2">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-inter text-sm font-medium ${
                            delivery.delivery_type === 'outgoing' 
                                ? 'bg-green-100 text-green-700' 
                                : 'bg-orange-100 text-orange-700'
                        }`}>
                            {delivery.delivery_type === 'outgoing' ? (
                                <>
                                    <Package size={14} />
                                    Outgoing Delivery
                                </>
                            ) : (
                                <>
                                    <Truck size={14} />
                                    Incoming Receipt
                                </>
                            )}
                        </span>
                        {isMultiParty && (
                            <span className="font-inter text-sm text-[#868C99]">
                                ({parties?.length} {delivery.delivery_type === 'outgoing' ? 'clients' : 'suppliers'})
                            </span>
                        )}
                    </div>

                    {/* Delivery Information Grid */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div className="rounded-lg border border-[#E2E4EB] bg-[#EFF1F5]/50 p-4">
                            <div className="flex items-center gap-2 mb-2">
                                <Package size={16} className="text-[#43D6F9]" />
                                <p className="font-inter text-xs text-[#868C99]">PO Number</p>
                            </div>
                            <p className="font-inter text-sm font-semibold text-[#030303]">{delivery.po_number}</p>
                        </div>

                        <div className="rounded-lg border border-[#E2E4EB] bg-[#EFF1F5]/50 p-4">
                            <div className="flex items-center gap-2 mb-2">
                                <Package size={16} className="text-[#43D6F9]" />
                                <p className="font-inter text-xs text-[#868C99]">Total Items</p>
                            </div>
                            <p className="font-inter text-sm font-semibold text-[#030303]">{delivery.totalItems}</p>
                        </div>

                        <div className="rounded-lg border border-[#E2E4EB] bg-[#EFF1F5]/50 p-4">
                            <div className="flex items-center gap-2 mb-2">
                                <Calendar size={16} className="text-[#43D6F9]" />
                                <p className="font-inter text-xs text-[#868C99]">Delivery Date</p>
                            </div>
                            <p className="font-inter text-sm font-semibold text-[#030303]">{formatDate(delivery.delivery_date)}</p>
                        </div>

                        <div className="rounded-lg border border-[#E2E4EB] bg-[#EFF1F5]/50 p-4">
                            <div className="flex items-center gap-2 mb-2">
                                <Truck size={16} className="text-[#43D6F9]" />
                                <p className="font-inter text-xs text-[#868C99]">Driver & Vehicle</p>
                            </div>
                            <p className="font-inter text-sm font-semibold text-[#030303]">{delivery.driver_name}</p>
                            <p className="font-inter text-xs text-[#868C99]">{delivery.vehicle_number}</p>
                        </div>
                    </div>

                    {/* Parties Information */}
                    {parties && parties.map((party, index) => (
                        <div key={index} className="rounded-lg border border-[#E2E4EB] bg-white p-5 shadow-sm">
                            <div className="mb-4 flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                    <div className={`flex h-10 w-10 items-center justify-center rounded-full ${
                                        delivery.delivery_type === 'outgoing' 
                                            ? 'bg-gradient-to-br from-green-400 to-green-600' 
                                            : 'bg-gradient-to-br from-orange-400 to-orange-600'
                                    } text-white shadow-md`}>
                                        <span className="font-manrope text-lg font-bold">{index + 1}</span>
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            {delivery.delivery_type === 'outgoing' ? (
                                                <UsersIcon size={16} className="text-[#868C99]" />
                                            ) : (
                                                <Building size={16} className="text-[#868C99]" />
                                            )}
                                            <h3 className="font-inter text-base font-semibold text-[#030303]">
                                                {party.name}
                                            </h3>
                                        </div>
                                        <p className="font-inter text-sm text-[#868C99]">
                                            Contact: {party.contactPerson}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Contact Information */}
                            <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                                <div className="flex items-center gap-2">
                                    <Mail size={14} className="text-[#868C99]" />
                                    <span className="font-inter text-sm text-[#2C323F]">{party.email}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Phone size={14} className="text-[#868C99]" />
                                    <span className="font-inter text-sm text-[#2C323F]">{party.phone}</span>
                                </div>
                                <div className="flex items-start gap-2 md:col-span-2">
                                    <MapPin size={14} className="mt-1 text-[#868C99]" />
                                    <span className="font-inter text-sm text-[#2C323F]">{party.address}</span>
                                </div>
                            </div>

                            {/* Delivery Items */}
                            <div>
                                <p className="mb-2 font-inter text-sm font-semibold text-[#2C323F]">
                                    Items ({party.deliveryItems.length})
                                </p>
                                <div className="space-y-2">
                                    {party.deliveryItems.map((item, itemIndex) => {
                                        const quantityKey = delivery.delivery_type === 'outgoing' ? 'delivered' : 'received';
                                        const quantityValue = item[quantityKey as keyof typeof item] as number;
                                        const percentage = (quantityValue / item.quantity) * 100;
                                        const isComplete = quantityValue === item.quantity;
                                        const isPartial = quantityValue > 0 && quantityValue < item.quantity;

                                        return (
                                            <div key={itemIndex} className="flex items-center justify-between rounded-lg border border-[#E2E4EB] bg-[#EFF1F5]/30 p-3">
                                                <div className="flex-1">
                                                    <p className="font-inter text-sm font-medium text-[#030303]">{item.name}</p>
                                                    <p className="font-inter text-xs text-[#868C99]">SKU: {item.sku}</p>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <div className="text-right">
                                                        <p className="font-inter text-xs text-[#868C99]">
                                                            {delivery.delivery_type === 'outgoing' ? 'Delivered' : 'Received'}
                                                        </p>
                                                        <p className={`font-inter text-sm font-semibold ${
                                                            isComplete ? 'text-green-600' :
                                                            isPartial ? 'text-orange-600' :
                                                            'text-[#868C99]'
                                                        }`}>
                                                            {quantityValue}/{item.quantity}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    ))}

                    {/* Notes */}
                    {delivery.notes && (
                        <div className="rounded-lg border border-[#E2E4EB] bg-[#EFF1F5]/50 p-4">
                            <p className="mb-2 font-inter text-sm font-semibold text-[#030303]">Notes</p>
                            <p className="font-inter text-sm text-[#868C99]">{delivery.notes}</p>
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex justify-end gap-3 pt-4">
                        <button
                            onClick={onClose}
                            className="rounded-lg border border-[#E2E4EB] bg-white px-6 py-2.5 font-inter text-sm font-medium text-[#2C323F] transition-colors hover:bg-[#EFF1F5]"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
