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
import { useAuth } from '@/hooks/use-auth';
import type { Ticket, TicketStatus, TicketPriority, User, Comment as CommentType, Category } from '@/lib/types';
import { format } from 'date-fns';
import { Paperclip, Send, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useDoc, useCollection, useFirestore, useMemoFirebase, useUser as useFirestoreUser } from '@/firebase';
import { doc, collection, query, where, orderBy } from 'firebase/firestore';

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

const Comment = ({ comment, author }: { comment: CommentType, author?: User }) => (
    <div className={`flex gap-4 ${comment.commentType === 'internal' ? 'pl-4 border-l-2 border-yellow-400 bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-r-lg' : ''}`}>
        <Avatar>
            <AvatarImage src={author?.avatarUrl} />
            <AvatarFallback>{author ? getInitials(author.name) : 'U'}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
            <div className="flex items-center gap-2">
                <p className="font-semibold">{author?.name || 'Loading...'}</p>
                <p className="text-xs text-muted-foreground">{comment.createdAt ? format(new Date(comment.createdAt.seconds * 1000), 'PPp') : 'Just now'}</p>
                {comment.commentType === 'internal' && <Badge variant="outline" className="text-yellow-600 border-yellow-500">Internal Note</Badge>}
            </div>
            <p className="text-sm mt-1">{comment.description}</p>
        </div>
    </div>
);


export default function TicketDetailPage({ params }: { params: { id: string } }) {
  const { user: authUser, loading: isAuthLoading } = useAuth();
  const firestore = useFirestore();
  
  const { data: user } = useFirestoreUser(authUser?.uid);

  const ticketRef = useMemoFirebase(() => firestore ? doc(firestore, 'tickets', params.id) : null, [firestore, params.id]);
  const { data: ticket, isLoading: isTicketLoading } = useDoc<Ticket>(ticketRef);

  const activitiesQuery = useMemoFirebase(() => firestore ? query(collection(firestore, `tickets/${params.id}/activities`), orderBy('createdAt', 'asc')) : null, [firestore, params.id]);
  const { data: activities, isLoading: areActivitiesLoading } = useCollection<CommentType>(activitiesQuery);

  const usersQuery = useMemoFirebase(() => {
    if(!firestore || !activities || activities.length === 0) return null;
    const userIds = [...new Set(activities.map(a => a.userId))];
    if (ticket?.creatorId) userIds.push(ticket.creatorId);
    if (ticket?.assigneeId) userIds.push(ticket.assigneeId);
    
    if (userIds.length === 0) return null;
    return query(collection(firestore, 'users'), where('id', 'in', userIds));
  }, [firestore, activities, ticket?.creatorId, ticket?.assigneeId]);

  const { data: users, isLoading: areUsersLoading } = useCollection<User>(usersQuery);
  const usersMap = useMemo(() => users?.reduce((acc, u) => ({...acc, [u.id]: u}), {} as Record<string, User>) || {}, [users]);

  const { data: categories } = useCollection<Category>(firestore ? collection(firestore, 'categories') : null);
  const category = useMemo(() => categories?.find(c => c.id === ticket?.categoryId), [categories, ticket]);
  
  const { data: agents } = useCollection<User>(firestore ? query(collection(firestore, 'users'), where('role', 'in', ['AGENT', 'ADMIN'])) : null);


  const isLoading = isAuthLoading || isTicketLoading || areActivitiesLoading || areUsersLoading;

  if (isLoading) {
    return <div className="flex h-64 items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }
  
  if (!ticket) {
    notFound();
  }
  
  const canViewInternal = user?.role === 'ADMIN' || user?.role === 'AGENT';
  const comments = activities?.filter(a => a.activityType === 'Comment') || [];

  return (
    <div className="grid md:grid-cols-3 gap-6">
      <div className="md:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <div className='flex justify-between items-start'>
                <div>
                    <CardTitle className="text-3xl">{ticket.title}</CardTitle>
                    <CardDescription className="mt-1">
                        Ticket #{ticket.id.substring(0,7)} opened on {ticket.createdAt ? format(new Date(ticket.createdAt.seconds * 1000), 'PP') : '...'}
                    </CardDescription>
                </div>
                <StatusBadge status={ticket.status} />
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{ticket.description}</p>
            {ticket.attachmentUrls && ticket.attachmentUrls.length > 0 && (
                <div className='mt-6'>
                    <h3 className='font-semibold text-sm mb-2'>Attachments</h3>
                    <div className='flex flex-wrap gap-2'>
                        {ticket.attachmentUrls.map((url, i) => (
                            <Button key={i} variant="outline" asChild>
                                <Link href={url} target="_blank">
                                    <Paperclip className='mr-2 h-4 w-4' />
                                    Attachment {i + 1}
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
                        {comments.filter(c => c.commentType !== 'internal').map(c => <Comment key={c.id} comment={c} author={usersMap[c.userId]}/>)}
                        {comments.filter(c => c.commentType !== 'internal').length === 0 && <p className='text-sm text-muted-foreground text-center'>No public comments yet.</p>}
                    </TabsContent>
                    {canViewInternal && (
                         <TabsContent value="internal" className="p-6 space-y-6">
                            {comments.filter(c => c.commentType === 'internal').map(c => <Comment key={c.id} comment={c} author={usersMap[c.userId]}/>)}
                             {comments.filter(c => c.commentType === 'internal').length === 0 && <p className='text-sm text-muted-foreground text-center'>No internal notes yet.</p>}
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
              <span>{category?.name || ticket.categoryId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Submitted by</span>
              <span>{usersMap[ticket.creatorId]?.name || 'Unknown'}</span>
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
                        {agents?.map(agent => (
                            <SelectItem key={agent.id} value={agent.id}>{agent.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
              ): (
                <span>{usersMap[ticket.assigneeId || '']?.name || 'Unassigned'}</span>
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
