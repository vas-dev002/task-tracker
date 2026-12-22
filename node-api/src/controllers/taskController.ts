import { Request, Response, NextFunction } from 'express';
import {
  TasksStorage,
  Task,
  TaskProtectedFields,
  isValidDueDate,
  titleRefusalReason,
} from '../models/task';
import { randomUUID } from 'crypto';

const DUE_DATE_ERROR = 'Due date must be a real date in the form YYYY-MM-DD';

/** Upper bound on one bulk-complete request, so a huge id list is refused early. */
const MAX_BULK_COMPLETE_IDS = 100;

/**
 * A due date is optional, so an absent value or null both mean "no due date";
 * anything else must be a real calendar date. Answers 400 itself and returns
 * true when the value is refused, so every write path validates the same way.
 */
const isDueDateRefused = (res: Response, dueDate: unknown): boolean => {
  if (dueDate === undefined || dueDate === null || isValidDueDate(dueDate)) {
    return false;
  }
  res.status(400).json({ error: DUE_DATE_ERROR });
  return true;
};

export const createTask = (req: Request, res: Response, next: NextFunction) => {
  try {
    const { title, dueDate } = req.body;
    const titleRefusal = titleRefusalReason(title);
    if (titleRefusal) {
      // A refused title creates no task, so the caller is told why.
      res.status(400).json({ error: titleRefusal });
      return;
    }
    if (isDueDateRefused(res, dueDate)) {
      return;
    }
    const newTitle: Task = {
      id: randomUUID(),
      title,
      completed: false,
      dueDate: dueDate ?? null,
    };
    TasksStorage.push(newTitle);
    res.status(201).json(newTitle);
  } catch (error) {
    next(error);
  }
};

export const getTasks = (req: Request, res: Response, next: NextFunction) => {
  try {
    res.json(TasksStorage);
  } catch (error) {
    next(error);
  }
};

export const getTaskById = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    const task = TasksStorage.find((i) => i.id === id);
    if (!task) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }
    res.json(task);
  } catch (error) {
    next(error);
  }
};

export const updateTask = (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const patch = req.body as Partial<Task>;
    const taskIndex = TasksStorage.findIndex((i) => i.id === id);
    if (taskIndex === -1) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }

    if (isDueDateRefused(res, patch.dueDate)) {
      return;
    }

    let updated = false;
    for (const [key, value] of Object.entries(patch)) {
      // A key the caller left out leaves its field alone; a protected field
      // (the id) is never writable through a patch.
      if (
        value === undefined ||
        TaskProtectedFields.includes(key as keyof Task)
      ) {
        continue;
      }
      if (Object.prototype.hasOwnProperty.call(TasksStorage[taskIndex], key)) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (TasksStorage[taskIndex] as any)[key] = value as any;
        updated = true;
      }
    }

    if (!updated) {
      res.status(400).json({ message: 'No valid fields provided to update' });
      return;
    }

    res.json(TasksStorage[taskIndex]);
  } catch (error) {
    next(error);
  }
};

export const completeTasks = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { ids } = req.body ?? {};
    if (
      !Array.isArray(ids) ||
      ids.length === 0 ||
      ids.length > MAX_BULK_COMPLETE_IDS ||
      ids.some((id) => typeof id !== 'string')
    ) {
      res.status(400).json({ error: 'No task ids given' });
      return;
    }

    // One lookup table per request: every id is resolved before any task
    // changes, so an unknown id leaves the whole store untouched.
    const tasksById = new Map<string, Task>(
      TasksStorage.map((task): [string, Task] => [task.id, task]),
    );
    const tasks: Task[] = [];
    const seen = new Set<string>();
    for (const id of ids as string[]) {
      const task = tasksById.get(id);
      if (task === undefined) {
        res.status(404).json({ error: 'Task not found' });
        return;
      }
      if (!seen.has(id)) {
        seen.add(id);
        tasks.push(task);
      }
    }

    for (const task of tasks) {
      task.completed = true;
    }
    res.json(tasks);
  } catch (error) {
    next(error);
  }
};

export const deleteTask = (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const taskIndex = TasksStorage.findIndex((i) => i.id === id);
    if (taskIndex === -1) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }
    const deletedTask = TasksStorage.splice(taskIndex, 1)[0];
    res.json(deletedTask);
  } catch (error) {
    next(error);
  }
};
