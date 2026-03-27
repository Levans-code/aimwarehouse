import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import { Plus, Trash2, ArrowLeft, Save } from 'lucide-react';

interface InventoryItem {
    id: number;
    sku: string;
    name: string;
    quantity: number;
    unit_price: number;
}

interface POItem {
    inventory_id: number;
    quantity: number;
    quantity_to_receive: number;
    unit_price: number;
}

interface Client {
    id: string;
    client_name: string;
    client_po_number: string;
    items: POItem[];
}

interface Props {
    inventoryItems: InventoryItem[];
}

// Simple UUID generator for browser compatibility
const generateId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substring(2);
};

export default function CreatePurchaseOrder({ inventoryItems }: Props) {
    const [poNumber, setPoNumber] = useState('');
    const [status, setStatus] = useState('pending');
    const [expectedDeliveryDate, setExpectedDeliveryDate] = useState('');
    const [clients, setClients] = useState<Client[]>([
        {
            id: generateId(),
            client_name: '',
            client_po_number: '',
            items: [],
        },
    ]);
    const [errors, setErrors] = useState<any>({});

    const addClient = () => {
        setClients([
            ...clients,
            {
                id: generateId(),
                client_name: '',
                client_po_number: '',
                items: [],
            },
        ]);
    };

    const removeClient = (clientId: string) => {
        setClients(clients.filter((c) => c.id !== clientId));
    };

    const updateClient = (clientId: string, field: string, value: string) => {
        setClients(
            clients.map((c) =>
                c.id === clientId ? { ...c, [field]: value } : c
            )
        );
    };

    const addItem = (clientId: string) => {
        setClients(
            clients.map((c) =>
                c.id === clientId
                    ? {
                          ...c,
                          items: [
                              ...c.items,
                              {
                                  inventory_id: inventoryItems[0]?.id || 0,
                                  quantity: 1,
                                  quantity_to_receive: 1,
                                  unit_price: inventoryItems[0]?.unit_price || 0,
                              },
                          ],
                      }
                    : c
            )
        );
    };

    const removeItem = (clientId: string, itemIndex: number) => {
        setClients(
            clients.map((c) =>
                c.id === clientId
                    ? { ...c, items: c.items.filter((_, i) => i !== itemIndex) }
                    : c
            )
        );
    };

    const updateItem = (
        clientId: string,
        itemIndex: number,
        field: string,
        value: any
    ) => {
        setClients(
            clients.map((c) =>
                c.id === clientId
                    ? {
                          ...c,
                          items: c.items.map((item, i) => {
                              if (i === itemIndex) {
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
                          }),
                      }
                    : c
            )
        );
    };

    const getInventoryItem = (inventoryId: number) => {
        return inventoryItems.find((item) => item.id === inventoryId);
    };

    const calculateItemTotal = (quantity: number, unitPrice: number) => {
        return quantity * unitPrice;
    };

    const calculateClientTotal = (client: Client) => {
        return client.items.reduce(
            (sum, item) => sum + calculateItemTotal(item.quantity, item.unit_price),
            0
        );
    };

    const calculateGrandTotal = () => {
        return clients.reduce((sum, client) => sum + calculateClientTotal(client), 0);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setErrors({});

        const formData: Record<string, any> = {
            po_number: poNumber,
            status,
            expected_delivery_date: expectedDeliveryDate,
        };

        // Add clients with indexed keys for Laravel
        clients.forEach((client, idx) => {
            formData[`clients[${idx}][client_name]`] = client.client_name;
            formData[`clients[${idx}][client_po_number]`] = client.client_po_number;
            client.items.forEach((item, itemIdx) => {
                formData[`clients[${idx}][items][${itemIdx}][inventory_id]`] = item.inventory_id;
                formData[`clients[${idx}][items][${itemIdx}][quantity]`] = item.quantity;
                formData[`clients[${idx}][items][${itemIdx}][quantity_to_receive]`] = item.quantity_to_receive;
                formData[`clients[${idx}][items][${itemIdx}][unit_price]`] = item.unit_price;
            });
        });

        router.post('/purchase-orders', formData, {
            onError: (errors) => {
                setErrors(errors);
            },
        });
    };

    return (
        <>
            <Head title="Create Purchase Order" />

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
                            Create Purchase Order
                        </h1>
                        <p className="mt-1 text-sm text-gray-600">
                            Create a PO for multiple clients with their respective items
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* PO Header */}
                        <div className="rounded-lg bg-white p-6 shadow">
                            <h2 className="mb-4 text-lg font-semibold text-gray-900">
                                Purchase Order Details
                            </h2>
                            <div className="grid gap-4 md:grid-cols-3">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">
                                        PO Number *
                                    </label>
                                    <input
                                        type="text"
                                        value={poNumber}
                                        onChange={(e) => setPoNumber(e.target.value)}
                                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                                        placeholder="PO-2025-001"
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
                                        Status
                                    </label>
                                    <select
                                        value={status}
                                        onChange={(e) => setStatus(e.target.value)}
                                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                                    >
                                        <option value="pending">Pending</option>
                                        <option value="ordered">Ordered</option>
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
                        </div>

                        {/* Clients */}
                        <div className="space-y-4">
                            {clients.map((client, clientIndex) => {
                                const clientTotal = calculateClientTotal(client);
                                
                                return (
                                    <div
                                        key={client.id}
                                        className="rounded-lg border-2 border-blue-200 bg-white p-6 shadow"
                                    >
                                        {/* Client Header */}
                                        <div className="mb-4 flex items-center justify-between">
                                            <h3 className="text-lg font-semibold text-gray-900">
                                                Client {clientIndex + 1}
                                            </h3>
                                            {clients.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeClient(client.id)}
                                                    className="text-red-600 hover:text-red-800"
                                                >
                                                    <Trash2 className="h-5 w-5" />
                                                </button>
                                            )}
                                        </div>

                                        {/* Client Details */}
                                        <div className="mb-4 grid gap-4 md:grid-cols-2">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700">
                                                    Client Name *
                                                </label>
                                                <input
                                                    type="text"
                                                    value={client.client_name}
                                                    onChange={(e) =>
                                                        updateClient(
                                                            client.id,
                                                            'client_name',
                                                            e.target.value
                                                        )
                                                    }
                                                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                                                    placeholder="ABC Corporation"
                                                    required
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-gray-700">
                                                    Client PO Number
                                                </label>
                                                <input
                                                    type="text"
                                                    value={client.client_po_number}
                                                    onChange={(e) =>
                                                        updateClient(
                                                            client.id,
                                                            'client_po_number',
                                                            e.target.value
                                                        )
                                                    }
                                                    className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                                                    placeholder="CLIENT-PO-001"
                                                />
                                            </div>
                                        </div>

                                        {/* Items Table */}
                                        <div className="mb-4">
                                            <div className="mb-2 flex items-center justify-between">
                                                <label className="block text-sm font-medium text-gray-700">
                                                    Items
                                                </label>
                                                <button
                                                    type="button"
                                                    onClick={() => addItem(client.id)}
                                                    className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-700"
                                                >
                                                    <Plus className="h-4 w-4" />
                                                    Add Item
                                                </button>
                                            </div>

                                            <div className="overflow-x-auto">
                                                <table className="min-w-full divide-y divide-gray-200">
                                                    <thead className="bg-gray-50">
                                                        <tr>
                                                            <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                                                Item
                                                            </th>
                                                            <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                                                Quantity
                                                            </th>
                                                            <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                                                On Hand
                                                            </th>
                                                            <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                                                To Receive
                                                            </th>
                                                            <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                                                Unit Price
                                                            </th>
                                                            <th className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                                                                Total
                                                            </th>
                                                            <th className="px-3 py-2"></th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-gray-200 bg-white">
                                                        {client.items.length === 0 ? (
                                                            <tr>
                                                                <td
                                                                    colSpan={7}
                                                                    className="px-3 py-4 text-center text-sm text-gray-500"
                                                                >
                                                                    No items added. Click "Add Item" to
                                                                    start.
                                                                </td>
                                                            </tr>
                                                        ) : (
                                                            client.items.map((item, itemIndex) => {
                                                                const inventory = getInventoryItem(
                                                                    item.inventory_id
                                                                );
                                                                return (
                                                                    <tr key={itemIndex}>
                                                                        <td className="whitespace-nowrap px-3 py-2">
                                                                            <select
                                                                                value={item.inventory_id}
                                                                                onChange={(e) =>
                                                                                    updateItem(
                                                                                        client.id,
                                                                                        itemIndex,
                                                                                        'inventory_id',
                                                                                        e.target.value
                                                                                    )
                                                                                }
                                                                                className="block w-full rounded-md border border-gray-300 px-2 py-1 text-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                                                                                required
                                                                            >
                                                                                {inventoryItems.map(
                                                                                    (inv) => (
                                                                                        <option
                                                                                            key={inv.id}
                                                                                            value={inv.id}
                                                                                        >
                                                                                            {inv.sku} -{' '}
                                                                                            {inv.name}
                                                                                        </option>
                                                                                    )
                                                                                )}
                                                                            </select>
                                                                        </td>
                                                                        <td className="whitespace-nowrap px-3 py-2">
                                                                            <input
                                                                                type="number"
                                                                                value={item.quantity}
                                                                                onChange={(e) =>
                                                                                    updateItem(
                                                                                        client.id,
                                                                                        itemIndex,
                                                                                        'quantity',
                                                                                        parseInt(
                                                                                            e.target.value
                                                                                        ) || 0
                                                                                    )
                                                                                }
                                                                                className="block w-20 rounded-md border border-gray-300 px-2 py-1 text-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                                                                                min="1"
                                                                                required
                                                                            />
                                                                        </td>
                                                                        <td className="whitespace-nowrap px-3 py-2 text-sm text-gray-600">
                                                                            {inventory?.quantity || 0}
                                                                        </td>
                                                                        <td className="whitespace-nowrap px-3 py-2">
                                                                            <input
                                                                                type="number"
                                                                                value={
                                                                                    item.quantity_to_receive
                                                                                }
                                                                                onChange={(e) =>
                                                                                    updateItem(
                                                                                        client.id,
                                                                                        itemIndex,
                                                                                        'quantity_to_receive',
                                                                                        parseInt(
                                                                                            e.target.value
                                                                                        ) || 0
                                                                                    )
                                                                                }
                                                                                className="block w-20 rounded-md border border-gray-300 px-2 py-1 text-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                                                                                min="1"
                                                                                required
                                                                            />
                                                                        </td>
                                                                        <td className="whitespace-nowrap px-3 py-2">
                                                                            <input
                                                                                type="number"
                                                                                value={item.unit_price}
                                                                                onChange={(e) =>
                                                                                    updateItem(
                                                                                        client.id,
                                                                                        itemIndex,
                                                                                        'unit_price',
                                                                                        parseFloat(
                                                                                            e.target.value
                                                                                        ) || 0
                                                                                    )
                                                                                }
                                                                                className="block w-24 rounded-md border border-gray-300 px-2 py-1 text-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                                                                                step="0.01"
                                                                                min="0"
                                                                                required
                                                                            />
                                                                        </td>
                                                                        <td className="whitespace-nowrap px-3 py-2 text-sm font-medium text-gray-900">
                                                                            ₱
                                                                            {calculateItemTotal(
                                                                                item.quantity,
                                                                                item.unit_price
                                                                            ).toFixed(2)}
                                                                        </td>
                                                                        <td className="whitespace-nowrap px-3 py-2">
                                                                            <button
                                                                                type="button"
                                                                                onClick={() =>
                                                                                    removeItem(
                                                                                        client.id,
                                                                                        itemIndex
                                                                                    )
                                                                                }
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
                                        </div>

                                        {/* Client Total */}
                                        <div className="flex justify-end">
                                            <div className="rounded-lg bg-blue-50 px-4 py-2">
                                                <p className="text-sm text-gray-600">
                                                    Client Total:{' '}
                                                    <span className="font-bold text-blue-900">
                                                        ₱{clientTotal.toFixed(2)}
                                                    </span>
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}

                            {/* Add Client Button */}
                            <button
                                type="button"
                                onClick={addClient}
                                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-blue-300 bg-blue-50 px-4 py-3 text-blue-600 hover:border-blue-400 hover:bg-blue-100"
                            >
                                <Plus className="h-5 w-5" />
                                Add Another Client
                            </button>
                        </div>

                        {/* Grand Total */}
                        <div className="rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white shadow-lg">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm opacity-90">Purchase Order Total</p>
                                    <p className="text-4xl font-bold">
                                        ₱{calculateGrandTotal().toFixed(2)}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm opacity-90">Total Clients</p>
                                    <p className="text-2xl font-bold">{clients.length}</p>
                                </div>
                            </div>
                        </div>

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
                                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2 font-semibold text-white hover:bg-blue-700"
                            >
                                <Save className="h-4 w-4" />
                                Create Purchase Order
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}
