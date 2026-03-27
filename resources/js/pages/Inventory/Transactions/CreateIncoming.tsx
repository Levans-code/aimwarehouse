import { Head, Link, useForm } from '@inertiajs/react';
import { FormEvent } from 'react';
import { TrendingUp } from 'lucide-react';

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

export default function CreateIncoming({ inventory }: Props) {
    const { data, setData, post, processing, errors } = useForm({
        quantity: '',
        unit_cost: '',
        transaction_date: new Date().toISOString().split('T')[0],
        reference_number: '',
        received_by: '',
        verified_by: '',
        dr_number: '',
        invoice_number: '',
        odoo_reference: '',
        remarks: '',
    });

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        post(`/inventory/${inventory.id}/transactions/incoming`);
    };

    return (
        <>
            <Head title={`Record Incoming - ${inventory.sku}`} />
            
            <div className="min-h-screen bg-gray-50 py-8">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-6">
                        <Link href={`/inventory/${inventory.id}/transactions`} className="text-blue-600 hover:text-blue-800 mb-2 inline-block">
                            ← Back to Transactions
                        </Link>
                        <div className="flex items-center gap-3">
                            <div className="bg-green-100 p-3 rounded-lg">
                                <TrendingUp className="h-8 w-8 text-green-600" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">Record Incoming</h1>
                                <p className="text-gray-600 mt-1">INCOMING Sheet - Receipt from Supplier</p>
                            </div>
                        </div>
                    </div>

                    {/* Item Info */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                        <p className="text-sm text-blue-800"><strong>SKU:</strong> {inventory.sku}</p>
                        <p className="text-sm text-blue-800"><strong>Item:</strong> {inventory.name}</p>
                        <p className="text-sm text-blue-800"><strong>Current Stock:</strong> {inventory.quantity}</p>
                    </div>

                    {/* Form - Excel Column Layout */}
                    <div className="bg-white rounded-lg shadow p-6">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Row 1: Quantity & Unit Cost */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Quantity (Column H) <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        value={data.quantity}
                                        onChange={e => setData('quantity', e.target.value)}
                                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition ${
                                            errors.quantity ? 'border-red-300 bg-red-50' : 'border-gray-300'
                                        } ${processing ? 'opacity-50 cursor-not-allowed' : ''}`}
                                        required
                                        min="1"
                                        max="1000000"
                                        disabled={processing}
                                        placeholder="Enter quantity to receive"
                                    />
                                    {errors.quantity && (
                                        <p className="text-red-600 text-xs mt-1 flex items-center gap-1">
                                            <span className="font-semibold">⚠</span> {errors.quantity}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Unit Cost (Column M)
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-2.5 text-gray-500">₱</span>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={data.unit_cost}
                                            onChange={e => setData('unit_cost', e.target.value)}
                                            className={`w-full pl-8 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition ${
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

                            {/* Row 2: Date Received */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Date Received (Column O) <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="date"
                                    value={data.transaction_date}
                                    onChange={e => setData('transaction_date', e.target.value)}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                    required
                                />
                                {errors.transaction_date && <p className="text-red-500 text-xs mt-1">{errors.transaction_date}</p>}
                            </div>

                            {/* Row 3: Reference Numbers */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        AIM PO (Column D)
                                    </label>
                                    <input
                                        type="text"
                                        value={data.reference_number}
                                        onChange={e => setData('reference_number', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                        placeholder="P04500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        ODOO RR (Column J)
                                    </label>
                                    <input
                                        type="text"
                                        value={data.odoo_reference}
                                        onChange={e => setData('odoo_reference', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                        placeholder="AMND/IN/04371"
                                    />
                                </div>
                            </div>

                            {/* Row 4: People */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Received By (Column P)
                                    </label>
                                    <input
                                        type="text"
                                        value={data.received_by}
                                        onChange={e => setData('received_by', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                        placeholder="BRYAN"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Verified By (Column Q)
                                    </label>
                                    <input
                                        type="text"
                                        value={data.verified_by}
                                        onChange={e => setData('verified_by', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                        placeholder="ARMAN/CEDRICK"
                                    />
                                </div>
                            </div>

                            {/* Row 5: Document Numbers */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        DR# (Column R)
                                    </label>
                                    <input
                                        type="text"
                                        value={data.dr_number}
                                        onChange={e => setData('dr_number', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                        placeholder="2047"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Invoice # (Column S)
                                    </label>
                                    <input
                                        type="text"
                                        value={data.invoice_number}
                                        onChange={e => setData('invoice_number', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                        placeholder="AIM-622"
                                    />
                                </div>
                            </div>

                            {/* Row 6: Remarks */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Remarks (Column E - PR #)
                                </label>
                                <textarea
                                    value={data.remarks}
                                    onChange={e => setData('remarks', e.target.value)}
                                    rows={3}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                    placeholder="PR-INV-016902"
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
                                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition flex items-center gap-2 shadow-lg font-semibold"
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
                                            <TrendingUp className="h-5 w-5" />
                                            Record Incoming
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Excel Column Reference */}
                    <div className="mt-6 bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <p className="text-xs text-gray-600 font-semibold mb-2">📊 Excel Column Reference (INCOMING Sheet):</p>
                        <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
                            <div>D: AIM PO | H: Qty | J: ODOO RR | M: Unit Cost</div>
                            <div>O: Date Received | P: Received By | Q: Verified By</div>
                            <div>R: DR# | S: Invoice # | E: PR # (Remarks)</div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
