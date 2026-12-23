import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@bulk-complete-several-tasks-are-completed-at-once' });

When('I complete the tasks {string} and {string} together', async ({ request, ctx }, first: string, second: string) => {
  ctx.taskTitles = [first, second];
  const listed = await request.get('/api/tasks');
  if (!listed.ok()) {
    throw new Error(`GET /api/tasks failed: ${listed.status()}`);
  }
  const tasks = (await listed.json()) as Array<{ id: string; title: string }>;
  const ids = ctx.taskTitles.map((title) => {
    const task = tasks.find((item) => item.title === title);
    if (!task) {
      throw new Error(`Task not found: ${title}`);
    }
    return task.id;
  });
  ctx.taskIds = ids;
  ctx.response = await request.post('/api/tasks/complete', { data: { ids } });
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.response?.status()).toBe(status);
});

Then('the task {string} is completed', async ({ request }, title: string) => {
  const listed = await request.get('/api/tasks');
  expect(listed.status()).toBe(200);
  const tasks = (await listed.json()) as Array<{ title: string; completed: boolean }>;
  const task = tasks.find((item) => item.title === title);
  expect(task).toBeDefined();
  expect(task?.completed).toBe(true);
});
