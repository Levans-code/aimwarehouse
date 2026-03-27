import { Bell, ChevronDown, Menu, Search, User } from 'lucide-react';
import { useState } from 'react';
import { Link } from '@inertiajs/react';
import { logout } from '@/routes';

interface HeaderBarProps {
    title: string;
    onMenuClick: () => void;
    userName?: string;
    userEmail?: string;
}

export default function HeaderBar({
    title,
    onMenuClick,
    userName = 'Admin User',
    userEmail = 'admin@aimhouse.com',
}: HeaderBarProps) {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    return (
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-[#E2E4EB] bg-white px-6 shadow-sm">
            {/* Left: Menu Toggle + Title */}
            <div className="flex items-center gap-4">
                <button
                    onClick={onMenuClick}
                    className="rounded-lg p-2 text-[#2C323F] transition-colors hover:bg-[#EFF1F5]"
                    aria-label="Toggle sidebar"
                >
                    <Menu size={24} />
                </button>
                <h1 className="font-manrope text-2xl font-bold text-[#030303]">
                    {title}
                </h1>
            </div>

            {/* Right: Search + Notifications + User */}
            <div className="flex items-center gap-4">
                {/* Search Bar */}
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

                {/* Notifications */}
                <button
                    className="relative rounded-lg p-2 text-[#2C323F] transition-colors hover:bg-[#EFF1F5]"
                    aria-label="Notifications"
                >
                    <Bell size={22} />
                    <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500"></span>
                </button>

                {/* User Avatar Dropdown */}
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
                                {userName}
                            </p>
                            <p className="font-inter text-xs text-[#868C99]">
                                {userEmail}
                            </p>
                        </div>
                        <ChevronDown
                            size={16}
                            className={`text-[#868C99] transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`}
                        />
                    </button>

                    {/* Dropdown Menu */}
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
    );
}
