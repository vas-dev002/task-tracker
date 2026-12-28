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

const DUE_BEFORE_ERROR =
  'Due before must be a real date in the form YYYY-MM-DD';

const DUE_AFTER_ERROR = 'Due after must be a real date in the form YYYY-MM-DD';

const DUE_ON_ERROR = 'Due on must be a real date in the form YYYY-MM-DD';

/** The two values a caller may filter the task list with. */
const TaskStatuses = ['completed', 'open'] as const;
type TaskStatus = (typeof TaskStatuses)[number];

const isTaskStatus = (value: unknown): value is TaskStatus =>
  TaskStatuses.some((status) => status === value);

/** How each accepted status narrows the list. */
const statusFilters: Record<TaskStatus, (task: Task) => boolean> = {
  completed: (task) => task.completed,
  open: (task) => !task.completed,
};

/**
 * The filter a listing was asked for: any status this service does not know
 * (an unknown word, a value repeated in the query) rules no task out, so every
 * task is listed.
 */
const statusFilterOf = (status: unknown): ((task: Task) => boolean) =>
  isTaskStatus(status) ? statusFilters[status] : () => true;

/** The two values a caller may order the task list with. */
const TaskSorts = ['title', 'dueDate'] as const;
type TaskSort = (typeof TaskSorts)[number];

const isTaskSort = (value: unknown): value is TaskSort =>
  TaskSorts.some((sort) => sort === value);

/**
 * The text a title is ordered by: lowercased, so the comparison ignores case.
 * A stored title that is not a string sorts as empty, rather than failing the
 * whole listing.
 */
const titleKey = (task: Task): string =>
  typeof task.title === 'string' ? task.title.toLowerCase() : '';

/** Titles are ordered A to Z ignoring case, ties left in storage order. */
const compareTitles = (a: Task, b: Task): number => {
  const left = titleKey(a);
  const right = titleKey(b);
  if (left < right) {
    return -1;
  }
  return left > right ? 1 : 0;
};

/**
 * Due dates are ordered earliest first, with undated tasks last. A due date is
 * stored as YYYY-MM-DD, so a lexical comparison is a chronological one.
 */
const compareDueDates = (a: Task, b: Task): number => {
  if (a.dueDate === b.dueDate) {
    return 0;
  }
  if (a.dueDate === null) {
    return 1;
  }
  if (b.dueDate === null) {
    return -1;
  }
  return a.dueDate < b.dueDate ? -1 : 1;
};

/** How each accepted sort orders the list. */
const sortOrders: Record<TaskSort, (a: Task, b: Task) => number> = {
  title: compareTitles,
  dueDate: compareDueDates,
};

/**
 * The order a listing was asked for: any sort this service does not know (an
 * unknown word, or a value repeated in the query) lists the tasks by title.
 */
const sortOrderOf = (sort: unknown): ((a: Task, b: Task) => number) =>
  isTaskSort(sort) ? sortOrders[sort] : compareTitles;

/**
 * A patch that leaves the title out keeps the stored one; a title that is given
 * must satisfy the same rules as a new task's. Answers 400 itself and returns
 * true when the title is refused, so the caller refuses the whole change.
 */
const isTitleRefused = (res: Response, title: unknown): boolean => {
  if (title === undefined) {
    return false;
  }
  const titleRefusal = titleRefusalReason(title);
  if (!titleRefusal) {
    return false;
  }
  res.status(400).json({ error: titleRefusal });
  return true;
};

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

/**
 * True when the task is due earlier than the given date, so a task with no due
 * date is never listed. Both dates are YYYY-MM-DD, so a lexical comparison is a
 * chronological one.
 */
const isDueBefore = (task: Task, dueBefore: string): boolean =>
  task.dueDate !== null && task.dueDate < dueBefore;

/**
 * True when the task is due later than the given date, so a task due on the
 * date itself and a task with no due date are never listed. Both dates are
 * YYYY-MM-DD, so a lexical comparison is a chronological one.
 */
const isDueAfter = (task: Task, dueAfter: string): boolean =>
  task.dueDate !== null && task.dueDate > dueAfter;

/**
 * True when the task is due on the given date, so a task with no due date is
 * never listed. Both dates are YYYY-MM-DD, so an equality check is exact.
 */
const isDueOn = (task: Task, dueOn: string): boolean => task.dueDate === dueOn;

/**
 * The search text a listing was asked for; anything that is not a string
 * (absent, repeated, empty) means "no search", so no title is ruled out.
 */
const searchTextOf = (search: unknown): string =>
  typeof search === 'string' ? search : '';

/**
 * True when the task's title contains the search text (already lowercased),
 * ignoring case. A stored title that is not a string cannot match, rather than
 * failing the whole listing.
 */
const titleContains = (task: Task, needle: string): boolean =>
  typeof task.title === 'string' && task.title.toLowerCase().includes(needle);

export const getTasks = (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status, sort, dueBefore, dueAfter, dueOn } = req.query;
    if (dueBefore !== undefined && !isValidDueDate(dueBefore)) {
      res.status(400).json({ error: DUE_BEFORE_ERROR });
      return;
    }
    if (dueAfter !== undefined && !isValidDueDate(dueAfter)) {
      res.status(400).json({ error: DUE_AFTER_ERROR });
      return;
    }
    if (dueOn !== undefined && !isValidDueDate(dueOn)) {
      res.status(400).json({ error: DUE_ON_ERROR });
      return;
    }

    const needle = searchTextOf(req.query.search).toLowerCase();
    const matchesStatus = statusFilterOf(status);
    const tasks = TasksStorage.filter(
      (task) =>
        matchesStatus(task) &&
        (dueBefore === undefined || isDueBefore(task, dueBefore)) &&
        (dueAfter === undefined || isDueAfter(task, dueAfter)) &&
        (dueOn === undefined || isDueOn(task, dueOn)) &&
        (needle === '' || titleContains(task, needle)),
    );
    res.json(sort === undefined ? tasks : tasks.sort(sortOrderOf(sort)));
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

    // Every field is checked before any is written, so a refused change leaves
    // the task exactly as it was.
    if (isTitleRefused(res, patch.title)) {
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

/**
 * The ids a bulk-complete request lists, or null when the request gives no
 * usable list: an absent or empty list, or an entry that is not an id string.
 * Repeated ids are collapsed, so a task is reported once however often it was
 * listed.
 */
const taskIdsGiven = (ids: unknown): string[] | null => {
  if (!Array.isArray(ids) || ids.length === 0) {
    return null;
  }
  if (ids.some((id) => typeof id !== 'string')) {
    return null;
  }
  return [...new Set(ids as string[])];
};

export const completeTasks = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const ids = taskIdsGiven(req.body?.ids);
    if (!ids) {
      res.status(400).json({ error: 'No task ids given' });
      return;
    }

    const tasksById = new Map<string, Task>(
      TasksStorage.map((task) => [task.id, task]),
    );
    // Every id is looked up before any task is completed, so a single unknown
    // id leaves the whole store untouched.
    const tasks = ids.map((id) => tasksById.get(id));
    if (tasks.some((task) => task === undefined)) {
      res.status(404).json({ error: 'Task not found' });
      return;
    }

    const completed = tasks.filter((task): task is Task => task !== undefined);
    completed.forEach((task) => {
      task.completed = true;
    });
    res.json(completed);
  } catch (error) {
    next(error);
  }
};
