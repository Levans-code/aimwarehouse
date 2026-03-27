import { Head, Link, useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { Shield } from 'lucide-react';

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

export default function CreateWarranty({ inventory }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        quantity: '',
        unit_cost: '',
        transaction_date: new Date().toISOString().split('T')[0],
        customer: '',
        location: '',
        batch_number: '',
        expiration_date: '',
        remarks: '',
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post(`/inventory/${inventory.id}/transactions/warranty`);
    };

    return (
        <>
            <Head title={`Record Warranty - ${inventory.sku}`} />
            
            <div className="min-h-screen bg-gray-50 py-8">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-6">
                        <Link href={`/inventory/${inventory.id}/transactions`} className="text-blue-600 hover:text-blue-800 mb-2 inline-block">
                            ← Back to Transactions
                        </Link>
                        <div className="flex items-center gap-3">
                            <div className="bg-purple-100 p-3 rounded-lg">
                                <Shield className="h-8 w-8 text-purple-600" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">Record Warranty Part</h1>
                                <p className="text-gray-600 mt-1">WARRANTY PARTS Sheet - Warranty Replacement</p>
                            </div>
                        </div>
                    </div>

                    {/* Item Info */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                        <p className="text-sm text-blue-800"><strong>SKU:</strong> {inventory.sku}</p>
                        <p className="text-sm text-blue-800"><strong>Item:</strong> {inventory.name}</p>
                        <p className="text-sm text-blue-800"><strong>Current Stock:</strong> {inventory.quantity}</p>
                    </div>

                    {/* Info Box */}
                    <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-6">
                        <p className="text-sm text-purple-800 font-semibold">🛡️ Warranty Parts Tracking</p>
                        <p className="text-xs text-purple-700 mt-1">Record items returned from supplier as warranty replacements. These parts add back to inventory.</p>
                    </div>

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
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                        required
                                        min="1"
                                    />
                                    {errors.quantity && <p className="text-red-500 text-xs mt-1">{errors.quantity}</p>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Unit Cost (Column J)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={data.unit_cost}
                                        onChange={e => setData('unit_cost', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                        placeholder="Optional"
                                    />
                                    {errors.unit_cost && <p className="text-red-500 text-xs mt-1">{errors.unit_cost}</p>}
                                </div>
                            </div>

                            {/* Row 2: Date Received */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Date Received (Column K) <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="date"
                                    value={data.transaction_date}
                                    onChange={e => setData('transaction_date', e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                    required
                                />
                                {errors.transaction_date && <p className="text-red-500 text-xs mt-1">{errors.transaction_date}</p>}
                            </div>

                            {/* Row 3: Customer & Location */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Customer (Column L)
                                    </label>
                                    <input
                                        type="text"
                                        value={data.customer}
                                        onChange={e => setData('customer', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                        placeholder="Original customer name"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">Customer who received original defective item</p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Location (Column M)
                                    </label>
                                    <input
                                        type="text"
                                        value={data.location}
                                        onChange={e => setData('location', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                        placeholder="Site or warehouse location"
                                    />
                                </div>
                            </div>

                            {/* Row 4: Batch & Expiration */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Batch # (Column N)
                                    </label>
                                    <input
                                        type="text"
                                        value={data.batch_number}
                                        onChange={e => setData('batch_number', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                        placeholder="LOT-2024-001"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">Manufacturing batch number</p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Expiration Date (Column O)
                                    </label>
                                    <input
                                        type="date"
                                        value={data.expiration_date}
                                        onChange={e => setData('expiration_date', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                    />
                                    {errors.expiration_date && <p className="text-red-500 text-xs mt-1">{errors.expiration_date}</p>}
                                    <p className="text-xs text-gray-500 mt-1">If applicable</p>
                                </div>
                            </div>

                            {/* Row 5: Remarks */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Remarks
                                </label>
                                <textarea
                                    value={data.remarks}
                                    onChange={e => setData('remarks', e.target.value)}
                                    rows={3}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                    placeholder="Warranty details, RMA number, or reason for replacement"
                                />
                            </div>

                            {/* Submit */}
                            <div className="flex items-center justify-end gap-4 pt-4 border-t">
                                <Link
                                    href={`/inventory/${inventory.id}/transactions`}
                                    className="px-4 py-2 text-gray-700 hover:text-gray-900"
                                >
                                    Cancel
                                </Link>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition flex items-center gap-2 shadow-lg font-semibold"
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
                                            <Shield className="h-5 w-5" />
                                            Record Warranty
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Excel Column Reference */}
                    <div className="mt-6 bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <p className="text-xs text-gray-600 font-semibold mb-2">📊 Excel Column Reference (WARRANTY PARTS Sheet):</p>
                        <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                            <div>G: Qty | J: Unit Cost | K: Date Received</div>
                            <div>L: Customer | M: Location | N: Batch# | O: Expiration</div>
                        </div>
                        <p className="text-xs text-gray-500 mt-3">💡 Warranty parts increase inventory balance (Column O in MASTER FILE)</p>
                    </div>
                </div>
            </div>
        </>
    );
}
