import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email address.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
});

export const signupSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  email: z.string().email({ message: 'Please enter a valid email address.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
});

export const newTicketSchema = z.object({
  title: z.string().min(5, { message: 'Title must be at least 5 characters.' }),
  category: z.string().min(1, { message: 'Please select a category.' }),
  priority: z.string().min(1, { message: 'Please select a priority.' }),
  description: z.string().min(20, { message: 'Description must be at least 20 characters.' }),
});

export const commentSchema = z.object({
  content: z.string().min(1, { message: 'Comment cannot be empty.' }),
});

export const categorySchema = z.object({
  name: z.string().min(2, { message: 'Category name must be at least 2 characters.' }),
  description: z.string().optional(),
});
