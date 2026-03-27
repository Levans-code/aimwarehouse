import { register } from '@/routes';
import { Link } from '@inertiajs/react';

export default function CTASection() {
    return (
        <section className="bg-white px-4 py-20 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
                <div className="rounded-3xl bg-gradient-to-r from-[#43D6F9] to-[#43D6F9]/80 px-8 py-16 text-center shadow-2xl">
                    <h2 className="font-manrope text-4xl font-bold text-white lg:text-5xl">
                        Ready to modernize your warehouse?
                    </h2>
                    <p className="mx-auto mt-4 max-w-2xl font-inter text-lg text-white/90">
                        Join hundreds of businesses already using AIMHouse to
                        streamline their operations
                    </p>
                    <div className="mt-8">
                        <Link
                            href={register()}
                            className="inline-block rounded-full bg-white px-10 py-4 font-inter text-base font-semibold text-[#43D6F9] transition-all hover:bg-[#EFF1F5] hover:shadow-xl"
                        >
                            Register Now
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
