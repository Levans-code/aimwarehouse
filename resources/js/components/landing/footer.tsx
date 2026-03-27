export default function Footer() {
    return (
        <footer id="contact" className="bg-[#2C323F] px-4 py-12 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
                <div className="grid gap-8 md:grid-cols-3">
                    <div>
                        <h3 className="font-manrope text-xl font-bold text-white">
                            AIMHouse
                        </h3>
                        <p className="mt-2 font-inter text-sm text-[#868C99]">
                            A.I.M. Asia Integrated Machine Inc.
                        </p>
                    </div>

                    <div>
                        <h4 className="font-manrope text-sm font-semibold text-white">
                            Contact
                        </h4>
                        <p className="mt-2 font-inter text-sm text-[#868C99]">
                            info@aimhouse.com
                        </p>
                        <p className="mt-1 font-inter text-sm text-[#868C99]">
                            support@aimhouse.com
                        </p>
                    </div>

                    <div>
                        <h4 className="font-manrope text-sm font-semibold text-white">
                            Quick Links
                        </h4>
                        <ul className="mt-2 space-y-1">
                            <li>
                                <a
                                    href="#home"
                                    className="font-inter text-sm text-[#868C99] transition-colors hover:text-[#43D6F9]"
                                >
                                    Home
                                </a>
                            </li>
                            <li>
                                <a
                                    href="#about"
                                    className="font-inter text-sm text-[#868C99] transition-colors hover:text-[#43D6F9]"
                                >
                                    About
                                </a>
                            </li>
                            <li>
                                <a
                                    href="#features"
                                    className="font-inter text-sm text-[#868C99] transition-colors hover:text-[#43D6F9]"
                                >
                                    Features
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="mt-12 border-t border-[#868C99]/20 pt-8 text-center">
                    <p className="font-inter text-sm text-[#868C99]">
                        © {new Date().getFullYear()} AIMHouse. All rights
                        reserved.
                    </p>
                </div>
            </div>
        </footer>
    );
}
