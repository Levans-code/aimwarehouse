import { login, register } from '@/routes';
import { Link } from '@inertiajs/react';

export default function Navbar() {
    return (
        <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex h-20 items-center justify-between">
                    <div className="flex items-center">
                        <Link
                            href="/"
                            className="font-manrope text-2xl font-bold text-[#030303]"
                        >
                            AIMHouse
                        </Link>
                    </div>

                    <div className="hidden items-center space-x-8 md:flex">
                        <a
                            href="#home"
                            className="font-inter text-sm font-medium text-[#2C323F] transition-colors hover:text-[#43D6F9]"
                        >
                            Home
                        </a>
                        <a
                            href="#about"
                            className="font-inter text-sm font-medium text-[#2C323F] transition-colors hover:text-[#43D6F9]"
                        >
                            About
                        </a>
                        <a
                            href="#features"
                            className="font-inter text-sm font-medium text-[#2C323F] transition-colors hover:text-[#43D6F9]"
                        >
                            Features
                        </a>
                        <a
                            href="#contact"
                            className="font-inter text-sm font-medium text-[#2C323F] transition-colors hover:text-[#43D6F9]"
                        >
                            Contact
                        </a>
                    </div>

                    <div className="flex items-center space-x-4">
                        <Link
                            href={login()}
                            className="rounded-full border-2 border-[#43D6F9] px-6 py-2.5 font-inter text-sm font-medium text-[#43D6F9] transition-all hover:bg-[#43D6F9] hover:text-white"
                        >
                            Login
                        </Link>
                        <Link
                            href={register()}
                            className="rounded-full bg-[#43D6F9] px-6 py-2.5 font-inter text-sm font-medium text-white transition-all hover:bg-[#43D6F9]/90 hover:shadow-lg"
                        >
                            Register
                        </Link>
                    </div>
                </div>
            </div>
        </nav>
    );
}
