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
  createdAt: Date;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  category: Category;
  createdBy: Pick<User, 'id' | 'name' | 'avatarUrl'>;
  assignee: Pick<User, 'id' | 'name' | 'avatarUrl'> | null;
  createdAt: Date;
  updatedAt: Date;
  attachments: Attachment[];
  comments: Comment[];
}

export interface Category {
  id: string;
  name: string;
  description: string;
}
