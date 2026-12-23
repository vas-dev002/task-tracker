import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { test } from './shared';

const { When, Then } = createBdd(test, { tags: '@bulk-complete-a-completed-task-stays-completed' });

When('I complete the tasks {string} together', async ({ request, ctx }, title: string) => {
  ctx.taskTitle = title;
  const listed = await request.get('/api/tasks');
  if (!listed.ok()) {
    throw new Error(`GET /api/tasks failed: ${listed.status()}`);
  }
  const tasks = (await listed.json()) as Array<{ id: string; title: string }>;
  const task = tasks.find((item) => item.title === title);
  if (!task) {
    throw new Error(`Task not found: ${title}`);
  }
  ctx.response = await request.post('/api/tasks/complete', { data: { ids: [task.id] } });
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
