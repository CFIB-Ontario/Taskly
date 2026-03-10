export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  done: boolean;
  starred: boolean;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category: string;
  tags: string[];
  subtasks: Subtask[];
  dueDate: string | null;
  createdAt: string;
  completedAt: string | null;
}

export type FilterType = 'all' | 'active' | 'done' | 'overdue' | 'starred';
export type SortType = 'newest' | 'oldest' | 'priority' | 'dueDate' | 'alphabetical';

export const CATEGORIES = ['Personal', 'Work', 'Shopping', 'Health', 'Finance', 'Ideas', 'Errands'];
export const PRIORITY_CONFIG = {
  low: { label: 'Low', color: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300', dot: 'bg-sky-400' },
  medium: { label: 'Medium', color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300', dot: 'bg-amber-400' },
  high: { label: 'High', color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300', dot: 'bg-orange-400' },
  urgent: { label: 'Urgent', color: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300', dot: 'bg-red-400' },
};
export const CATEGORY_COLORS: Record<string, string> = {
  Personal: '#8b5cf6',
  Work: '#3b82f6',
  Shopping: '#10b981',
  Health: '#ef4444',
  Finance: '#f59e0b',
  Ideas: '#ec4899',
  Errands: '#6366f1',
};
