'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { useAuth } from '@/hooks/use-auth';
import { Home, PlusCircle, Users, Settings, LogOut, Ticket, LayoutDashboard, Tag } from 'lucide-react';
import { Logo } from '../icons/logo';
import { Button } from '../ui/button';

export function MainSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  
  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['USER', 'AGENT', 'ADMIN'] },
    { href: '/tickets/new', label: 'New Ticket', icon: PlusCircle, roles: ['USER', 'AGENT', 'ADMIN'] },
    { href: '/admin/users', label: 'Users', icon: Users, roles: ['ADMIN'] },
    { href: '/admin/categories', label: 'Categories', icon: Tag, roles: ['ADMIN'] },
  ];

  return (
    <Sidebar>
      <SidebarHeader>
        <Link href="/dashboard" className="flex items-center gap-2.5 font-semibold text-lg text-sidebar-foreground">
          <Logo className="h-7 w-7" />
          <span className="duration-200 group-data-[collapsible=icon]:hidden">SupportFlow</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {navItems.map((item) =>
            user && item.roles.includes(user.role) ? (
              <SidebarMenuItem key={item.href}>
                <Link href={item.href} legacyBehavior passHref>
                  <SidebarMenuButton
                    isActive={pathname === item.href}
                    tooltip={item.label}
                  >
                    <item.icon />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            ) : null
          )}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="group-data-[collapsible=icon]:hidden">
        <p className="text-xs text-sidebar-foreground/70">&copy; 2024 SupportFlow</p>
      </SidebarFooter>
    </Sidebar>
  );
}
