import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { Plus, Trash2, ArrowLeft, Save } from 'lucide-react';

interface InventoryItem {
    id: number;
    sku: string;
    name: string;
    quantity: number;
    allocated_quantity: number;
    incoming_quantity: number;
    available_quantity: number;
    unit_price: number;
}

interface POItem {
    inventory_id: number;
    quantity: number;
    unit_price: number;
    uom: string;
    remarks: string;
}

interface Props {
    inventoryItems: InventoryItem[];
}

export default function CreateSupplierPurchaseOrder({ inventoryItems }: Props) {
    const [poNumber, setPoNumber] = useState('');
    const [supplierName, setSupplierName] = useState('');
    const [status, setStatus] = useState('pending');
    const [expectedDeliveryDate, setExpectedDeliveryDate] = useState('');
    const [remarks, setRemarks] = useState('');
    const [items, setItems] = useState<POItem[]>([]);
    const [errors, setErrors] = useState<any>({});

    const addItem = () => {
        setItems([
            ...items,
            {
                inventory_id: inventoryItems[0]?.id || 0,
                quantity: 1,
                unit_price: inventoryItems[0]?.unit_price || 0,
                uom: '',
                remarks: '',
            },
        ]);
    };

    const removeItem = (index: number) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const updateItem = (index: number, field: string, value: any) => {
        setItems(
            items.map((item, i) => {
                if (i === index) {
                    const updatedItem = { ...item, [field]: value };
                    // Auto-update unit price when inventory changes
                    if (field === 'inventory_id') {
                        const inventory = inventoryItems.find(
                            (inv) => inv.id === parseInt(value)
                        );
                        updatedItem.unit_price = inventory?.unit_price || 0;
                    }
                    return updatedItem;
                }
                return item;
            })
        );
    };

    const getInventoryItem = (inventoryId: number) => {
        return inventoryItems.find((item) => item.id === inventoryId);
    };

    const calculateItemTotal = (quantity: number, unitPrice: number) => {
        return quantity * unitPrice;
    };

    const calculateGrandTotal = () => {
        return items.reduce(
            (sum, item) => sum + calculateItemTotal(item.quantity, item.unit_price),
            0
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setErrors({});

        const formData: Record<string, any> = {
            po_number: poNumber,
            supplier_name: supplierName,
            status,
            expected_delivery_date: expectedDeliveryDate,
            remarks,
        };

        // Add items with indexed keys for Laravel
        items.forEach((item, idx) => {
            formData[`items[${idx}][inventory_id]`] = item.inventory_id;
            formData[`items[${idx}][quantity]`] = item.quantity;
            formData[`items[${idx}][unit_price]`] = item.unit_price;
            formData[`items[${idx}][uom]`] = item.uom;
            formData[`items[${idx}][remarks]`] = item.remarks;
        });

        router.post('/supplier-purchase-orders', formData, {
            onError: (errors) => {
                setErrors(errors);
            },
        });
    };

    return (
        <>
            <Head title="Create Supplier Purchase Order" />

            <div className="min-h-screen bg-gray-50 py-8">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-6">
                        <Link
                            href="/purchase-orders"
                            className="mb-4 inline-flex items-center gap-2 text-blue-600 hover:text-blue-800"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Back to Purchase Orders
                        </Link>

                        <h1 className="text-3xl font-bold text-gray-900">
                            Create Supplier Purchase Order
                        </h1>
                        <p className="mt-1 text-sm text-gray-600">
                            Create a PO for ordering inventory from suppliers
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* PO Header */}
                        <div className="rounded-lg bg-white p-6 shadow">
                            <h2 className="mb-4 text-lg font-semibold text-gray-900">
                                Purchase Order Details
                            </h2>
                            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">
                                        PO Number *
                                    </label>
                                    <input
                                        type="text"
                                        value={poNumber}
                                        onChange={(e) => setPoNumber(e.target.value)}
                                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                                        placeholder="SPO-2025-001"
                                        required
                                    />
                                    {errors.po_number && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {errors.po_number}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">
                                        Supplier Name *
                                    </label>
                                    <input
                                        type="text"
                                        value={supplierName}
                                        onChange={(e) => setSupplierName(e.target.value)}
                                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                                        placeholder="Acme Supply Co."
                                        required
                                    />
                                    {errors.supplier_name && (
                                        <p className="mt-1 text-sm text-red-600">
                                            {errors.supplier_name}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">
                                        Status
                                    </label>
                                    <select
                                        value={status}
                                        onChange={(e) => setStatus(e.target.value)}
                                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                                    >
                                        <option value="pending">Pending</option>
                                        <option value="ordered">Ordered</option>
                                        <option value="partial">Partial</option>
                                        <option value="received">Received</option>
                                        <option value="cancelled">Cancelled</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">
                                        Expected Delivery Date *
                                    </label>
                                    <input
                                        type="date"
                                        value={expectedDeliveryDate}
                                        onChange={(e) =>
                                            setExpectedDeliveryDate(e.target.value)
                                        }
                                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="mt-4">
                                <label className="block text-sm font-medium text-gray-700">
                                    Remarks
                                </label>
                                <textarea
                                    value={remarks}
                                    onChange={(e) => setRemarks(e.target.value)}
                                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                                    rows={3}
                                    placeholder="Additional notes..."
                                />
                            </div>
                        </div>

                        {/* Items Section */}
                        <div className="rounded-lg bg-white p-6 shadow">
                            <div className="mb-4 flex items-center justify-between">
                                <h2 className="text-lg font-semibold text-gray-900">
                                    Items to Order
                                </h2>
                                <button
                                    type="button"
                                    onClick={addItem}
                                    className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700"
                                >
                                    <Plus className="h-4 w-4" />
                                    Add Item
                                </button>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                                Item
                                            </th>
                                            <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                                On Hand
                                            </th>
                                            <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                                Allocated
                                            </th>
                                            <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                                Available
                                            </th>
                                            <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                                Quantity *
                                            </th>
                                            <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                                UOM
                                            </th>
                                            <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                                Unit Price *
                                            </th>
                                            <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                                Total
                                            </th>
                                            <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                                Remarks
                                            </th>
                                            <th className="px-3 py-3"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 bg-white">
                                        {items.length === 0 ? (
                                            <tr>
                                                <td
                                                    colSpan={10}
                                                    className="px-3 py-8 text-center text-sm text-gray-500"
                                                >
                                                    No items added. Click "Add Item" to start.
                                                </td>
                                            </tr>
                                        ) : (
                                            items.map((item, index) => {
                                                const inventory = getInventoryItem(
                                                    item.inventory_id
                                                );
                                                return (
                                                    <tr key={index}>
                                                        <td className="whitespace-nowrap px-3 py-3">
                                                            <select
                                                                value={item.inventory_id}
                                                                onChange={(e) =>
                                                                    updateItem(
                                                                        index,
                                                                        'inventory_id',
                                                                        e.target.value
                                                                    )
                                                                }
                                                                className="block w-full min-w-[200px] rounded-md border border-gray-300 px-2 py-1 text-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                                                                required
                                                            >
                                                                {inventoryItems.map((inv) => (
                                                                    <option
                                                                        key={inv.id}
                                                                        value={inv.id}
                                                                    >
                                                                        {inv.sku} - {inv.name}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        </td>
                                                        <td className="whitespace-nowrap px-3 py-3 text-sm text-gray-600">
                                                            {inventory?.quantity || 0}
                                                        </td>
                                                        <td className="whitespace-nowrap px-3 py-3 text-sm text-orange-600">
                                                            {inventory?.allocated_quantity || 0}
                                                        </td>
                                                        <td className="whitespace-nowrap px-3 py-3 text-sm">
                                                            <span
                                                                className={
                                                                    (inventory?.available_quantity ||
                                                                        0) > 0
                                                                        ? 'text-green-600'
                                                                        : 'text-red-600'
                                                                }
                                                            >
                                                                {inventory?.available_quantity || 0}
                                                            </span>
                                                        </td>
                                                        <td className="whitespace-nowrap px-3 py-3">
                                                            <input
                                                                type="number"
                                                                value={item.quantity}
                                                                onChange={(e) =>
                                                                    updateItem(
                                                                        index,
                                                                        'quantity',
                                                                        parseInt(e.target.value) || 0
                                                                    )
                                                                }
                                                                className="block w-20 rounded-md border border-gray-300 px-2 py-1 text-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                                                                min="1"
                                                                required
                                                            />
                                                        </td>
                                                        <td className="whitespace-nowrap px-3 py-3">
                                                            <input
                                                                type="text"
                                                                value={item.uom}
                                                                onChange={(e) =>
                                                                    updateItem(
                                                                        index,
                                                                        'uom',
                                                                        e.target.value
                                                                    )
                                                                }
                                                                className="block w-20 rounded-md border border-gray-300 px-2 py-1 text-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                                                                placeholder="pcs"
                                                            />
                                                        </td>
                                                        <td className="whitespace-nowrap px-3 py-3">
                                                            <input
                                                                type="number"
                                                                value={item.unit_price}
                                                                onChange={(e) =>
                                                                    updateItem(
                                                                        index,
                                                                        'unit_price',
                                                                        parseFloat(e.target.value) || 0
                                                                    )
                                                                }
                                                                className="block w-28 rounded-md border border-gray-300 px-2 py-1 text-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                                                                step="0.01"
                                                                min="0"
                                                                required
                                                            />
                                                        </td>
                                                        <td className="whitespace-nowrap px-3 py-3 text-sm font-medium text-gray-900">
                                                            ₱
                                                            {calculateItemTotal(
                                                                item.quantity,
                                                                item.unit_price
                                                            ).toFixed(2)}
                                                        </td>
                                                        <td className="whitespace-nowrap px-3 py-3">
                                                            <input
                                                                type="text"
                                                                value={item.remarks}
                                                                onChange={(e) =>
                                                                    updateItem(
                                                                        index,
                                                                        'remarks',
                                                                        e.target.value
                                                                    )
                                                                }
                                                                className="block w-32 rounded-md border border-gray-300 px-2 py-1 text-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                                                                placeholder="Notes..."
                                                            />
                                                        </td>
                                                        <td className="whitespace-nowrap px-3 py-3">
                                                            <button
                                                                type="button"
                                                                onClick={() => removeItem(index)}
                                                                className="text-red-600 hover:text-red-800"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {errors.items && (
                                <p className="mt-2 text-sm text-red-600">{errors.items}</p>
                            )}
                        </div>

                        {/* Grand Total */}
                        {items.length > 0 && (
                            <div className="rounded-lg bg-gradient-to-r from-green-600 to-green-700 p-6 text-white shadow-lg">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm opacity-90">
                                            Purchase Order Total
                                        </p>
                                        <p className="text-4xl font-bold">
                                            ₱{calculateGrandTotal().toFixed(2)}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm opacity-90">Total Items</p>
                                        <p className="text-2xl font-bold">{items.length}</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Actions */}
                        <div className="flex justify-end gap-3">
                            <Link
                                href="/purchase-orders"
                                className="rounded-lg border border-gray-300 px-6 py-2 font-medium text-gray-700 hover:bg-gray-50"
                            >
                                Cancel
                            </Link>
                            <button
                                type="submit"
                                disabled={items.length === 0}
                                className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-6 py-2 font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <Save className="h-4 w-4" />
                                Create Supplier PO
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}
