'use client';
import { useMemo } from 'react';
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
import type { Ticket, TicketStatus, TicketPriority } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { PlusCircle, Loader2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where, orderBy, Query } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

const StatusBadge = ({ status }: { status: TicketStatus }) => {
  const statusStyles: Record<TicketStatus, string> = {
    New: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
    Assigned:
      'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
    'Waiting on customer':
      'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300',
    'Solution offered':
      'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
    Closed:
      'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
  };
  return (
    <Badge className={`capitalize ${statusStyles[status]}`}>{status}</Badge>
  );
};

const PriorityBadge = ({ priority }: { priority: TicketPriority }) => {
  const priorityStyles: Record<TicketPriority, string> = {
    Low: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    Medium:
      'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
    High: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
    Critical:
      'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
  };
  return (
    <Badge className={`capitalize ${priorityStyles[priority]}`}>{priority}</Badge>
  );
};

const TicketTable = ({ tickets, isLoading }: { tickets: Ticket[], isLoading: boolean }) => {
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (tickets.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-muted-foreground">No tickets found.</p>
      </div>
    );
  }
  
  return (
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
            <Link
              href={`/tickets/${ticket.id}`}
              className="hover:underline text-primary"
            >
              {ticket.id.substring(0, 7)}
            </Link>
          </TableCell>
          <TableCell>
            <Link href={`/tickets/${ticket.id}`} className="hover:underline">
              <div className="font-medium">{ticket.title}</div>
              <div className="text-sm text-muted-foreground">
                {/* Fallback for category name */}
                {ticket.categoryId}
              </div>
            </Link>
          </TableCell>
          <TableCell>
            <StatusBadge status={ticket.status} />
          </TableCell>
          <TableCell>
            <PriorityBadge priority={ticket.priority} />
          </TableCell>
          <TableCell className="hidden md:table-cell">
            {ticket.updatedAt ? formatDistanceToNow(new Date(ticket.updatedAt.seconds * 1000), { addSuffix: true }) : 'N/A'}
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
)};

export default function DashboardPage() {
  const { user, loading: userLoading } = useAuth();
  const router = useRouter();
  const firestore = useFirestore();

  useEffect(() => {
    if (!userLoading && !user) {
      router.push('/login');
    }
  }, [user, userLoading, router]);

  const ticketsQuery = useMemoFirebase(() => {
    if (userLoading || !firestore || !user?.id || !user?.role) return null;
    
    const ticketsCollection = collection(firestore, 'tickets');

    switch (user.role) {
      case 'ADMIN':
        return query(ticketsCollection, orderBy('updatedAt', 'desc'));
      case 'AGENT':
        return query(ticketsCollection, where('assigneeId', '==', user.id), orderBy('updatedAt', 'desc'));
      case 'USER':
      default:
        return query(ticketsCollection, where('creatorId', '==', user.id), orderBy('updatedAt', 'desc'));
    }
  }, [firestore, user?.id, user?.role, userLoading]);

  const unassignedTicketsQuery = useMemoFirebase(() => {
    if (!firestore || !user?.role || !['ADMIN', 'AGENT'].includes(user.role)) return null;
    return query(collection(firestore, 'tickets'), where('assigneeId', '==', null), where('status', '==', 'New'), orderBy('updatedAt', 'desc'));
  }, [firestore, user?.role]);

  const { data: tickets, isLoading } = useCollection<Ticket>(ticketsQuery);
  const { data: unassignedTickets, isLoading: isLoadingUnassigned } = useCollection<Ticket>(unassignedTicketsQuery);

  const getTabsForRole = (role?: 'ADMIN' | 'AGENT' | 'USER') => {
    switch (role) {
      case 'ADMIN':
        return ['All', 'Unassigned', 'New', 'Closed'];
      case 'AGENT':
        return ['My Tickets', 'Unassigned', 'All'];
      case 'USER':
      default:
        return ['My Tickets', 'Open', 'Closed'];
    }
  };

  const tabs = useMemo(() => getTabsForRole(user?.role), [user?.role]);

  const filteredTickets = useMemo(() => {
    if (!tickets && user?.role !== 'ADMIN' && user?.role !== 'AGENT') return {};
    
    const roleTabs = tabs;
    const tabData: Record<string, Ticket[]> = {};
    const allTickets = tickets || [];

    roleTabs.forEach(tab => {
        switch (tab) {
            case 'My Tickets':
                tabData[tab] = allTickets; 
                break;
            case 'Open':
                tabData[tab] = allTickets.filter((t) => t.status !== 'Closed');
                break;
            case 'Unassigned':
                tabData[tab] = unassignedTickets || [];
                break;
            case 'New':
                tabData[tab] = allTickets.filter((t) => t.status === 'New');
                break;
            case 'Closed':
                tabData[tab] = allTickets.filter((t) => t.status === 'Closed');
                break;
            case 'All':
            default:
                tabData[tab] = allTickets;
                break;
        }
    });
    return tabData;

  }, [tickets, unassignedTickets, tabs, user?.role]);

  
  const overallLoading = userLoading || isLoading || (!!unassignedTicketsQuery && isLoadingUnassigned);

  if (userLoading || !user) {
     return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {user?.name}. Here&apos;s a look at your support
            tickets.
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
                {tabs.map((tab) => (
                  <TabsTrigger key={tab} value={tab}>
                    {tab}
                    <Badge className="ml-2 rounded-full">
                        {overallLoading ? '...' : filteredTickets[tab]?.length || 0}
                    </Badge>
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>
            {tabs.map((tab) => (
              <TabsContent key={tab} value={tab} className="m-0">
                <TicketTable tickets={filteredTickets[tab] || []} isLoading={overallLoading} />
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
