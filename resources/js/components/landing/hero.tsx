import { register } from '@/routes';
import { Link } from '@inertiajs/react';

export default function Hero() {
    return (
        <section
            id="home"
            className="bg-[#EFF1F5] px-4 py-20 sm:px-6 lg:px-8"
        >
            <div className="mx-auto max-w-7xl">
                <div className="grid items-center gap-12 lg:grid-cols-2">
                    <div className="space-y-8">
                        <h1 className="font-manrope text-5xl font-bold leading-tight text-[#030303] lg:text-6xl">
                            AIMHouse — Smart, Modern, and Efficient Warehouse
                            Management
                        </h1>
                        <p className="font-inter text-lg leading-relaxed text-[#868C99]">
                            Real-time visibility, accurate stock tracking, and a
                            dashboard built for speed. Manage your inventory
                            with confidence and precision.
                        </p>
                        <div className="flex flex-wrap gap-4">
                            <Link
                                href={register()}
                                className="rounded-full bg-[#43D6F9] px-8 py-4 font-inter text-base font-semibold text-white transition-all hover:bg-[#43D6F9]/90 hover:shadow-xl"
                            >
                                Get Started
                            </Link>
                            <button className="rounded-full border-2 border-[#2C323F] px-8 py-4 font-inter text-base font-semibold text-[#2C323F] transition-all hover:bg-[#2C323F] hover:text-white">
                                Watch Demo
                            </button>
                        </div>
                    </div>

                    <div className="relative">
                        <div className="aspect-[4/3] w-full overflow-hidden rounded-3xl bg-gradient-to-br from-[#43D6F9]/20 to-[#E2E4EB] shadow-2xl">
                            <div className="flex h-full items-center justify-center">
                                <div className="text-center">
                                    <svg
                                        className="mx-auto h-24 w-24 text-[#43D6F9]/40"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={1.5}
                                            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                                        />
                                    </svg>
                                    <p className="mt-4 font-inter text-sm text-[#868C99]">
                                        Dashboard Preview
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
