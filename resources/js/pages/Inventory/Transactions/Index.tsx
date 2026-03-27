import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import { Package, TrendingUp, TrendingDown, RotateCcw, Shield, ArrowLeft, Calendar, User, FileText, AlertCircle, CheckCircle, XCircle } from 'lucide-react';

interface Transaction {
    id: number;
    type: 'incoming' | 'outgoing' | 'returned' | 'warranty';
    quantity: number;
    unit_cost?: number;
    transaction_date: string;
    customer?: string;
    vendor?: string;
    reference_number?: string;
    dr_number?: string;
    serial_number?: string;
    returned_date?: string;
    ageing_days?: number;
    purpose?: string;
    remarks?: string;
    created_at: string;
}

interface Inventory {
    id: number;
    sku: string;
    name: string;
    category: string;
    unit: string;
    unit_price: number;
    location?: {
        name: string;
    };
}

interface Summary {
    sku: string;
    name: string;
    beginning_balance: number;
    incoming: number;
    outgoing: number;
    returned: number;
    warranty: number;
    ending_balance: number;
    supply_status: string;
    total_value: number;
}

interface Props {
    inventory: Inventory;
    transactions: {
        data: Transaction[];
        links: any[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
    summary: Summary;
}

export default function TransactionIndex({ inventory, transactions, summary }: Props) {
    const [typeFilter, setTypeFilter] = useState<string>('all');

    const getTransactionIcon = (type: string) => {
        switch (type) {
            case 'incoming': return <TrendingUp className="h-5 w-5" />;
            case 'outgoing': return <TrendingDown className="h-5 w-5" />;
            case 'returned': return <RotateCcw className="h-5 w-5" />;
            case 'warranty': return <Shield className="h-5 w-5" />;
            default: return <Package className="h-5 w-5" />;
        }
    };

    const getTransactionColor = (type: string) => {
        switch (type) {
            case 'incoming': return 'bg-green-100 text-green-800 border-green-200';
            case 'outgoing': return 'bg-red-100 text-red-800 border-red-200';
            case 'returned': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'warranty': return 'bg-purple-100 text-purple-800 border-purple-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const getSupplyStatusColor = (status: string) => {
        switch (status) {
            case 'IN STOCK': return 'bg-green-100 text-green-800';
            case 'LOW STOCK': return 'bg-yellow-100 text-yellow-800';
            case 'OUT OF STOCK': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getSupplyStatusIcon = (status: string) => {
        switch (status) {
            case 'IN STOCK': return <CheckCircle className="h-4 w-4" />;
            case 'LOW STOCK': return <AlertCircle className="h-4 w-4" />;
            case 'OUT OF STOCK': return <XCircle className="h-4 w-4" />;
            default: return null;
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-PH', {
            style: 'currency',
            currency: 'PHP'
        }).format(amount);
    };

    const filteredTransactions = typeFilter === 'all' 
        ? transactions.data 
        : transactions.data.filter(t => t.type === typeFilter);

    return (
        <>
            <Head title={`Transactions - ${inventory.sku}`} />
            
            <div className="min-h-screen bg-gray-50 py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-6">
                        <Link href="/inventory" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-4">
                            <ArrowLeft className="h-4 w-4" />
                            Back to Inventory
                        </Link>
                        
                        <div className="bg-white rounded-lg shadow p-6 mb-6">
                            <div className="flex items-start justify-between">
                                <div>
                                    <h1 className="text-3xl font-bold text-gray-900">{inventory.name}</h1>
                                    <p className="text-lg text-gray-600 mt-1">SKU: {inventory.sku}</p>
                                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                                        <span>Category: {inventory.category}</span>
                                        {inventory.location && (
                                            <span>Location: {inventory.location.name}</span>
                                        )}
                                        <span>Unit: {inventory.unit}</span>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-semibold ${getSupplyStatusColor(summary.supply_status)}`}>
                                        {getSupplyStatusIcon(summary.supply_status)}
                                        {summary.supply_status}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Excel-Style Summary (Replicating MASTER FILE) */}
                    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-lg shadow-lg p-6 mb-6">
                        <div className="flex items-center gap-2 mb-4">
                            <Package className="h-6 w-6 text-blue-600" />
                            <h2 className="text-xl font-bold text-gray-900">Inventory Balance (Excel MASTER FILE Logic)</h2>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
                            <div className="bg-white rounded-lg p-4 shadow">
                                <p className="text-xs text-gray-500 mb-1">Column J</p>
                                <p className="text-lg font-bold text-gray-900">{summary.beginning_balance}</p>
                                <p className="text-xs text-gray-600">Beginning</p>
                            </div>
                            
                            <div className="bg-green-50 border border-green-200 rounded-lg p-4 shadow">
                                <p className="text-xs text-gray-500 mb-1">Column M</p>
                                <p className="text-lg font-bold text-green-700">+{summary.incoming}</p>
                                <p className="text-xs text-gray-600">Incoming</p>
                            </div>
                            
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 shadow">
                                <p className="text-xs text-gray-500 mb-1">Column N</p>
                                <p className="text-lg font-bold text-blue-700">+{summary.returned}</p>
                                <p className="text-xs text-gray-600">Returned</p>
                            </div>
                            
                            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 shadow">
                                <p className="text-xs text-gray-500 mb-1">Column O</p>
                                <p className="text-lg font-bold text-purple-700">+{summary.warranty}</p>
                                <p className="text-xs text-gray-600">Warranty</p>
                            </div>
                            
                            <div className="bg-red-50 border border-red-200 rounded-lg p-4 shadow">
                                <p className="text-xs text-gray-500 mb-1">Column L</p>
                                <p className="text-lg font-bold text-red-700">-{summary.outgoing}</p>
                                <p className="text-xs text-gray-600">Outgoing</p>
                            </div>
                            
                            <div className="bg-indigo-100 border-2 border-indigo-300 rounded-lg p-4 shadow-md">
                                <p className="text-xs text-gray-500 mb-1">Column P</p>
                                <p className="text-2xl font-bold text-indigo-900">{summary.ending_balance}</p>
                                <p className="text-xs text-gray-600">Ending Balance</p>
                            </div>
                            
                            <div className="bg-white rounded-lg p-4 shadow">
                                <p className="text-xs text-gray-500 mb-1">Column Q</p>
                                <p className="text-xs font-bold text-gray-700">{summary.supply_status}</p>
                                <p className="text-xs text-gray-600">Status</p>
                            </div>
                            
                            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 shadow">
                                <p className="text-xs text-gray-500 mb-1">Column S</p>
                                <p className="text-sm font-bold text-gray-900">{formatCurrency(summary.total_value)}</p>
                                <p className="text-xs text-gray-600">Total Value</p>
                            </div>
                        </div>
                        
                        <div className="mt-4 text-xs text-gray-600 bg-white rounded p-3">
                            <p className="font-semibold mb-1">📊 Excel Formula Replication:</p>
                            <p className="font-mono">Ending Balance (P) = Beginning (J) + Incoming (M) + Returned (N) + Warranty (O) - Outgoing (L)</p>
                        </div>
                    </div>

                    {/* Action Buttons (4 Transaction Types) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                        <Link
                            href={`/inventory/${inventory.id}/transactions/incoming/create`}
                            className="flex items-center gap-3 bg-green-600 hover:bg-green-700 text-white rounded-lg p-4 shadow-lg transition"
                        >
                            <TrendingUp className="h-6 w-6" />
                            <div>
                                <p className="font-semibold">Record Incoming</p>
                                <p className="text-xs opacity-90">Receipt from Supplier</p>
                            </div>
                        </Link>
                        
                        <Link
                            href={`/inventory/${inventory.id}/transactions/outgoing/create`}
                            className="flex items-center gap-3 bg-red-600 hover:bg-red-700 text-white rounded-lg p-4 shadow-lg transition"
                        >
                            <TrendingDown className="h-6 w-6" />
                            <div>
                                <p className="font-semibold">Record Outgoing</p>
                                <p className="text-xs opacity-90">Ship to Customer</p>
                            </div>
                        </Link>
                        
                        <Link
                            href={`/inventory/${inventory.id}/transactions/returned/create`}
                            className="flex items-center gap-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg p-4 shadow-lg transition"
                        >
                            <RotateCcw className="h-6 w-6" />
                            <div>
                                <p className="font-semibold">Record Return</p>
                                <p className="text-xs opacity-90">Return from Field</p>
                            </div>
                        </Link>
                        
                        <Link
                            href={`/inventory/${inventory.id}/transactions/warranty/create`}
                            className="flex items-center gap-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg p-4 shadow-lg transition"
                        >
                            <Shield className="h-6 w-6" />
                            <div>
                                <p className="font-semibold">Record Warranty</p>
                                <p className="text-xs opacity-90">Warranty Replacement</p>
                            </div>
                        </Link>
                    </div>

                    {/* Filter Tabs */}
                    <div className="bg-white rounded-lg shadow mb-6">
                        <div className="border-b border-gray-200">
                            <div className="flex overflow-x-auto">
                                {[
                                    { key: 'all', label: 'All Transactions', count: transactions.total },
                                    { key: 'incoming', label: 'Incoming', count: summary.incoming },
                                    { key: 'outgoing', label: 'Outgoing', count: summary.outgoing },
                                    { key: 'returned', label: 'Returned', count: summary.returned },
                                    { key: 'warranty', label: 'Warranty', count: summary.warranty },
                                ].map(tab => (
                                    <button
                                        key={tab.key}
                                        onClick={() => setTypeFilter(tab.key)}
                                        className={`px-6 py-3 text-sm font-medium border-b-2 whitespace-nowrap transition ${
                                            typeFilter === tab.key
                                                ? 'border-blue-600 text-blue-600'
                                                : 'border-transparent text-gray-500 hover:text-gray-700'
                                        }`}
                                    >
                                        {tab.label} ({tab.count})
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Transactions List */}
                    <div className="bg-white rounded-lg shadow overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer/Info</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reference</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Details</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {filteredTransactions.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                                                <Package className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                                                <p className="text-lg font-medium">No transactions found</p>
                                                <p className="text-sm">Start by recording your first transaction above</p>
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredTransactions.map((transaction) => (
                                            <tr key={transaction.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border ${getTransactionColor(transaction.type)}`}>
                                                        {getTransactionIcon(transaction.type)}
                                                        {transaction.type.toUpperCase()}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center gap-2 text-sm text-gray-900">
                                                        <Calendar className="h-4 w-4 text-gray-400" />
                                                        {formatDate(transaction.transaction_date)}
                                                    </div>
                                                    {transaction.returned_date && (
                                                        <div className="text-xs text-gray-500 mt-1">
                                                            Returned: {formatDate(transaction.returned_date)}
                                                            {transaction.ageing_days && (
                                                                <span className="ml-2 text-orange-600">
                                                                    ({transaction.ageing_days} days)
                                                                </span>
                                                            )}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-semibold">
                                                        {transaction.type === 'outgoing' ? (
                                                            <span className="text-red-600">-{transaction.quantity}</span>
                                                        ) : (
                                                            <span className="text-green-600">+{transaction.quantity}</span>
                                                        )}
                                                    </div>
                                                    {transaction.unit_cost && (
                                                        <div className="text-xs text-gray-500">
                                                            @ {formatCurrency(transaction.unit_cost)}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    {transaction.customer && (
                                                        <div className="flex items-center gap-2 text-sm text-gray-900">
                                                            <User className="h-4 w-4 text-gray-400" />
                                                            {transaction.customer}
                                                        </div>
                                                    )}
                                                    {transaction.purpose && (
                                                        <div className="text-xs text-gray-500 mt-1">
                                                            Purpose: {transaction.purpose}
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="text-sm space-y-1">
                                                        {transaction.reference_number && (
                                                            <div className="flex items-center gap-1 text-gray-600">
                                                                <FileText className="h-3 w-3" />
                                                                <span className="text-xs">{transaction.reference_number}</span>
                                                            </div>
                                                        )}
                                                        {transaction.dr_number && (
                                                            <div className="text-xs text-gray-500">
                                                                DR: {transaction.dr_number}
                                                            </div>
                                                        )}
                                                        {transaction.serial_number && (
                                                            <div className="text-xs text-gray-500">
                                                                S/N: {transaction.serial_number}
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    {transaction.remarks && (
                                                        <div className="text-xs text-gray-500 max-w-xs truncate">
                                                            {transaction.remarks}
                                                        </div>
                                                    )}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {transactions.last_page > 1 && (
                            <div className="bg-white px-4 py-3 border-t border-gray-200 sm:px-6">
                                <div className="flex items-center justify-between">
                                    <div className="text-sm text-gray-700">
                                        Showing <span className="font-medium">{((transactions.current_page - 1) * transactions.per_page) + 1}</span> to{' '}
                                        <span className="font-medium">{Math.min(transactions.current_page * transactions.per_page, transactions.total)}</span> of{' '}
                                        <span className="font-medium">{transactions.total}</span> transactions
                                    </div>
                                    <div className="flex gap-2">
                                        {transactions.links.map((link, index) => (
                                            <Link
                                                key={index}
                                                href={link.url || '#'}
                                                className={`px-3 py-1 rounded text-sm ${
                                                    link.active
                                                        ? 'bg-blue-600 text-white'
                                                        : 'bg-white text-gray-700 hover:bg-gray-50 border'
                                                } ${!link.url ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                dangerouslySetInnerHTML={{ __html: link.label }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
