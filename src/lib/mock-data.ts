
import type { User, Category, Ticket, TicketStatus, TicketPriority } from '@/lib/types';

export const mockUsers: User[] = [
  { id: '1', name: 'Admin User', email: 'admin@supportflow.com', role: 'ADMIN', avatarUrl: 'https://picsum.photos/seed/user1/40/40' },
  { id: '2', name: 'Agent Smith', email: 'agent@supportflow.com', role: 'AGENT', avatarUrl: 'https://picsum.photos/seed/user2/40/40' },
  { id: '3', name: 'John Doe', email: 'user@supportflow.com', role: 'USER', avatarUrl: 'https://picsum.photos/seed/user3/40/40' },
  { id: '4', name: 'Jane Roe', email: 'jane@supportflow.com', role: 'USER', avatarUrl: 'https://picsum.photos/seed/user4/40/40' },
  { id: '5', name: 'Agent Jones', email: 'agent2@supportflow.com', role: 'AGENT', avatarUrl: 'https://picsum.photos/seed/user5/40/40' },
];

export const mockCategories: Category[] = [
  { id: '1', name: 'Billing', description: 'Issues related to payments, invoices, and subscriptions.' },
  { id: '2', name: 'Technical Support', description: 'Problems with product functionality or performance.' },
  { id: '3', name: 'General Inquiry', description: 'Non-urgent questions and feedback.' },
  { id: '4', name: 'Account Access', description: 'Issues with login, password reset, or account settings.' },
  { id: '5', name: 'Test', description: 'Test category.' },
  { id: '6', name: 'Software', description: 'Issues related to software.' },
  { id: '7', name: 'Hardware', description: 'Issues related to hardware.' },
  { id: '8', name: 'Connectivity', description: 'Issues related to network connectivity.' },
  { id: '9', name: 'Account', description: 'Issues related to user accounts.' },
];

const priorities: TicketPriority[] = ['Low', 'Medium', 'High', 'Critical'];
const statuses: TicketStatus[] = ['New', 'Assigned', 'Waiting on customer', 'Solution offered', 'Closed'];

export const mockTickets: Ticket[] = [
  {
    id: 'TKT-001',
    title: 'Cannot login to my account',
    description: 'I am trying to log in with my credentials but it says "Invalid email or password". I have tried resetting my password but did not receive an email. Please help, this is urgent!',
    status: 'Assigned',
    priority: 'High',
    category: mockCategories[3],
    createdBy: mockUsers[2],
    assignee: mockUsers[1],
    createdAt: new Date('2024-05-20T10:00:00Z'),
    updatedAt: new Date('2024-05-20T11:30:00Z'),
    attachments: [],
    comments: [
        { id: 'c1', author: mockUsers[1], content: "Looking into this now. I will check the mail server logs.", isInternal: true, createdAt: new Date('2024-05-20T10:15:00Z') },
        { id: 'c2', author: mockUsers[1], content: "Hi John, we're investigating your login issue. We'll update you shortly.", isInternal: false, createdAt: new Date('2024-05-20T10:16:00Z') },
    ],
  },
  {
    id: 'TKT-002',
    title: 'Question about latest invoice',
    description: 'My invoice for this month seems higher than usual. Can you provide a breakdown of the charges?',
    status: 'Waiting on customer',
    priority: 'Medium',
    category: mockCategories[0],
    createdBy: mockUsers[3],
    assignee: mockUsers[4],
    createdAt: new Date('2024-05-19T14:22:00Z'),
    updatedAt: new Date('2024-05-19T16:00:00Z'),
    attachments: [{ id: 'a1', fileName: 'invoice_may.pdf', url: '#', size: 128000 }],
    comments: [
        { id: 'c3', author: mockUsers[4], content: "Hi Jane, I've reviewed your invoice. The additional charge is for the 'Pro Add-on' you enabled last month. Did you want to disable that?", isInternal: false, createdAt: new Date('2024-05-19T16:00:00Z') },
    ],
  },
  {
    id: 'TKT-003',
    title: 'Feature request: Dark mode',
    description: 'The app is great, but a dark mode would be much easier on the eyes, especially at night. Please consider adding it.',
    status: 'Solution offered',
    priority: 'Low',
    category: mockCategories[2],
    createdBy: mockUsers[2],
    assignee: mockUsers[1],
    createdAt: new Date('2024-05-18T09:00:00Z'),
    updatedAt: new Date('2024-05-18T12:45:00Z'),
    attachments: [],
    comments: [],
  },
   {
    id: 'TKT-004',
    title: 'Website is down',
    description: 'I cannot access our main website, it shows a 503 error. This is affecting all our customers.',
    status: 'New',
    priority: 'Critical',
    category: mockCategories[1],
    createdBy: mockUsers[3],
    assignee: null,
    createdAt: new Date('2024-05-21T08:00:00Z'),
    updatedAt: new Date('2024-05-21T08:00:00Z'),
    attachments: [],
    comments: [],
  },
  {
    id: 'TKT-05',
    title: 'Subscription cancellation',
    description: 'I would like to cancel my subscription at the end of the current billing period.',
    status: 'Closed',
    priority: 'Medium',
    category: mockCategories[0],
    createdBy: mockUsers[2],
    assignee: mockUsers[4],
    createdAt: new Date('2024-04-15T11:00:00Z'),
    updatedAt: new Date('2024-04-16T10:00:00Z'),
    attachments: [],
    comments: [],
  },
];
