# **App Name**: SupportFlow

## Core Features:

- User Authentication: Implement Firebase Authentication with Google and Email/Password providers.
- Ticket Submission: Allow users to submit tickets with title, category, priority, description, and up to 5 attachments (images/documents) via Cloud Storage.
- Role-Based Dashboards: Create different dashboards for Users, Support Agents, and Admins with role-specific functionalities.
- Ticket Status Management: Implement status transitions (New, Assigned, Waiting on customer, Solution offered, Closed) with notifications and activity logs.
- Ticket Assignment: Enable Support Agents and Admins to assign tickets to themselves or other agents.
- Internal Updates & Comments: Allow assignees to post internal updates (visible to agents/admins) and comments (visible to the user who created the ticket).
- Admin User Management: Admins can view all registered users, modify their roles, reset passwords, and block/unblock access.
- Admin Category Management: Admins can view, modify, add, and delete the ticket's categories

## Style Guidelines:

- Primary color: Deep blue (#3F51B5) to inspire confidence and stability.
- Background color: Light blue (#E8EAF6), a very desaturated version of the primary, for a clean, professional background.
- Accent color: Complementary orange (#FF9800) to provide contrast to the primary and call attention to important actions or information.
- Body and headline font: 'Inter' (sans-serif) for a modern, neutral, readable look in both headlines and body text.
- Use consistent and clear icons to represent ticket categories, priorities, and statuses.
- Prioritize a clean, intuitive layout for all dashboards with clear navigation and search functionalities.
- Use subtle animations (e.g., loading spinners, status transitions) to provide feedback to user interactions.