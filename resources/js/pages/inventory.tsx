import {
    AlertTriangle,
    Box,
    Menu,
    Package,
    Truck,
    Bell,
    Search,
    User,
    ChevronDown,
    Home,
    MapPin,
    Settings,
    ShoppingCart,
    BarChart3,
    LogOut,
    Plus,
    Edit,
    Trash2,
    Filter,
    CheckCircle,
} from 'lucide-react';
import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import AddInventoryModal, { InventoryFormData } from '@/components/inventory/add-inventory-modal';
import EditInventoryModal from '@/components/inventory/edit-inventory-modal';
import InventoryDetailsModal from '@/components/modals/inventory-details-modal';

interface InventoryItem {
    id: number;
    sku: string;
    name: string;
    category: string;
    quantity: number;
    allocated_quantity: number;
    incoming_quantity: number;
    available_quantity: number;
    expected_quantity: number;
    location: string;
    status: 'In Stock' | 'Low Stock' | 'Out of Stock';
    minStockLevel?: number;
    maxStockLevel?: number;
    unitPrice?: number;
    supplier?: string;
    description?: string;
    lastRestocked?: string;
    restockedBy?: string;
}

interface InventoryBackend {
    id: number;
    sku: string;
    name: string;
    description?: string;
    quantity: number;
    allocated_quantity: number;
    incoming_quantity: number;
    available_quantity: number;
    expected_quantity: number;
    min_stock_level: number;
    location_id: number;
    category?: string;
    unit_price?: number;
    location: {
        id: number;
        name: string;
        address: string;
        latitude: number;
        longitude: number;
    };
}

interface ImportRecord {
    id: number;
    original_name: string;
    status: 'pending' | 'processing' | 'completed' | 'failed';
    created_count: number;
    updated_count: number;
    error_count: number;
    errors?: { row: number; error: string }[];
    created_at: string;
    processed_at?: string;
}

interface Props {
    inventory: any; // paginated Inertia response
    locations: { id: number; name: string }[];
    categories: string[];
    recentImports: ImportRecord[];
}

