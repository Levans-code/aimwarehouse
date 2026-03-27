import AboutSection from '@/components/landing/about-section';
import CTASection from '@/components/landing/cta-section';
import FeaturesSection from '@/components/landing/features-section';
import Footer from '@/components/landing/footer';
import HeroEnhanced from '@/components/landing/hero-enhanced';
import Navbar from '@/components/landing/navbar';
import { Head } from '@inertiajs/react';

export default function Welcome() {
    return (
        <>
            <Head title='AIM Warehouse - Professional Inventory Management'>
                <link rel='preconnect' href='https://fonts.googleapis.com' />
                <link
                    rel='preconnect'
                    href='https://fonts.gstatic.com'
                    crossOrigin='anonymous'
                />
                <link
                    href='https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800;900&family=Inter:wght@400;500;600;700;800&display=swap'
                    rel='stylesheet'
                />
            </Head>
            <div className='min-h-screen bg-white font-inter'>
                <Navbar />
                <HeroEnhanced />
                <AboutSection />
                <FeaturesSection />
                <CTASection />
                <Footer />
            </div>
        </>
    );
}
