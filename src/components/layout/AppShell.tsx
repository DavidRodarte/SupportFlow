'use client';
import { usePathname } from 'next/navigation';
import { Header } from '@/components/layout/header';
import { MainSidebar } from '@/components/layout/main-sidebar';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';

export function AppShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isAuthRoute = pathname.startsWith('/login') || pathname.startsWith('/signup');

    if (isAuthRoute) {
        return <>{children}</>;
    }

    return (
        <SidebarProvider>
            <MainSidebar />
            <SidebarInset>
                <Header />
                <main className="flex-1 p-4 md:p-6">{children}</main>
            </SidebarInset>
        </SidebarProvider>
    );
}