export default function Inventory({ inventory, locations, categories, recentImports }: Props) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterCategory, setFilterCategory] = useState('All');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<InventoryFormData | null>(null);
    const [selectedItemDetails, setSelectedItemDetails] = useState<InventoryItem | null>(null);

    // Sample inventory data
    const items: any[] = Array.isArray(inventory) ? inventory : (inventory?.data ?? []);

    const inventoryData: InventoryItem[] = items.map(item => ({
        id: item.id,
        sku: item.sku,
        name: item.name,
        category: item.category || 'Uncategorized',
        quantity: item.quantity,
        allocated_quantity: item.allocated_quantity || 0,
        incoming_quantity: item.incoming_quantity || 0,
        available_quantity: item.available_quantity || item.quantity,
        expected_quantity: item.expected_quantity || item.quantity,
        location: item.location?.name ?? '',
        status: item.quantity <= item.min_stock_level ? 'Low Stock' : item.quantity === 0 ? 'Out of Stock' : 'In Stock',
        minStockLevel: item.min_stock_level,
        unitPrice: item.unit_price,
        description: item.description,
    }));

    const navigationItems = [
        { name: 'Dashboard', href: '/dashboard', icon: Home },
        { name: 'Inventory', href: '/inventory', icon: Package },
        { name: 'Deliveries', href: '/deliveries', icon: Truck },
        { name: 'Purchase Orders', href: '/purchase-orders', icon: ShoppingCart },
        { name: 'Warehouse Locations', href: '/warehouse-locations', icon: MapPin },
        { name: 'Reports', href: '/reports', icon: BarChart3 },
        { name: 'Settings', href: '/settings', icon: Settings },
    ];

    const categoriesFilter = ['All', ...(categories ?? ['Electronics', 'Furniture', 'Stationery'])];

    const filteredInventory = inventoryData.filter((item) => {
        const matchesSearch =
            item.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.name.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesCategory =
            filterCategory === 'All' || item.category === filterCategory;
        return matchesSearch && matchesCategory;
    });

    // Pagination helpers from Inertia paginated prop
    const pagination = Array.isArray(inventory) ? null : inventory;

    const goToPage = (page: number) => {
        router.get(window.location.pathname, {
            page,
            q: searchQuery || undefined,
            category: filterCategory === 'All' ? undefined : filterCategory,
        }, { preserveState: true, replace: true });
    };

    // CSV import handling
    const [importFile, setImportFile] = useState<File | null>(null);
    const [importing, setImporting] = useState(false);

    const handleImport = async () => {
        if (!importFile) return alert('Please select a CSV file to import.');
        setImporting(true);

        const form = new FormData();
        form.append('file', importFile);

        const tokenMeta = document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement | null;
        const token = tokenMeta ? tokenMeta.content : '';

        try {
            const res = await fetch('/inventory-import', {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': token,
                },
                body: form,
            });

            if (res.redirected) {
                window.location.href = res.url;
                return;
            }

            const text = await res.text();
            // simple feedback
            alert('Import completed.');
            router.reload();
        } catch (e) {
            console.error(e);
            alert('Import failed. See console.');
        } finally {
            setImporting(false);
        }
    };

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

    const handleAddSubmit = (data: InventoryFormData) => {
        console.log('Add item:', data);
        const payload = {
            sku: data.sku,
            name: data.name,
            description: data.description,
            quantity: data.quantity,
            min_stock_level: data.minStockLevel,
            location_id: data.location_id,
            category: data.category,
            unit_price: data.unitPrice,
        };

        router.post('/inventory', payload, { preserveState: false });
    };

    const handleEditSubmit = (data: InventoryFormData) => {
        console.log('Edit item:', data);
        if (!selectedItemId) return;

        const payload = {
            sku: data.sku,
            name: data.name,
            description: data.description,
            quantity: data.quantity,
            min_stock_level: data.minStockLevel,
            location_id: data.location_id,
            category: data.category,
            unit_price: data.unitPrice,
        };

        router.put(`/inventory/${selectedItemId}`, payload, { preserveState: false });
    };

    const [selectedItemId, setSelectedItemId] = useState<number | null>(null);

    const handleEditClick = (item: InventoryItem) => {
        // Map inventory item to form data structure
        const formData: InventoryFormData = {
            sku: item.sku,
            name: item.name,
            category: item.category,
            quantity: item.quantity,
            location_id: (inventory?.data ?? []).find((i: any) => i.id === item.id)?.location?.id ?? null,
            minStockLevel: 10, // Default values - should come from backend
            maxStockLevel: 100,
            unitPrice: 0,
            supplier: '',
            description: '',
        };
        setSelectedItem(formData);
        setSelectedItemId(item.id);
        setIsEditModalOpen(true);
    };

    const handleDeleteClick = (item: InventoryItem) => {
        if (confirm(`Are you sure you want to delete ${item.name}?`)) {
            console.log('Delete item:', item);
            router.delete(`/inventory/${item.id}`, { preserveState: false });
        }
    };

    return (
        <>
            <Head title="Inventory">
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link
                    rel="preconnect"
                    href="https://fonts.gstatic.com"
                    crossOrigin="anonymous"
                />
                <link
                    href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Inter:wght@400;500;600&display=swap"
                    rel="stylesheet"
                />
            </Head>

            <div className="min-h-screen bg-[#EFF1F5] font-inter">
                {/* Sidebar */}
                <aside
                    className={`fixed left-0 top-0 z-40 h-screen bg-white shadow-lg transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-20'}`}
                >
                    <div className="flex h-20 items-center justify-center border-b border-[#E2E4EB] px-4">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#43D6F9]">
                                <Box className="text-white" size={24} strokeWidth={2.5} />
                            </div>
                            {isSidebarOpen && (
                                <span className="font-manrope text-xl font-bold text-[#030303]">
                                    AIMHouse
                                </span>
                            )}
                        </div>
                    </div>

                    <nav className="flex h-[calc(100vh-5rem)] flex-col justify-between p-4">
                        <ul className="space-y-2">
                            {navigationItems.map((item) => {
                                const Icon = item.icon;
                                const isActive = item.href === '/inventory';

                                return (
                                    <li key={item.name}>
                                        <Link
                                            href={item.href}
                                            className={`flex items-center gap-3 rounded-lg px-4 py-3 font-inter text-sm font-medium transition-all duration-200 ${
                                                isActive
                                                    ? 'bg-[#43D6F9] text-white shadow-md'
                                                    : 'text-[#2C323F] hover:bg-[#EFF1F5]'
                                            }`}
                                        >
                                            <Icon size={20} strokeWidth={2} className="flex-shrink-0" />
                                            {isSidebarOpen && <span>{item.name}</span>}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>

                        <Link
                            href="/logout"
                            method="post"
                            as="button"
                            className="flex items-center gap-3 rounded-lg px-4 py-3 font-inter text-sm font-medium text-[#2C323F] transition-all duration-200 hover:bg-red-50 hover:text-red-600"
                        >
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
                            <button
                                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                                className="rounded-lg p-2 text-[#2C323F] transition-colors hover:bg-[#EFF1F5]"
                            >
                                <Menu size={24} />
                            </button>
                            <h1 className="font-manrope text-2xl font-bold text-[#030303]">
                                Inventory Management
                            </h1>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="relative hidden md:block">
                                <Search
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#868C99]"
                                    size={18}
                                />
                                <input
                                    type="text"
                                    placeholder="Search..."
                                    className="w-64 rounded-lg border border-[#E2E4EB] bg-[#EFF1F5] py-2 pl-10 pr-4 font-inter text-sm text-[#2C323F] placeholder-[#868C99] focus:border-[#43D6F9] focus:outline-none focus:ring-2 focus:ring-[#43D6F9]/20"
                                />
                            </div>

                            <button className="relative rounded-lg p-2 text-[#2C323F] transition-colors hover:bg-[#EFF1F5]">
                                <Bell size={22} />
                                <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500"></span>
                            </button>

                            <div className="relative">
                                <button
                                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                    className="flex items-center gap-2 rounded-lg p-2 transition-colors hover:bg-[#EFF1F5]"
                                >
                                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#43D6F9] text-white">
                                        <User size={18} />
                                    </div>
                                    <div className="hidden text-left lg:block">
                                        <p className="font-inter text-sm font-semibold text-[#2C323F]">
                                            Admin User
                                        </p>
                                        <p className="font-inter text-xs text-[#868C99]">
                                            admin@aimhouse.com
                                        </p>
                                    </div>
                                    <ChevronDown
                                        size={16}
                                        className={`text-[#868C99] transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`}
                                    />
                                </button>

                                {isDropdownOpen && (
                                    <div className="absolute right-0 mt-2 w-48 rounded-lg bg-white py-2 shadow-xl">
                                        <Link
                                            href="/profile"
                                            className="block px-4 py-2 font-inter text-sm text-[#2C323F] hover:bg-[#EFF1F5]"
                                        >
                                            Profile
                                        </Link>
                                        <Link
                                            href="/settings"
                                            className="block px-4 py-2 font-inter text-sm text-[#2C323F] hover:bg-[#EFF1F5]"
                                        >
                                            Settings
                                        </Link>
                                        <hr className="my-2 border-[#E2E4EB]" />
                                        <Link
                                            href="/logout"
                                            method="post"
                                            as="button"
                                            className="block w-full px-4 py-2 text-left font-inter text-sm text-red-600 hover:bg-red-50"
                                        >
                                            Logout
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>
                    </header>

                    {/* Page Content */}
                    <main className="p-4 md:p-6">
                        {/* Filters and Actions */}
                        <div className="mb-6 space-y-4">
                            {/* Search and Filter Row */}
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                                    <div className="relative flex-1 sm:flex-initial">
                                        <Search
                                            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#868C99]"
                                            size={18}
                                        />
                                        <input
                                            type="text"
                                            placeholder="Search SKU or name..."
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            className="w-full sm:w-64 rounded-lg border border-[#E2E4EB] bg-white py-2 pl-10 pr-4 font-inter text-sm text-[#2C323F] placeholder-[#868C99] focus:border-[#43D6F9] focus:outline-none focus:ring-2 focus:ring-[#43D6F9]/20"
                                        />
                                    </div>

                                    <div className="relative">
                                        <Filter
                                            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#868C99]"
                                            size={18}
                                        />
                                        <select
                                            value={filterCategory}
                                            onChange={(e) => setFilterCategory(e.target.value)}
                                            className="w-full sm:w-auto appearance-none rounded-lg border border-[#E2E4EB] bg-white py-2 pl-10 pr-10 font-inter text-sm text-[#2C323F] focus:border-[#43D6F9] focus:outline-none focus:ring-2 focus:ring-[#43D6F9]/20"
                                        >
                                            {categoriesFilter.map((cat) => (
                                                <option key={cat} value={cat}>
                                                    {cat}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <button
                                    onClick={() => setIsAddModalOpen(true)}
                                    className="flex items-center justify-center gap-2 rounded-lg bg-[#43D6F9] px-6 py-2.5 font-inter text-sm font-semibold text-white transition-all hover:bg-[#43D6F9]/90 hover:shadow-lg"
                                >
                                    <Plus size={18} strokeWidth={2.5} />
                                    Add New Item
                                </button>
                            </div>

                            {/* Import/Export Row */}
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
                                <a href="/inventory-export" className="flex items-center justify-center rounded-lg border border-[#E2E4EB] px-4 py-2 text-sm text-[#2C323F] hover:bg-[#EFF1F5] transition-colors">
                                    Export CSV
                                </a>

                                <label className="flex items-center justify-center gap-2 rounded-lg border border-[#E2E4EB] px-4 py-2 text-sm text-[#2C323F] hover:bg-[#EFF1F5] cursor-pointer transition-colors">
                                    <input type="file" accept=".csv" onChange={(e) => setImportFile(e.target.files ? e.target.files[0] : null)} className="hidden" />
                                    <span>Import CSV</span>
                                </label>
                                <button 
                                    onClick={handleImport} 
                                    disabled={importing} 
                                    className="rounded-lg bg-[#10B981] px-4 py-2 text-sm text-white hover:bg-[#10B981]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {importing ? 'Importing...' : 'Upload'}
                                </button>
                            </div>
                        </div>

                        {/* Summary Stats */}
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-6">
                            <div className="bg-white rounded-lg border border-gray-200 p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-600">Total Stock</p>
                                        <p className="text-2xl font-bold text-gray-900">
                                            {filteredInventory.reduce((sum, item) => sum + item.quantity, 0)}
                                        </p>
                                    </div>
                                    <Package className="w-8 h-8 text-blue-500" />
                                </div>
                            </div>
                            <div className="bg-white rounded-lg border border-gray-200 p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-600">Allocated</p>
                                        <p className="text-2xl font-bold text-orange-600">
                                            {filteredInventory.reduce((sum, item) => sum + item.allocated_quantity, 0)}
                                        </p>
                                        <p className="text-xs text-gray-500">For delivery</p>
                                    </div>
                                    <Truck className="w-8 h-8 text-orange-500" />
                                </div>
                            </div>
                            <div className="bg-white rounded-lg border border-gray-200 p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-600">Incoming</p>
                                        <p className="text-2xl font-bold text-blue-600">
                                            {filteredInventory.reduce((sum, item) => sum + item.incoming_quantity, 0)}
                                        </p>
                                        <p className="text-xs text-gray-500">Expected</p>
                                    </div>
                                    <Box className="w-8 h-8 text-blue-500" />
                                </div>
                            </div>
                            <div className="bg-white rounded-lg border border-gray-200 p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-600">Available</p>
                                        <p className="text-2xl font-bold text-green-600">
                                            {filteredInventory.reduce((sum, item) => sum + item.available_quantity, 0)}
                                        </p>
                                        <p className="text-xs text-gray-500">Ready to use</p>
                                    </div>
                                    <CheckCircle className="w-8 h-8 text-green-500" />
                                </div>
                            </div>
                            <div className="bg-white rounded-lg border border-gray-200 p-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-600">Expected Total</p>
                                        <p className="text-2xl font-bold text-purple-600">
                                            {filteredInventory.reduce((sum, item) => sum + item.expected_quantity, 0)}
                                        </p>
                                        <p className="text-xs text-gray-500">After receiving</p>
                                    </div>
                                    <BarChart3 className="w-8 h-8 text-purple-500" />
                                </div>
                            </div>
                        </div>

                        {/* Inventory Table */}
                        <div className="rounded-xl bg-white shadow-md overflow-hidden mb-6">
                            <div className="overflow-x-auto">
                                <div className="inline-block min-w-full align-middle px-4 md:px-6 py-4 md:py-6">
                                    <table className="min-w-full divide-y divide-[#E2E4EB]">
                                        <thead>
                                            <tr className="text-left">
                                                <th className="px-2 md:px-4 py-3 font-inter text-xs md:text-sm font-semibold text-[#2C323F] whitespace-nowrap">
                                                    SKU
                                                </th>
                                                <th className="px-2 md:px-4 py-3 font-inter text-xs md:text-sm font-semibold text-[#2C323F] whitespace-nowrap">
                                                    Product Name
                                                </th>
                                                <th className="px-2 md:px-4 py-3 font-inter text-xs md:text-sm font-semibold text-[#2C323F] whitespace-nowrap hidden md:table-cell">
                                                    Category
                                                </th>
                                                <th className="px-2 md:px-4 py-3 font-inter text-xs md:text-sm font-semibold text-[#2C323F] whitespace-nowrap">
                                                    Stock
                                                </th>
                                                <th className="px-2 md:px-4 py-3 font-inter text-xs md:text-sm font-semibold text-[#2C323F] whitespace-nowrap hidden xl:table-cell">
                                                    <div className="flex flex-col">
                                                        <span>For Delivery</span>
                                                        <span className="text-xs text-gray-500 font-normal">(Allocated)</span>
                                                    </div>
                                                </th>
                                                <th className="px-2 md:px-4 py-3 font-inter text-xs md:text-sm font-semibold text-[#2C323F] whitespace-nowrap hidden xl:table-cell">
                                                    <div className="flex flex-col">
                                                        <span>Incoming</span>
                                                        <span className="text-xs text-gray-500 font-normal">(Expected)</span>
                                                    </div>
                                                </th>
                                                <th className="px-2 md:px-4 py-3 font-inter text-xs md:text-sm font-semibold text-[#2C323F] whitespace-nowrap hidden lg:table-cell">
                                                    <div className="flex flex-col">
                                                        <span className="text-green-600">Available</span>
                                                        <span className="text-xs text-gray-500 font-normal">(Stock - Allocated)</span>
                                                    </div>
                                                </th>
                                                <th className="px-2 md:px-4 py-3 font-inter text-xs md:text-sm font-semibold text-[#2C323F] whitespace-nowrap hidden xl:table-cell">
                                                    <div className="flex flex-col">
                                                        <span className="text-blue-600">Expected Total</span>
                                                        <span className="text-xs text-gray-500 font-normal">(Stock + Incoming)</span>
                                                    </div>
                                                </th>
                                                <th className="px-2 md:px-4 py-3 font-inter text-xs md:text-sm font-semibold text-[#2C323F] whitespace-nowrap hidden lg:table-cell">
                                                    Location
                                                </th>
                                                <th className="px-2 md:px-4 py-3 font-inter text-xs md:text-sm font-semibold text-[#2C323F] whitespace-nowrap">
                                                    Status
                                                </th>
                                                <th className="px-2 md:px-4 py-3 font-inter text-xs md:text-sm font-semibold text-[#2C323F] whitespace-nowrap">
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#E2E4EB]">
                                            {filteredInventory.map((item) => (
                                                <tr
                                                    key={item.id}
                                                    onClick={(e) => {
                                                        if (!(e.target as HTMLElement).closest('button')) {
                                                            setSelectedItemDetails(item);
                                                            setIsDetailsModalOpen(true);
                                                        }
                                                    }}
                                                    className="cursor-pointer transition-colors hover:bg-[#EFF1F5]"
                                                >
                                                    <td className="px-2 md:px-4 py-3 font-inter text-xs md:text-sm font-medium text-[#2C323F] whitespace-nowrap">
                                                        {item.sku}
                                                    </td>
                                                    <td className="px-2 md:px-4 py-3 font-inter text-xs md:text-sm text-[#2C323F]">
                                                        <div className="max-w-[120px] md:max-w-[200px] truncate" title={item.name}>
                                                            {item.name}
                                                        </div>
                                                    </td>
                                                    <td className="px-2 md:px-4 py-3 font-inter text-xs md:text-sm text-[#868C99] whitespace-nowrap hidden md:table-cell">
                                                        {item.category}
                                                    </td>
                                                    <td className="px-2 md:px-4 py-3 font-inter text-xs md:text-sm font-semibold text-[#2C323F] whitespace-nowrap">
                                                        {item.quantity}
                                                    </td>
                                                    <td className="px-2 md:px-4 py-3 font-inter text-xs md:text-sm text-orange-600 font-semibold whitespace-nowrap hidden xl:table-cell">
                                                        {item.allocated_quantity}
                                                    </td>
                                                    <td className="px-2 md:px-4 py-3 font-inter text-xs md:text-sm text-blue-600 font-semibold whitespace-nowrap hidden xl:table-cell">
                                                        {item.incoming_quantity}
                                                    </td>
                                                    <td className="px-2 md:px-4 py-3 font-inter text-xs md:text-sm font-semibold whitespace-nowrap hidden lg:table-cell">
                                                        <span className={item.available_quantity < 0 ? 'text-red-600' : 'text-green-600'}>
                                                            {item.available_quantity}
                                                        </span>
                                                    </td>
                                                    <td className="px-2 md:px-4 py-3 font-inter text-xs md:text-sm text-blue-700 font-semibold whitespace-nowrap hidden xl:table-cell">
                                                        {item.expected_quantity}
                                                    </td>
                                                    <td className="px-2 md:px-4 py-3 font-inter text-xs md:text-sm text-[#868C99] hidden lg:table-cell">
                                                        <div className="max-w-[120px] truncate" title={item.location}>
                                                            {item.location}
                                                        </div>
                                                    </td>
                                                    <td className="px-2 md:px-4 py-3 whitespace-nowrap">
                                                        <span
                                                            className={`inline-block rounded-full px-2 md:px-3 py-1 font-inter text-xs font-medium ${getStatusColor(item.status)}`}
                                                        >
                                                            {item.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-2 md:px-4 py-3 whitespace-nowrap">
                                                        <div className="flex items-center gap-1">
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleEditClick(item);
                                                                }}
                                                                className="rounded-lg p-1.5 md:p-2 text-[#43D6F9] transition-colors hover:bg-[#43D6F9]/10"
                                                                title="Edit"
                                                            >
                                                                <Edit size={16} />
                                                            </button>
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    handleDeleteClick(item);
                                                                }}
                                                                className="rounded-lg p-1.5 md:p-2 text-red-600 transition-colors hover:bg-red-50"
                                                                title="Delete"
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>

                                    {filteredInventory.length === 0 && (
                                        <div className="py-12 text-center">
                                            <Package
                                                size={48}
                                                className="mx-auto mb-3 text-[#868C99]"
                                            />
                                            <p className="font-inter text-sm text-[#868C99]">
                                                No inventory items found
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {pagination && (
                                    <div className="mt-4 px-2 md:px-4 pb-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                                        <div className="text-xs md:text-sm text-[#868C99] text-center sm:text-left">
                                            Showing {pagination.from ?? 0} to {pagination.to ?? 0} of {pagination.total ?? 0}
                                        </div>
                                        <div className="flex items-center gap-1 md:gap-2 flex-wrap justify-center">
                                            <button 
                                                onClick={() => goToPage(Math.max(1, (pagination.current_page ?? 1) - 1))} 
                                                disabled={!pagination.prev_page_url} 
                                                className="rounded-lg border border-[#E2E4EB] px-2 md:px-3 py-1 text-xs md:text-sm hover:bg-[#EFF1F5] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                            >
                                                Prev
                                            </button>
                                            {Array.from({ length: Math.min(pagination.last_page ?? 0, 5) }).map((_, i) => {
                                                const pageNum = i + 1;
                                                return (
                                                    <button 
                                                        key={i} 
                                                        onClick={() => goToPage(pageNum)} 
                                                        className={`rounded-lg px-2 md:px-3 py-1 text-xs md:text-sm transition-colors ${
                                                            pagination.current_page === pageNum 
                                                                ? 'bg-[#43D6F9] text-white' 
                                                                : 'border border-[#E2E4EB] hover:bg-[#EFF1F5]'
                                                        }`}
                                                    >
                                                        {pageNum}
                                                    </button>
                                                );
                                            })}
                                            {(pagination.last_page ?? 0) > 5 && <span className="text-[#868C99]">...</span>}
                                            <button 
                                                onClick={() => goToPage((pagination.current_page ?? 1) + 1)} 
                                                disabled={!pagination.next_page_url} 
                                                className="rounded-lg border border-[#E2E4EB] px-2 md:px-3 py-1 text-xs md:text-sm hover:bg-[#EFF1F5] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                            >
                                                Next
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Import Progress Section */}
                        {recentImports && recentImports.length > 0 && (
                            <div className="mb-6 rounded-xl bg-white p-4 md:p-6 shadow-md overflow-hidden">
                                <h2 className="mb-4 font-manrope text-base md:text-lg font-bold text-[#030303]">
                                    Recent Imports
                                </h2>
                                <div className="space-y-3">
                                    {recentImports.slice(0, 5).map((imp) => (
                                        <div
                                            key={imp.id}
                                            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-lg border border-[#E2E4EB] p-3 md:p-4 hover:bg-[#EFF1F5] transition-colors"
                                        >
                                            <div className="flex-1 min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="font-inter text-xs md:text-sm font-medium text-[#2C323F] truncate max-w-[200px]" title={imp.original_name}>
                                                        {imp.original_name}
                                                    </span>
                                                    <span
                                                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                            imp.status === 'completed'
                                                                ? 'bg-green-100 text-green-800'
                                                                : imp.status === 'processing'
                                                                ? 'bg-blue-100 text-blue-800'
                                                                : imp.status === 'failed'
                                                                ? 'bg-red-100 text-red-800'
                                                                : 'bg-gray-100 text-gray-800'
                                                        }`}
                                                    >
                                                        {imp.status}
                                                    </span>
                                                </div>
                                                {imp.status === 'completed' && (
                                                    <p className="mt-1 font-inter text-xs text-[#868C99] break-words">
                                                        Created: {imp.created_count} · Updated: {imp.updated_count}
                                                        {imp.error_count > 0 && ` · Errors: ${imp.error_count}`}
                                                    </p>
                                                )}
                                                {imp.status === 'failed' && imp.errors && (
                                                    <p className="mt-1 font-inter text-xs text-red-600 break-words line-clamp-2">
                                                        {imp.errors.length} error(s) - {imp.errors[0]?.error}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="text-right flex-shrink-0">
                                                <p className="font-inter text-xs text-[#868C99] whitespace-nowrap">
                                                    {new Date(imp.created_at).toLocaleString()}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Stats Grid */}
                        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            <div className="rounded-xl bg-white p-4 md:p-6 shadow-md">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-inter text-xs md:text-sm text-[#868C99]">
                                            Total Items
                                        </p>
                                        <p className="font-manrope text-2xl md:text-3xl font-bold text-[#030303]">
                                            {inventoryData.reduce(
                                                (sum, item) => sum + item.quantity,
                                                0,
                                            )}
                                        </p>
                                    </div>
                                    <Package size={28} className="text-[#43D6F9] md:w-8 md:h-8" />
                                </div>
                            </div>

                            <div className="rounded-xl bg-white p-4 md:p-6 shadow-md">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-inter text-xs md:text-sm text-[#868C99]">
                                            Low Stock Items
                                        </p>
                                        <p className="font-manrope text-2xl md:text-3xl font-bold text-[#F59E0B]">
                                            {
                                                inventoryData.filter(
                                                    (item) => item.status === 'Low Stock',
                                                ).length
                                            }
                                        </p>
                                    </div>
                                    <AlertTriangle size={28} className="text-[#F59E0B] md:w-8 md:h-8" />
                                </div>
                            </div>

                            <div className="rounded-xl bg-white p-4 md:p-6 shadow-md sm:col-span-2 lg:col-span-1">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-inter text-xs md:text-sm text-[#868C99]">
                                            Unique SKUs
                                        </p>
                                        <p className="font-manrope text-2xl md:text-3xl font-bold text-[#030303]">
                                            {inventoryData.length}
                                        </p>
                                    </div>
                                    <Box size={28} className="text-[#10B981] md:w-8 md:h-8" />
                                </div>
                            </div>
                        </div>
                    </main>
                </div>

                {/* Modals */}
                <AddInventoryModal
                    isOpen={isAddModalOpen}
                    onClose={() => setIsAddModalOpen(false)}
                    onSubmit={handleAddSubmit}
                    locations={locations}
                    categories={categories}
                />

                <EditInventoryModal
                    isOpen={isEditModalOpen}
                    onClose={() => setIsEditModalOpen(false)}
                    onSubmit={handleEditSubmit}
                    initialData={selectedItem}
                    locations={locations}
                    categories={categories}
                />

                <InventoryDetailsModal
                    isOpen={isDetailsModalOpen}
                    onClose={() => setIsDetailsModalOpen(false)}
                    item={selectedItemDetails}
                />
            </div>
        </>
    );
}
