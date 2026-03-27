import { Box, Truck, Bell, Search, User, ChevronDown, Home, MapPin, Settings, ShoppingCart, BarChart3, LogOut, Eye, CheckCircle, Clock, XCircle, Filter, MapPinned, Package, FileText, Wrench, FileClock, Calendar, DollarSign, Menu } from 'lucide-react';
import { Head, Link, router } from '@inertiajs/react';
import { logout } from '@/routes';
import { useState } from 'react';
import { navigationItems } from '@/lib/navigation';

interface Props {
    deliveries: any[];
    stats: {
        odoo_rr: number;
        pullout: number;
        services: number;
        rehab: number;
        open_dr: number;
        total: number;
    };
    filters: {
        sheet: string;
        status?: string;
        search?: string;
    };
}

export default function DeliveryMonitoring({ deliveries, stats, filters }: Props) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState(filters.search || '');
    const [activeSheet, setActiveSheet] = useState(filters.sheet || 'odoo_rr');

    const sheets = [
        { id: 'odoo_rr', name: 'ODOO RR', icon: Package, color: 'bg-blue-500' },
        { id: 'pullout', name: 'Pullout', icon: FileText, color: 'bg-purple-500' },
        { id: 'services', name: 'Services', icon: Wrench, color: 'bg-green-500' },
        { id: 'rehab', name: 'Rehab', icon: Settings, color: 'bg-orange-500' },
        { id: 'open_dr', name: 'Open DR', icon: FileClock, color: 'bg-red-500' },
    ];

    const changeSheet = (sheetId: string) => {
        setActiveSheet(sheetId);
        router.get(route('delivery-monitoring.index'), { sheet: sheetId }, { preserveState: true });
    };

    const handleSearch = (value: string) => {
        setSearchQuery(value);
        router.get(route('delivery-monitoring.index'), { sheet: activeSheet, search: value }, { preserveState: true });
    };

    const getSheetColumns = (sheetId: string) => {
        switch (sheetId) {
            case 'odoo_rr':
                return ['NO', 'ODOO RR #', 'SO #', 'RR Date', 'AIM PO', 'Principal Supplier', 'Customer', 'DR#', 'SI#', 'Delivery Date', '12% VAT', 'VAT EX', 'Amount', 'Days', 'Driver'];
            case 'pullout':
                return ['NO', 'ODOO Ref', 'SO #', 'Request Date', 'Requested By', 'Reason', 'Status'];
            case 'services':
                return ['NO', 'Description', 'Customer', 'PO #', 'DR#', 'SI#', 'Invoice Date', '12% VAT', 'VAT EX', 'Amount', 'Delivery Date', 'Driver', 'Status'];
            case 'rehab':
                return ['NO', 'Rehab Pullout', 'Date', 'Requested By', 'Reason/Purpose', 'Status', 'Expected Return', 'Actual Return'];
            case 'open_dr':
                return ['NO', 'Date', 'Customer', 'Purpose', 'Requested By', 'DR#', 'Status', 'Expected Close', 'Actual Close'];
            default:
                return [];
        }
    };

    const formatCurrency = (amount: number | null | undefined) => {
        if (!amount) return '₱0.00';
        return `₱${amount.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    const renderOdooRrRow = (delivery: any) => (
        <tr key={delivery.id} className="border-b border-[#E2E4EB] hover:bg-[#EFF1F5]">
            <td className="px-4 py-3 text-sm">{delivery.no || delivery.id}</td>
            <td className="px-4 py-3 text-sm">{delivery.odoo_rr_number || '-'}</td>
            <td className="px-4 py-3 text-sm">{delivery.so_number || '-'}</td>
            <td className="px-4 py-3 text-sm">{delivery.rr_date || '-'}</td>
            <td className="px-4 py-3 text-sm">{delivery.aim_po || '-'}</td>
            <td className="px-4 py-3 text-sm">{delivery.principal_supplier || '-'}</td>
            <td className="px-4 py-3 text-sm">{delivery.customer_name || '-'}</td>
            <td className="px-4 py-3 text-sm">{delivery.dr_number || '-'}</td>
            <td className="px-4 py-3 text-sm">{delivery.si_number || '-'}</td>
            <td className="px-4 py-3 text-sm">{delivery.delivery_date_to_customer || '-'}</td>
            <td className="px-4 py-3 text-sm font-semibold text-green-600">{formatCurrency(delivery.vat_amount)}</td>
            <td className="px-4 py-3 text-sm">{formatCurrency(delivery.vat_ex)}</td>
            <td className="px-4 py-3 text-sm font-semibold">{formatCurrency(delivery.amount_with_vat)}</td>
            <td className="px-4 py-3 text-sm text-center">
                <span className="inline-flex items-center rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-700">
                    <Calendar size={12} className="mr-1" />
                    {delivery.no_of_days || 0} days
                </span>
            </td>
            <td className="px-4 py-3 text-sm">{delivery.driver || '-'}</td>
        </tr>
    );

    const renderPulloutRow = (delivery: any) => (
        <tr key={delivery.id} className="border-b border-[#E2E4EB] hover:bg-[#EFF1F5]">
            <td className="px-4 py-3 text-sm">{delivery.no || delivery.id}</td>
            <td className="px-4 py-3 text-sm">{delivery.odoo_reference || '-'}</td>
            <td className="px-4 py-3 text-sm">{delivery.so_number || '-'}</td>
            <td className="px-4 py-3 text-sm">{delivery.request_date || '-'}</td>
            <td className="px-4 py-3 text-sm">{delivery.requested_by || '-'}</td>
            <td className="px-4 py-3 text-sm">{delivery.reason || '-'}</td>
            <td className="px-4 py-3">
                <span className="inline-flex rounded-full bg-yellow-100 px-2 py-1 text-xs font-medium text-yellow-700">
                    {delivery.status}
                </span>
            </td>
        </tr>
    );

    const renderServiceRow = (delivery: any) => (
        <tr key={delivery.id} className="border-b border-[#E2E4EB] hover:bg-[#EFF1F5]">
            <td className="px-4 py-3 text-sm">{delivery.no || delivery.id}</td>
            <td className="px-4 py-3 text-sm max-w-xs truncate">{delivery.service_description || '-'}</td>
            <td className="px-4 py-3 text-sm">{delivery.customer_name || '-'}</td>
            <td className="px-4 py-3 text-sm">{delivery.customer_po_number || '-'}</td>
            <td className="px-4 py-3 text-sm">{delivery.dr_number || '-'}</td>
            <td className="px-4 py-3 text-sm">{delivery.si_number || '-'}</td>
            <td className="px-4 py-3 text-sm">{delivery.invoice_date || '-'}</td>
            <td className="px-4 py-3 text-sm font-semibold text-green-600">{formatCurrency(delivery.vat_amount)}</td>
            <td className="px-4 py-3 text-sm">{formatCurrency(delivery.vat_ex)}</td>
            <td className="px-4 py-3 text-sm font-semibold">{formatCurrency(delivery.amount_with_vat)}</td>
            <td className="px-4 py-3 text-sm">{delivery.delivery_date || '-'}</td>
            <td className="px-4 py-3 text-sm">{delivery.driver || '-'}</td>
            <td className="px-4 py-3">
                <span className="inline-flex rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700">
                    {delivery.status}
                </span>
            </td>
        </tr>
    );

    const renderRehabRow = (delivery: any) => (
        <tr key={delivery.id} className="border-b border-[#E2E4EB] hover:bg-[#EFF1F5]">
            <td className="px-4 py-3 text-sm">{delivery.no || delivery.id}</td>
            <td className="px-4 py-3 text-sm">{delivery.rehab_pullout || '-'}</td>
            <td className="px-4 py-3 text-sm">{delivery.date || '-'}</td>
            <td className="px-4 py-3 text-sm">{delivery.requested_by || '-'}</td>
            <td className="px-4 py-3 text-sm">{delivery.reason_purpose || '-'}</td>
            <td className="px-4 py-3">
                <span className="inline-flex rounded-full bg-orange-100 px-2 py-1 text-xs font-medium text-orange-700">
                    {delivery.status}
                </span>
            </td>
            <td className="px-4 py-3 text-sm">{delivery.expected_return_date || '-'}</td>
            <td className="px-4 py-3 text-sm">{delivery.actual_return_date || '-'}</td>
        </tr>
    );

    const renderOpenDrRow = (delivery: any) => (
        <tr key={delivery.id} className="border-b border-[#E2E4EB] hover:bg-[#EFF1F5]">
            <td className="px-4 py-3 text-sm">{delivery.no || delivery.id}</td>
            <td className="px-4 py-3 text-sm">{delivery.date || '-'}</td>
            <td className="px-4 py-3 text-sm">{delivery.customer || '-'}</td>
            <td className="px-4 py-3 text-sm">{delivery.purpose || '-'}</td>
            <td className="px-4 py-3 text-sm">{delivery.requested_by || '-'}</td>
            <td className="px-4 py-3 text-sm">{delivery.dr_number || '-'}</td>
            <td className="px-4 py-3">
                <span className="inline-flex rounded-full bg-red-100 px-2 py-1 text-xs font-medium text-red-700">
                    {delivery.status}
                </span>
            </td>
            <td className="px-4 py-3 text-sm">{delivery.expected_close_date || '-'}</td>
            <td className="px-4 py-3 text-sm">{delivery.actual_close_date || '-'}</td>
        </tr>
    );

    const renderTableRow = (delivery: any) => {
        switch (activeSheet) {
            case 'pullout':
                return renderPulloutRow(delivery);
            case 'services':
                return renderServiceRow(delivery);
            case 'rehab':
                return renderRehabRow(delivery);
            case 'open_dr':
                return renderOpenDrRow(delivery);
            default:
                return renderOdooRrRow(delivery);
        }
    };

    return (
        <>
            <Head title="Delivery Monitoring 2025">
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet" />
            </Head>

            <div className="min-h-screen bg-[#EFF1F5] font-inter">
                {/* Sidebar */}
                <aside className={`fixed left-0 top-0 z-40 h-screen bg-white shadow-lg transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-20'}`}>
                    <div className="flex h-20 items-center justify-center border-b border-[#E2E4EB] px-4">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#43D6F9]">
                                <Box className="text-white" size={24} strokeWidth={2.5} />
                            </div>
                            {isSidebarOpen && <span className="font-manrope text-xl font-bold text-[#030303]">AIMHouse</span>}
                        </div>
                    </div>

                    <nav className="flex h-[calc(100vh-5rem)] flex-col justify-between p-4">
                        <ul className="space-y-2">
                            {navigationItems.map((item) => {
                                const Icon = item.icon;
                                const isActive = item.href === '/delivery-monitoring';
                                return (
                                    <li key={item.name}>
                                        <Link href={item.href} className={`flex items-center gap-3 rounded-lg px-4 py-3 font-inter text-sm font-medium transition-all duration-200 ${isActive ? 'bg-[#43D6F9] text-white shadow-md' : 'text-[#2C323F] hover:bg-[#EFF1F5]'}`}>
                                            <Icon size={20} strokeWidth={2} className="flex-shrink-0" />
                                            {isSidebarOpen && <span>{item.name}</span>}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>

                        <Link href={logout()} method="post" as="button" className="flex items-center gap-3 rounded-lg px-4 py-3 font-inter text-sm font-medium text-[#2C323F] transition-all duration-200 hover:bg-red-50 hover:text-red-600">
                            <LogOut size={20} strokeWidth={2} className="flex-shrink-0" />
                            {isSidebarOpen && <span>Logout</span>}
                        </Link>
                    </nav>
                </aside>

                {/* Main Content */}
                <div className={`transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-20'}`}>
                    {/* Header */}
                    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-[#E2E4EB] bg-white px-6 shadow-sm">
                        <div className="flex items-center gap-4">
                            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="rounded-lg p-2 text-[#2C323F] transition-colors hover:bg-[#EFF1F5]">
                                <Menu size={24} />
                            </button>
                            <h1 className="font-manrope text-2xl font-bold text-[#030303]">Delivery Monitoring 2025</h1>
                            <Link href="/deliveries" className="ml-4 text-sm text-blue-600 hover:text-blue-800">
                                ← Back to Deliveries
                            </Link>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#868C99]" size={18} />
                                <input
                                    type="text"
                                    placeholder="Search..."
                                    value={searchQuery}
                                    onChange={(e) => handleSearch(e.target.value)}
                                    className="w-64 rounded-lg border border-[#E2E4EB] bg-[#EFF1F5] py-2 pl-10 pr-4 font-inter text-sm text-[#2C323F] placeholder-[#868C99] focus:border-[#43D6F9] focus:outline-none focus:ring-2 focus:ring-[#43D6F9]/20"
                                />
                            </div>
                        </div>
                    </header>

                    {/* Content */}
                    <div className="p-8">
                        {/* Sheet Tabs */}
                        <div className="mb-6 flex gap-2 overflow-x-auto rounded-xl bg-white p-2 shadow-md">
                            {sheets.map((sheet) => {
                                const Icon = sheet.icon;
                                const isActive = activeSheet === sheet.id;
                                return (
                                    <button
                                        key={sheet.id}
                                        onClick={() => changeSheet(sheet.id)}
                                        className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-3 font-inter text-sm font-medium transition-all ${
                                            isActive ? `${sheet.color} text-white shadow-md` : 'text-[#2C323F] hover:bg-[#EFF1F5]'
                                        }`}
                                    >
                                        <Icon size={18} />
                                        <span>{sheet.name}</span>
                                        <span className={`ml-1 rounded-full ${isActive ? 'bg-white/20' : 'bg-[#EFF1F5]'} px-2 py-0.5 text-xs font-semibold ${isActive ? 'text-white' : 'text-[#868C99]'}`}>
                                            {stats[sheet.id as keyof typeof stats]}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Stats Bar */}
                        <div className="mb-6 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 p-6 text-white shadow-lg">
                            <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
                                <div className="text-center">
                                    <p className="text-sm opacity-90">Total Records</p>
                                    <p className="text-3xl font-bold">{stats.total}</p>
                                </div>
                                {sheets.map((sheet) => (
                                    <div key={sheet.id} className="text-center">
                                        <p className="text-sm opacity-90">{sheet.name}</p>
                                        <p className="text-2xl font-bold">{stats[sheet.id as keyof typeof stats]}</p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Data Table */}
                        <div className="rounded-xl bg-white shadow-md">
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="border-b-2 border-[#E2E4EB] bg-gradient-to-r from-gray-50 to-gray-100">
                                        <tr>
                                            {getSheetColumns(activeSheet).map((col) => (
                                                <th key={col} className="px-4 py-3 text-left font-inter text-xs font-bold uppercase tracking-wider text-[#2C323F]">
                                                    {col}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {deliveries.length > 0 ? (
                                            deliveries.map(renderTableRow)
                                        ) : (
                                            <tr>
                                                <td colSpan={getSheetColumns(activeSheet).length} className="px-4 py-12 text-center text-[#868C99]">
                                                    <Package size={48} className="mx-auto mb-4 opacity-50" />
                                                    <p className="font-inter text-lg">No records found</p>
                                                    <p className="mt-2 text-sm">Start by creating a new delivery record</p>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
