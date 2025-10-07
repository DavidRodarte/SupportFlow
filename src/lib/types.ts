export type UserRole = 'ADMIN' | 'AGENT' | 'USER';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl: string;
}

export type TicketStatus = 'New' | 'Assigned' | 'Waiting on customer' | 'Solution offered' | 'Closed';
export type TicketPriority = 'Low' | 'Medium' | 'High' | 'Critical';

export interface Attachment {
  id: string;
  fileName: string;
  url: string;
  size: number;
}

export interface Comment {
  id: string;
  author: Pick<User, 'id' | 'name' | 'avatarUrl'>;
  content: string;
  isInternal: boolean;
  createdAt: { seconds: number, nanoseconds: number };
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  category?: Category;
  categoryId: string;
  creatorId: string;
  createdBy?: Pick<User, 'id' | 'name' | 'avatarUrl'>;
  assigneeId: string | null;
  assignee?: Pick<User, 'id' | 'name' | 'avatarUrl'> | null;
  createdAt: { seconds: number, nanoseconds: number };
  updatedAt: { seconds: number, nanoseconds: number };
  attachments: Attachment[];
  comments?: Comment[];
  attachmentUrls?: string[];
}

export interface Category {
  id: string;
  name: string;
  description: string;
}
