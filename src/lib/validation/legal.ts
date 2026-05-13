import { z } from 'zod';

export const ClientSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  company: z.string().min(1, 'Company is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(7, 'Phone number is required'),
  status: z.enum(['Active', 'Inactive']),
});

export type ClientInput = z.infer<typeof ClientSchema>;

export const MatterSchema = z.object({
  clientId: z.string().min(1, 'Select a client'),
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().optional().default(''),
  type: z.enum(['Litigation', 'Contract', 'IP', 'Corporate', 'Real Estate', 'Family']),
  status: z.enum(['Active', 'Pending Review', 'In Discovery', 'Closed', 'On Hold']),
  priority: z.enum(['High', 'Medium', 'Low']),
  assignedAttorney: z.string().min(2, 'Attorney name is required'),
  dueDate: z.string().min(10, 'Due date is required'),
  tags: z.string().optional().default(''),
  progress: z.number().min(0).max(100),
});

export type MatterInput = z.infer<typeof MatterSchema>;
