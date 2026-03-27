import { Head, usePage } from '@inertiajs/react';
import { ReactNode, useState } from 'react';
import HeaderBar from './header-bar';
import Sidebar from './sidebar';

interface DashboardLayoutProps {
    title: string;
    children: ReactNode;
}

interface PageProps extends Record<string, unknown> {
    auth?: {
        user: {
            name: string;
            email: string;
        };
    };
}

export default function DashboardLayout({
    title,
    children,
}: DashboardLayoutProps) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const { auth } = usePage<PageProps>().props;

    return (
        <>
            <Head title={title}>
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
                <Sidebar
                    isOpen={isSidebarOpen}
                    currentPath={window.location.pathname}
                />

                {/* Main Content Area */}
                <div
                    className={`transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-20'}`}
                >
                    {/* Header Bar */}
                    <HeaderBar
                        title={title}
                        onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        userName={auth?.user?.name}
                        userEmail={auth?.user?.email}
                    />

                    {/* Page Content */}
                    <main className="p-6">{children}</main>
                </div>
            </div>
        </>
    );
}
