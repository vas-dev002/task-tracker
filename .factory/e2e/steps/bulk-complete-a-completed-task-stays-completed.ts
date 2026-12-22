import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@bulk-complete-a-completed-task-stays-completed' });

When('I complete the tasks {string} together', async ({ request, ctx }, title: string) => {
  const listResponse = await request.get('/api/tasks');
  if (!listResponse.ok()) {
    throw new Error(`GET /api/tasks failed: ${listResponse.status()}`);
  }
  const tasks = await listResponse.json() as Array<{ id: string; title: string }>;
  const task = tasks.find((item) => item.title === title);
  if (!task) {
    throw new Error(`Task "${title}" is missing from GET /api/tasks`);
  }

  ctx.response = await request.post('/api/tasks/complete', {
    data: { ids: [task.id] },
  });
  ctx.responseStatus = ctx.response.status();
  ctx.responseBody = await ctx.response.json();
});

Then('the response status is {int}', async ({ ctx }, status: number) => {
  expect(ctx.responseStatus).toBe(status);
});

Then('the task {string} is completed', async ({ request, ctx }, title: string) => {
  const response = await request.get('/api/tasks');
  expect(response.ok()).toBe(true);
  const body = await response.json() as Array<{ title: string; completed: boolean }>;
  const task = body.find((item) => item.title === title);
  expect(task).toBeDefined();
  expect(task?.completed).toBe(true);
});
