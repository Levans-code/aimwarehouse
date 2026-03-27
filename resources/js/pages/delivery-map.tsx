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
    Navigation,
    Clock,
    Route,
    CheckCircle,
    AlertCircle,
    Phone,
    MapPinned,
    Calendar,
    Zap,
    TrendingUp,
} from 'lucide-react';
import { Head, Link } from '@inertiajs/react';
import { logout } from '@/routes';
import { useState, useEffect, useRef } from 'react';
import DeliveryDetailsModal from '@/components/modals/delivery-details-modal';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet default marker icon issue
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconUrl: markerIcon,
    iconRetinaUrl: markerIcon2x,
    shadowUrl: markerShadow,
});

interface Delivery {
    id: number;
    orderNumber: string;
    customerName: string;
    address: string;
    phone: string;
    items: number;
    priority: 'High' | 'Medium' | 'Low';
    estimatedTime: string;
    status: 'Pending' | 'In Transit' | 'Delivered';
    coordinates: { lat: number; lng: number };
    stopNumber: number;
    itemDetails: string[];
    driverNotes: string;
    contactPerson: string;
}

export default function DeliveryMap() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [selectedDelivery, setSelectedDelivery] = useState<number | null>(null);
    const [routeOptimized, setRouteOptimized] = useState(false);
    const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
    const [selectedDeliveryDetails, setSelectedDeliveryDetails] = useState<Delivery | null>(null);
    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstance = useRef<L.Map | null>(null);
    const markersRef = useRef<L.Marker[]>([]);
    const routeLineRef = useRef<L.Polyline | null>(null);
    const progressMarkerRef = useRef<L.Marker | null>(null);
    const completedRouteRef = useRef<L.Polyline | null>(null);

    const driverInfo = {
        name: 'Juan dela Cruz',
        vehicleId: 'MNL-VAN-045',
        startTime: '08:00 AM',
        totalDeliveries: 8,
        completedDeliveries: 2,
    };

    // Philippine delivery locations (Metro Manila area)
    const deliveries: Delivery[] = [
        {
            id: 1,
            orderNumber: 'ORD-2847',
            customerName: 'SM Megamall Office',
            address: 'Doña Julia Vargas Ave, Ortigas Center, Mandaluyong City',
            phone: '+63 917 123 4567',
            items: 12,
            priority: 'High',
            estimatedTime: '9:30 AM',
            status: 'Delivered',
            coordinates: { lat: 14.5856, lng: 121.0566 },
            stopNumber: 1,
            itemDetails: ['Office Chairs (5 units)', 'Desk Lamps (4 units)', 'Filing Cabinets (3 units)'],
            driverNotes: 'Delivered successfully. Contact person: Maria Santos. Building security cleared.',
            contactPerson: 'Maria Santos',
        },
        {
            id: 2,
            orderNumber: 'ORD-3921',
            customerName: 'Ayala Tower Office',
            address: 'Ayala Avenue, Makati City, Metro Manila',
            phone: '+63 917 234 5678',
            items: 8,
            priority: 'High',
            estimatedTime: '10:15 AM',
            status: 'Delivered',
            coordinates: { lat: 14.5547, lng: 121.0244 },
            stopNumber: 2,
            itemDetails: ['Desktop Computers (3 units)', 'Computer Monitors (5 units)'],
            driverNotes: 'Delivered to 15th floor. Signature obtained from IT Manager.',
            contactPerson: 'Roberto Cruz',
        },
        {
            id: 3,
            orderNumber: 'ORD-4156',
            customerName: 'Bonifacio Global City Hub',
            address: '5th Avenue, Bonifacio Global City, Taguig',
            phone: '+63 917 345 6789',
            items: 15,
            priority: 'Medium',
            estimatedTime: '11:00 AM',
            status: 'In Transit',
            coordinates: { lat: 14.5513, lng: 121.0470 },
            stopNumber: 3,
            itemDetails: ['Office Supplies Bundle (10 boxes)', 'Printer Paper A4 (5 reams)'],
            driverNotes: 'Currently in transit. ETA 15 minutes. Traffic on 5th Avenue.',
            contactPerson: 'Jennifer Reyes',
        },
        {
            id: 4,
            orderNumber: 'ORD-5284',
            customerName: 'Quezon City Government Center',
            address: 'Elliptical Road, Diliman, Quezon City',
            phone: '+63 917 456 7890',
            items: 6,
            priority: 'Low',
            estimatedTime: '11:45 AM',
            status: 'Pending',
            coordinates: { lat: 14.6526, lng: 121.0372 },
            stopNumber: 4,
            itemDetails: ['Conference Tables (2 units)', 'Office Partitions (4 panels)'],
            driverNotes: 'Pending delivery. Customer requested afternoon delivery after 11:30 AM.',
            contactPerson: 'Carlos Mendoza',
        },
        {
            id: 5,
            orderNumber: 'ORD-6129',
            customerName: 'Manila Ocean Park Office',
            address: 'Behind Quirino Grandstand, Ermita, Manila',
            phone: '+63 917 567 8901',
            items: 20,
            priority: 'High',
            estimatedTime: '12:30 PM',
            status: 'Pending',
            coordinates: { lat: 14.5789, lng: 120.9756 },
            stopNumber: 5,
            itemDetails: ['Storage Cabinets (10 units)', 'Office Desks (8 units)', 'Swivel Chairs (12 units)'],
            driverNotes: 'Large delivery. Will need building loading dock access. Contact security 30 mins prior.',
            contactPerson: 'Ana Garcia',
        },
        {
            id: 6,
            orderNumber: 'ORD-7432',
            customerName: 'Eastwood City Corporate Plaza',
            address: 'Libis, Quezon City, Metro Manila',
            phone: '+63 917 678 9012',
            items: 10,
            priority: 'Medium',
            estimatedTime: '1:15 PM',
            status: 'Pending',
            coordinates: { lat: 14.6090, lng: 121.0775 },
            stopNumber: 6,
            itemDetails: ['Projectors (2 units)', 'Whiteboards (3 units)', 'Office Chairs (5 units)'],
            driverNotes: 'Delivery to Tower 2, 12th floor. Building requires advance notification.',
            contactPerson: 'Michael Tan',
        },
        {
            id: 7,
            orderNumber: 'ORD-8547',
            customerName: 'Alabang Town Center Office',
            address: 'Ayala Alabang, Muntinlupa City',
            phone: '+63 917 789 0123',
            items: 9,
            priority: 'Medium',
            estimatedTime: '2:00 PM',
            status: 'Pending',
            coordinates: { lat: 14.4198, lng: 121.0395 },
            stopNumber: 7,
            itemDetails: ['Ergonomic Chairs (5 units)', 'Standing Desks (4 units)'],
            driverNotes: 'South route delivery. Customer office hours until 5 PM.',
            contactPerson: 'Patricia Lim',
        },
        {
            id: 8,
            orderNumber: 'ORD-9183',
            customerName: 'Mall of Asia Corporate Office',
            address: 'Seaside Boulevard, Pasay City',
            phone: '+63 917 890 1234',
            items: 14,
            priority: 'Low',
            estimatedTime: '2:45 PM',
            status: 'Pending',
            coordinates: { lat: 14.5356, lng: 120.9823 },
            stopNumber: 8,
            itemDetails: ['Computer Accessories Bundle (10 boxes)', 'Networking Equipment (4 units)'],
            driverNotes: 'Final stop. Use service entrance at Tower B. Contact loading bay supervisor.',
            contactPerson: 'David Santos',
        },
    ];

    const navigationItems = [
        { name: 'Dashboard', href: '/dashboard', icon: Home },
        { name: 'Inventory', href: '/inventory', icon: Package },
        { name: 'Deliveries', href: '/deliveries', icon: Truck },
        { name: 'Delivery Map', href: '/delivery-map', icon: MapPinned },
        { name: 'Purchase Orders', href: '/purchase-orders', icon: ShoppingCart },
        { name: 'Warehouse Locations', href: '/warehouse-locations', icon: MapPin },
        { name: 'Reports', href: '/reports', icon: BarChart3 },
        { name: 'Settings', href: '/settings', icon: Settings },
    ];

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

    const handleOptimizeRoute = () => {
        setRouteOptimized(true);
        // Simulate route optimization
        setTimeout(() => {
            alert('Route optimized! Estimated time savings: 35 minutes');
        }, 500);
    };

    const handleDeliveryClick = (delivery: Delivery) => {
        setSelectedDeliveryDetails(delivery);
        setIsDetailsModalOpen(true);
    };

    const totalDistance = routeOptimized ? 42.3 : 58.7;
    const estimatedTime = routeOptimized ? '5h 45m' : '7h 20m';
    const timeSaved = routeOptimized ? 95 : 0;

    // Initialize map
    useEffect(() => {
        if (!mapRef.current || mapInstance.current) return;

        // Create map centered on Metro Manila
        const map = L.map(mapRef.current).setView([14.5995, 120.9842], 12);

        // Add OpenStreetMap tile layer
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 19,
        }).addTo(map);

        mapInstance.current = map;

        // Create custom icons for different statuses
        const createNumberedIcon = (number: number, status: string, isProgress: boolean = false) => {
            const color = status === 'Delivered' ? '#16a34a' : 
                         status === 'In Transit' ? '#3b82f6' : '#43D6F9';
            
            const size = isProgress ? 50 : 40;
            const fontSize = isProgress ? '18px' : '14px';
            
            return L.divIcon({
                className: 'custom-div-icon',
                html: `
                    <div style="
                        position: relative;
                        width: ${size}px;
                        height: ${size}px;
                    ">
                        <div style="
                            width: 100%;
                            height: 100%;
                            background: ${color};
                            border: 4px solid white;
                            border-radius: 50%;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            box-shadow: 0 4px 6px rgba(0,0,0,0.3);
                            font-weight: bold;
                            color: white;
                            font-size: ${fontSize};
                            font-family: Inter, sans-serif;
                            ${isProgress ? 'animation: pulse 2s infinite;' : ''}
                        ">
                            ${isProgress ? '🚚' : number}
                        </div>
                        ${isProgress ? `
                            <div style="
                                position: absolute;
                                top: -8px;
                                right: -8px;
                                width: 20px;
                                height: 20px;
                                background: #16a34a;
                                border: 2px solid white;
                                border-radius: 50%;
                                display: flex;
                                align-items: center;
                                justify-content: center;
                                font-size: 10px;
                            ">✓</div>
                        ` : ''}
                    </div>
                    <style>
                        @keyframes pulse {
                            0%, 100% { transform: scale(1); }
                            50% { transform: scale(1.1); }
                        }
                    </style>
                `,
                iconSize: [size, size],
                iconAnchor: [size / 2, size / 2],
            });
        };

        // Add markers for each delivery
        const markers: L.Marker[] = [];
        deliveries.forEach((delivery) => {
            const icon = createNumberedIcon(delivery.stopNumber, delivery.status);
            const marker = L.marker([delivery.coordinates.lat, delivery.coordinates.lng], { icon })
                .addTo(map)
                .bindPopup(`
                    <div style="font-family: Inter, sans-serif; min-width: 200px;">
                        <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 8px;">
                            <div>
                                <strong style="font-size: 14px; color: #030303;">Stop ${delivery.stopNumber}</strong>
                                <p style="font-size: 13px; color: #2C323F; margin: 2px 0 0 0; font-weight: 600;">${delivery.customerName}</p>
                            </div>
                        </div>
                        <p style="font-size: 12px; color: #868C99; margin: 4px 0; line-height: 1.4;">📍 ${delivery.address}</p>
                        <div style="display: flex; gap: 12px; margin: 8px 0;">
                            <p style="font-size: 12px; color: #2C323F; margin: 0;"><strong>Items:</strong> ${delivery.items}</p>
                            <p style="font-size: 12px; color: #2C323F; margin: 0;"><strong>ETA:</strong> ${delivery.estimatedTime}</p>
                        </div>
                        <span style="
                            font-size: 11px; 
                            padding: 4px 10px; 
                            border-radius: 12px; 
                            background: ${delivery.status === 'Delivered' ? '#dcfce7' : delivery.status === 'In Transit' ? '#dbeafe' : '#f3f4f6'}; 
                            color: ${delivery.status === 'Delivered' ? '#16a34a' : delivery.status === 'In Transit' ? '#2563eb' : '#6b7280'}; 
                            display: inline-block; 
                            margin-top: 6px;
                            font-weight: 600;
                        ">${delivery.status}</span>
                    </div>
                `, {
                    maxWidth: 300,
                    className: 'custom-popup'
                });

            marker.on('click', () => {
                handleDeliveryClick(delivery);
            });

            markers.push(marker);
        });

        markersRef.current = markers;

        // Draw route lines with completed and remaining sections
        const allCoordinates: [number, number][] = deliveries.map((d) => [
            d.coordinates.lat,
            d.coordinates.lng,
        ]);

        // Completed route (green solid line) - stops 1-2 are delivered
        const completedDeliveries = deliveries.filter(d => d.status === 'Delivered');
        if (completedDeliveries.length > 0) {
            const completedCoords: [number, number][] = completedDeliveries.map((d) => [
                d.coordinates.lat,
                d.coordinates.lng,
            ]);
            
            const completedRoute = L.polyline(completedCoords, {
                color: '#16a34a',
                weight: 5,
                opacity: 0.8,
            }).addTo(map);
            
            completedRouteRef.current = completedRoute;
        }

        // Remaining route (blue dashed line)
        const currentDeliveryIndex = deliveries.findIndex(d => d.status === 'In Transit');
        if (currentDeliveryIndex !== -1) {
            const remainingCoords: [number, number][] = deliveries
                .slice(currentDeliveryIndex)
                .map((d) => [d.coordinates.lat, d.coordinates.lng]);
            
            const routeLine = L.polyline(remainingCoords, {
                color: routeOptimized ? '#16a34a' : '#3b82f6',
                weight: 4,
                opacity: 0.6,
                dashArray: '10, 10',
            }).addTo(map);

            routeLineRef.current = routeLine;

            // Add current position marker (truck icon)
            const currentDelivery = deliveries[currentDeliveryIndex];
            const progressIcon = createNumberedIcon(0, 'In Transit', true);
            const progressMarker = L.marker(
                [currentDelivery.coordinates.lat, currentDelivery.coordinates.lng],
                { icon: progressIcon, zIndexOffset: 1000 }
            ).addTo(map);
            
            progressMarker.bindPopup(`
                <div style="font-family: Inter, sans-serif; text-align: center;">
                    <strong style="font-size: 14px; color: #3b82f6;">🚚 Driver Current Location</strong>
                    <p style="font-size: 12px; color: #2C323F; margin: 6px 0;">${driverInfo.name}</p>
                    <p style="font-size: 11px; color: #868C99; margin: 4px 0;">En route to Stop ${currentDelivery.stopNumber}</p>
                    <p style="font-size: 13px; color: #16a34a; margin: 6px 0 0 0; font-weight: 600;">ETA: ${currentDelivery.estimatedTime}</p>
                </div>
            `);
            
            progressMarkerRef.current = progressMarker;
        } else {
            // All remaining stops (pending)
            const routeLine = L.polyline(allCoordinates, {
                color: routeOptimized ? '#16a34a' : '#43D6F9',
                weight: 4,
                opacity: 0.6,
                dashArray: '10, 10',
            }).addTo(map);

            routeLineRef.current = routeLine;
        }

        // Add route direction arrows
        deliveries.forEach((delivery, index) => {
            if (index < deliveries.length - 1) {
                const start = [delivery.coordinates.lat, delivery.coordinates.lng] as [number, number];
                const end = [deliveries[index + 1].coordinates.lat, deliveries[index + 1].coordinates.lng] as [number, number];
                
                const midLat = (start[0] + end[0]) / 2;
                const midLng = (start[1] + end[1]) / 2;
                
                const angle = Math.atan2(end[1] - start[1], end[0] - start[0]) * 180 / Math.PI;
                
                const arrowIcon = L.divIcon({
                    className: 'arrow-icon',
                    html: `
                        <div style="
                            transform: rotate(${angle}deg);
                            color: ${delivery.status === 'Delivered' ? '#16a34a' : '#3b82f6'};
                            font-size: 20px;
                        ">➤</div>
                    `,
                    iconSize: [20, 20],
                    iconAnchor: [10, 10],
                });
                
                L.marker([midLat, midLng], { icon: arrowIcon, interactive: false }).addTo(map);
            }
        });

        // Fit map to show all markers
        const bounds = L.latLngBounds(allCoordinates);
        map.fitBounds(bounds, { padding: [50, 50] });

        // Add custom CSS for popup styling
        const style = document.createElement('style');
        style.textContent = `
            .custom-popup .leaflet-popup-content-wrapper {
                border-radius: 12px;
                box-shadow: 0 10px 25px rgba(0,0,0,0.15);
            }
            .custom-popup .leaflet-popup-content {
                margin: 12px;
            }
            .custom-popup .leaflet-popup-tip {
                box-shadow: 0 3px 14px rgba(0,0,0,0.15);
            }
        `;
        document.head.appendChild(style);

        return () => {
            map.remove();
            mapInstance.current = null;
            document.head.removeChild(style);
        };
    }, []);

    // Update route line when optimization changes
    useEffect(() => {
        if (routeLineRef.current) {
            routeLineRef.current.setStyle({
                color: routeOptimized ? '#16a34a' : '#3b82f6',
                weight: routeOptimized ? 5 : 4,
                opacity: routeOptimized ? 0.8 : 0.6,
                dashArray: routeOptimized ? undefined : '10, 10',
            });
        }
    }, [routeOptimized]);

    return (
        <>
            <Head title="Delivery Map">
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
                                const isActive = item.href === '/delivery-map';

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
                            <div>
                                <h1 className="font-manrope text-2xl font-bold text-[#030303]">
                                    Smart Delivery Route
                                </h1>
                                <p className="font-inter text-sm text-[#868C99]">
                                    Driver: {driverInfo.name} • Vehicle: {driverInfo.vehicleId}
                                </p>
                            </div>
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
                                            {driverInfo.name}
                                        </p>
                                        <p className="font-inter text-xs text-[#868C99]">Delivery Driver</p>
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
                        {/* Route Statistics */}
                        <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-5">
                            <div className="rounded-xl bg-gradient-to-br from-[#43D6F9] to-[#2BB8E0] p-5 text-white shadow-lg">
                                <div className="mb-2 flex items-center justify-between">
                                    <Navigation size={24} />
                                    {routeOptimized && (
                                        <span className="rounded-full bg-white/20 px-2 py-1 text-xs font-semibold">
                                            Optimized
                                        </span>
                                    )}
                                </div>
                                <p className="mb-1 text-sm opacity-90">Total Distance</p>
                                <p className="font-manrope text-2xl font-bold">{totalDistance} mi</p>
                            </div>

                            <div className="rounded-xl bg-white p-5 shadow-md">
                                <Clock size={24} className="mb-2 text-[#43D6F9]" />
                                <p className="mb-1 font-inter text-sm text-[#868C99]">Est. Time</p>
                                <p className="font-manrope text-2xl font-bold text-[#030303]">
                                    {estimatedTime}
                                </p>
                            </div>

                            <div className="rounded-xl bg-white p-5 shadow-md">
                                <Package size={24} className="mb-2 text-[#43D6F9]" />
                                <p className="mb-1 font-inter text-sm text-[#868C99]">Total Stops</p>
                                <p className="font-manrope text-2xl font-bold text-[#030303]">
                                    {deliveries.length}
                                </p>
                            </div>

                            <div className="rounded-xl bg-white p-5 shadow-md">
                                <CheckCircle size={24} className="mb-2 text-green-500" />
                                <p className="mb-1 font-inter text-sm text-[#868C99]">Completed</p>
                                <p className="font-manrope text-2xl font-bold text-[#030303]">
                                    {driverInfo.completedDeliveries}/{driverInfo.totalDeliveries}
                                </p>
                            </div>

                            <div className="rounded-xl bg-white p-5 shadow-md">
                                <TrendingUp size={24} className="mb-2 text-green-500" />
                                <p className="mb-1 font-inter text-sm text-[#868C99]">Time Saved</p>
                                <p className="font-manrope text-2xl font-bold text-green-600">
                                    {timeSaved} min
                                </p>
                            </div>
                        </div>

                        {/* Main Content Grid */}
                        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                            {/* Map Section */}
                            <div className="lg:col-span-2">
                                <div className="rounded-xl bg-white p-6 shadow-md">
                                    <div className="mb-4 flex items-center justify-between">
                                        <h2 className="font-manrope text-xl font-bold text-[#030303]">
                                            Route Map
                                        </h2>
                                        <button
                                            onClick={handleOptimizeRoute}
                                            disabled={routeOptimized}
                                            className={`flex items-center gap-2 rounded-full px-5 py-2.5 font-inter text-sm font-semibold transition-all ${
                                                routeOptimized
                                                    ? 'bg-green-100 text-green-700 cursor-not-allowed'
                                                    : 'bg-[#43D6F9] text-white hover:bg-[#43D6F9]/90 hover:shadow-lg'
                                            }`}
                                        >
                                            <Zap size={16} strokeWidth={2.5} />
                                            {routeOptimized ? 'Route Optimized' : 'Optimize Route'}
                                        </button>
                                    </div>

                                    {/* Real Leaflet Map */}
                                    <div 
                                        ref={mapRef}
                                        className="h-[600px] rounded-lg overflow-hidden shadow-lg"
                                        style={{ zIndex: 1 }}
                                    ></div>
                                </div>
                            </div>

                            {/* Delivery List */}
                            <div className="lg:col-span-1">
                                <div className="rounded-xl bg-white p-6 shadow-md">
                                    <h2 className="mb-4 font-manrope text-xl font-bold text-[#030303]">
                                        Delivery Stops
                                    </h2>

                                    <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
                                        {deliveries.map((delivery) => (
                                            <button
                                                key={delivery.id}
                                                onClick={() => handleDeliveryClick(delivery)}
                                                onMouseEnter={() => setSelectedDelivery(delivery.id)}
                                                onMouseLeave={() => setSelectedDelivery(null)}
                                                className={`w-full rounded-lg border-2 p-4 text-left transition-all hover:shadow-md ${
                                                    selectedDelivery === delivery.id
                                                        ? 'border-[#43D6F9] bg-[#43D6F9]/5'
                                                        : 'border-[#E2E4EB] bg-white hover:border-[#43D6F9]/30'
                                                }`}
                                            >
                                                <div className="mb-2 flex items-start justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <div
                                                            className={`flex h-7 w-7 items-center justify-center rounded-full text-white ${
                                                                delivery.status === 'Delivered'
                                                                    ? 'bg-green-500'
                                                                    : delivery.status === 'In Transit'
                                                                      ? 'bg-blue-500'
                                                                      : 'bg-[#43D6F9]'
                                                            }`}
                                                        >
                                                            <span className="font-inter text-xs font-bold">
                                                                {delivery.stopNumber}
                                                            </span>
                                                        </div>
                                                        <span
                                                            className={`rounded-full border px-2 py-0.5 font-inter text-xs font-medium ${getPriorityColor(delivery.priority)}`}
                                                        >
                                                            {delivery.priority}
                                                        </span>
                                                    </div>
                                                    <span
                                                        className={`rounded-full px-2 py-1 font-inter text-xs font-medium ${getStatusColor(delivery.status)}`}
                                                    >
                                                        {delivery.status}
                                                    </span>
                                                </div>

                                                <h3 className="mb-1 font-inter text-sm font-semibold text-[#030303]">
                                                    {delivery.customerName}
                                                </h3>

                                                <div className="space-y-1">
                                                    <div className="flex items-start gap-2">
                                                        <MapPin
                                                            size={14}
                                                            className="mt-0.5 flex-shrink-0 text-[#868C99]"
                                                        />
                                                        <p className="font-inter text-xs text-[#868C99]">
                                                            {delivery.address}
                                                        </p>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Phone
                                                            size={14}
                                                            className="flex-shrink-0 text-[#868C99]"
                                                        />
                                                        <p className="font-inter text-xs text-[#868C99]">
                                                            {delivery.phone}
                                                        </p>
                                                    </div>
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-2">
                                                            <Package
                                                                size={14}
                                                                className="flex-shrink-0 text-[#868C99]"
                                                            />
                                                            <p className="font-inter text-xs text-[#868C99]">
                                                                {delivery.items} items
                                                            </p>
                                                        </div>
                                                        <div className="flex items-center gap-1 text-[#43D6F9]">
                                                            <Clock size={14} />
                                                            <p className="font-inter text-xs font-medium">
                                                                {delivery.estimatedTime}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </main>
                </div>

                {/* Delivery Details Modal */}
                <DeliveryDetailsModal
                    isOpen={isDetailsModalOpen}
                    onClose={() => setIsDetailsModalOpen(false)}
                    delivery={selectedDeliveryDetails}
                />
            </div>
        </>
    );
}
