import {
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
    Warehouse,
    Grid3X3,
    AlertCircle,
} from 'lucide-react';
import { Head, Link } from '@inertiajs/react';
import { logout } from '@/routes';
import { useState } from 'react';
import WarehouseLocationDetailsModal from '@/components/modals/warehouse-location-details-modal';

interface WarehouseLocation {
    id: number;
    locationCode: string;
    warehouseName: string;
    zone: string;
    capacity: number;
    currentItems: number;
    zoneType: 'Storage' | 'Receiving' | 'Shipping' | 'Cold Storage' | 'Returns';
    status: 'Active' | 'Inactive' | 'Maintenance' | 'Full';
    storedItems?: Array<{ sku: string; name: string; quantity: number }>;
    temperature?: string;
    lastInspection?: string;
    manager?: string;
}

interface WarehouseLocationBackend {
    id: number;
    name: string;
    address: string;
    latitude: number;
    longitude: number;
}

interface Props {
    locations: WarehouseLocationBackend[];
}

export default function WarehouseLocations({ locations }: Props) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterZoneType, setFilterZoneType] = useState('All');
    const [filterStatus, setFilterStatus] = useState('All');
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
    const [selectedLocation, setSelectedLocation] = useState<any>(null);

    // Sample warehouse locations data
    const locationsData: WarehouseLocation[] = [
        {
            id: 1,
            locationCode: 'A-12-3',
            warehouseName: 'BGC Warehouse',
            zone: 'Zone A',
            capacity: 500,
            currentItems: 245,
            zoneType: 'Storage',
            status: 'Active',
            temperature: '20-25°C',
            lastInspection: '2025-11-01',
            manager: 'Juan dela Cruz',
            storedItems: [
                { sku: 'OFF-CHAIR-001', name: 'Office Chairs', quantity: 50 },
                { sku: 'OFF-DESK-002', name: 'Standing Desks', quantity: 35 },
                { sku: 'LAMP-LED-003', name: 'LED Desk Lamps', quantity: 80 },
                { sku: 'FILING-004', name: 'Filing Cabinets', quantity: 40 },
                { sku: 'MONITOR-005', name: 'Computer Monitors', quantity: 40 },
            ],
        },
        {
            id: 2,
            locationCode: 'B-05-1',
            warehouseName: 'BGC Warehouse',
            zone: 'Zone B',
            capacity: 300,
            currentItems: 298,
            zoneType: 'Storage',
            status: 'Full',
            temperature: '18-22°C',
            lastInspection: '2025-10-28',
            manager: 'Maria Santos',
            storedItems: [
                { sku: 'CABLE-001', name: 'HDMI Cables', quantity: 150 },
                { sku: 'USB-002', name: 'USB-C Cables', quantity: 120 },
                { sku: 'ADAPTER-003', name: 'Power Adapters', quantity: 28 },
            ],
        },
        {
            id: 3,
            locationCode: 'A-14-2',
            warehouseName: 'BGC Warehouse',
            zone: 'Zone A',
            capacity: 600,
            currentItems: 432,
            zoneType: 'Storage',
            status: 'Active',
            temperature: '20-25°C',
            lastInspection: '2025-11-03',
            manager: 'Juan dela Cruz',
            storedItems: [
                { sku: 'PAPER-001', name: 'A4 Printer Paper', quantity: 200 },
                { sku: 'NOTE-002', name: 'Notebooks', quantity: 150 },
                { sku: 'PEN-003', name: 'Ballpoint Pens', quantity: 50 },
                { sku: 'FOLDER-004', name: 'Document Folders', quantity: 32 },
            ],
        },
        {
            id: 4,
            locationCode: 'C-03-4',
            warehouseName: 'Makati Distribution Center',
            zone: 'Zone C',
            capacity: 400,
            currentItems: 0,
            zoneType: 'Cold Storage',
            status: 'Maintenance',
            temperature: '2-8°C',
            lastInspection: '2025-10-15',
            manager: 'Pedro Reyes',
            storedItems: [],
        },
        {
            id: 5,
            locationCode: 'D-08-1',
            warehouseName: 'Makati Distribution Center',
            zone: 'Zone D',
            capacity: 800,
            currentItems: 567,
            zoneType: 'Storage',
            status: 'Active',
            temperature: '20-25°C',
            lastInspection: '2025-11-02',
            manager: 'Ana Garcia',
            storedItems: [
                { sku: 'DESKTOP-001', name: 'Desktop Computers', quantity: 45 },
                { sku: 'LAPTOP-002', name: 'Laptop Computers', quantity: 30 },
                { sku: 'KEYBOARD-003', name: 'Mechanical Keyboards', quantity: 75 },
                { sku: 'MOUSE-004', name: 'Wireless Mice', quantity: 80 },
                { sku: 'HEADSET-005', name: 'USB Headsets', quantity: 60 },
                { sku: 'WEBCAM-006', name: 'HD Webcams', quantity: 50 },
            ],
        },
        {
            id: 6,
            locationCode: 'E-01-2',
            warehouseName: 'BGC Warehouse',
            zone: 'Zone E',
            capacity: 200,
            currentItems: 89,
            zoneType: 'Receiving',
            status: 'Active',
            temperature: '20-25°C',
            lastInspection: '2025-11-05',
            manager: 'Roberto Cruz',
            storedItems: [
                { sku: 'INCOMING-001', name: 'Conference Tables', quantity: 15 },
                { sku: 'INCOMING-002', name: 'Office Partitions', quantity: 30 },
                { sku: 'INCOMING-003', name: 'Ergonomic Chairs', quantity: 44 },
            ],
        },
        {
            id: 7,
            locationCode: 'F-02-1',
            warehouseName: 'Makati Distribution Center',
            zone: 'Zone F',
            capacity: 250,
            currentItems: 134,
            zoneType: 'Shipping',
            status: 'Active',
            temperature: '20-25°C',
            lastInspection: '2025-11-04',
            manager: 'Jennifer Reyes',
            storedItems: [
                { sku: 'OUTGOING-001', name: 'Office Supplies Bundle', quantity: 50 },
                { sku: 'OUTGOING-002', name: 'Printer Cartridges', quantity: 40 },
                { sku: 'OUTGOING-003', name: 'Monitor Stands', quantity: 44 },
            ],
        },
        {
            id: 8,
            locationCode: 'G-10-5',
            warehouseName: 'BGC Warehouse',
            zone: 'Zone G',
            capacity: 150,
            currentItems: 67,
            zoneType: 'Returns',
            status: 'Active',
            temperature: '20-25°C',
            lastInspection: '2025-11-03',
            manager: 'Carlos Mendoza',
            storedItems: [
                { sku: 'RETURN-001', name: 'Defective Monitors', quantity: 12 },
                { sku: 'RETURN-002', name: 'Damaged Furniture', quantity: 8 },
                { sku: 'RETURN-003', name: 'Wrong Order Items', quantity: 47 },
            ],
        },
        {
            id: 9,
            locationCode: 'H-07-3',
            warehouseName: 'Makati Distribution Center',
            zone: 'Zone H',
            capacity: 350,
            currentItems: 0,
            zoneType: 'Storage',
            status: 'Inactive',
            temperature: 'N/A',
            lastInspection: '2025-09-15',
            manager: 'Maria Santos',
            storedItems: [],
        },
    ];

    const navigationItems = [
        { name: 'Dashboard', href: '/dashboard', icon: Home },
        { name: 'Inventory', href: '/inventory', icon: Package },
        { name: 'Deliveries', href: '/deliveries', icon: Truck },
        { name: 'Purchase Orders', href: '/purchase-orders', icon: ShoppingCart },
        { name: 'Warehouse Locations', href: '/warehouse-locations', icon: MapPin },
        { name: 'Reports', href: '/reports', icon: BarChart3 },
        { name: 'Settings', href: '/settings', icon: Settings },
    ];

    const zoneTypes = ['All', 'Storage', 'Receiving', 'Shipping', 'Cold Storage', 'Returns'];
    const statusOptions = ['All', 'Active', 'Inactive', 'Maintenance', 'Full'];

    const filteredLocations = locationsData.filter((location) => {
        const matchesSearch =
            location.locationCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
            location.warehouseName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            location.zone.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesZoneType =
            filterZoneType === 'All' || location.zoneType === filterZoneType;
        const matchesStatus = filterStatus === 'All' || location.status === filterStatus;
        return matchesSearch && matchesZoneType && matchesStatus;
    });

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Active':
                return 'bg-green-100 text-green-700';
            case 'Full':
                return 'bg-red-100 text-red-700';
            case 'Maintenance':
                return 'bg-yellow-100 text-yellow-700';
            case 'Inactive':
                return 'bg-gray-100 text-gray-700';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    };

    const getZoneTypeColor = (zoneType: string) => {
        switch (zoneType) {
            case 'Storage':
                return 'bg-blue-100 text-blue-700';
            case 'Receiving':
                return 'bg-purple-100 text-purple-700';
            case 'Shipping':
                return 'bg-indigo-100 text-indigo-700';
            case 'Cold Storage':
                return 'bg-cyan-100 text-cyan-700';
            case 'Returns':
                return 'bg-orange-100 text-orange-700';
            default:
                return 'bg-gray-100 text-gray-700';
        }
    };

    const getUtilizationPercentage = (current: number, capacity: number) => {
        return capacity > 0 ? Math.round((current / capacity) * 100) : 0;
    };

    const getUtilizationColor = (percentage: number) => {
        if (percentage >= 90) return 'text-red-600';
        if (percentage >= 75) return 'text-yellow-600';
        return 'text-green-600';
    };

    const stats = {
        totalLocations: locationsData.length,
        activeLocations: locationsData.filter((l) => l.status === 'Active').length,
        totalCapacity: locationsData.reduce((sum, l) => sum + l.capacity, 0),
        totalItems: locationsData.reduce((sum, l) => sum + l.currentItems, 0),
    };

    return (
        <>
            <Head title="Warehouse Locations">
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
                                const isActive = item.href === '/warehouse-locations';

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
                            href={logout()}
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
                                Warehouse Locations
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
                                            href={logout()}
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
                    <main className="p-6">
                        {/* Summary Cards */}
                        <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-4">
                            <div className="rounded-xl bg-white p-6 shadow-md">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-inter text-sm text-[#868C99]">
                                            Total Locations
                                        </p>
                                        <p className="font-manrope text-3xl font-bold text-[#030303]">
                                            {stats.totalLocations}
                                        </p>
                                    </div>
                                    <MapPin size={32} className="text-[#43D6F9]" />
                                </div>
                            </div>

                            <div className="rounded-xl bg-white p-6 shadow-md">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-inter text-sm text-[#868C99]">
                                            Active Locations
                                        </p>
                                        <p className="font-manrope text-3xl font-bold text-[#10B981]">
                                            {stats.activeLocations}
                                        </p>
                                    </div>
                                    <Warehouse size={32} className="text-[#10B981]" />
                                </div>
                            </div>

                            <div className="rounded-xl bg-white p-6 shadow-md">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-inter text-sm text-[#868C99]">
                                            Total Capacity
                                        </p>
                                        <p className="font-manrope text-3xl font-bold text-[#030303]">
                                            {stats.totalCapacity.toLocaleString()}
                                        </p>
                                    </div>
                                    <Grid3X3 size={32} className="text-[#8B5CF6]" />
                                </div>
                            </div>

                            <div className="rounded-xl bg-white p-6 shadow-md">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-inter text-sm text-[#868C99]">
                                            Items Stored
                                        </p>
                                        <p className="font-manrope text-3xl font-bold text-[#030303]">
                                            {stats.totalItems.toLocaleString()}
                                        </p>
                                    </div>
                                    <Package size={32} className="text-[#43D6F9]" />
                                </div>
                            </div>
                        </div>

                        {/* Filters and Add Button */}
                        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                            <div className="flex flex-wrap gap-3">
                                <div className="relative">
                                    <Search
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#868C99]"
                                        size={18}
                                    />
                                    <input
                                        type="text"
                                        placeholder="Search location code, warehouse..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-80 rounded-lg border border-[#E2E4EB] bg-white py-2 pl-10 pr-4 font-inter text-sm text-[#2C323F] placeholder-[#868C99] focus:border-[#43D6F9] focus:outline-none focus:ring-2 focus:ring-[#43D6F9]/20"
                                    />
                                </div>

                                <div className="relative">
                                    <Filter
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#868C99]"
                                        size={18}
                                    />
                                    <select
                                        value={filterZoneType}
                                        onChange={(e) => setFilterZoneType(e.target.value)}
                                        className="appearance-none rounded-lg border border-[#E2E4EB] bg-white py-2 pl-10 pr-10 font-inter text-sm text-[#2C323F] focus:border-[#43D6F9] focus:outline-none focus:ring-2 focus:ring-[#43D6F9]/20"
                                    >
                                        {zoneTypes.map((type) => (
                                            <option key={type} value={type}>
                                                {type}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <select
                                    value={filterStatus}
                                    onChange={(e) => setFilterStatus(e.target.value)}
                                    className="appearance-none rounded-lg border border-[#E2E4EB] bg-white py-2 px-4 font-inter text-sm text-[#2C323F] focus:border-[#43D6F9] focus:outline-none focus:ring-2 focus:ring-[#43D6F9]/20"
                                >
                                    {statusOptions.map((status) => (
                                        <option key={status} value={status}>
                                            {status}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <button className="flex items-center gap-2 rounded-full bg-[#43D6F9] px-6 py-2.5 font-inter text-sm font-semibold text-white transition-all hover:bg-[#43D6F9]/90 hover:shadow-lg">
                                <Plus size={18} strokeWidth={2.5} />
                                Add Location
                            </button>
                        </div>

                        {/* Locations Table */}
                        <div className="rounded-xl bg-white p-6 shadow-md">
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-[#E2E4EB] text-left">
                                            <th className="pb-4 font-inter text-sm font-semibold text-[#2C323F]">
                                                Location Code
                                            </th>
                                            <th className="pb-4 font-inter text-sm font-semibold text-[#2C323F]">
                                                Warehouse
                                            </th>
                                            <th className="pb-4 font-inter text-sm font-semibold text-[#2C323F]">
                                                Zone
                                            </th>
                                            <th className="pb-4 font-inter text-sm font-semibold text-[#2C323F]">
                                                Zone Type
                                            </th>
                                            <th className="pb-4 font-inter text-sm font-semibold text-[#2C323F]">
                                                Capacity
                                            </th>
                                            <th className="pb-4 font-inter text-sm font-semibold text-[#2C323F]">
                                                Current Items
                                            </th>
                                            <th className="pb-4 font-inter text-sm font-semibold text-[#2C323F]">
                                                Utilization
                                            </th>
                                            <th className="pb-4 font-inter text-sm font-semibold text-[#2C323F]">
                                                Status
                                            </th>
                                            <th className="pb-4 font-inter text-sm font-semibold text-[#2C323F]">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredLocations.map((location) => {
                                            const utilization = getUtilizationPercentage(
                                                location.currentItems,
                                                location.capacity,
                                            );

                                            return (
                                                <tr
                                                    key={location.id}
                                                    className="border-b border-[#E2E4EB] transition-colors hover:bg-[#EFF1F5] cursor-pointer"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setSelectedLocation(location);
                                                        setIsDetailsModalOpen(true);
                                                    }}
                                                >
                                                    <td className="py-4 font-inter text-sm font-medium text-[#2C323F]">
                                                        {location.locationCode}
                                                    </td>
                                                    <td className="py-4 font-inter text-sm text-[#2C323F]">
                                                        {location.warehouseName}
                                                    </td>
                                                    <td className="py-4 font-inter text-sm text-[#868C99]">
                                                        {location.zone}
                                                    </td>
                                                    <td className="py-4">
                                                        <span
                                                            className={`inline-block rounded-full px-3 py-1 font-inter text-xs font-medium ${getZoneTypeColor(location.zoneType)}`}
                                                        >
                                                            {location.zoneType}
                                                        </span>
                                                    </td>
                                                    <td className="py-4 font-inter text-sm text-[#868C99]">
                                                        {location.capacity.toLocaleString()}
                                                    </td>
                                                    <td className="py-4 font-inter text-sm font-semibold text-[#2C323F]">
                                                        {location.currentItems.toLocaleString()}
                                                    </td>
                                                    <td className="py-4">
                                                        <div className="flex items-center gap-2">
                                                            <div className="h-2 w-24 rounded-full bg-[#E2E4EB]">
                                                                <div
                                                                    className="h-2 rounded-full bg-[#43D6F9]"
                                                                    style={{
                                                                        width: `${Math.min(utilization, 100)}%`,
                                                                    }}
                                                                ></div>
                                                            </div>
                                                            <span
                                                                className={`font-inter text-xs font-semibold ${getUtilizationColor(utilization)}`}
                                                            >
                                                                {utilization}%
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="py-4">
                                                        <span
                                                            className={`inline-block rounded-full px-3 py-1 font-inter text-xs font-medium ${getStatusColor(location.status)}`}
                                                        >
                                                            {location.status}
                                                        </span>
                                                    </td>
                                                    <td className="py-4">
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                className="rounded-lg p-2 text-[#43D6F9] transition-colors hover:bg-[#43D6F9]/10"
                                                                title="Edit"
                                                            >
                                                                <Edit size={16} />
                                                            </button>
                                                            <button
                                                                className="rounded-lg p-2 text-red-600 transition-colors hover:bg-red-50"
                                                                title="Delete"
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>

                                {filteredLocations.length === 0 && (
                                    <div className="py-12 text-center">
                                        <MapPin size={48} className="mx-auto mb-3 text-[#868C99]" />
                                        <p className="font-inter text-sm text-[#868C99]">
                                            No warehouse locations found
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </main>
                </div>
            </div>

            <WarehouseLocationDetailsModal
                isOpen={isDetailsModalOpen}
                onClose={() => setIsDetailsModalOpen(false)}
                location={selectedLocation}
            />
        </>
    );
}
