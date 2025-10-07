'use client';
import { useState } from 'react';
import Link from 'next/link';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { mockTickets, mockUsers } from '@/lib/mock-data';
import type { Ticket, TicketStatus, TicketPriority } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const StatusBadge = ({ status }: { status: TicketStatus }) => {
  const statusStyles: Record<TicketStatus, string> = {
    New: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
    Assigned: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
    'Waiting on customer': 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300',
    'Solution offered': 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
    Closed: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
  };
  return <Badge className={`capitalize ${statusStyles[status]}`}>{status}</Badge>;
};

const PriorityBadge = ({ priority }: { priority: TicketPriority }) => {
    const priorityStyles: Record<TicketPriority, string> = {
      Low: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
      Medium: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
      High: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
      Critical: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
    };
    return <Badge className={`capitalize ${priorityStyles[priority]}`}>{priority}</Badge>;
};

const TicketTable = ({ tickets }: { tickets: Ticket[] }) => (
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead className="w-[100px]">ID</TableHead>
        <TableHead>Title</TableHead>
        <TableHead>Status</TableHead>
        <TableHead>Priority</TableHead>
        <TableHead className="hidden md:table-cell">Last Updated</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      {tickets.map((ticket) => (
        <TableRow key={ticket.id} className="cursor-pointer">
          <TableCell className="font-medium">
            <Link href={`/tickets/${ticket.id}`} className="hover:underline text-primary">{ticket.id}</Link>
          </TableCell>
          <TableCell>
            <Link href={`/tickets/${ticket.id}`} className="hover:underline">
              <div className="font-medium">{ticket.title}</div>
              <div className="text-sm text-muted-foreground">{ticket.category.name}</div>
            </Link>
          </TableCell>
          <TableCell>
            <StatusBadge status={ticket.status} />
          </TableCell>
          <TableCell>
            <PriorityBadge priority={ticket.priority} />
          </TableCell>
          <TableCell className="hidden md:table-cell">
            {formatDistanceToNow(ticket.updatedAt, { addSuffix: true })}
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
);

export default function DashboardPage() {
  const { user } = useAuth();
  const [tickets] = useState<Ticket[]>(mockTickets);

  const userTickets = tickets.filter(t => t.createdBy.id === user?.id);
  const agentTickets = tickets.filter(t => t.assignee?.id === user?.id);
  const unassignedTickets = tickets.filter(t => !t.assignee && t.status === 'New');
  
  const getTabsForRole = () => {
    switch (user?.role) {
      case 'ADMIN':
        return ['All', 'Unassigned', 'New', 'Closed'];
      case 'AGENT':
        return ['My Tickets', 'Unassigned', 'All'];
      case 'USER':
      default:
        return ['My Tickets', 'Open', 'Closed'];
    }
  };

  const getTicketsForTab = (tab: string) => {
    switch (tab) {
        case 'My Tickets':
            return user?.role === 'USER' ? userTickets : agentTickets;
        case 'Open':
            return userTickets.filter(t => t.status !== 'Closed');
        case 'Unassigned':
            return unassignedTickets;
        case 'New':
            return tickets.filter(t => t.status === 'New');
        case 'Closed':
            return (user?.role === 'USER' ? userTickets : tickets).filter(t => t.status === 'Closed');
        case 'All':
        default:
            return tickets;
    }
  }
  
  const tabs = getTabsForRole();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {user?.name}. Here&apos;s a look at your support tickets.
          </p>
        </div>
        <Link href="/tickets/new" passHref>
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            New Ticket
          </Button>
        </Link>
      </div>

      <Card>
        <CardContent className="p-0">
          <Tabs defaultValue={tabs[0]}>
            <div className="px-6 pt-4">
              <TabsList>
                {tabs.map(tab => (
                    <TabsTrigger key={tab} value={tab}>{tab}</TabsTrigger>
                ))}
              </TabsList>
            </div>
            {tabs.map(tab => (
                <TabsContent key={tab} value={tab} className="m-0">
                    <TicketTable tickets={getTicketsForTab(tab)} />
                </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
