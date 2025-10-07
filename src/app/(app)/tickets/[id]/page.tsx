'use client';
import { notFound } from 'next/navigation';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { mockTickets, mockUsers, mockCategories } from '@/lib/mock-data';
import type { Ticket, TicketStatus, TicketPriority, User, Comment as CommentType } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { format } from 'date-fns';
import { Paperclip, Send, User as UserIcon } from 'lucide-react';
import Link from 'next/link';

const getInitials = (name: string) => name.split(' ').map(n => n[0]).join('').toUpperCase();

const StatusBadge = ({ status }: { status: TicketStatus }) => {
  const statusStyles: Record<TicketStatus, string> = {
    New: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
    Assigned: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
    'Waiting on customer': 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300',
    'Solution offered': 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
    Closed: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
  };
  return <Badge className={`capitalize text-sm py-1 px-3 ${statusStyles[status]}`}>{status}</Badge>;
};

const Comment = ({ comment }: { comment: CommentType }) => (
    <div className={`flex gap-4 ${comment.isInternal ? 'pl-4 border-l-2 border-yellow-400 bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-r-lg' : ''}`}>
        <Avatar>
            <AvatarImage src={comment.author.avatarUrl} />
            <AvatarFallback>{getInitials(comment.author.name)}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
            <div className="flex items-center gap-2">
                <p className="font-semibold">{comment.author.name}</p>
                <p className="text-xs text-muted-foreground">{format(new Date(comment.createdAt.seconds * 1000), 'PPp')}</p>
                {comment.isInternal && <Badge variant="outline" className="text-yellow-600 border-yellow-500">Internal Note</Badge>}
            </div>
            <p className="text-sm mt-1">{comment.content}</p>
        </div>
    </div>
);


export default function TicketDetailPage({ params }: { params: { id: string } }) {
  const ticket: Ticket | undefined = mockTickets.find((t) => t.id === params.id);
  const { user } = useAuth();
  
  if (!ticket) {
    notFound();
  }
  
  const canViewInternal = user?.role === 'ADMIN' || user?.role === 'AGENT';

  return (
    <div className="grid md:grid-cols-3 gap-6">
      <div className="md:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <div className='flex justify-between items-start'>
                <div>
                    <CardTitle className="text-3xl">{ticket.title}</CardTitle>
                    <CardDescription className="mt-1">
                        Ticket #{ticket.id.substring(0,7)} opened on {format(new Date(ticket.createdAt.seconds * 1000), 'PP')}
                    </CardDescription>
                </div>
                <StatusBadge status={ticket.status} />
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{ticket.description}</p>
            {ticket.attachments.length > 0 && (
                <div className='mt-6'>
                    <h3 className='font-semibold text-sm mb-2'>Attachments</h3>
                    <div className='flex flex-wrap gap-2'>
                        {ticket.attachments.map(att => (
                            <Button key={att.id} variant="outline" asChild>
                                <Link href={att.url} target="_blank">
                                    <Paperclip className='mr-2 h-4 w-4' />
                                    {att.fileName}
                                </Link>
                            </Button>
                        ))}
                    </div>
                </div>
            )}
          </CardContent>
        </Card>

        <Card>
            <CardContent className="p-0">
                <Tabs defaultValue="comments">
                    <div className="p-4 border-b">
                       <TabsList>
                            <TabsTrigger value="comments">Comments</TabsTrigger>
                            {canViewInternal && <TabsTrigger value="internal">Internal Notes</TabsTrigger>}
                        </TabsList>
                    </div>
                    <TabsContent value="comments" className="p-6 space-y-6">
                        {ticket.comments?.filter(c => !c.isInternal).map(c => <Comment key={c.id} comment={c}/>)}
                        {ticket.comments?.filter(c => !c.isInternal).length === 0 && <p className='text-sm text-muted-foreground text-center'>No public comments yet.</p>}
                    </TabsContent>
                    {canViewInternal && (
                         <TabsContent value="internal" className="p-6 space-y-6">
                            {ticket.comments?.filter(c => c.isInternal).map(c => <Comment key={c.id} comment={c}/>)}
                             {ticket.comments?.filter(c => c.isInternal).length === 0 && <p className='text-sm text-muted-foreground text-center'>No internal notes yet.</p>}
                        </TabsContent>
                    )}
                </Tabs>
                 <div className="px-6 pb-6 border-t pt-6">
                    <div className="flex gap-4">
                        <Avatar>
                            <AvatarImage src={user?.avatarUrl} />
                            <AvatarFallback>{user ? getInitials(user.name) : 'U'}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 space-y-2">
                            <Textarea placeholder="Type your comment here..." />
                            <div className='flex justify-between items-center'>
                                {canViewInternal && <Badge variant="outline" className="text-yellow-600 border-yellow-500">Posting an Internal Note</Badge>}
                                <Button>
                                    <Send className="mr-2 h-4 w-4" />
                                    Post
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>

      </div>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Ticket Properties</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Category</span>
              <span>{mockCategories.find(c => c.id === ticket.categoryId)?.name || ticket.categoryId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Submitted by</span>
              <span>{mockUsers.find(u => u.id === ticket.creatorId)?.name || 'Unknown'}</span>
            </div>
             <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Assignee</span>
              {canViewInternal ? (
                <Select defaultValue={ticket.assigneeId || 'unassigned'}>
                    <SelectTrigger className='w-[180px]'>
                        <SelectValue placeholder="Unassigned" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="unassigned">Unassigned</SelectItem>
                        {mockUsers.filter(u => u.role !== 'USER').map(agent => (
                            <SelectItem key={agent.id} value={agent.id}>{agent.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
              ): (
                <span>{mockUsers.find(u=>u.id === ticket.assigneeId)?.name || 'Unassigned'}</span>
              )}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Priority</span>
               {canViewInternal ? (
                    <Select defaultValue={ticket.priority}>
                        <SelectTrigger className='w-[180px]'>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                           {(['Low', 'Medium', 'High', 'Critical'] as TicketPriority[]).map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                        </SelectContent>
                    </Select>
                ) : (
                    <Badge variant="outline">{ticket.priority}</Badge>
                )}
            </div>
            {canViewInternal && (
                <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Status</span>
                    <Select defaultValue={ticket.status}>
                        <SelectTrigger className='w-[180px]'>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                           {(['New', 'Assigned', 'Waiting on customer', 'Solution offered', 'Closed'] as TicketStatus[]).map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
