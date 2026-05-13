export type ClientStatus = 'Active' | 'Inactive';

export type MatterType =
  | 'Litigation'
  | 'Contract'
  | 'IP'
  | 'Corporate'
  | 'Real Estate'
  | 'Family';

export type MatterStatus =
  | 'Active'
  | 'Pending Review'
  | 'In Discovery'
  | 'Closed'
  | 'On Hold';

export type MatterPriority = 'High' | 'Medium' | 'Low';

export interface Client {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  status: ClientStatus;
  createdAt: string;
  avatarInitials: string;
}

export interface Matter {
  id: string;
  clientId: string;
  title: string;
  description: string;
  type: MatterType;
  status: MatterStatus;
  priority: MatterPriority;
  assignedAttorney: string;
  dueDate: string;
  createdAt: string;
  tags: string[];
  progress: number;
}

export interface Task {
  id: string;
  matterId: string;
  title: string;
  completed: boolean;
  dueDate?: string;
  assignee?: string;
}

export const MATTER_STATUSES: MatterStatus[] = [
  'Active',
  'Pending Review',
  'In Discovery',
  'Closed',
  'On Hold',
];

export const MATTER_TYPES: MatterType[] = [
  'Litigation',
  'Contract',
  'IP',
  'Corporate',
  'Real Estate',
  'Family',
];

export const MATTER_PRIORITIES: MatterPriority[] = ['High', 'Medium', 'Low'];
