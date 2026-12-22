import { UUID } from 'crypto';

export interface Task {
  id: UUID;
  title: string;
  completed: boolean;
  /** Calendar date in the form YYYY-MM-DD, or null when the task has none. */
  dueDate: string | null;
}

export const TaskProtectedFields: (keyof Task)[] = ['id'];

export const MAX_TITLE_LENGTH = 100;

/**
 * Why a new task's title is refused, or null when the title is acceptable: a
 * title is required, must not be only spaces, and must be at most
 * MAX_TITLE_LENGTH characters long.
 */
export const titleRefusalReason = (value: unknown): string | null => {
  if (typeof value !== 'string' || value.trim() === '') {
    return 'Title is required';
  }
  if (value.length > MAX_TITLE_LENGTH) {
    return `Title must be at most ${MAX_TITLE_LENGTH} characters`;
  }
  return null;
};

const CALENDAR_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * True only for a real calendar date written as YYYY-MM-DD, so impossible dates
 * such as 2027-02-30 are refused.
 */
export const isValidDueDate = (value: unknown): value is string => {
  if (typeof value !== 'string') {
    return false;
  }
  const match = CALENDAR_DATE.exec(value);
  if (!match) {
    return false;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCFullYear(year);
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

export const TasksStorage: Task[] = [
  {
    id: 'eb9955a2-c6cf-40df-831a-2d84a7033e6a',
    title: 'Initial Task',
    completed: false,
    dueDate: null,
  },
  {
    id: 'cd37afda-1006-41c0-a708-bc2939c9400e',
    title: 'Second Task',
    completed: true,
    dueDate: null,
  },
  {
    id: '888f6e5e-601a-4e59-b57c-565997cba5d6',
    title: 'Third Task',
    completed: false,
    dueDate: null,
  },
];
