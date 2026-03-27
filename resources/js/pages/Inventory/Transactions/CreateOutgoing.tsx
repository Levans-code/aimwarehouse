import { Head, Link, useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { TrendingDown } from 'lucide-react';

interface Inventory {
    id: number;
    sku: string;
    name: string;
    category: string;
    quantity: number;
}

interface Props {
    inventory: Inventory;
}

export default function CreateOutgoing({ inventory }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        quantity: '',
        unit_cost: '',
        transaction_date: new Date().toISOString().split('T')[0],
        customer: '',
        location: '',
        serial_number: '',
        po_number: '',
        dr_number: '',
        odoo_reference: '',
        requested_by: '',
        remarks: '',
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post(`/inventory/${inventory.id}/transactions/outgoing`);
    };

    return (
        <>
            <Head title={`Record Outgoing - ${inventory.sku}`} />
            
            <div className="min-h-screen bg-gray-50 py-8">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-6">
                        <Link href={`/inventory/${inventory.id}/transactions`} className="text-blue-600 hover:text-blue-800 mb-2 inline-block">
                            ← Back to Transactions
                        </Link>
                        <div className="flex items-center gap-3">
                            <div className="bg-red-100 p-3 rounded-lg">
                                <TrendingDown className="h-8 w-8 text-red-600" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">Record Outgoing</h1>
                                <p className="text-gray-600 mt-1">OUTGOING Sheet - Shipment to Customer</p>
                            </div>
                        </div>
                    </div>

                    {/* Item Info */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                        <p className="text-sm text-blue-800"><strong>SKU:</strong> {inventory.sku}</p>
                        <p className="text-sm text-blue-800"><strong>Item:</strong> {inventory.name}</p>
                        <p className="text-sm text-blue-800"><strong>Current Stock:</strong> {inventory.quantity}</p>
                    </div>

                    {/* Low Stock Warning */}
                    {inventory.quantity < 5 && (
                        <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-4 mb-6">
                            <p className="text-sm text-yellow-800 font-semibold">⚠️ Low Stock Warning</p>
                            <p className="text-xs text-yellow-700">Current stock is below 5 units. Verify availability before shipping.</p>
                        </div>
                    )}

                    {/* Form - Excel Column Layout */}
                    <div className="bg-white rounded-lg shadow p-6">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Row 1: Quantity & Unit Cost */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Quantity (Column G) <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        value={data.quantity}
                                        onChange={e => setData('quantity', e.target.value)}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition ${
                                            errors.quantity ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                        } ${processing ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        required
                                        min="1"
                                        max={inventory.quantity}
                                        disabled={processing}
                                        placeholder="Enter quantity to ship"
                                    />
                                    {data.quantity && parseInt(data.quantity) > inventory.quantity && (
                                        <p className="text-orange-600 text-xs mt-1 flex items-center gap-1">
                                            <span className="font-semibold">⚠</span> Exceeds available stock ({inventory.quantity} units)
                                        </p>
                                    )}
                                    {errors.quantity && (
                                        <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
                                            <span className="font-semibold">⚠</span> {errors.quantity}
                                        </p>
                                    )}
                                    <p className="text-gray-500 text-xs mt-1">Available stock: {inventory.quantity} units</p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Unit Cost (Column L)
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-2.5 text-gray-500">₱</span>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={data.unit_cost}
                                            onChange={e => setData('unit_cost', e.target.value)}
                                            className={`w-full pl-8 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent transition ${
                                                errors.unit_cost ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                            } ${processing ? 'opacity-50 cursor-not-allowed' : ''}`}
                                            placeholder="0.00"
                                            min="0"
                                            max="9999999.99"
                                            disabled={processing}
                                        />
                                    </div>
                                    {errors.unit_cost && (
                                        <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
                                            <span className="font-semibold">⚠</span> {errors.unit_cost}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Row 2: Customer & Location */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Customer (Column N) <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={data.customer}
                                        onChange={e => setData('customer', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                                        placeholder="Acuatico"
                                        required
                                    />
                                    {errors.customer && <p className="text-red-500 text-xs mt-1">{errors.customer}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Location (Column O)
                                    </label>
                                    <input
                                        type="text"
                                        value={data.location}
                                        onChange={e => setData('location', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                                        placeholder="Batangas"
                                    />
                                </div>
                            </div>

                            {/* Row 3: Date & Serial */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Date (Column P) <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="date"
                                        value={data.transaction_date}
                                        onChange={e => setData('transaction_date', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                                        required
                                    />
                                    {errors.transaction_date && <p className="text-red-500 text-xs mt-1">{errors.transaction_date}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Serial # (Column Q)
                                    </label>
                                    <input
                                        type="text"
                                        value={data.serial_number}
                                        onChange={e => setData('serial_number', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                                        placeholder="TDA-001"
                                    />
                                </div>
                            </div>

                            {/* Row 4: Reference Numbers */}
                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        PO# (Column I)
                                    </label>
                                    <input
                                        type="text"
                                        value={data.po_number}
                                        onChange={e => setData('po_number', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                                        placeholder="AV-0522"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        DR# (Column R)
                                    </label>
                                    <input
                                        type="text"
                                        value={data.dr_number}
                                        onChange={e => setData('dr_number', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                                        placeholder="1078"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        ODOO# (Column J)
                                    </label>
                                    <input
                                        type="text"
                                        value={data.odoo_reference}
                                        onChange={e => setData('odoo_reference', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                                        placeholder="AMND/OUT/03711"
                                    />
                                </div>
                            </div>

                            {/* Row 5: Requested By */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Requested By (Column S)
                                </label>
                                <input
                                    type="text"
                                    value={data.requested_by}
                                    onChange={e => setData('requested_by', e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                                    placeholder="DARYLL"
                                />
                            </div>

                            {/* Row 6: Remarks */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Remarks
                                </label>
                                <textarea
                                    value={data.remarks}
                                    onChange={e => setData('remarks', e.target.value)}
                                    rows={3}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                                    placeholder="Additional notes or special instructions"
                                />
                            </div>

                            {/* Submit */}
                            <div className="flex items-center justify-end gap-4 pt-4 border-t">
                                <Link
                                    href={`/inventory/${inventory.id}/transactions`}
                                    className="px-6 py-2 text-gray-700 hover:text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                                >
                                    Cancel
                                </Link>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition flex items-center gap-2 shadow-lg font-semibold"
                                >
                                    {processing ? (
                                        <>
                                            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Recording...
                                        </>
                                    ) : (
                                        <>
                                            <TrendingDown className="h-5 w-5" />
                                            Record Outgoing
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Excel Column Reference */}
                    <div className="mt-6 bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <p className="text-xs text-gray-600 font-semibold mb-2">📊 Excel Column Reference (OUTGOING Sheet):</p>
                        <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                            <div>G: Qty | I: PO# | J: ODOO# | L: Unit Cost</div>
                            <div>N: Customer | O: Location | P: Date | Q: Serial#</div>
                            <div>R: DR# | S: Requested By</div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
