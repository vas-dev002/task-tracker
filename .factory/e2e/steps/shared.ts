import { test as base } from 'playwright-bdd';
import { createBdd } from 'playwright-bdd';
import type { APIResponse } from '@playwright/test';

export type TaskFixture = {
  id: number;
  title: string;
  completed: boolean;
};

export type Ctx = Record<string, unknown> & {
  taskId?: string;
  responseStatus?: number;
  responseBody?: unknown;
  response?: APIResponse;
  responseText?: string;
  tasks: TaskFixture[];
};

export const test = base.extend<{ ctx: Ctx }>({
  ctx: async ({}, use) => {
    await use({ tasks: [] });
  },
});

const { Given } = createBdd(test);

Given('a task {string} was created through the API', async ({ request }, title: string) => {
  const response = await request.post('/api/tasks', {
    data: { title },
  });
  if (!response.ok()) {
    throw new Error(`POST /api/tasks failed: ${response.status()}`);
  }
});

Given('I created a task {string}', async ({ request }, title: string) => {
  const response = await request.post('/api/tasks', {
    data: { title },
  });
  if (!response.ok()) {
    throw new Error(`POST /api/tasks failed: ${response.status()}`);
  }
});

Given('the task list holds these tasks:', async ({ page, ctx }, dataTable: { rows: Record<string, string>[] }) => {
  ctx.tasks = dataTable.rows.map((row, index) => ({
    id: index + 1,
    title: row.title,
    completed: row.completed === 'yes',
  }));

  await page.route(/\/api\/tasks(?:\/\d+)?$/, async (route) => {
    const url = new URL(route.request().url());
    const match = url.pathname.match(/^\/api\/tasks\/(\d+)$/);
    const method = route.request().method();

    if (method === 'GET' && !match) {
      await route.fulfill({ json: ctx.tasks });
      return;
    }

    if (match) {
      const id = Number(match[1]);
      const task = ctx.tasks.find((item) => item.id === id);

      if (method === 'PATCH') {
        if (!task) {
          await route.fulfill({ status: 404, json: { error: 'Task not found' } });
          return;
        }
        Object.assign(task, route.request().postDataJSON());
        await route.fulfill({ json: task });
        return;
      }

      if (method === 'DELETE') {
        if (!task) {
          await route.fulfill({ status: 404, json: { error: 'Task not found' } });
          return;
        }
        ctx.tasks = ctx.tasks.filter((item) => item.id !== id);
        await route.fulfill({ json: task });
        return;
      }
    }

    await route.continue();
  });
});

Given('the task list is empty', async ({ page, ctx }) => {
  ctx.tasks = [];

  await page.route(/\/api\/tasks(?:\/\d+)?$/, async (route) => {
    const url = new URL(route.request().url());
    const match = url.pathname.match(/^\/api\/tasks\/(\d+)$/);
    const method = route.request().method();

    if (method === 'GET' && !match) {
      await route.fulfill({ json: ctx.tasks });
      return;
    }

    if (match) {
      const id = Number(match[1]);
      const task = ctx.tasks.find((item) => item.id === id);

      if (method === 'PATCH') {
        if (!task) {
          await route.fulfill({ status: 404, json: { error: 'Task not found' } });
          return;
        }
        Object.assign(task, route.request().postDataJSON());
        await route.fulfill({ json: task });
        return;
      }

      if (method === 'DELETE') {
        if (!task) {
          await route.fulfill({ status: 404, json: { error: 'Task not found' } });
          return;
        }
        ctx.tasks = ctx.tasks.filter((item) => item.id !== id);
        await route.fulfill({ json: task });
        return;
      }
    }

    await route.continue();
  });
});

Given('the task list holds {int} open tasks named {string} to {string}', async ({ page, ctx }, count: number, first: string, last: string) => {
  const prefix = first.replace(/\d+$/, '');
  const firstNumber = Number(first.match(/\d+$/)?.[0]);
  const lastNumber = Number(last.match(/\d+$/)?.[0]);

  ctx.tasks = Array.from({ length: count }, (_, index) => ({
    id: firstNumber + index,
    title: `${prefix}${firstNumber + index}`,
    completed: false,
  }));

  if (ctx.tasks.at(-1)?.title !== last) {
    throw new Error('Open task range does not end at the requested last task');
  }

  await page.route(/\/api\/tasks(?:\/\d+)?$/, async (route) => {
    const url = new URL(route.request().url());
    const match = url.pathname.match(/^\/api\/tasks\/(\d+)$/);
    const method = route.request().method();

    if (method === 'GET' && !match) {
      await route.fulfill({ json: ctx.tasks });
      return;
    }

    if (match) {
      const id = Number(match[1]);
      const task = ctx.tasks.find((item) => item.id === id);

      if (method === 'PATCH') {
        if (!task) {
          await route.fulfill({ status: 404, json: { error: 'Task not found' } });
          return;
        }
        Object.assign(task, route.request().postDataJSON());
        await route.fulfill({ json: task });
        return;
      }

      if (method === 'DELETE') {
        if (!task) {
          await route.fulfill({ status: 404, json: { error: 'Task not found' } });
          return;
        }
        ctx.tasks = ctx.tasks.filter((item) => item.id !== id);
        await route.fulfill({ json: task });
        return;
      }
    }

    await route.continue();
  });
});
